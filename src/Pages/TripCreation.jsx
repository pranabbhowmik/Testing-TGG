// import React, { useRef, useState, useEffect, useCallback } from "react";
// import {
//   MapContainer,
//   TileLayer,
//   Marker,
//   Popup,
//   useMap,
//   Polyline,
// } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import Footer from "../Components/Footer"; // Assuming Footer component exists
// import Select from "react-select";
// import axios from "axios";
// import { API_BASE_URL } from "../Apicalling/api";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { Link } from 'react-router-dom'; // Make sure this is imported

// // Leaflet icon fix
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
//   iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
//   shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
// });

// // Create custom icons
// const createCustomIcon = (type, number = null) => {
//   let htmlContent = "";
//   if (type === "source") {
//     htmlContent = `<div style="background-color: #4CAF50; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.2);"><span style="color: white; font-weight: bold; font-size: 16px;">S</span></div>`;
//   } else if (type === "destination") {
//     htmlContent = `<div style="background-color: #FF5722; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.2);"><span style="color: white; font-weight: bold; font-size: 14px;">${number}</span></div>`;
//   }
//   return L.divIcon({
//     html: htmlContent,
//     className: "custom-marker-icon",
//     iconSize: [30, 30],
//     iconAnchor: [15, 15],
//   });
// };

// // Helper for map resizing
// const MapWithResize = ({ isSidebarVisible }) => {
//   const map = useMap();
//   useEffect(() => {
//     const resizeMap = () => setTimeout(() => map.invalidateSize(), 200);
//     resizeMap();
//     const debouncedResize = debounce(resizeMap, 100);
//     window.addEventListener("resize", debouncedResize);
//     return () => window.removeEventListener("resize", debouncedResize);
//   }, [isSidebarVisible, map]);
//   return null;
// };

// // Simple debounce function
// const debounce = (func, delay) => {
//   let timeout;
//   return function (...args) {
//     clearTimeout(timeout);
//     timeout = setTimeout(() => func.apply(this, args), delay);
//   };
// };

// // Helper to calculate approximate distance (Haversine formula for greedy ordering)
// const calculateDistance = (coord1, coord2) => {
//   const toRad = (value) => (value * Math.PI) / 180;
//   const R = 6371; // Earth's radius in km
//   const dLat = toRad(coord2[0] - coord1[0]);
//   const dLon = toRad(coord2[1] - coord1[1]);
//   const a =
//     Math.sin(dLat / 2) * Math.sin(dLat / 2) +
//     Math.cos(toRad(coord1[0])) *
//       Math.cos(toRad(coord2[0])) *
//       Math.sin(dLon / 2) *
//       Math.sin(dLon / 2);
//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   return R * c;
// };

// // Formatters for Info Cards
// const formatDistance = (meters) => `${(meters / 1000).toFixed(2)} km`;
// const formatDuration = (seconds) => {
//   const h = Math.floor(seconds / 3600);
//   const m = Math.floor((seconds % 3600) / 60);
//   return `${h > 0 ? `${h}h ` : ""}${m}m`;
// };

// // Format date to "YYYY-MM-DD HH:MM:SS" in IST
// const formatDateTime = (date) => {
//   const kolkataTime = new Date(
//     date.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
//   );
//   const year = kolkataTime.getFullYear();
//   const month = String(kolkataTime.getMonth() + 1).padStart(2, "0");
//   const day = String(kolkataTime.getDate()).padStart(2, "0");
//   const hours = String(kolkataTime.getHours()).padStart(2, "0");
//   const minutes = String(kolkataTime.getMinutes()).padStart(2, "0");
//   const seconds = String(kolkataTime.getSeconds()).padStart(2, "0");
//   return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
// };

// // Convert file to base64
// const fileToBase64 = (file) =>
//   new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.readAsDataURL(file);
//     reader.onload = () => resolve(reader.result.split(",")[1]);
//     reader.onerror = (error) => reject(error);
//   });

// // Dummy data for vehicles (unchanged)
// const unitOptions = [
//   { value: "AP84YF5784", label: "AP84YF5784" },
//   { value: "AP84YF5785", label: "AP84YF5785" },
// ];

// // Custom styles for react-select
// // const customStyles = {
// //   control: (p) => ({
// //     ...p,
// //     minHeight: "30px",
// //     height: "30px",
// //     fontSize: "12px",
// //     borderRadius: "0.25rem",
// //   }),
// //   valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
// //   input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
// //   indicatorsContainer: (p) => ({ ...p, height: "30px" }),
// //   dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
// //   option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
// // };
// const customStyles = {
//   menuList: (base) => ({ ...base, maxHeight: "150px", overflowY: "auto" }),
//   control: (p) => ({
//     ...p,
//     minHeight: "30px",
//     height: "30px",
//     fontSize: "12px",
//     borderRadius: "0.25rem",
//   }),
//   valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//   input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//   indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//   dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
//   option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
// };
// const TripCreation = () => {
//   const containerRef = useRef(null);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);
//   const [mapKey, setMapKey] = useState(0);
//   const [locationOptions, setLocationOptions] = useState([]);
//   const [isLoadingLocations, setIsLoadingLocations] = useState(true);

//   // Form states
//   const [selectedVehicle, setSelectedVehicle] = useState(null);
//   const [driverPhone, setDriverPhone] = useState("");
//   const [driverName, setDriverName] = useState("");
//   const [customerName, setCustomerName] = useState("");
//   const [productName, setProductName] = useState("");
//   const [selectedSource, setSelectedSource] = useState(null);
//   const [selectedDestinations, setSelectedDestinations] = useState([]);
//   const [weighbridgeData, setWeighbridgeData] = useState({
//     weighbridgeNo: "",
//     previousWeight: "",
//     afterLoadWeight: "",
//     weighbridgeDate: new Date(),
//     weighbridgeFile: null,
//     weighbridgeFileName: "",
//     weighbridgeFileError: "",
//   });
//   const allowedExtensions = [".jpeg", ".jpg", ".png", ".pdf"];

//   // Map and Route states
//   const [routeCoordinates, setRouteCoordinates] = useState([]);
//   const [markers, setMarkers] = useState([]);
//   const [routeDetails, setRouteDetails] = useState(null);
//   const [isCalculating, setIsCalculating] = useState(false);

//   // Fetch geofence data from API
//   useEffect(() => {
//     const fetchGeofences = async () => {
//       try {
//         const response = await axios.get(
//           `${API_BASE_URL}/Geofence/geofence_list`
//         );
//         const geofences = response.data;

//         // Transform geofence data into locationOptions format
//         const options = geofences
//           .filter((geofence) => geofence.enabled && geofence.geofence_type === "circle" ||  geofence.geofence_type === "polygon")
//           .map((geofence) => ({
//             value: geofence.id,
//             label: geofence.name,
//             coords: [
//               parseFloat(geofence.center_lat),
//               parseFloat(geofence.center_lon),
//             ],
//             geofence_id: geofence.id,
//           }));

//         setLocationOptions(options);
//         setIsLoadingLocations(false);
//       } catch (error) {
//         console.error("Error fetching geofence data:", error);
//         toast.error("Failed to load geofence data. Please try again.");
//         setIsLoadingLocations(false);
//       }
//     };

//     fetchGeofences();
//   }, []);

//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);
//     document.body.style.cursor = "col-resize";
//     document.body.style.userSelect = "none";
//     const startX = e.clientX;
//     const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);
//     const handleMouseMove = (e) => {
//       const dx = e.clientX - startX;
//       let newLeftWidth =
//         ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
//       setLeftWidth(Math.max(30, Math.min(42, newLeftWidth)));
//     };
//     const handleMouseUp = () => {
//       setIsResizing(false);
//       document.body.style.cursor = "";
//       document.body.style.userSelect = "";
//       document.removeEventListener("mousemove", handleMouseMove);
//       document.removeEventListener("mouseup", handleMouseUp);
//     };
//     document.addEventListener("mousemove", handleMouseMove);
//     document.addEventListener("mouseup", handleMouseUp);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible(!isSidebarVisible);
//     setMapKey((prev) => prev + 1);
//   };

//   const handleWeighbridgeFileChange = async (e) => {
//     const file = e.target.files[0];
//     setWeighbridgeData((prev) => {
//       const newData = { ...prev };
//       if (file) {
//         const ext = file.name
//           .substring(file.name.lastIndexOf("."))
//           .toLowerCase();
//         if (allowedExtensions.includes(ext)) {
//           newData.weighbridgeFile = file;
//           newData.weighbridgeFileName = file.name;
//           newData.weighbridgeFileError = "";
//         } else {
//           newData.weighbridgeFile = null;
//           newData.weighbridgeFileName = "";
//           newData.weighbridgeFileError =
//             "Unsupported file type. Allowed: .jpeg, .jpg, .png, .pdf";
//         }
//       } else {
//         newData.weighbridgeFile = null;
//         newData.weighbridgeFileName = "";
//         newData.weighbridgeFileError = "";
//       }
//       return newData;
//     });
//   };

//   const handleWeighbridgeInputChange = (field, value) => {
//     setWeighbridgeData((prev) => ({
//       ...prev,
//       [field]: value,
//     }));
//   };

//   const handleCalculateRoute = useCallback(async () => {
//     if (!selectedSource || selectedDestinations.length === 0) {
//       toast.error("Please select a source and at least one destination.");
//       return;
//     }
//     setIsCalculating(true);
//     setRouteCoordinates([]);
//     setMarkers([]);
//     setRouteDetails(null);

//     let orderedWaypoints = [selectedSource];
//     let remainingDestinations = [...selectedDestinations];
//     let lastPoint = selectedSource;
//     while (remainingDestinations.length > 0) {
//       let nextDestination = null,
//         minDistance = Infinity,
//         nextIndex = -1;
//       for (let i = 0; i < remainingDestinations.length; i++) {
//         const dist = calculateDistance(
//           lastPoint.coords,
//           remainingDestinations[i].coords
//         );
//         if (dist < minDistance) {
//           minDistance = dist;
//           nextDestination = remainingDestinations[i];
//           nextIndex = i;
//         }
//       }
//       if (nextDestination) {
//         orderedWaypoints.push(nextDestination);
//         lastPoint = nextDestination;
//         remainingDestinations.splice(nextIndex, 1);
//       } else break;
//     }
//     const currentMarkers = orderedWaypoints.map((p, i) => ({
//       position: p.coords,
//       popup: i === 0 ? `Source: ${p.label}` : `Destination ${i}: ${p.label}`,
//       type: i === 0 ? "source" : "destination",
//       number: i > 0 ? i : null,
//     }));
//     setMarkers(currentMarkers);

//     const coordsString = orderedWaypoints
//       .map((p) => `${p.coords[1]},${p.coords[0]}`)
//       .join(";");
//     const url = `https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`;
//     try {
//       const response = await fetch(url);
//       const data = await response.json();
//       if (data.code !== "Ok")
//         throw new Error(data.message || "Could not calculate route.");
//       const route = data.routes[0];
//       const coordinates = route.geometry.coordinates.map((c) => [c[1], c[0]]);
//       setRouteCoordinates(coordinates);
//       setRouteDetails({
//         distance: route.distance,
//         duration: route.duration,
//         eta: new Date(Date.now() + route.duration * 1000),
//       });
//     } catch (error) {
//       console.error("Error calculating route:", error);
//       toast.error(
//         `Failed to get route from API: ${error.message}. Displaying straight lines.`
//       );
//       setRouteCoordinates(orderedWaypoints.map((p) => p.coords));
//       setRouteDetails(null);
//     } finally {
//       setIsCalculating(false);
//       setMapKey((prev) => prev + 1);
//     }
//   }, [selectedSource, selectedDestinations]);

//   const handleSaveTrip = async () => {
//     if (!routeDetails) {
//       toast.error("Please calculate a route before saving.");
//       return;
//     }

//     // Calculate segment distances and durations
//     const orderedWaypoints = [selectedSource, ...selectedDestinations];
//     const destinationsPayload = [];
//     let cumulativeDistance = 0;
//     let cumulativeDuration = 0;
//     const now = new Date();

//     // Prepare weighbridge document
//     let weighbridgeDocument = null;
//     if (weighbridgeData.weighbridgeFile) {
//       try {
//         weighbridgeDocument = await fileToBase64(
//           weighbridgeData.weighbridgeFile
//         );
//       } catch (error) {
//         console.error("Error converting weighbridge file:", error);
//         toast.error("Failed to process weighbridge document.");
//         return;
//       }
//     }

//     for (let i = 0; i < orderedWaypoints.length - 1; i++) {
//       const source = orderedWaypoints[i];
//       const destination = orderedWaypoints[i + 1];
//       const segmentDistance = calculateDistance(
//         source.coords,
//         destination.coords
//       );
//       const segmentDuration = (segmentDistance / 60) * 3600; // Assume 60 km/h for duration
//       cumulativeDistance += segmentDistance;
//       cumulativeDuration += segmentDuration;

//       const eta = new Date(now.getTime() + cumulativeDuration * 1000);

//       destinationsPayload.push({
//         source_location: source.label,
//         sou_latlongs: `${source.coords[0]},${source.coords[1]}`,
//         destination_location: destination.label,
//         des_latlongs: `${destination.coords[0]},${destination.coords[1]}`,
//         expected_time: formatDateTime(eta),
//         expected_kms: Number(segmentDistance.toFixed(1)),
//         estimated_time: new Date(segmentDuration * 1000)
//           .toISOString()
//           .slice(11, 19),
//         status: "planned",
//         role: "admin",
//         user_id: 401,
//         vehicle_id: 5903047,
//         vehicle_no: selectedVehicle?.value || "",
//         geofence_id: destination.geofence_id || null,
//         geofence_reached_time: null,
//         manual_close_location: null,
//         manual_close_reason: null,
//         client_name: customerName || "XYZ Construction",
//         clint_id: 301,
//         weighbridge_no: weighbridgeData.weighbridgeNo || null,
//         weighbridge_start_datetime: weighbridgeData.weighbridgeDate
//           ? formatDateTime(weighbridgeData.weighbridgeDate)
//           : null,
//         weighbridge_documents: weighbridgeDocument || null,
//         previous_weight: weighbridgeData.previousWeight
//           ? Number(weighbridgeData.previousWeight)
//           : null,
//         after_load_weight: weighbridgeData.afterLoadWeight
//           ? Number(weighbridgeData.afterLoadWeight)
//           : null,
//       });
//     }

//     const tripData = {
//       vehicle_id: 5903047,
//       vehicle_no: selectedVehicle?.value || "",
//       driver_id: 101,
//       drivers_name: driverName || "",
//       contact_number: driverPhone || "",
//       drivers_count: 2,
//       trip_created_time: formatDateTime(new Date()),
//       expected_time: formatDateTime(routeDetails.eta),
//       expected_kms: Number((routeDetails.distance / 1000).toFixed(1)),
//       estimated_duration: new Date(routeDetails.duration * 1000)
//         .toISOString()
//         .slice(11, 19),
//       sources_name: selectedSource?.label || "",
//       source_count: 1,
//       destinations_name: selectedDestinations.map((d) => d.label).join(", "),
//       destination_count: selectedDestinations.length,
//       // vendor_name: "ABC Logistics",
//       // vendor_id: 201,
//       products_name: productName || "",
//       product_count: 100,
//       product_weight: weighbridgeData.afterLoadWeight
//         ? Number(weighbridgeData.afterLoadWeight)
//         : null,
//       weighbridge_no: weighbridgeData.weighbridgeNo || null,
//       weighbridge_start_datetime: weighbridgeData.weighbridgeDate
//         ? formatDateTime(weighbridgeData.weighbridgeDate)
//         : null,
//       weighbridge_end_datetime: null,
//       weighbridge_documents: weighbridgeDocument || null,
//       previous_weight: weighbridgeData.previousWeight
//         ? Number(weighbridgeData.previousWeight)
//         : null,
//       after_load_weight: weighbridgeData.afterLoadWeight
//         ? Number(weighbridgeData.afterLoadWeight)
//         : null,
//       clint_id: 301,
//       client_name: customerName || "XYZ Construction",
//       user_id: 401,
//       customer_name: customerName || "Client Corp",
//       destinations: destinationsPayload,
//     };

//     console.log("Saving Trip Data:", JSON.stringify(tripData, null, 2));

//     try {
//       const response = await axios.post(
//         `${API_BASE_URL}/CreateTrip/`,
//         tripData
//       );
//       toast.success("Trip has been saved successfully!", {
//         autoClose: 1000,
//         onClose: () => {
//           window.location.reload();
//         },
//       });
//     } catch (error) {
//       console.error("Error saving trip:", error);
//       toast.error("Failed to save trip. Please try again.");
//     }
//   };

//   return (
//     <div className="monitoring-container">
//       <ToastContainer
//         position="top-right"
//         autoClose={3000}
//         hideProgressBar={false}
//         closeOnClick
//       />
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{
//           height: "calc(100vh - 60px)",
//           overflow: "hidden",
//           position: "relative",
//         }}
//       >
//         {isSidebarVisible && (
//           <div
//             className="sidebar-container p-2"
//             style={{
//               width: `${leftWidth}%`,
//               minWidth: "250px",
//               transition: isResizing ? "none" : "width 0.2s ease-out",
//               overflowY: "auto",
//               backgroundColor: "#f8f9fa",
//             }}
//           >
//             <div className="d-flex justify-content-between align-items-center mb-3">
//                 <strong className="mb-0">Trip Creation</strong>

//                 <Link to="/trip-details" className="text-decoration-none">
//                   <i className="bx bx-file fs-5" title="Trip Details"></i>
//                 </Link>
//             </div>

//             <div className="accordion" id="tripAccordion">
//               <div className="accordion-item">
//                 <h2 className="accordion-header">
//                   <button
//                     className="accordion-button fs-13"
//                     type="button"
//                     data-bs-toggle="collapse"
//                     data-bs-target="#collapseTripDetails"
//                     aria-expanded="true"
//                   >
//                     <i className="bx bxs-map me-2"></i> Trip & Route Details
//                   </button>
//                 </h2>
//                 <div
//                   id="collapseTripDetails"
//                   className="accordion-collapse collapse show"
//                   data-bs-parent="#tripAccordion"
//                 >
//                   <div className="accordion-body fs-12">
//                     <form>
//                       <div className="row">
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">
//                             Vehicle Number
//                           </label>
//                           <Select
//                             options={unitOptions}
//                             value={selectedVehicle}
//                             onChange={setSelectedVehicle}
//                             styles={customStyles}
//                             placeholder="Select Vehicle"
//                           />
//                         </div>
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">Phone Number</label>
//                           <input
//                             type="text"
//                             className="form-control form-control-sm"
//                             maxLength={10}
//                             inputMode="numeric"
//                             pattern="[0-9]*"
//                             value={driverPhone}
//                             onChange={(e) => setDriverPhone(e.target.value)}
//                           />
//                         </div>
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">Driver Name</label>
//                           <input
//                             type="text"
//                             className="form-control form-control-sm"
//                             value={driverName}
//                             pattern="[A-Za-z ]*"
//                             onChange={(e) => {
//                               const noNumbers = e.target.value.replace(
//                                 /[0-9]/g,
//                                 ""
//                               );
//                               setDriverName(noNumbers);
//                             }}
//                           />
//                         </div>
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">
//                             Customer Name
//                           </label>
//                           <input
//                             type="text"
//                             className="form-control form-control-sm"
//                             value={customerName}
//                             onChange={(e) => setCustomerName(e.target.value)}
//                           />
//                         </div>
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">Product Name</label>
//                           <input
//                             type="text"
//                             className="form-control form-control-sm"
//                             value={productName}
//                             onChange={(e) => setProductName(e.target.value)}
//                           />
//                         </div>
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">
//                             Select Source
//                           </label>
//                           <Select
//                             options={locationOptions}
//                             value={selectedSource}
//                             onChange={setSelectedSource}
//                             styles={customStyles}
//                             placeholder={
//                               isLoadingLocations
//                                 ? "Loading..."
//                                 : "Select Source"
//                             }
//                             isDisabled={isLoadingLocations}
//                           />
//                         </div>
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">
//                             Select Destinations
//                           </label>
//                           <Select
//                             options={locationOptions.filter(
//                               (opt) => opt.value !== selectedSource?.value
//                             )}
//                             value={selectedDestinations}
//                             onChange={setSelectedDestinations}
//                             styles={customStyles}
//                             placeholder={
//                               isLoadingLocations
//                                 ? "Loading..."
//                                 : "Select Destinations"
//                             }
//                             isMulti
//                             isDisabled={isLoadingLocations}
//                           />
//                         </div>
//                       </div>
//                     </form>
//                   </div>
//                 </div>
//               </div>
//               <div className="accordion-item">
//                 <h2 className="accordion-header">
//                   <button
//                     className="accordion-button collapsed fs-13"
//                     type="button"
//                     data-bs-toggle="collapse"
//                     data-bs-target="#collapseWeighbridgeDetails"
//                     aria-expanded="false"
//                   >
//                     <i className="bx bxs-file me-2"></i> Weighbridge Details
//                   </button>
//                 </h2>
//                 <div
//                   id="collapseWeighbridgeDetails"
//                   className="accordion-collapse collapse"
//                   data-bs-parent="#tripAccordion"
//                 >
//                   <div className="accordion-body fs-12">
//                     <form>
//                       <div className="row">
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">
//                             Weighbridge No
//                           </label>
//                           <input
//                             type="text"
//                             className="form-control form-control-sm"
//                             value={weighbridgeData.weighbridgeNo || ""}
//                             onChange={(e) =>
//                               handleWeighbridgeInputChange(
//                                 "weighbridgeNo",
//                                 e.target.value
//                               )
//                             }
//                           />
//                         </div>
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">
//                             Previous Weight
//                           </label>
//                           <input
//                             type="text"
//                             className="form-control form-control-sm"
//                             value={weighbridgeData.previousWeight || ""}
//                             onChange={(e) =>
//                               handleWeighbridgeInputChange(
//                                 "previousWeight",
//                                 e.target.value
//                               )
//                             }
//                           />
//                         </div>
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">
//                             After Load Weight
//                           </label>
//                           <input
//                             type="text"
//                             className="form-control form-control-sm"
//                             value={weighbridgeData.afterLoadWeight || ""}
//                             onChange={(e) =>
//                               handleWeighbridgeInputChange(
//                                 "afterLoadWeight",
//                                 e.target.value
//                               )
//                             }
//                           />
//                         </div>
//                         <div className="col-sm-12 col-md-6 mb-2">
//                           <label className="col-form-label">
//                             Weighbridge Date
//                           </label>
//                           <input
//                             type="datetime-local"
//                             className="form-control form-control-sm w-100"
//                             value={
//                               weighbridgeData.weighbridgeDate
//                                 ? formatDateTime(
//                                     new Date(weighbridgeData.weighbridgeDate)
//                                   ).slice(0, 16)
//                                 : ""
//                             }
//                             onChange={(e) =>
//                               handleWeighbridgeInputChange(
//                                 "weighbridgeDate",
//                                 new Date(
//                                   new Date(e.target.value).toLocaleString(
//                                     "en-US",
//                                     { timeZone: "Asia/Kolkata" }
//                                   )
//                                 )
//                               )
//                             }
//                           />
//                         </div>
//                         {/* Uncomment if weighbridge file upload is needed */}
//                         {/* <div className="col-sm-12 col-md-12 mb-2">
//                           <label className="col-form-label">Upload Documents</label>
//                           <div className="input-group">
//                             <input
//                               type="text"
//                               className="form-control form-control-sm"
//                               placeholder="Select file"
//                               value={weighbridgeData.weighbridgeFileName || ""}
//                               readOnly
//                             />
//                             <label
//                               className="input-group-text btn btn-sm btn-primary mb-0"
//                               htmlFor="weighbridgeFile"
//                             >
//                               Browse
//                             </label>
//                             <input
//                               type="file"
//                               id="weighbridgeFile"
//                               onChange={handleWeighbridgeFileChange}
//                               className="d-none"
//                             />
//                           </div>
//                           {weighbridgeData.weighbridgeFileError && (
//                             <div className="text-danger mt-1" style={{ fontSize: "0.8rem" }}>
//                               {weighbridgeData.weighbridgeFileError}
//                             </div>
//                           )}
//                         </div> */}
//                       </div>
//                     </form>
//                   </div>
//                 </div>
//               </div>
//             </div>
//             <div className="d-flex gap-3 mt-3">
//               <button
//                 className="btn btn-primary btn-sm w-100"
//                 onClick={handleCalculateRoute}
//                 disabled={isCalculating || isLoadingLocations}
//               >
//                 {isCalculating ? "Calculating..." : "Calculate Route"}
//               </button>
//               <button
//                 className="btn btn-success btn-sm w-100"
//                 onClick={handleSaveTrip}
//                 disabled={!routeDetails || isCalculating || isLoadingLocations}
//               >
//                 Save Trip
//               </button>
//             </div>
//           </div>
//         )}
//         {isSidebarVisible && (
//           <div
//             className="resizer-line"
//             onMouseDown={handleMouseDown}
//             style={{ cursor: "col-resize" }}
//           />
//         )}
//         <div
//           className="right-content-container"
//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
//             height: "100%",
//             display: "flex",
//             flexDirection: "column",
//             transition: isResizing ? "none" : "width 0.2s ease-out",
//           }}
//         >
//           <div
//             className="map-container"
//             style={{ flex: 1, width: "100%", position: "relative" }}
//           >
//             <MapContainer
//               key={`map-${mapKey}`}
//               center={selectedSource?.coords || [28.6139, 77.209]}
//               zoom={selectedSource || selectedDestinations.length > 0 ? 7 : 5}
//               style={{ height: "100%", width: "100%", zIndex: 1 }}
//             >
//               <TileLayer
//                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//                 attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
//               />
//               <MapWithResize isSidebarVisible={isSidebarVisible} />
//               {markers.map((marker, index) => (
//                 <Marker
//                   key={index}
//                   position={marker.position}
//                   icon={createCustomIcon(marker.type, marker.number)}
//                 >
//                   <Popup>{marker.popup}</Popup>
//                 </Marker>
//               ))}
//               {routeCoordinates.length > 1 && (
//                 <Polyline
//                   positions={routeCoordinates}
//                   color="blue"
//                   weight={5}
//                   opacity={0.7}
//                 />
//               )}
//             </MapContainer>
//           </div>
//           {routeDetails && (
//             <div
//               className="p-2 d-flex justify-content-around align-items-center"
//               style={{
//                 height: "90px",
//                 backgroundColor: "#fff",
//                 borderTop: "1px solid #dee2e6",
//               }}
//             >
//               <div className="text-center">
//                 <h6 className="mb-1 text-muted small">Total Distance</h6>
//                 <p className="h5 mb-0 fw-bold">
//                   {formatDistance(routeDetails.distance)}
//                 </p>
//               </div>
//               <div className="text-center">
//                 <h6 className="mb-1 text-muted small">Total Duration</h6>
//                 <p className="h5 mb-0 fw-bold">
//                   {formatDuration(routeDetails.duration)}
//                 </p>
//               </div>
//               <div className="text-center">
//                 <h6 className="mb-1 text-muted small">
//                   Estimated Arrival (IST)
//                 </h6>
//                 <p className="h5 mb-0 fw-bold">
//                   {formatDateTime(routeDetails.eta)}
//                 </p>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//       <Footer
//         onToggleSidebar={toggleSidebar}
//         isSidebarVisible={isSidebarVisible}
//       />
//     </div>
//   );
// };

// export default TripCreation;




//*   ------------





import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Footer from "../Components/Footer"; // Assuming Footer component exists
import Select from "react-select";
import axios from "axios";
import { API_BASE_URL } from "../Apicalling/api";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Link } from 'react-router-dom';

// Leaflet icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Create custom icons
const createCustomIcon = (type, number = null) => {
  let htmlContent = "";
  if (type === "source") {
    htmlContent = `<div style="background-color: #4CAF50; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.2);"><span style="color: white; font-weight: bold; font-size: 16px;">S</span></div>`;
  } else if (type === "destination") {
    htmlContent = `<div style="background-color: #FF5722; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.2);"><span style="color: white; font-weight: bold; font-size: 14px;">${number}</span></div>`;
  }
  return L.divIcon({
    html: htmlContent,
    className: "custom-marker-icon",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

// Helper for map resizing
const MapWithResize = ({ isSidebarVisible }) => {
  const map = useMap();
  useEffect(() => {
    const resizeMap = () => setTimeout(() => map.invalidateSize(), 200);
    resizeMap();
    const debouncedResize = debounce(resizeMap, 100);
    window.addEventListener("resize", debouncedResize);
    return () => window.removeEventListener("resize", debouncedResize);
  }, [isSidebarVisible, map]);
  return null;
};

// Simple debounce function
const debounce = (func, delay) => {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
};

// Helper to calculate approximate distance (Haversine formula for greedy ordering)
const calculateDistance = (coord1, coord2) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371; // Earth's radius in km
  const dLat = toRad(coord2[0] - coord1[0]);
  const dLon = toRad(coord2[1] - coord1[1]);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1[0])) *
      Math.cos(toRad(coord2[0])) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Formatters for Info Cards
const formatDistance = (meters) => `${(meters / 1000).toFixed(2)} km`;
const formatDuration = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h > 0 ? `${h}h ` : ""}${m}m`;
};

// Format date to "YYYY-MM-DD HH:MM:SS" in IST
const formatDateTime = (date) => {
  const kolkataTime = new Date(
    date.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
  const year = kolkataTime.getFullYear();
  const month = String(kolkataTime.getMonth() + 1).padStart(2, "0");
  const day = String(kolkataTime.getDate()).padStart(2, "0");
  const hours = String(kolkataTime.getHours()).padStart(2, "0");
  const minutes = String(kolkataTime.getMinutes()).padStart(2, "0");
  const seconds = String(kolkataTime.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// Convert file to base64
const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = (error) => reject(error);
  });

// Custom styles for react-select
const customStyles = {
  menuList: (base) => ({ ...base, maxHeight: "150px", overflowY: "auto" }),
  control: (p) => ({
    ...p,
    minHeight: "30px",
    height: "30px",
    fontSize: "12px",
    borderRadius: "0.25rem",
  }),
  valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
  input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
  indicatorsContainer: (p) => ({ ...p, height: "30px" }),
  dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
  option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
};

const TripCreation = () => {
  const containerRef = useRef(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [leftWidth, setLeftWidth] = useState(42);
  const [isResizing, setIsResizing] = useState(false);
  const [mapKey, setMapKey] = useState(0);
  
  const [locationOptions, setLocationOptions] = useState([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  
  // --- NEW: State for vehicle options ---
  const [vehicleOptions, setVehicleOptions] = useState([]);
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);

  // Form states
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [driverPhone, setDriverPhone] = useState("");
  const [driverName, setDriverName] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [productName, setProductName] = useState("");
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedDestinations, setSelectedDestinations] = useState([]);
  const [weighbridgeData, setWeighbridgeData] = useState({
    weighbridgeNo: "",
    previousWeight: "",
    afterLoadWeight: "",
    weighbridgeDate: new Date(),
    weighbridgeFile: null,
    weighbridgeFileName: "",
    weighbridgeFileError: "",
  });
  const allowedExtensions = [".jpeg", ".jpg", ".png", ".pdf"];

  // Map and Route states
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [markers, setMarkers] = useState([]);
  const [routeDetails, setRouteDetails] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // --- NEW: Fetch vehicle data from API ---
  useEffect(() => {
    const fetchVehicles = async () => {
      setIsLoadingVehicles(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/Devices`);
        if (response.data && response.data.data) {
          const options = response.data.data.map(device => ({
            value: device.device_id,
            label: device.name,
          }));
          setVehicleOptions(options);
        } else {
          toast.error("Could not parse vehicle data from API.");
          setVehicleOptions([]);
        }
      } catch (error) {
        console.error("Error fetching vehicle data:", error);
        toast.error("Failed to load vehicle data. Please try again.");
        setVehicleOptions([]);
      } finally {
        setIsLoadingVehicles(false);
      }
    };
    fetchVehicles();
  }, []);

  // Fetch geofence data from API
  useEffect(() => {
    const fetchGeofences = async () => {
      setIsLoadingLocations(true);
      try {
        const response = await axios.get(
          `${API_BASE_URL}/Geofence/geofence_polycir`
        );
        const geofences = response.data;
        
        // --- UPDATED: Process both circle and polygon geofences ---
        const options = geofences
          .filter(geofence => {
            if (!geofence.enabled) return false;
            if (geofence.geofence_type === 'circle' && geofence.center_lat && geofence.center_lon) {
              return true;
            }
            if (geofence.geofence_type === 'polygon' && geofence.vertices && geofence.vertices.length > 0) {
              return true;
            }
            return false;
          })
          .map(geofence => {
            let coords;
            if (geofence.geofence_type === 'polygon') {
              const firstVertex = geofence.vertices[0];
              coords = [parseFloat(firstVertex.lat), parseFloat(firstVertex.lon)];
            } else { // Handle circle
              coords = [parseFloat(geofence.center_lat), parseFloat(geofence.center_lon)];
            }
            return {
              value: geofence.id,
              label: geofence.name,
              coords: coords,
              geofence_id: geofence.id,
            };
          });

        setLocationOptions(options);
      } catch (error) {
        console.error("Error fetching geofence data:", error);
        toast.error("Failed to load geofence data. Please try again.");
      } finally {
        setIsLoadingLocations(false);
      }
    };
    fetchGeofences();
  }, []);

  const handleMouseDown = (e) => {
    if (!isSidebarVisible) return;
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    const startX = e.clientX;
    const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);
    const handleMouseMove = (e) => {
      const dx = e.clientX - startX;
      let newLeftWidth =
        ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
      setLeftWidth(Math.max(30, Math.min(42, newLeftWidth)));
    };
    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const toggleSidebar = () => {
    setIsSidebarVisible(!isSidebarVisible);
    setMapKey((prev) => prev + 1);
  };

  const handleWeighbridgeFileChange = async (e) => {
    const file = e.target.files[0];
    setWeighbridgeData((prev) => {
      const newData = { ...prev };
      if (file) {
        const ext = file.name
          .substring(file.name.lastIndexOf("."))
          .toLowerCase();
        if (allowedExtensions.includes(ext)) {
          newData.weighbridgeFile = file;
          newData.weighbridgeFileName = file.name;
          newData.weighbridgeFileError = "";
        } else {
          newData.weighbridgeFile = null;
          newData.weighbridgeFileName = "";
          newData.weighbridgeFileError =
            "Unsupported file type. Allowed: .jpeg, .jpg, .png, .pdf";
        }
      } else {
        newData.weighbridgeFile = null;
        newData.weighbridgeFileName = "";
        newData.weighbridgeFileError = "";
      }
      return newData;
    });
  };

  const handleWeighbridgeInputChange = (field, value) => {
    setWeighbridgeData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCalculateRoute = useCallback(async () => {
    if (!selectedSource || selectedDestinations.length === 0) {
      toast.error("Please select a source and at least one destination.");
      return;
    }
    setIsCalculating(true);
    setRouteCoordinates([]);
    setMarkers([]);
    setRouteDetails(null);

    let orderedWaypoints = [selectedSource];
    let remainingDestinations = [...selectedDestinations];
    let lastPoint = selectedSource;
    while (remainingDestinations.length > 0) {
      let nextDestination = null,
        minDistance = Infinity,
        nextIndex = -1;
      for (let i = 0; i < remainingDestinations.length; i++) {
        const dist = calculateDistance(
          lastPoint.coords,
          remainingDestinations[i].coords
        );
        if (dist < minDistance) {
          minDistance = dist;
          nextDestination = remainingDestinations[i];
          nextIndex = i;
        }
      }
      if (nextDestination) {
        orderedWaypoints.push(nextDestination);
        lastPoint = nextDestination;
        remainingDestinations.splice(nextIndex, 1);
      } else break;
    }
    const currentMarkers = orderedWaypoints.map((p, i) => ({
      position: p.coords,
      popup: i === 0 ? `Source: ${p.label}` : `Destination ${i}: ${p.label}`,
      type: i === 0 ? "source" : "destination",
      number: i > 0 ? i : null,
    }));
    setMarkers(currentMarkers);

    const coordsString = orderedWaypoints
      .map((p) => `${p.coords[1]},${p.coords[0]}`)
      .join(";");
    const url = `https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`;
    try {
      const response = await fetch(url);
      const data = await response.json();
      if (data.code !== "Ok")
        throw new Error(data.message || "Could not calculate route.");
      const route = data.routes[0];
      const coordinates = route.geometry.coordinates.map((c) => [c[1], c[0]]);
      setRouteCoordinates(coordinates);
      setRouteDetails({
        distance: route.distance,
        duration: route.duration,
        eta: new Date(Date.now() + route.duration * 1000),
      });
    } catch (error) {
      console.error("Error calculating route:", error);
      toast.error(
        `Failed to get route from API: ${error.message}. Displaying straight lines.`
      );
      setRouteCoordinates(orderedWaypoints.map((p) => p.coords));
      setRouteDetails(null);
    } finally {
      setIsCalculating(false);
      setMapKey((prev) => prev + 1);
    }
  }, [selectedSource, selectedDestinations]);

  const handleSaveTrip = async () => {
    if (!routeDetails) {
      toast.error("Please calculate a route before saving.");
      return;
    }
     if (!selectedVehicle) {
      toast.error("Please select a vehicle.");
      return;
    }

    // Calculate segment distances and durations
    const orderedWaypoints = [selectedSource, ...selectedDestinations];
    const destinationsPayload = [];
    let cumulativeDistance = 0;
    let cumulativeDuration = 0;
    const now = new Date();

    // Prepare weighbridge document
    let weighbridgeDocument = null;
    if (weighbridgeData.weighbridgeFile) {
      try {
        weighbridgeDocument = await fileToBase64(
          weighbridgeData.weighbridgeFile
        );
      } catch (error) {
        console.error("Error converting weighbridge file:", error);
        toast.error("Failed to process weighbridge document.");
        return;
      }
    }

    for (let i = 0; i < orderedWaypoints.length - 1; i++) {
      const source = orderedWaypoints[i];
      const destination = orderedWaypoints[i + 1];
      const segmentDistance = calculateDistance(
        source.coords,
        destination.coords
      );
      const segmentDuration = (segmentDistance / 60) * 3600; // Assume 60 km/h for duration
      cumulativeDistance += segmentDistance;
      cumulativeDuration += segmentDuration;

      const eta = new Date(now.getTime() + cumulativeDuration * 1000);

      destinationsPayload.push({
        source_location: source.label,
        sou_latlongs: `${source.coords[0]},${source.coords[1]}`,
        destination_location: destination.label,
        des_latlongs: `${destination.coords[0]},${destination.coords[1]}`,
        expected_time: formatDateTime(eta),
        expected_kms: Number(segmentDistance.toFixed(1)),
        estimated_time: new Date(segmentDuration * 1000)
          .toISOString()
          .slice(11, 19),
        status: "planned",
        role: "admin",
        user_id: 401,
        // --- UPDATED: Use dynamic vehicle data ---
        vehicle_id: selectedVehicle?.value || null,
        vehicle_no: selectedVehicle?.label || "",
        geofence_id: destination.geofence_id || null,
        geofence_reached_time: null,
        manual_close_location: null,
        manual_close_reason: null,
        client_name: customerName || "XYZ Construction",
        clint_id: 301,
        weighbridge_no: weighbridgeData.weighbridgeNo || null,
        weighbridge_start_datetime: weighbridgeData.weighbridgeDate
          ? formatDateTime(weighbridgeData.weighbridgeDate)
          : null,
        weighbridge_documents: weighbridgeDocument || null,
        previous_weight: weighbridgeData.previousWeight
          ? Number(weighbridgeData.previousWeight)
          : null,
        after_load_weight: weighbridgeData.afterLoadWeight
          ? Number(weighbridgeData.afterLoadWeight)
          : null,
      });
    }

    const tripData = {
      // --- UPDATED: Use dynamic vehicle data ---
      vehicle_id: selectedVehicle?.value || null,
      vehicle_no: selectedVehicle?.label || "",
      driver_id: 101,
      drivers_name: driverName || "",
      contact_number: driverPhone || "",
      drivers_count: 2,
      trip_created_time: formatDateTime(new Date()),
      expected_time: formatDateTime(routeDetails.eta),
      expected_kms: Number((routeDetails.distance / 1000).toFixed(1)),
      estimated_duration: new Date(routeDetails.duration * 1000)
        .toISOString()
        .slice(11, 19),
      sources_name: selectedSource?.label || "",
      source_count: 1,
      destinations_name: selectedDestinations.map((d) => d.label).join(", "),
      destination_count: selectedDestinations.length,
      products_name: productName || "",
      product_count: 100,
      product_weight: weighbridgeData.afterLoadWeight
        ? Number(weighbridgeData.afterLoadWeight)
        : null,
      weighbridge_no: weighbridgeData.weighbridgeNo || null,
      weighbridge_start_datetime: weighbridgeData.weighbridgeDate
        ? formatDateTime(weighbridgeData.weighbridgeDate)
        : null,
      weighbridge_end_datetime: null,
      weighbridge_documents: weighbridgeDocument || null,
      previous_weight: weighbridgeData.previousWeight
        ? Number(weighbridgeData.previousWeight)
        : null,
      after_load_weight: weighbridgeData.afterLoadWeight
        ? Number(weighbridgeData.afterLoadWeight)
        : null,
      clint_id: 301,
      client_name: customerName || "XYZ Construction",
      user_id: 401,
      customer_name: customerName || "Client Corp",
      destinations: destinationsPayload,
    };

    console.log("Saving Trip Data:", JSON.stringify(tripData, null, 2));

    try {
      const response = await axios.post(
        `${API_BASE_URL}/CreateTrip/`,
        tripData
      );
      toast.success("Trip has been saved successfully!", {
        autoClose: 1000,
        onClose: () => {
          window.location.reload();
        },
      });
    } catch (error) {
      console.error("Error saving trip:", error);
      toast.error("Failed to save trip. Please try again.");
    }
  };

  return (
    <div className="monitoring-container">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        closeOnClick
      />
      <div
        ref={containerRef}
        className="d-flex main-content-wrapper"
        style={{
          height: "calc(100vh - 60px)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {isSidebarVisible && (
          <div
            className="sidebar-container p-2"
            style={{
              width: `${leftWidth}%`,
              minWidth: "250px",
              transition: isResizing ? "none" : "width 0.2s ease-out",
              overflowY: "auto",
              backgroundColor: "#f8f9fa",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
                <strong className="mb-0">Trip Creation</strong>
                <Link to="/trip-details" className="text-decoration-none">
                  <i className="bx bx-file fs-5" title="Trip Details"></i>
                </Link>
            </div>

            <div className="accordion" id="tripAccordion">
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button
                    className="accordion-button fs-13"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#collapseTripDetails"
                    aria-expanded="true"
                  >
                    <i className="bx bxs-map me-2"></i> Trip & Route Details
                  </button>
                </h2>
                <div
                  id="collapseTripDetails"
                  className="accordion-collapse collapse show"
                  data-bs-parent="#tripAccordion"
                >
                  <div className="accordion-body fs-12">
                    <form>
                      <div className="row">
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">
                            Vehicle Number
                          </label>
                          {/* --- UPDATED: Vehicle Select uses API data --- */}
                          <Select
                            options={vehicleOptions}
                            value={selectedVehicle}
                            onChange={setSelectedVehicle}
                            styles={customStyles}
                            placeholder={isLoadingVehicles ? "Loading..." : "Select Vehicle"}
                            isDisabled={isLoadingVehicles}
                          />
                        </div>
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">Phone Number</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            maxLength={10}
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={driverPhone}
                            onChange={(e) => setDriverPhone(e.target.value)}
                          />
                        </div>
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">Driver Name</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={driverName}
                            pattern="[A-Za-z ]*"
                            onChange={(e) => {
                              const noNumbers = e.target.value.replace(
                                /[0-9]/g,
                                ""
                              );
                              setDriverName(noNumbers);
                            }}
                          />
                        </div>
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">
                            Customer Name
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                          />
                        </div>
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">Product Name</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                          />
                        </div>
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">
                            Select Source
                          </label>
                          <Select
                            options={locationOptions}
                            value={selectedSource}
                            onChange={setSelectedSource}
                            styles={customStyles}
                            placeholder={
                              isLoadingLocations
                                ? "Loading..."
                                : "Select Source"
                            }
                            isDisabled={isLoadingLocations}
                          />
                        </div>
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">
                            Select Destinations
                          </label>
                          <Select
                            options={locationOptions.filter(
                              (opt) => opt.value !== selectedSource?.value
                            )}
                            value={selectedDestinations}
                            onChange={setSelectedDestinations}
                            styles={customStyles}
                            placeholder={
                              isLoadingLocations
                                ? "Loading..."
                                : "Select Destinations"
                            }
                            isMulti
                            isDisabled={isLoadingLocations}
                          />
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button
                    className="accordion-button collapsed fs-13"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#collapseWeighbridgeDetails"
                    aria-expanded="false"
                  >
                    <i className="bx bxs-file me-2"></i> Weighbridge Details
                  </button>
                </h2>
                <div
                  id="collapseWeighbridgeDetails"
                  className="accordion-collapse collapse"
                  data-bs-parent="#tripAccordion"
                >
                  <div className="accordion-body fs-12">
                    <form>
                      <div className="row">
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">
                            Weighbridge No
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={weighbridgeData.weighbridgeNo || ""}
                            onChange={(e) =>
                              handleWeighbridgeInputChange(
                                "weighbridgeNo",
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">
                            Previous Weight
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={weighbridgeData.previousWeight || ""}
                            onChange={(e) =>
                              handleWeighbridgeInputChange(
                                "previousWeight",
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">
                            After Load Weight
                          </label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={weighbridgeData.afterLoadWeight || ""}
                            onChange={(e) =>
                              handleWeighbridgeInputChange(
                                "afterLoadWeight",
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="col-sm-12 col-md-6 mb-2">
                          <label className="col-form-label">
                            Weighbridge Date
                          </label>
                          <input
                            type="datetime-local"
                            className="form-control form-control-sm w-100"
                            value={
                              weighbridgeData.weighbridgeDate
                                ? formatDateTime(
                                    new Date(weighbridgeData.weighbridgeDate)
                                  ).slice(0, 16)
                                : ""
                            }
                            onChange={(e) =>
                              handleWeighbridgeInputChange(
                                "weighbridgeDate",
                                new Date(
                                  new Date(e.target.value).toLocaleString(
                                    "en-US",
                                    { timeZone: "Asia/Kolkata" }
                                  )
                                )
                              )
                            }
                          />
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
            <div className="d-flex gap-3 mt-3">
              <button
                className="btn btn-primary btn-sm w-100"
                onClick={handleCalculateRoute}
                disabled={isCalculating || isLoadingLocations || isLoadingVehicles}
              >
                {isCalculating ? "Calculating..." : "Calculate Route"}
              </button>
              <button
                className="btn btn-success btn-sm w-100"
                onClick={handleSaveTrip}
                disabled={!routeDetails || isCalculating || isLoadingLocations || isLoadingVehicles}
              >
                Save Trip
              </button>
            </div>
          </div>
        )}
        {isSidebarVisible && (
          <div
            className="resizer-line"
            onMouseDown={handleMouseDown}
            style={{ cursor: "col-resize" }}
          />
        )}
        <div
          className="right-content-container"
          style={{
            width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            transition: isResizing ? "none" : "width 0.2s ease-out",
          }}
        >
          <div
            className="map-container"
            style={{ flex: 1, width: "100%", position: "relative" }}
          >
            <MapContainer
              key={`map-${mapKey}`}
              center={selectedSource?.coords || [28.6139, 77.209]}
              zoom={selectedSource || selectedDestinations.length > 0 ? 7 : 5}
              style={{ height: "100%", width: "100%", zIndex: 1 }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
              />
              <MapWithResize isSidebarVisible={isSidebarVisible} />
              {markers.map((marker, index) => (
                <Marker
                  key={index}
                  position={marker.position}
                  icon={createCustomIcon(marker.type, marker.number)}
                >
                  <Popup>{marker.popup}</Popup>
                </Marker>
              ))}
              {routeCoordinates.length > 1 && (
                <Polyline
                  positions={routeCoordinates}
                  color="blue"
                  weight={5}
                  opacity={0.7}
                />
              )}
            </MapContainer>
          </div>
          {routeDetails && (
            <div
              className="p-2 d-flex justify-content-around align-items-center"
              style={{
                height: "90px",
                backgroundColor: "#fff",
                borderTop: "1px solid #dee2e6",
              }}
            >
              <div className="text-center">
                <h6 className="mb-1 text-muted small">Total Distance</h6>
                <p className="h5 mb-0 fw-bold">
                  {formatDistance(routeDetails.distance)}
                </p>
              </div>
              <div className="text-center">
                <h6 className="mb-1 text-muted small">Total Duration</h6>
                <p className="h5 mb-0 fw-bold">
                  {formatDuration(routeDetails.duration)}
                </p>
              </div>
              <div className="text-center">
                <h6 className="mb-1 text-muted small">
                  Estimated Arrival (IST)
                </h6>
                <p className="h5 mb-0 fw-bold">
                  {formatDateTime(routeDetails.eta)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer
        onToggleSidebar={toggleSidebar}
        isSidebarVisible={isSidebarVisible}
      />
    </div>
  );
};

export default TripCreation;