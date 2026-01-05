//*   01 nov 2025

// import React, { useRef, useState, useEffect } from "react";
// import "../styles/Messages.css";
// import Footer from "../Components/Footer";
// import MapComponent from "../Pages/MapComponent";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import Select from "react-select";
// import { CSVLink } from "react-csv";
// import api from "../Apicalling/api";
// import LoaderGif from "../assets/images/loading.gif";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// // --- API Constants (Base URL Only) ---
// const MESSAGES_API_BASE = "http://184.168.124.219:8005/get-client-messages";

// // Performance & Map Constants
// const MAX_ROUTE_POINTS = 1000;
// const MAX_MARKERS = 500;
// const CORRIDOR_RADIUS_METERS = 25;
// const OSRM_SAMPLE_LIMIT = 100;
// const UNIT_BY_TYPE = { Yesterday: "days", Week: "weeks", Month: "months" };

// const Messages = () => {
//   const [loading, setLoading] = useState(false);
//   const [pageLoading, setPageLoading] = useState(false);
//   const [isVehicleLoading, setIsVehicleLoading] = useState(true);
//   const containerRef = useRef(null);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeType, setActiveType] = useState("Today");
//   const [mapKey, setMapKey] = useState(0);
//   const [timeValue, setTimeValue] = useState(1);
//   const [timeUnit, setTimeUnit] = useState("days");
//   const [startDate, setStartDate] = useState(() => {
//     const d = new Date();
//     d.setHours(0, 0, 0, 0);
//     return d;
//   });
//   const [endDate, setEndDate] = useState(() => {
//     const d = new Date();
//     d.setHours(23, 59, 59, 999);
//     return d;
//   });
//   const [selectedUnit, setSelectedUnit] = useState("");
//   const [showTrackData, setShowTrackData] = useState(false);
//   const [messagesData, setMessagesData] = useState([]);
//   const [allMessages, setAllMessages] = useState([]);
//   const [routeCoordinates, setRouteCoordinates] = useState([]);
//   const [statistics, setStatistics] = useState({
//     totalMessages: 0,
//     totalTime: "00:00:00",
//     mileage: "0 km",
//     averageSpeed: "0 km/h",
//     maxSpeed: "0 km/h",
//   });
//   const [error, setError] = useState("");
//   const [invalidCount, setInvalidCount] = useState(0);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalMessages, setTotalMessages] = useState(0);
//   const [exportData, setExportData] = useState([]);
//   const [unitOptions, setUnitOptions] = useState([
//     { value: "", label: "Select Vehicle" },
//   ]);
//   const [sortConfig, setSortConfig] = useState({
//     key: "s_no",
//     direction: "asc",
//   });
//   const rowsPerPage = 10;

//   // State for API Token
//   const [apiToken, setApiToken] = useState("");
//   console.log(apiToken)

//   const customStyles = {
//     control: (p) => ({
//       ...p,
//       minHeight: "30px",
//       height: "30px",
//       fontSize: "12px",
//     }),
//     valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//     indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//     dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
//     option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
//     menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
//     menuList: (p) => ({
//       ...p,
//       maxHeight: 120,
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//   };

//   const sortData = (data, key, direction) => {
//     return [...data].sort((a, b) => {
//       const aValue = a[key] || "";
//       const bValue = b[key] || "";
//       if (key === "s_no" || key === "speed") {
//         return direction === "asc"
//           ? (parseFloat(aValue) || 0) - (parseFloat(bValue) || 0)
//           : (parseFloat(bValue) || 0) - (parseFloat(aValue) || 0);
//       }
//       if (key === "time") {
//         return direction === "asc"
//           ? (new Date(aValue).getTime() || 0) -
//               (new Date(bValue).getTime() || 0)
//           : (new Date(bValue).getTime() || 0) -
//               (new Date(aValue).getTime() || 0);
//       }
//       return direction === "asc"
//         ? String(aValue).localeCompare(String(bValue))
//         : String(bValue).localeCompare(String(aValue));
//     });
//   };

//   const handleSort = (key) => {
//     setSortConfig((prev) => ({
//       key,
//       direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
//     }));
//   };

//   useEffect(() => {
//     setMessagesData((prev) =>
//       sortData(prev, sortConfig.key, sortConfig.direction)
//     );
//   }, [sortConfig]);

//   useEffect(() => {
//     const initialize = async () => {
//       setIsVehicleLoading(true);
//       setError("");

//       const userData = JSON.parse(localStorage.getItem("userData"));
//       const token = userData?.api_token;

//       if (token) {
//         setApiToken(token);
//       }
//       // else {
//       //   toast.error("API Token not found. Please log in again.");
//       //   setError("Authentication token is missing.");
//       //   setIsVehicleLoading(false);
//       //   return;
//       // }

//       try {
//         const response = await api.get("/vehicle/list");
//         if (
//           response.data.status === "success" &&
//           Array.isArray(response.data.data)
//         ) {
//           const options = response.data.data.map((vehicle) => ({
//             value: vehicle.vehicleNo,
//             label: vehicle.vehicleNo,
//           }));
//           setUnitOptions([{ value: "", label: "Select Vehicle" }, ...options]);
//         } else {
//           throw new Error("Invalid data format from vehicle API.");
//         }
//       } catch (err) {
//         console.error("Failed to fetch vehicles:", err);
//         setError(`Failed to load vehicles: ${err.message}`);
//       } finally {
//         setIsVehicleLoading(false);
//       }
//     };
//     initialize();
//   }, []);

//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);
//     document.body.style.cursor = "col-resize";
//     document.body.style.userSelect = "none";
//     const container = containerRef.current;
//     const startX = e.clientX;
//     const containerWidth = container.offsetWidth;
//     const startWidth = containerWidth * (leftWidth / 100);
//     const handleMouseMove = (e) => {
//       const dx = e.clientX - startX;
//       let newLeftWidth = ((startWidth + dx) / containerWidth) * 100;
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

//   const formatDate = (date) =>
//     date.toISOString().slice(0, 19).replace("T", " ");

//   const decimate = (arr, max) => {
//     if (!Array.isArray(arr) || arr.length <= max) return arr || [];
//     const step = Math.ceil(arr.length / max);
//     const out = [];
//     for (let i = 0; i < arr.length; i += step) out.push(arr[i]);
//     if (out[out.length - 1] !== arr[arr.length - 1])
//       out.push(arr[arr.length - 1]);
//     return out;
//   };

//   const matchRouteWithCorridor = async (
//     latLngs,
//     radiusMeters = CORRIDOR_RADIUS_METERS
//   ) => {
//     if (!latLngs || latLngs.length < 2) return latLngs || [];
//     const sample = decimate(latLngs, OSRM_SAMPLE_LIMIT);
//     const coordsParam = sample.map(([lat, lng]) => `${lng},${lat}`).join(";");
//     const radiuses = new Array(sample.length).fill(radiusMeters).join(";");
//     const url = `https://router.project-osrm.org/match/v1/driving/${coordsParam}?geometries=geojson&overview=full&tidy=true&radiuses=${radiuses}`;

//     const res = await fetch(url);
//     if (!res.ok) throw new Error(`OSRM match failed: ${res.statusText}`);
//     const json = await res.json();
//     if (
//       json.code !== "Ok" ||
//       !Array.isArray(json.matchings) ||
//       json.matchings.length === 0
//     ) {
//       throw new Error("OSRM no matchings");
//     }
//     const best = json.matchings.reduce(
//       (acc, m) => (m.confidence > (acc?.confidence || 0) ? m : acc),
//       null
//     );
//     const roadCoords = best.geometry.coordinates || [];
//     return roadCoords.map(([lng, lat]) => [lat, lng]);
//   };

//   const computeRange = (type, start, end, value, unit) => {
//     const clampVal = Math.max(1, Number(value) || 1);
//     let from = new Date(start);
//     let to = new Date(end);

//     switch (type) {
//       case "Yesterday":
//       case "Week":
//       case "Month": {
//         to = new Date();
//         to.setHours(23, 59, 59, 999);
//         from = new Date(to);
//         if (unit === "weeks") from.setDate(to.getDate() - clampVal * 7);
//         else if (unit === "months") from.setMonth(to.getMonth() - clampVal);
//         else from.setDate(to.getDate() - clampVal);
//         from.setHours(0, 0, 0, 0);
//         break;
//       }
//       case "Today":
//       case "Period":
//       default: {
//         from = new Date(start);
//         to = new Date(end);
//         break;
//       }
//     }
//     return { from, to };
//   };

//   const fetchTotalsAndMap = async (from, to) => {
//     // if (!apiToken) return toast.error("API Token is missing.");
//     setLoading(true);
//     setError("");
//     setInvalidCount(0);
//     try {
//       const totalsPayload = {
//         vehicle_no: selectedUnit,
//         from_datetime: formatDate(from),
//         to_datetime: formatDate(to),
//         limit: 0,
//         page: 1,
//       };
//       const headers = {
//         "Content-Type": "application/json",
//         "X-Token-ID": apiToken,
//       };

//       const totalsRes = await fetch(MESSAGES_API_BASE, {
//         method: "POST",
//         headers,
//         body: JSON.stringify(totalsPayload),
//       });
//       if (!totalsRes.ok)
//         throw new Error(`Totals API error: ${totalsRes.statusText}`);
//       const totalsResult = await totalsRes.json();
//       if (totalsResult.Response !== "200")
//         throw new Error(totalsResult.Message || "Failed to fetch totals");

//       const totalsData = Array.isArray(totalsResult.data)
//         ? totalsResult.data
//         : [];
//       const totalsCount =
//         Number(totalsResult.total_count ?? totalsData.length) || 0;
//       const totalsPages = Math.max(1, Math.ceil(totalsCount / rowsPerPage));

//       const validTotals = totalsData.filter((msg) => {
//         const lat = parseFloat(msg.latitude);
//         const lon = parseFloat(msg.longitude);
//         return (
//           !isNaN(lat) &&
//           !isNaN(lon) &&
//           lat >= -90 &&
//           lat <= 90 &&
//           lon >= -180 &&
//           lon <= 180
//         );
//       });
//       const route = validTotals.map((msg) => [
//         parseFloat(msg.latitude),
//         parseFloat(msg.longitude),
//       ]);
//       let matchedRoute = route;
//       try {
//         matchedRoute = await matchRouteWithCorridor(
//           route,
//           CORRIDOR_RADIUS_METERS
//         );
//       } catch {
//         /* ignore */
//       }
//       setRouteCoordinates(decimate(matchedRoute, MAX_ROUTE_POINTS));

//       const allMsgsForMap = validTotals.map((msg, index) => ({
//         s_no: index + 1,
//         vehicle_no: msg.vehicle_no || "N/A",
//         trip: msg.trip || "N/A",
//         time: msg.msg_timestamp
//           ? new Date(msg.msg_timestamp).toLocaleString()
//           : "N/A",
//         latitude: msg.latitude || "N/A",
//         longitude: msg.longitude || "N/A",
//         speed: msg.speed ? parseInt(msg.speed, 10) : 0,
//         ignition: msg.ignition === 1 ? "On" : "Off",
//         angle: msg.direction || 0,
//         coordinates: [
//           parseFloat(msg.latitude) || null,
//           parseFloat(msg.longitude) || null,
//         ],
//       }));
//       setAllMessages(decimate(allMsgsForMap, MAX_MARKERS));
//       setInvalidCount(totalsData.length - validTotals.length);

//       const durationHours = totalsResult.total_duration_hours || 0;
//       const hours = Math.floor(durationHours);
//       const minutes = Math.floor((durationHours - hours) * 60);
//       const seconds = Math.round(((durationHours - hours) * 60 - minutes) * 60);

//       setStatistics({
//         totalMessages: totalsCount,
//         totalTime: `${String(hours).padStart(2, "0")}:${String(
//           minutes
//         ).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
//         mileage: `${(totalsResult.total_distance_km || 0).toFixed(1)} km`,
//         averageSpeed: `${(totalsResult.average_speed_kmh || 0).toFixed(
//           1
//         )} km/h`,
//         maxSpeed: `${Math.max(
//           0,
//           ...totalsData.map((m) => parseInt(m.speed, 10) || 0)
//         )} km/h`,
//       });
//       setExportData(
//         totalsData.map((msg, index) => ({
//           "S.No": index + 1,
//           "Vehicle No": msg.vehicle_no || "",
//           "Trip Id": msg.trip || "",
//           "Msg Time": msg.msg_timestamp || "",
//           Latitude: msg.latitude || "",
//           Longitude: msg.longitude || "",
//           Speed: `${parseInt(msg.speed, 10) || 0} km/h`,
//           Ignition: msg.ignition === 1 ? "On" : "Off",
//           Angle: msg.direction || "",
//         }))
//       );
//       setTotalMessages(totalsCount);
//       setTotalPages(totalsPages);
//       setShowTrackData(true);
//       if (totalsCount === 0)
//         setError("No messages found for the selected criteria.");
//     } catch (err) {
//       setError(`Error fetching totals/map: ${err.message}`);
//       setShowTrackData(false);
//       setAllMessages([]);
//       setRouteCoordinates([]);
//       setStatistics({
//         totalMessages: 0,
//         totalTime: "00:00:00",
//         mileage: "0 km",
//         averageSpeed: "0 km/h",
//         maxSpeed: "0 km/h",
//       });
//       setTotalMessages(0);
//       setTotalPages(1);
//       setExportData([]);
//       setInvalidCount(0);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchPageData = async (page = 1, from, to) => {
//     if (!selectedUnit) {
//       setError("Please select a vehicle to proceed.");
//       return;
//     }
//     if (!apiToken) return toast.error("API Token is missing.");
//     setPageLoading(true);
//     setError("");
//     try {
//       const pagePayload = {
//         vehicle_no: selectedUnit,
//         from_datetime: formatDate(from),
//         to_datetime: formatDate(to),
//         limit: rowsPerPage,
//         page,
//         page_no: page,
//         per_page: rowsPerPage,
//         offset: (page - 1) * rowsPerPage,
//       };
//       const headers = {
//         "Content-Type": "application/json",
//         "X-Token-ID": apiToken,
//       };

//       const pageRes = await fetch(MESSAGES_API_BASE, {
//         method: "POST",
//         headers,
//         body: JSON.stringify(pagePayload),
//       });
//       if (!pageRes.ok) throw new Error(`Page API error: ${pageRes.statusText}`);
//       const pageResult = await pageRes.json();
//       if (pageResult.Response !== "200")
//         throw new Error(pageResult.Message || "Failed to fetch page data");

//       const pageDataRaw = Array.isArray(pageResult.data) ? pageResult.data : [];
//       const pageData = pageDataRaw.slice(0, rowsPerPage);
//       const paginatedMessages = pageData.map((msg, index) => ({
//         s_no: (page - 1) * rowsPerPage + index + 1,
//         vehicle_no: msg.vehicle_no || "N/A",
//         trip: msg.trip || "N/A",
//         time: msg.msg_timestamp
//           ? new Date(msg.msg_timestamp).toLocaleString()
//           : "N/A",
//         latitude: msg.latitude || "N/A",
//         longitude: msg.longitude || "N/A",
//         speed: msg.speed ? parseInt(msg.speed, 10) : 0,
//         ignition: msg.ignition === 1 ? "On" : "Off",
//         angle: msg.direction || 0,
//         coordinates: [
//           parseFloat(msg.latitude) || null,
//           parseFloat(msg.longitude) || null,
//         ],
//       }));
//       setMessagesData((prev) =>
//         sortData(paginatedMessages, sortConfig.key, sortConfig.direction)
//       );
//       setCurrentPage(page);
//     } catch (err) {
//       setError(`Error fetching page: ${err.message}`);
//       setMessagesData([]);
//     } finally {
//       setPageLoading(false);
//     }
//   };

//   const handleExecute = async () => {
//     const { from, to } = computeRange(
//       activeType,
//       startDate,
//       endDate,
//       timeValue,
//       timeUnit
//     );
//     if (to <= from) {
//       setError("End date must be after start date");
//       return;
//     }
//     setCurrentPage(1);
//     await fetchTotalsAndMap(from, to);
//     await fetchPageData(1, from, to);
//   };

//   const handleClear = () => {
//     setSelectedUnit("");
//     setActiveType("Today");
//     const from = new Date();
//     from.setHours(0, 0, 0, 0);
//     const to = new Date();
//     to.setHours(23, 59, 59, 999);
//     setStartDate(from);
//     setEndDate(to);
//     setShowTrackData(false);
//     setMessagesData([]);
//     setAllMessages([]);
//     setRouteCoordinates([]);
//     setStatistics({
//       totalMessages: 0,
//       totalTime: "00:00:00",
//       mileage: "0 km",
//       averageSpeed: "0 km/h",
//       maxSpeed: "0 km/h",
//     });
//     setTotalMessages(0);
//     setTotalPages(1);
//     setCurrentPage(1);
//     setExportData([]);
//     setError("");
//     setInvalidCount(0);
//     setSortConfig({ key: "s_no", direction: "asc" });
//   };

//   const handleTypeChange = (type) => {
//     setActiveType(type);
//     if (type === "Today") {
//       const d = new Date();
//       const todayStart = new Date(
//         d.getFullYear(),
//         d.getMonth(),
//         d.getDate(),
//         0,
//         0,
//         0,
//         0
//       );
//       const todayEnd = new Date(
//         d.getFullYear(),
//         d.getMonth(),
//         d.getDate(),
//         23,
//         59,
//         59,
//         999
//       );
//       setStartDate(todayStart);
//       setEndDate(todayEnd);
//     } else if (UNIT_BY_TYPE[type]) {
//       setTimeUnit(UNIT_BY_TYPE[type]);
//       if (!timeValue || timeValue < 1) setTimeValue(1);
//     }
//   };

//   useEffect(() => {
//     if (["Yesterday", "Week", "Month"].includes(activeType)) {
//       const { from, to } = computeRange(
//         activeType,
//         startDate,
//         endDate,
//         timeValue,
//         timeUnit
//       );
//       setStartDate(from);
//       setEndDate(to);
//     }
//   }, [timeValue, timeUnit, activeType]);

//   const handlePageChange = (newPage) => {
//     if (loading || pageLoading) return;
//     if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
//       const { from, to } = computeRange(
//         activeType,
//         startDate,
//         endDate,
//         timeValue,
//         timeUnit
//       );
//       fetchPageData(newPage, from, to);
//     }
//   };

//   const renderPageNumbers = () => {
//     const pages = [];
//     const pageNeighbours = 1;
//     const totalNumbers = pageNeighbours * 2 + 5;
//     if (totalPages <= totalNumbers) {
//       for (let i = 1; i <= totalPages; i++) pages.push(i);
//     } else {
//       const leftBound = currentPage - pageNeighbours;
//       const rightBound = currentPage + pageNeighbours;
//       const hasLeftSpill = leftBound > 2;
//       const hasRightSpill = rightBound < totalPages - 1;
//       pages.push(1);
//       if (hasLeftSpill) pages.push("...");
//       const startPage = hasLeftSpill ? leftBound : 2;
//       const endPage = hasRightSpill ? rightBound : totalPages - 1;
//       for (let i = startPage; i <= endPage; i++) pages.push(i);
//       if (hasRightSpill) pages.push("...");
//       pages.push(totalPages);
//     }
//     return pages.map((page, index) => {
//       if (page === "...")
//         return (
//           <span key={`dots-${index}`} className="mx-1 align-self-center">
//             ...
//           </span>
//         );
//       return (
//         <button
//           key={page}
//           className={`btn btn-sm ${
//             currentPage === page ? "btn-primary" : "btn-outline-secondary"
//           }`}
//           onClick={() => handlePageChange(page)}
//         >
//           {page}
//         </button>
//       );
//     });
//   };

//   return (
//     <div className="monitoring-container mb-5">
//       <ToastContainer position="top-right" autoClose={3000} />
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
//             className="sidebar-container p-3"
//             style={{
//               width: `${leftWidth}%`,
//               minWidth: "300px",
//               transition: isResizing ? "none" : "width 0.2s ease-out",
//               overflowY: "auto",
//               backgroundColor: "#f8f9fa",
//               borderRight: "1px solid #dee2e6",
//             }}
//           >
//             <div className="mb-3 row align-items-center">
//               <label className="col-sm-3 col-form-label fw-bold">
//                 Vehicle:
//               </label>
//               <div className="col-sm-9">
//                 <Select
//                   options={unitOptions}
//                   value={unitOptions.find((o) => o.value === selectedUnit)}
//                   onChange={(opt) => setSelectedUnit(opt ? opt.value : "")}
//                   styles={customStyles}
//                   isSearchable
//                   isLoading={isVehicleLoading}
//                   placeholder={
//                     isVehicleLoading ? "Loading..." : "Select Vehicle"
//                   }
//                   isDisabled={isVehicleLoading}
//                 />
//               </div>
//             </div>
//             <div className="mb-3 row align-items-center">
//               <div className="btn-group btn-sm w-100" role="group">
//                 {["Today", "Yesterday", "Week", "Month", "Period"].map(
//                   (label) => (
//                     <button
//                       key={label}
//                       type="button"
//                       className={`btn btn-sm w-100 ${
//                         activeType === label
//                           ? "btn-primary"
//                           : "btn-outline-secondary"
//                       }`}
//                       onClick={() => handleTypeChange(label)}
//                     >
//                       {label}
//                     </button>
//                   )
//                 )}
//               </div>
//             </div>
//             {["Today", "Period"].includes(activeType) && (
//               <div className="mb-3">
//                 <div className="row">
//                   <label className="col-sm-3 col-form-label fw-bold">
//                     From:
//                   </label>
//                   <div className="col-sm-9">
//                     <DatePicker
//                       selected={startDate}
//                       onChange={(date) => setStartDate(date || new Date())}
//                       showTimeSelect
//                       dateFormat="yyyy-MM-dd HH:mm"
//                       className="form-control form-control-sm"
//                       timeFormat="HH:mm"
//                     />
//                   </div>
//                 </div>
//                 <div className="row mt-2">
//                   <label className="col-sm-3 col-form-label fw-bold">To:</label>
//                   <div className="col-sm-9">
//                     <DatePicker
//                       selected={endDate}
//                       onChange={(date) => setEndDate(date || new Date())}
//                       showTimeSelect
//                       dateFormat="yyyy-MM-dd HH:mm"
//                       className="form-control form-control-sm"
//                       timeFormat="HH:mm"
//                     />
//                   </div>
//                 </div>
//               </div>
//             )}
//             {(activeType === "Yesterday" ||
//               activeType === "Week" ||
//               activeType === "Month") && (
//               <div className="mb-3">
//                 <div className="row">
//                   <label className="col-sm-3 col-form-label fw-bold">
//                     For previous:
//                   </label>
//                   <div className="col-sm-9 d-flex align-items-center">
//                     <input
//                       type="number"
//                       className="form-control form-control-sm"
//                       value={timeValue}
//                       onChange={(e) =>
//                         setTimeValue(Math.max(1, parseInt(e.target.value) || 1))
//                       }
//                       min="1"
//                       style={{ width: "30%" }}
//                     />
//                     <select
//                       className="form-select form-select-sm ms-2"
//                       style={{ width: "70%" }}
//                       value={timeUnit}
//                       onChange={(e) => setTimeUnit(e.target.value)}
//                     >
//                       <option
//                         value="days"
//                         disabled={activeType !== "Yesterday"}
//                       >
//                         days
//                       </option>
//                       <option value="weeks" disabled={activeType !== "Week"}>
//                         weeks
//                       </option>
//                       <option value="months" disabled={activeType !== "Month"}>
//                         months
//                       </option>
//                     </select>
//                   </div>
//                 </div>
//               </div>
//             )}
//             <div className="d-flex justify-content-end gap-2 mt-3">
//               <button
//                 className="btn btn-outline-secondary btn-sm"
//                 onClick={handleClear}
//               >
//                 Clear
//               </button>
//               <button
//                 className="btn btn-primary btn-sm"
//                 onClick={handleExecute}
//                 disabled={loading || isVehicleLoading || !selectedUnit}
//               >
//                 {loading ? "Executing..." : "Execute"}
//               </button>
//             </div>
//             <div>
//               {loading ? (
//                 <div
//                   className="d-flex justify-content-center align-items-center"
//                   style={{ height: "30vh" }}
//                 >
//                   <div className="text-center">
//                     <div className="spinner-border text-primary" role="status">
//                       <span className="visually-hidden">Loading...</span>
//                     </div>
//                   </div>
//                 </div>
//               ) : (
//                 showTrackData && (
//                   <div className="mt-3">
//                     <h6 className="fw-bold mb-2">Statistics</h6>
//                     <div className="table-responsive">
//                       <table className="table table-sm table-bordered table-striped">
//                         <tbody>
//                           <tr>
//                             <th>Total Messages</th>
//                             <td>{statistics.totalMessages}</td>
//                           </tr>
//                           <tr>
//                             <th>Total Time</th>
//                             <td>{statistics.totalTime}</td>
//                           </tr>
//                           <tr>
//                             <th>Mileage</th>
//                             <td>{statistics.mileage}</td>
//                           </tr>
//                           <tr>
//                             <th>Average Speed</th>
//                             <td>{statistics.averageSpeed}</td>
//                           </tr>
//                           <tr>
//                             <th>Maximum Speed</th>
//                             <td>{statistics.maxSpeed}</td>
//                           </tr>
//                         </tbody>
//                       </table>
//                     </div>
//                   </div>
//                 )
//               )}
//             </div>
//             {error && (
//               <div className="text-danger mt-2" style={{ fontSize: "0.8rem" }}>
//                 {error}
//               </div>
//             )}
//             {invalidCount > 0 && (
//               <div className="text-warning mt-2" style={{ fontSize: "0.8rem" }}>
//                 {invalidCount} messages have invalid location data.
//               </div>
//             )}
//           </div>
//         )}
//         {isSidebarVisible && (
//           <div
//             className="resizer-line"
//             onMouseDown={handleMouseDown}
//             style={{
//               cursor: "col-resize",
//               width: "5px",
//               backgroundColor: "#dee2e6",
//             }}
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
//             style={{
//               height: showTrackData ? "60%" : "100%",
//               width: "100%",
//               transition: "height 0.3s ease",
//               borderBottom: showTrackData ? "1px solid #dee2e6" : "none",
//             }}
//           >
//             <MapComponent
//               key={mapKey}
//               isSidebarVisible={isSidebarVisible}
//               routeCoordinates={routeCoordinates}
//               allMessages={allMessages}
//             />
//           </div>
//           {showTrackData && (
//             <div
//               className="track-data-container mb-2"
//               style={{
//                 height: "40%",
//                 backgroundColor: "#fff",
//                 padding: "15px",
//                 overflowY: "auto",
//                 borderTop: "1px solid #dee2e6",
//               }}
//             >
//               <div className="d-flex justify-content-between">
//                 <div>
//                   <h6 className="mb-3 fw-bold">
//                     Messages{" "}
//                     <span className="text-danger fs-15">({totalMessages})</span>
//                   </h6>
//                 </div>
//                 <div>
//                   <CSVLink
//                     data={exportData}
//                     filename={`vehicle_${selectedUnit}_messages.csv`}
//                     className="btn btn-outline-secondary btn-sm"
//                     disabled={exportData.length === 0}
//                   >
//                     CSV
//                   </CSVLink>
//                 </div>
//               </div>
//               {loading || (pageLoading && messagesData.length === 0) ? (
//                 <p className="d-flex justify-content-center align-items-center">
//                   <img
//                     src={LoaderGif}
//                     alt="Loading..."
//                     style={{ height: 40 }}
//                   />
//                 </p>
//               ) : messagesData.length > 0 ? (
//                 <>
//                   <div className="table-responsive mb-0">
//                     <table className="table table-sm table-bordered table-hover table-striped">
//                       <thead className="table-dark">
//                         <tr>
//                           <th
//                             style={{ cursor: "pointer" }}
//                             onClick={() => handleSort("s_no")}
//                           >
//                             {" "}
//                             S.No{" "}
//                             {sortConfig.key === "s_no" &&
//                               (sortConfig.direction === "asc" ? "↑" : "↓")}
//                           </th>
//                           <th
//                             style={{ cursor: "pointer" }}
//                             onClick={() => handleSort("vehicle_no")}
//                           >
//                             {" "}
//                             Vehicle No{" "}
//                             {sortConfig.key === "vehicle_no" &&
//                               (sortConfig.direction === "asc" ? "↑" : "↓")}
//                           </th>
//                           <th
//                             style={{ cursor: "pointer" }}
//                             onClick={() => handleSort("trip")}
//                           >
//                             {" "}
//                             Trip Id{" "}
//                             {sortConfig.key === "trip" &&
//                               (sortConfig.direction === "asc" ? "↑" : "↓")}
//                           </th>
//                           <th
//                             style={{ cursor: "pointer" }}
//                             onClick={() => handleSort("time")}
//                           >
//                             {" "}
//                             Msg Time{" "}
//                             {sortConfig.key === "time" &&
//                               (sortConfig.direction === "asc" ? "↑" : "↓")}
//                           </th>
//                           <th
//                             style={{ cursor: "pointer" }}
//                             onClick={() => handleSort("latitude")}
//                           >
//                             {" "}
//                             Lat{" "}
//                             {sortConfig.key === "latitude" &&
//                               (sortConfig.direction === "asc" ? "↑" : "↓")}
//                           </th>
//                           <th
//                             style={{ cursor: "pointer" }}
//                             onClick={() => handleSort("longitude")}
//                           >
//                             {" "}
//                             Long{" "}
//                             {sortConfig.key === "longitude" &&
//                               (sortConfig.direction === "asc" ? "↑" : "↓")}
//                           </th>
//                           <th
//                             style={{ cursor: "pointer" }}
//                             onClick={() => handleSort("speed")}
//                           >
//                             {" "}
//                             Speed (km/h){" "}
//                             {sortConfig.key === "speed" &&
//                               (sortConfig.direction === "asc" ? "↑" : "↓")}
//                           </th>
//                           <th
//                             style={{ cursor: "pointer" }}
//                             onClick={() => handleSort("ignition")}
//                           >
//                             {" "}
//                             Ignition{" "}
//                             {sortConfig.key === "ignition" &&
//                               (sortConfig.direction === "asc" ? "↑" : "↓")}
//                           </th>
//                           <th
//                             style={{ cursor: "pointer" }}
//                             onClick={() => handleSort("angle")}
//                           >
//                             {" "}
//                             Angle{" "}
//                             {sortConfig.key === "angle" &&
//                               (sortConfig.direction === "asc" ? "↑" : "↓")}
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {messagesData.map((row) => (
//                           <tr key={row.s_no}>
//                             <td>{row.s_no}</td>
//                             <td>{row.vehicle_no}</td>
//                             <td>{row.trip}</td>
//                             <td>{row.time}</td>
//                             <td>{row.latitude}</td>
//                             <td>{row.longitude}</td>
//                             <td>{row.speed}</td>
//                             <td className="text-center">
//                               <i
//                                 className={`bx bx-power-off fw-bold ${
//                                   row.ignition === "On"
//                                     ? "text-success"
//                                     : "text-danger"
//                                 }`}
//                                 title={row.ignition}
//                                 style={{ fontSize: "1rem" }}
//                               ></i>
//                             </td>
//                             <td>{row.angle}</td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                   <div className="d-flex justify-content-between align-items-center fs-13 mt-2">
//                     <div>
//                       Page {currentPage} of {totalPages}
//                     </div>
//                     {totalPages > 1 && (
//                       <div className="d-flex align-items-center gap-1">
//                         <button
//                           className="btn btn-sm btn-outline-secondary"
//                           onClick={() => handlePageChange(1)}
//                           disabled={currentPage === 1}
//                           title="First"
//                         >
//                           <i
//                             className="bx bx-chevrons-left"
//                             style={{ fontSize: "1.2rem" }}
//                           ></i>
//                         </button>
//                         <button
//                           className="btn btn-sm btn-outline-secondary"
//                           onClick={() => handlePageChange(currentPage - 1)}
//                           disabled={currentPage === 1}
//                           title="Previous"
//                         >
//                           <i
//                             className="bx bx-chevron-left"
//                             style={{ fontSize: "1.2rem" }}
//                           ></i>
//                         </button>
//                         {renderPageNumbers()}
//                         <button
//                           className="btn btn-sm btn-outline-secondary"
//                           onClick={() => handlePageChange(currentPage + 1)}
//                           disabled={currentPage === totalPages}
//                           title="Next"
//                         >
//                           <i
//                             className="bx bx-chevron-right"
//                             style={{ fontSize: "1.2rem" }}
//                           ></i>
//                         </button>
//                         <button
//                           className="btn btn-sm btn-outline-secondary"
//                           onClick={() => handlePageChange(totalPages)}
//                           disabled={currentPage === totalPages}
//                           title="Last"
//                         >
//                           <i
//                             className="bx bx-chevrons-right"
//                             style={{ fontSize: "1.2rem" }}
//                           ></i>
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 </>
//               ) : (
//                 <p className="text-muted">No messages to display.</p>
//               )}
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

// export default Messages;

//*---------10 NOV 2025
//==================================================================================================================================================================================================================

// import React, { useRef, useState, useEffect } from "react";
// import "../styles/Messages.css";
// import Footer from "../Components/Footer";
// import MapComponent from "../Pages/MapComponent";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import Select from "react-select";
// import { CSVLink } from "react-csv";
// import api from "../Apicalling/api";
// import LoaderGif from "../assets/images/loading.gif";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// // --- API Constants (Base URL Only) ---
// const MESSAGES_API_BASE = "http://184.168.124.219:8005/get-client-messages";

// // Performance & Map Constants
// const MAX_ROUTE_POINTS = 1000;
// const MAX_MARKERS = 500;
// const CORRIDOR_RADIUS_METERS = 25;
// const OSRM_SAMPLE_LIMIT = 100;
// const UNIT_BY_TYPE = { Yesterday: "days", Week: "weeks", Month: "months" };

// const Messages = () => {
//     const [loading, setLoading] = useState(false);
//     const [pageLoading, setPageLoading] = useState(false);
//     const [isVehicleLoading, setIsVehicleLoading] = useState(true);
//     const containerRef = useRef(null);
//     const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//     const [leftWidth, setLeftWidth] = useState(42);
//     const [isResizing, setIsResizing] = useState(false);
//     const [activeType, setActiveType] = useState("Today");
//     const [mapKey, setMapKey] = useState(0);
//     const [timeValue, setTimeValue] = useState(1);
//     const [timeUnit, setTimeUnit] = useState("days");
//     const [startDate, setStartDate] = useState(() => {
//         const d = new Date();
//         d.setHours(0, 0, 0, 0);
//         return d;
//     });
//     const [endDate, setEndDate] = useState(() => {
//         const d = new Date();
//         d.setHours(23, 59, 59, 999);
//         return d;
//     });
//     const [selectedUnit, setSelectedUnit] = useState("");
//     const [showTrackData, setShowTrackData] = useState(false);
//     const [messagesData, setMessagesData] = useState([]);
//     const [allMessages, setAllMessages] = useState([]);
//     const [routeCoordinates, setRouteCoordinates] = useState([]);
//     const [statistics, setStatistics] = useState({
//         totalMessages: 0,
//         totalTime: "00:00:00",
//         mileage: "0 km",
//         averageSpeed: "0 km/h",
//         maxSpeed: "0 km/h",
//     });
//     const [error, setError] = useState("");
//     const [invalidCount, setInvalidCount] = useState(0);
//     const [currentPage, setCurrentPage] = useState(1);
//     const [totalPages, setTotalPages] = useState(1);
//     const [totalMessages, setTotalMessages] = useState(0);
//     const [exportData, setExportData] = useState([]);
//     const [unitOptions, setUnitOptions] = useState([
//         { value: "", label: "Select Vehicle" },
//     ]);
//     const [sortConfig, setSortConfig] = useState({
//         key: "s_no",
//         direction: "asc",
//     });
//     const rowsPerPage = 10;

//     // State for API Token
//     const [apiToken, setApiToken] = useState("");
//     console.log(apiToken);

//     const customStyles = {
//         control: (p) => ({
//             ...p,
//             minHeight: "30px",
//             height: "30px",
//             fontSize: "12px",
//         }),
//         valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//         input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//         indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//         dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
//         option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
//         menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
//         menuList: (p) => ({
//             ...p,
//             maxHeight: 120,
//             paddingTop: 0,
//             paddingBottom: 0,
//         }),
//     };

//     const sortData = (data, key, direction) => {
//         return [...data].sort((a, b) => {
//             const aValue = a[key] || "";
//             const bValue = b[key] || "";
//             if (key === "s_no" || key === "speed") {
//                 return direction === "asc"
//                     ? (parseFloat(aValue) || 0) - (parseFloat(bValue) || 0)
//                     : (parseFloat(bValue) || 0) - (parseFloat(aValue) || 0);
//             }
//             if (key === "time") {
//                 return direction === "asc"
//                     ? (new Date(aValue).getTime() || 0) -
//                           (new Date(bValue).getTime() || 0)
//                     : (new Date(bValue).getTime() || 0) -
//                           (new Date(aValue).getTime() || 0);
//             }
//             return direction === "asc"
//                 ? String(aValue).localeCompare(String(bValue))
//                 : String(bValue).localeCompare(String(aValue));
//         });
//     };

//     const handleSort = (key) => {
//         setSortConfig((prev) => ({
//             key,
//             direction:
//                 prev.key === key && prev.direction === "asc" ? "desc" : "asc",
//         }));
//     };

//     useEffect(() => {
//         setMessagesData((prev) =>
//             sortData(prev, sortConfig.key, sortConfig.direction)
//         );
//     }, [sortConfig]);

//     useEffect(() => {
//         const initialize = async () => {
//             setIsVehicleLoading(true);
//             setError("");

//             const userData = JSON.parse(localStorage.getItem("userData"));
//             const token = userData?.api_token;

//             if (token) {
//                 setApiToken(token);
//             }
//             // else {
//             //   toast.error("API Token not found. Please log in again.");
//             //   setError("Authentication token is missing.");
//             //   setIsVehicleLoading(false);
//             //   return;
//             // }

//             try {
//                 const response = await api.get("/vehicle/list");
//                 if (
//                     response.data.status === "success" &&
//                     Array.isArray(response.data.data)
//                 ) {
//                     const options = response.data.data.map((vehicle) => ({
//                         value: vehicle.vehicleNo,
//                         label: vehicle.vehicleNo,
//                     }));
//                     setUnitOptions([
//                         { value: "", label: "Select Vehicle" },
//                         ...options,
//                     ]);
//                 } else {
//                     throw new Error("Invalid data format from vehicle API.");
//                 }
//             } catch (err) {
//                 console.error("Failed to fetch vehicles:", err);
//                 setError(`Failed to load vehicles: ${err.message}`);
//             } finally {
//                 setIsVehicleLoading(false);
//             }
//         };
//         initialize();
//     }, []);

//     const handleMouseDown = (e) => {
//         if (!isSidebarVisible) return;
//         e.preventDefault();
//         setIsResizing(true);
//         document.body.style.cursor = "col-resize";
//         document.body.style.userSelect = "none";
//         const container = containerRef.current;
//         const startX = e.clientX;
//         const containerWidth = container.offsetWidth;
//         const startWidth = containerWidth * (leftWidth / 100);
//         const handleMouseMove = (e) => {
//             const dx = e.clientX - startX;
//             let newLeftWidth = ((startWidth + dx) / containerWidth) * 100;
//             setLeftWidth(Math.max(30, Math.min(42, newLeftWidth)));
//         };
//         const handleMouseUp = () => {
//             setIsResizing(false);
//             document.body.style.cursor = "";
//             document.body.style.userSelect = "";
//             document.removeEventListener("mousemove", handleMouseMove);
//             document.removeEventListener("mouseup", handleMouseUp);
//         };
//         document.addEventListener("mousemove", handleMouseMove);
//         document.addEventListener("mouseup", handleMouseUp);
//     };

//     const toggleSidebar = () => {
//         setIsSidebarVisible(!isSidebarVisible);
//         setMapKey((prev) => prev + 1);
//     };

//     const formatDate = (date) =>
//         date.toISOString().slice(0, 19).replace("T", " ");

//     const decimate = (arr, max) => {
//         if (!Array.isArray(arr) || arr.length <= max) return arr || [];
//         const step = Math.ceil(arr.length / max);
//         const out = [];
//         for (let i = 0; i < arr.length; i += step) out.push(arr[i]);
//         if (out[out.length - 1] !== arr[arr.length - 1])
//             out.push(arr[arr.length - 1]);
//         return out;
//     };

//     const matchRouteWithCorridor = async (
//         latLngs,
//         radiusMeters = CORRIDOR_RADIUS_METERS
//     ) => {
//         if (!latLngs || latLngs.length < 2) return latLngs || [];
//         const sample = decimate(latLngs, OSRM_SAMPLE_LIMIT);
//         const coordsParam = sample
//             .map(([lat, lng]) => `${lng},${lat}`)
//             .join(";");
//         const radiuses = new Array(sample.length).fill(radiusMeters).join(";");
//         const url = `https://router.project-osrm.org/match/v1/driving/${coordsParam}?geometries=geojson&overview=full&tidy=true&radiuses=${radiuses}`;

//         const res = await fetch(url);
//         if (!res.ok) throw new Error(`OSRM match failed: ${res.statusText}`);
//         const json = await res.json();
//         if (
//             json.code !== "Ok" ||
//             !Array.isArray(json.matchings) ||
//             json.matchings.length === 0
//         ) {
//             throw new Error("OSRM no matchings");
//         }
//         const best = json.matchings.reduce(
//             (acc, m) => (m.confidence > (acc?.confidence || 0) ? m : acc),
//             null
//         );
//         const roadCoords = best.geometry.coordinates || [];
//         return roadCoords.map(([lng, lat]) => [lat, lng]);
//     };

//     const computeRange = (type, start, end, value, unit) => {
//         const clampVal = Math.max(1, Number(value) || 1);
//         let from = new Date(start);
//         let to = new Date(end);

//         switch (type) {
//             case "Yesterday":
//             case "Week":
//             case "Month": {
//                 to = new Date();
//                 to.setHours(23, 59, 59, 999);
//                 from = new Date(to);
//                 if (unit === "weeks") from.setDate(to.getDate() - clampVal * 7);
//                 else if (unit === "months")
//                     from.setMonth(to.getMonth() - clampVal);
//                 else from.setDate(to.getDate() - clampVal);
//                 from.setHours(0, 0, 0, 0);
//                 break;
//             }
//             case "Today":
//             case "Period":
//             default: {
//                 from = new Date(start);
//                 to = new Date(end);
//                 break;
//             }
//         }
//         return { from, to };
//     };

//     const fetchTotalsAndMap = async (from, to) => {
//         // if (!apiToken) return toast.error("API Token is missing.");
//         setLoading(true);
//         setError("");
//         setInvalidCount(0);
//         try {
//             const totalsPayload = {
//                 vehicle_no: selectedUnit,
//                 from_datetime: formatDate(from),
//                 to_datetime: formatDate(to),
//                 limit: 0,
//                 page: 1,
//             };
//             const headers = {
//                 "Content-Type": "application/json",
//                 "X-Token-ID": apiToken,
//             };

//             const totalsRes = await fetch(MESSAGES_API_BASE, {
//                 method: "POST",
//                 headers,
//                 body: JSON.stringify(totalsPayload),
//             });
//             if (!totalsRes.ok)
//                 throw new Error(`Totals API error: ${totalsRes.statusText}`);
//             const totalsResult = await totalsRes.json();
//             if (totalsResult.Response !== "200")
//                 throw new Error(
//                     totalsResult.Message || "Failed to fetch totals"
//                 );

//             const totalsData = Array.isArray(totalsResult.data)
//                 ? totalsResult.data
//                 : [];
//             const totalsCount =
//                 Number(totalsResult.total_count ?? totalsData.length) || 0;
//             const totalsPages = Math.max(
//                 1,
//                 Math.ceil(totalsCount / rowsPerPage)
//             );

//             const validTotals = totalsData.filter((msg) => {
//                 const lat = parseFloat(msg.latitude);
//                 const lon = parseFloat(msg.longitude);
//                 return (
//                     !isNaN(lat) &&
//                     !isNaN(lon) &&
//                     lat >= -90 &&
//                     lat <= 90 &&
//                     lon >= -180 &&
//                     lon <= 180
//                 );
//             });
//             const route = validTotals.map((msg) => [
//                 parseFloat(msg.latitude),
//                 parseFloat(msg.longitude),
//             ]);
//             // let matchedRoute = route;
//             // try {
//             //     matchedRoute = await matchRouteWithCorridor(
//             //         route,
//             //         CORRIDOR_RADIUS_METERS
//             //     );
//             // } catch {
//             //     /* ignore */
//             // }
//             // setRouteCoordinates(decimate(matchedRoute, MAX_ROUTE_POINTS));

//             // Use raw GPS coordinates — matches Track page behavior
//             setRouteCoordinates(decimate(route, MAX_ROUTE_POINTS));

//             const allMsgsForMap = validTotals.map((msg, index) => ({
//                 s_no: index + 1,
//                 vehicle_no: msg.vehicle_no || "N/A",
//                 trip: msg.trip || "N/A",
//                 time: msg.msg_timestamp
//                     ? new Date(msg.msg_timestamp).toLocaleString()
//                     : "N/A",
//                 latitude: msg.latitude || "N/A",
//                 longitude: msg.longitude || "N/A",
//                 speed: msg.speed ? parseInt(msg.speed, 10) : 0,
//                 ignition: msg.ignition === 1 ? "On" : "Off",
//                 angle: msg.direction || 0,
//                 coordinates: [
//                     parseFloat(msg.latitude) || null,
//                     parseFloat(msg.longitude) || null,
//                 ],
//             }));
//             setAllMessages(decimate(allMsgsForMap, MAX_MARKERS));
//             setInvalidCount(totalsData.length - validTotals.length);

//             const durationHours = totalsResult.total_duration_hours || 0;
//             const hours = Math.floor(durationHours);
//             const minutes = Math.floor((durationHours - hours) * 60);
//             const seconds = Math.round(
//                 ((durationHours - hours) * 60 - minutes) * 60
//             );

//             console.log("Totals Result:", messagesData);

//             setStatistics({
//                 totalMessages: totalsCount,
//                 totalTime: `${String(hours).padStart(2, "0")}:${String(
//                     minutes
//                 ).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
//                 mileage: `${(totalsResult.total_distance_km || 0).toFixed(
//                     1
//                 )} km`,
//                 averageSpeed: `${(totalsResult.average_speed_kmh || 0).toFixed(
//                     1
//                 )} km/h`,
//                 maxSpeed: `${Math.max(
//                     0,
//                     ...totalsData.map((m) => parseInt(m.speed, 10) || 0)
//                 )} km/h`,
//             });
//             setExportData(
//                 totalsData.map((msg, index) => ({
//                     "S.No": index + 1,
//                     "Vehicle No": msg.vehicle_no || "",
//                     "Trip Id": msg.trip || "",
//                     "Msg Time": msg.msg_timestamp || "",
//                     Latitude: msg.latitude || "",
//                     Longitude: msg.longitude || "",
//                     Speed: `${parseInt(msg.speed, 10) || 0} km/h`,
//                     Ignition: msg.ignition === 1 ? "On" : "Off",
//                     Angle: msg.direction || "",
//                 }))
//             );
//             setTotalMessages(totalsCount);
//             setTotalPages(totalsPages);
//             setShowTrackData(true);
//             if (totalsCount === 0)
//                 setError("No messages found for the selected criteria.");
//         } catch (err) {
//             setError(`Error fetching totals/map: ${err.message}`);
//             setShowTrackData(false);
//             setAllMessages([]);
//             setRouteCoordinates([]);
//             setStatistics({
//                 totalMessages: 0,
//                 totalTime: "00:00:00",
//                 mileage: "0 km",
//                 averageSpeed: "0 km/h",
//                 maxSpeed: "0 km/h",
//             });
//             setTotalMessages(0);
//             setTotalPages(1);
//             setExportData([]);
//             setInvalidCount(0);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const fetchPageData = async (page = 1, from, to) => {
//         if (!selectedUnit) {
//             setError("Please select a vehicle to proceed.");
//             return;
//         }
//         if (!apiToken) return toast.error("API Token is missing.");
//         setPageLoading(true);
//         setError("");
//         try {
//             const pagePayload = {
//                 vehicle_no: selectedUnit,
//                 from_datetime: formatDate(from),
//                 to_datetime: formatDate(to),
//                 limit: rowsPerPage,
//                 page,
//                 page_no: page,
//                 per_page: rowsPerPage,
//                 offset: (page - 1) * rowsPerPage,
//             };
//             const headers = {
//                 "Content-Type": "application/json",
//                 "X-Token-ID": apiToken,
//             };

//             const pageRes = await fetch(MESSAGES_API_BASE, {
//                 method: "POST",
//                 headers,
//                 body: JSON.stringify(pagePayload),
//             });
//             if (!pageRes.ok)
//                 throw new Error(`Page API error: ${pageRes.statusText}`);
//             const pageResult = await pageRes.json();
//             if (pageResult.Response !== "200")
//                 throw new Error(
//                     pageResult.Message || "Failed to fetch page data"
//                 );

//             const pageDataRaw = Array.isArray(pageResult.data)
//                 ? pageResult.data
//                 : [];
//             const pageData = pageDataRaw.slice(0, rowsPerPage);
//             const paginatedMessages = pageData.map((msg, index) => ({
//                 s_no: (page - 1) * rowsPerPage + index + 1,
//                 vehicle_no: msg.vehicle_no || "N/A",
//                 trip: msg.trip || "N/A",
//                 time: msg.msg_timestamp
//                     ? new Date(msg.msg_timestamp).toLocaleString()
//                     : "N/A",
//                 latitude: msg.latitude || "N/A",
//                 longitude: msg.longitude || "N/A",
//                 speed: msg.speed ? parseInt(msg.speed, 10) : 0,
//                 ignition: msg.ignition === 1 ? "On" : "Off",
//                 angle: msg.direction || 0,
//                 coordinates: [
//                     parseFloat(msg.latitude) || null,
//                     parseFloat(msg.longitude) || null,
//                 ],
//             }));
//             setMessagesData((prev) =>
//                 sortData(
//                     paginatedMessages,
//                     sortConfig.key,
//                     sortConfig.direction
//                 )
//             );
//             setCurrentPage(page);
//         } catch (err) {
//             setError(`Error fetching page: ${err.message}`);
//             setMessagesData([]);
//         } finally {
//             setPageLoading(false);
//         }
//     };

//     const handleExecute = async () => {
//         const { from, to } = computeRange(
//             activeType,
//             startDate,
//             endDate,
//             timeValue,
//             timeUnit
//         );
//         if (to <= from) {
//             setError("End date must be after start date");
//             return;
//         }
//         setCurrentPage(1);
//         await fetchTotalsAndMap(from, to);
//         await fetchPageData(1, from, to);
//     };

//     const handleClear = () => {
//         setSelectedUnit("");
//         setActiveType("Today");
//         const from = new Date();
//         from.setHours(0, 0, 0, 0);
//         const to = new Date();
//         to.setHours(23, 59, 59, 999);
//         setStartDate(from);
//         setEndDate(to);
//         setShowTrackData(false);
//         setMessagesData([]);
//         setAllMessages([]);
//         setRouteCoordinates([]);
//         setStatistics({
//             totalMessages: 0,
//             totalTime: "00:00:00",
//             mileage: "0 km",
//             averageSpeed: "0 km/h",
//             maxSpeed: "0 km/h",
//         });
//         setTotalMessages(0);
//         setTotalPages(1);
//         setCurrentPage(1);
//         setExportData([]);
//         setError("");
//         setInvalidCount(0);
//         setSortConfig({ key: "s_no", direction: "asc" });
//     };

//     const handleTypeChange = (type) => {
//         setActiveType(type);
//         if (type === "Today") {
//             const d = new Date();
//             const todayStart = new Date(
//                 d.getFullYear(),
//                 d.getMonth(),
//                 d.getDate(),
//                 0,
//                 0,
//                 0,
//                 0
//             );
//             const todayEnd = new Date(
//                 d.getFullYear(),
//                 d.getMonth(),
//                 d.getDate(),
//                 23,
//                 59,
//                 59,
//                 999
//             );
//             setStartDate(todayStart);
//             setEndDate(todayEnd);
//         } else if (UNIT_BY_TYPE[type]) {
//             setTimeUnit(UNIT_BY_TYPE[type]);
//             if (!timeValue || timeValue < 1) setTimeValue(1);
//         }
//     };

//     useEffect(() => {
//         if (["Yesterday", "Week", "Month"].includes(activeType)) {
//             const { from, to } = computeRange(
//                 activeType,
//                 startDate,
//                 endDate,
//                 timeValue,
//                 timeUnit
//             );
//             setStartDate(from);
//             setEndDate(to);
//         }
//     }, [timeValue, timeUnit, activeType]);

//     const handlePageChange = (newPage) => {
//         if (loading || pageLoading) return;
//         if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
//             const { from, to } = computeRange(
//                 activeType,
//                 startDate,
//                 endDate,
//                 timeValue,
//                 timeUnit
//             );
//             fetchPageData(newPage, from, to);
//         }
//     };

//     const renderPageNumbers = () => {
//         const pages = [];
//         const pageNeighbours = 1;
//         const totalNumbers = pageNeighbours * 2 + 5;
//         if (totalPages <= totalNumbers) {
//             for (let i = 1; i <= totalPages; i++) pages.push(i);
//         } else {
//             const leftBound = currentPage - pageNeighbours;
//             const rightBound = currentPage + pageNeighbours;
//             const hasLeftSpill = leftBound > 2;
//             const hasRightSpill = rightBound < totalPages - 1;
//             pages.push(1);
//             if (hasLeftSpill) pages.push("...");
//             const startPage = hasLeftSpill ? leftBound : 2;
//             const endPage = hasRightSpill ? rightBound : totalPages - 1;
//             for (let i = startPage; i <= endPage; i++) pages.push(i);
//             if (hasRightSpill) pages.push("...");
//             pages.push(totalPages);
//         }
//         return pages.map((page, index) => {
//             if (page === "...")
//                 return (
//                     <span
//                         key={`dots-${index}`}
//                         className="mx-1 align-self-center"
//                     >
//                         ...
//                     </span>
//                 );
//             return (
//                 <button
//                     key={page}
//                     className={`btn btn-sm ${
//                         currentPage === page
//                             ? "btn-primary"
//                             : "btn-outline-secondary"
//                     }`}
//                     onClick={() => handlePageChange(page)}
//                 >
//                     {page}
//                 </button>
//             );
//         });
//     };

//     return (
//         <div className="monitoring-container mb-5">
//             <ToastContainer position="top-right" autoClose={3000} />
//             <div
//                 ref={containerRef}
//                 className="d-flex main-content-wrapper"
//                 style={{
//                     height: "calc(100vh - 60px)",
//                     overflow: "hidden",
//                     position: "relative",
//                 }}
//             >
//                 {isSidebarVisible && (
//                     <div
//                         className="sidebar-container p-3"
//                         style={{
//                             width: `${leftWidth}%`,
//                             minWidth: "300px",
//                             transition: isResizing
//                                 ? "none"
//                                 : "width 0.2s ease-out",
//                             overflowY: "auto",
//                             backgroundColor: "#f8f9fa",
//                             borderRight: "1px solid #dee2e6",
//                         }}
//                     >
//                         <div className="mb-3 row align-items-center">
//                             <label className="col-sm-3 col-form-label fw-bold">
//                                 Vehicle:
//                             </label>
//                             <div className="col-sm-9">
//                                 <Select
//                                     options={unitOptions}
//                                     value={unitOptions.find(
//                                         (o) => o.value === selectedUnit
//                                     )}
//                                     onChange={(opt) =>
//                                         setSelectedUnit(opt ? opt.value : "")
//                                     }
//                                     styles={customStyles}
//                                     isSearchable
//                                     isLoading={isVehicleLoading}
//                                     placeholder={
//                                         isVehicleLoading
//                                             ? "Loading..."
//                                             : "Select Vehicle"
//                                     }
//                                     isDisabled={isVehicleLoading}
//                                 />
//                             </div>
//                         </div>
//                         <div className="mb-3 row align-items-center">
//                             <div
//                                 className="btn-group btn-sm w-100"
//                                 role="group"
//                             >
//                                 {[
//                                     "Today",
//                                     "Yesterday",
//                                     "Week",
//                                     "Month",
//                                     "Period",
//                                 ].map((label) => (
//                                     <button
//                                         key={label}
//                                         type="button"
//                                         className={`btn btn-sm w-100 ${
//                                             activeType === label
//                                                 ? "btn-primary"
//                                                 : "btn-outline-secondary"
//                                         }`}
//                                         onClick={() => handleTypeChange(label)}
//                                     >
//                                         {label}
//                                     </button>
//                                 ))}
//                             </div>
//                         </div>
//                         {["Today", "Period"].includes(activeType) && (
//                             <div className="mb-3">
//                                 <div className="row">
//                                     <label className="col-sm-3 col-form-label fw-bold">
//                                         From:
//                                     </label>
//                                     <div className="col-sm-9">
//                                         <DatePicker
//                                             selected={startDate}
//                                             onChange={(date) =>
//                                                 setStartDate(date || new Date())
//                                             }
//                                             showTimeSelect
//                                             dateFormat="yyyy-MM-dd HH:mm"
//                                             className="form-control form-control-sm"
//                                             timeFormat="HH:mm"
//                                         />
//                                     </div>
//                                 </div>
//                                 <div className="row mt-2">
//                                     <label className="col-sm-3 col-form-label fw-bold">
//                                         To:
//                                     </label>
//                                     <div className="col-sm-9">
//                                         <DatePicker
//                                             selected={endDate}
//                                             onChange={(date) =>
//                                                 setEndDate(date || new Date())
//                                             }
//                                             showTimeSelect
//                                             dateFormat="yyyy-MM-dd HH:mm"
//                                             className="form-control form-control-sm"
//                                             timeFormat="HH:mm"
//                                         />
//                                     </div>
//                                 </div>
//                             </div>
//                         )}
//                         {(activeType === "Yesterday" ||
//                             activeType === "Week" ||
//                             activeType === "Month") && (
//                             <div className="mb-3">
//                                 <div className="row">
//                                     <label className="col-sm-3 col-form-label fw-bold">
//                                         For previous:
//                                     </label>
//                                     <div className="col-sm-9 d-flex align-items-center">
//                                         <input
//                                             type="number"
//                                             className="form-control form-control-sm"
//                                             value={timeValue}
//                                             onChange={(e) =>
//                                                 setTimeValue(
//                                                     Math.max(
//                                                         1,
//                                                         parseInt(
//                                                             e.target.value
//                                                         ) || 1
//                                                     )
//                                                 )
//                                             }
//                                             min="1"
//                                             style={{ width: "30%" }}
//                                         />
//                                         <select
//                                             className="form-select form-select-sm ms-2"
//                                             style={{ width: "70%" }}
//                                             value={timeUnit}
//                                             onChange={(e) =>
//                                                 setTimeUnit(e.target.value)
//                                             }
//                                         >
//                                             <option
//                                                 value="days"
//                                                 disabled={
//                                                     activeType !== "Yesterday"
//                                                 }
//                                             >
//                                                 days
//                                             </option>
//                                             <option
//                                                 value="weeks"
//                                                 disabled={activeType !== "Week"}
//                                             >
//                                                 weeks
//                                             </option>
//                                             <option
//                                                 value="months"
//                                                 disabled={
//                                                     activeType !== "Month"
//                                                 }
//                                             >
//                                                 months
//                                             </option>
//                                         </select>
//                                     </div>
//                                 </div>
//                             </div>
//                         )}
//                         <div className="d-flex justify-content-end gap-2 mt-3">
//                             <button
//                                 className="btn btn-outline-secondary btn-sm"
//                                 onClick={handleClear}
//                             >
//                                 Clear
//                             </button>
//                             <button
//                                 className="btn btn-primary btn-sm"
//                                 onClick={handleExecute}
//                                 disabled={
//                                     loading || isVehicleLoading || !selectedUnit
//                                 }
//                             >
//                                 {loading ? "Executing..." : "Execute"}
//                             </button>
//                         </div>
//                         <div>
//                             {loading ? (
//                                 <div
//                                     className="d-flex justify-content-center align-items-center"
//                                     style={{ height: "30vh" }}
//                                 >
//                                     <div className="text-center">
//                                         <div
//                                             className="spinner-border text-primary"
//                                             role="status"
//                                         >
//                                             <span className="visually-hidden">
//                                                 Loading...
//                                             </span>
//                                         </div>
//                                     </div>
//                                 </div>
//                             ) : (
//                                 showTrackData && (
//                                     <div className="mt-3">
//                                         <h6 className="fw-bold mb-2">
//                                             Statistics
//                                         </h6>
//                                         <div className="table-responsive">
//                                             <table className="table table-sm table-bordered table-striped">
//                                                 <tbody>
//                                                     <tr>
//                                                         <th>Total Messages</th>
//                                                         <td>
//                                                             {
//                                                                 statistics.totalMessages
//                                                             }
//                                                         </td>
//                                                     </tr>
//                                                     <tr>
//                                                         <th>Total Time</th>
//                                                         <td>
//                                                             {
//                                                                 statistics.totalTime
//                                                             }
//                                                         </td>
//                                                     </tr>
//                                                     <tr>
//                                                         <th>Mileage</th>
//                                                         <td>
//                                                             {statistics.mileage}
//                                                         </td>
//                                                     </tr>
//                                                     <tr>
//                                                         <th>Average Speed</th>
//                                                         <td>
//                                                             {
//                                                                 statistics.averageSpeed
//                                                             }
//                                                         </td>
//                                                     </tr>
//                                                     <tr>
//                                                         <th>Maximum Speed</th>
//                                                         <td>
//                                                             {
//                                                                 statistics.maxSpeed
//                                                             }
//                                                         </td>
//                                                     </tr>
//                                                 </tbody>
//                                             </table>
//                                         </div>
//                                     </div>
//                                 )
//                             )}
//                         </div>
//                         {error && (
//                             <div
//                                 className="text-danger mt-2"
//                                 style={{ fontSize: "0.8rem" }}
//                             >
//                                 {error}
//                             </div>
//                         )}
//                         {invalidCount > 0 && (
//                             <div
//                                 className="text-warning mt-2"
//                                 style={{ fontSize: "0.8rem" }}
//                             >
//                                 {invalidCount} messages have invalid location
//                                 data.
//                             </div>
//                         )}
//                     </div>
//                 )}
//                 {isSidebarVisible && (
//                     <div
//                         className="resizer-line"
//                         onMouseDown={handleMouseDown}
//                         style={{
//                             cursor: "col-resize",
//                             width: "5px",
//                             backgroundColor: "#dee2e6",
//                         }}
//                     />
//                 )}
//                 <div
//                     className="right-content-container"
//                     style={{
//                         width: isSidebarVisible
//                             ? `${100 - leftWidth}%`
//                             : "100%",
//                         height: "100%",
//                         display: "flex",
//                         flexDirection: "column",
//                         transition: isResizing ? "none" : "width 0.2s ease-out",
//                     }}
//                 >
//                     <div
//                         className="map-container"
//                         style={{
//                             height: showTrackData ? "60%" : "100%",
//                             width: "100%",
//                             transition: "height 0.3s ease",
//                             borderBottom: showTrackData
//                                 ? "1px solid #dee2e6"
//                                 : "none",
//                         }}
//                     >
//                         <MapComponent
//                             key={mapKey}
//                             isSidebarVisible={isSidebarVisible}
//                             routeCoordinates={routeCoordinates}
//                             allMessages={allMessages}
//                         />
//                     </div>
//                     {showTrackData && (
//                         <div
//                             className="track-data-container mb-2"
//                             style={{
//                                 height: "40%",
//                                 backgroundColor: "#fff",
//                                 padding: "15px",
//                                 overflowY: "auto",
//                                 borderTop: "1px solid #dee2e6",
//                             }}
//                         >
//                             <div className="d-flex justify-content-between">
//                                 <div>
//                                     <h6 className="mb-3 fw-bold">
//                                         Messages{" "}
//                                         <span className="text-danger fs-15">
//                                             ({totalMessages})
//                                         </span>
//                                     </h6>
//                                 </div>
//                                 <div>
//                                     <CSVLink
//                                         data={exportData}
//                                         filename={`vehicle_${selectedUnit}_messages.csv`}
//                                         className="btn btn-outline-secondary btn-sm"
//                                         disabled={exportData.length === 0}
//                                     >
//                                         CSV
//                                     </CSVLink>
//                                 </div>
//                             </div>
//                             {loading ||
//                             (pageLoading && messagesData.length === 0) ? (
//                                 <p className="d-flex justify-content-center align-items-center">
//                                     <img
//                                         src={LoaderGif}
//                                         alt="Loading..."
//                                         style={{ height: 40 }}
//                                     />
//                                 </p>
//                             ) : messagesData.length > 0 ? (
//                                 <>
//                                     <div className="table-responsive mb-0">
//                                         <table className="table table-sm table-bordered table-hover table-striped">
//                                             <thead className="table-dark">
//                                                 <tr>
//                                                     <th
//                                                         style={{
//                                                             cursor: "pointer",
//                                                         }}
//                                                         onClick={() =>
//                                                             handleSort("s_no")
//                                                         }
//                                                     >
//                                                         {" "}
//                                                         S.No{" "}
//                                                         {sortConfig.key ===
//                                                             "s_no" &&
//                                                             (sortConfig.direction ===
//                                                             "asc"
//                                                                 ? "↑"
//                                                                 : "↓")}
//                                                     </th>
//                                                     <th
//                                                         style={{
//                                                             cursor: "pointer",
//                                                         }}
//                                                         onClick={() =>
//                                                             handleSort(
//                                                                 "vehicle_no"
//                                                             )
//                                                         }
//                                                     >
//                                                         {" "}
//                                                         Vehicle No{" "}
//                                                         {sortConfig.key ===
//                                                             "vehicle_no" &&
//                                                             (sortConfig.direction ===
//                                                             "asc"
//                                                                 ? "↑"
//                                                                 : "↓")}
//                                                     </th>
//                                                     <th
//                                                         style={{
//                                                             cursor: "pointer",
//                                                         }}
//                                                         onClick={() =>
//                                                             handleSort("trip")
//                                                         }
//                                                     >
//                                                         {" "}
//                                                         Trip Id{" "}
//                                                         {sortConfig.key ===
//                                                             "trip" &&
//                                                             (sortConfig.direction ===
//                                                             "asc"
//                                                                 ? "↑"
//                                                                 : "↓")}
//                                                     </th>
//                                                     <th
//                                                         style={{
//                                                             cursor: "pointer",
//                                                         }}
//                                                         onClick={() =>
//                                                             handleSort("time")
//                                                         }
//                                                     >
//                                                         {" "}
//                                                         Msg Time{" "}
//                                                         {sortConfig.key ===
//                                                             "time" &&
//                                                             (sortConfig.direction ===
//                                                             "asc"
//                                                                 ? "↑"
//                                                                 : "↓")}
//                                                     </th>
//                                                     <th
//                                                         style={{
//                                                             cursor: "pointer",
//                                                         }}
//                                                         onClick={() =>
//                                                             handleSort(
//                                                                 "latitude"
//                                                             )
//                                                         }
//                                                     >
//                                                         {" "}
//                                                         Lat{" "}
//                                                         {sortConfig.key ===
//                                                             "latitude" &&
//                                                             (sortConfig.direction ===
//                                                             "asc"
//                                                                 ? "↑"
//                                                                 : "↓")}
//                                                     </th>
//                                                     <th
//                                                         style={{
//                                                             cursor: "pointer",
//                                                         }}
//                                                         onClick={() =>
//                                                             handleSort(
//                                                                 "longitude"
//                                                             )
//                                                         }
//                                                     >
//                                                         {" "}
//                                                         Long{" "}
//                                                         {sortConfig.key ===
//                                                             "longitude" &&
//                                                             (sortConfig.direction ===
//                                                             "asc"
//                                                                 ? "↑"
//                                                                 : "↓")}
//                                                     </th>
//                                                     <th
//                                                         style={{
//                                                             cursor: "pointer",
//                                                         }}
//                                                         onClick={() =>
//                                                             handleSort("speed")
//                                                         }
//                                                     >
//                                                         {" "}
//                                                         Speed (km/h){" "}
//                                                         {sortConfig.key ===
//                                                             "speed" &&
//                                                             (sortConfig.direction ===
//                                                             "asc"
//                                                                 ? "↑"
//                                                                 : "↓")}
//                                                     </th>
//                                                     <th
//                                                         style={{
//                                                             cursor: "pointer",
//                                                         }}
//                                                         onClick={() =>
//                                                             handleSort(
//                                                                 "ignition"
//                                                             )
//                                                         }
//                                                     >
//                                                         {" "}
//                                                         Ignition{" "}
//                                                         {sortConfig.key ===
//                                                             "ignition" &&
//                                                             (sortConfig.direction ===
//                                                             "asc"
//                                                                 ? "↑"
//                                                                 : "↓")}
//                                                     </th>
//                                                     <th
//                                                         style={{
//                                                             cursor: "pointer",
//                                                         }}
//                                                         onClick={() =>
//                                                             handleSort("angle")
//                                                         }
//                                                     >
//                                                         {" "}
//                                                         Angle{" "}
//                                                         {sortConfig.key ===
//                                                             "angle" &&
//                                                             (sortConfig.direction ===
//                                                             "asc"
//                                                                 ? "↑"
//                                                                 : "↓")}
//                                                     </th>
//                                                 </tr>
//                                             </thead>
//                                             <tbody>
//                                                 {messagesData.map((row) => (
//                                                     <tr key={row.s_no}>
//                                                         <td>{row.s_no}</td>
//                                                         <td>
//                                                             {row.vehicle_no}
//                                                         </td>
//                                                         <td>{row.trip}</td>
//                                                         <td>
//                                                             {new Date(row.time)
//                                                                 .toLocaleString(
//                                                                     "en-GB",
//                                                                     {
//                                                                         day: "2-digit",
//                                                                         month: "2-digit",
//                                                                         year: "numeric",
//                                                                         hour: "numeric",
//                                                                         minute: "numeric",
//                                                                         second: "numeric",
//                                                                         hour12: true,
//                                                                     }
//                                                                 )
//                                                                 .replaceAll(
//                                                                     "/",
//                                                                     "-"
//                                                                 )}
//                                                         </td>

//                                                         <td>{row.latitude}</td>
//                                                         <td>{row.longitude}</td>
//                                                         <td>{row.speed}</td>
//                                                         <td className="text-center">
//                                                             <i
//                                                                 className={`bx bx-power-off fw-bold ${
//                                                                     row.ignition ===
//                                                                     "On"
//                                                                         ? "text-success"
//                                                                         : "text-danger"
//                                                                 }`}
//                                                                 title={
//                                                                     row.ignition
//                                                                 }
//                                                                 style={{
//                                                                     fontSize:
//                                                                         "1rem",
//                                                                 }}
//                                                             ></i>
//                                                         </td>
//                                                         <td>{row.angle}</td>
//                                                     </tr>
//                                                 ))}
//                                             </tbody>
//                                         </table>
//                                     </div>
//                                     <div className="d-flex justify-content-between align-items-center fs-13 mt-2">
//                                         <div>
//                                             Page {currentPage} of {totalPages}
//                                         </div>
//                                         {totalPages > 1 && (
//                                             <div className="d-flex align-items-center gap-1">
//                                                 <button
//                                                     className="btn btn-sm btn-outline-secondary"
//                                                     onClick={() =>
//                                                         handlePageChange(1)
//                                                     }
//                                                     disabled={currentPage === 1}
//                                                     title="First"
//                                                 >
//                                                     <i
//                                                         className="bx bx-chevrons-left"
//                                                         style={{
//                                                             fontSize: "1.2rem",
//                                                         }}
//                                                     ></i>
//                                                 </button>
//                                                 <button
//                                                     className="btn btn-sm btn-outline-secondary"
//                                                     onClick={() =>
//                                                         handlePageChange(
//                                                             currentPage - 1
//                                                         )
//                                                     }
//                                                     disabled={currentPage === 1}
//                                                     title="Previous"
//                                                 >
//                                                     <i
//                                                         className="bx bx-chevron-left"
//                                                         style={{
//                                                             fontSize: "1.2rem",
//                                                         }}
//                                                     ></i>
//                                                 </button>
//                                                 {renderPageNumbers()}
//                                                 <button
//                                                     className="btn btn-sm btn-outline-secondary"
//                                                     onClick={() =>
//                                                         handlePageChange(
//                                                             currentPage + 1
//                                                         )
//                                                     }
//                                                     disabled={
//                                                         currentPage ===
//                                                         totalPages
//                                                     }
//                                                     title="Next"
//                                                 >
//                                                     <i
//                                                         className="bx bx-chevron-right"
//                                                         style={{
//                                                             fontSize: "1.2rem",
//                                                         }}
//                                                     ></i>
//                                                 </button>
//                                                 <button
//                                                     className="btn btn-sm btn-outline-secondary"
//                                                     onClick={() =>
//                                                         handlePageChange(
//                                                             totalPages
//                                                         )
//                                                     }
//                                                     disabled={
//                                                         currentPage ===
//                                                         totalPages
//                                                     }
//                                                     title="Last"
//                                                 >
//                                                     <i
//                                                         className="bx bx-chevrons-right"
//                                                         style={{
//                                                             fontSize: "1.2rem",
//                                                         }}
//                                                     ></i>
//                                                 </button>
//                                             </div>
//                                         )}
//                                     </div>
//                                 </>
//                             ) : (
//                                 <p className="text-muted">
//                                     No messages to display.
//                                 </p>
//                             )}
//                         </div>
//                     )}
//                 </div>
//             </div>
//             <Footer
//                 onToggleSidebar={toggleSidebar}
//                 isSidebarVisible={isSidebarVisible}
//             />
//         </div>
//     );
// };

// export default Messages;

//======================================================================================================================================================================================

import React, { useRef, useState, useEffect } from "react";
import "../styles/Messages.css";
import Footer from "../Components/Footer";
import MapComponent from "../Pages/MapComponent";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Select from "react-select";
import { CSVLink } from "react-csv";
import api from "../Apicalling/api";
import LoaderGif from "../assets/images/loading.gif";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
// --- API Constants (Base URL Only) ---
const MESSAGES_API_BASE =
    "https://vltsfs.wb.gov.in/vflsservice/api/get-client-messages";
// Performance & Map Constants
const MAX_ROUTE_POINTS = 1000;
const MAX_MARKERS = 500;
const CORRIDOR_RADIUS_METERS = 25;
const OSRM_SAMPLE_LIMIT = 100;
const UNIT_BY_TYPE = { Yesterday: "days", Week: "weeks", Month: "months" };
const Messages = () => {
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(false);
    const [isVehicleLoading, setIsVehicleLoading] = useState(true);
    const containerRef = useRef(null);
    const [isSidebarVisible, setIsSidebarVisible] = useState(true);
    const [leftWidth, setLeftWidth] = useState(42);
    const [isResizing, setIsResizing] = useState(false);
    const [activeType, setActiveType] = useState("Today");
    const [mapKey, setMapKey] = useState(0);
    const [timeValue, setTimeValue] = useState(1);
    const [timeUnit, setTimeUnit] = useState("days");
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    });
    const [endDate, setEndDate] = useState(() => {
        const d = new Date();
        d.setHours(23, 59, 59, 999);
        return d;
    });
    const [selectedUnit, setSelectedUnit] = useState("");
    const [showTrackData, setShowTrackData] = useState(false);
    const [messagesData, setMessagesData] = useState([]);
    const [allMessages, setAllMessages] = useState([]);
    const [routeCoordinates, setRouteCoordinates] = useState([]);
    const [lastPosition, setLastPosition] = useState(null);
    const [showRedPoints, setShowRedPoints] = useState(false);
    const [statistics, setStatistics] = useState({
        totalMessages: 0,
        totalTime: "00:00:00",
        mileage: "0 km",
        averageSpeed: "0 km/h",
        maxSpeed: "0 km/h",
    });
    const [error, setError] = useState("");
    const [invalidCount, setInvalidCount] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalMessages, setTotalMessages] = useState(0);
    const [exportData, setExportData] = useState([]);
    const [unitOptions, setUnitOptions] = useState([
        { value: "", label: "Select Vehicle" },
    ]);
    const [sortConfig, setSortConfig] = useState({
        key: "s_no",
        direction: "asc",
    });
    const rowsPerPage = 10;
    // State for API Token
    const [apiToken, setApiToken] = useState("");
    console.log(apiToken);
    const customStyles = {
        control: (p) => ({
            ...p,
            minHeight: "30px",
            height: "30px",
            fontSize: "12px",
        }),
        valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
        input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
        indicatorsContainer: (p) => ({ ...p, height: "30px" }),
        dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
        option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
        menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
        menuList: (p) => ({
            ...p,
            maxHeight: 120,
            paddingTop: 0,
            paddingBottom: 0,
        }),
    };
    const sortData = (data, key, direction) => {
        return [...data].sort((a, b) => {
            const aValue = a[key] || "";
            const bValue = b[key] || "";
            if (key === "s_no" || key === "speed") {
                return direction === "asc"
                    ? (parseFloat(aValue) || 0) - (parseFloat(bValue) || 0)
                    : (parseFloat(bValue) || 0) - (parseFloat(aValue) || 0);
            }
            if (key === "time") {
                return direction === "asc"
                    ? (new Date(aValue).getTime() || 0) -
                          (new Date(bValue).getTime() || 0)
                    : (new Date(bValue).getTime() || 0) -
                          (new Date(aValue).getTime() || 0);
            }
            return direction === "asc"
                ? String(aValue).localeCompare(String(bValue))
                : String(bValue).localeCompare(String(aValue));
        });
    };
    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key,
            direction:
                prev.key === key && prev.direction === "asc" ? "desc" : "asc",
        }));
    };
    useEffect(() => {
        setMessagesData((prev) =>
            sortData(prev, sortConfig.key, sortConfig.direction)
        );
    }, [sortConfig]);
    useEffect(() => {
        const initialize = async () => {
            setIsVehicleLoading(true);
            setError("");
            const userData = JSON.parse(localStorage.getItem("userData"));
            const token = userData?.api_token;
            if (token) {
                setApiToken(token);
            }
            // else {
            // toast.error("API Token not found. Please log in again.");
            // setError("Authentication token is missing.");
            // setIsVehicleLoading(false);
            // return;
            // }
            try {
                const response = await api.get("/vehicle/list");
                if (
                    response.data.status === "success" &&
                    Array.isArray(response.data.data)
                ) {
                    const options = response.data.data.map((vehicle) => ({
                        value: vehicle.vehicleNo,
                        label: vehicle.vehicleNo,
                    }));
                    setUnitOptions([
                        { value: "", label: "Select Vehicle" },
                        ...options,
                    ]);
                } else {
                    throw new Error("Invalid data format from vehicle API.");
                }
            } catch (err) {
                console.error("Failed to fetch vehicles:", err);
                setError(`Failed to load vehicles: ${err.message}`);
            } finally {
                setIsVehicleLoading(false);
            }
        };
        initialize();
    }, []);
    const handleMouseDown = (e) => {
        if (!isSidebarVisible) return;
        e.preventDefault();
        setIsResizing(true);
        document.body.style.cursor = "col-resize";
        document.body.style.userSelect = "none";
        const container = containerRef.current;
        const startX = e.clientX;
        const containerWidth = container.offsetWidth;
        const startWidth = containerWidth * (leftWidth / 100);
        const handleMouseMove = (e) => {
            const dx = e.clientX - startX;
            let newLeftWidth = ((startWidth + dx) / containerWidth) * 100;
            setLeftWidth(Math.max(35, Math.min(42, newLeftWidth)));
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
    const formatDate = (date) => {
        const pad = (num) => String(num).padStart(2, "0");
        const year = date.getFullYear();
        const month = pad(date.getMonth() + 1);
        const day = pad(date.getDate());
        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };
    const decimate = (arr, max) => {
        if (!Array.isArray(arr) || arr.length <= max) return arr || [];
        const step = Math.ceil(arr.length / max);
        const out = [];
        for (let i = 0; i < arr.length; i += step) out.push(arr[i]);
        if (out[out.length - 1] !== arr[arr.length - 1])
            out.push(arr[arr.length - 1]);
        return out;
    };
    const matchRouteWithCorridor = async (
        latLngs,
        radiusMeters = CORRIDOR_RADIUS_METERS
    ) => {
        if (!latLngs || latLngs.length < 2) return latLngs || [];
        const sample = decimate(latLngs, OSRM_SAMPLE_LIMIT);
        const coordsParam = sample
            .map(([lat, lng]) => `${lng},${lat}`)
            .join(";");
        const radiuses = new Array(sample.length).fill(radiusMeters).join(";");
        const url = `https://router.project-osrm.org/match/v1/driving/${coordsParam}?geometries=geojson&overview=full&tidy=true&radiuses=${radiuses}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`OSRM match failed: ${res.statusText}`);
        const json = await res.json();
        if (
            json.code !== "Ok" ||
            !Array.isArray(json.matchings) ||
            json.matchings.length === 0
        ) {
            throw new Error("OSRM no matchings");
        }
        const best = json.matchings.reduce(
            (acc, m) => (m.confidence > (acc?.confidence || 0) ? m : acc),
            null
        );
        const roadCoords = best.geometry.coordinates || [];
        return roadCoords.map(([lng, lat]) => [lat, lng]);
    };
    const computeRange = (type, start, end, value, unit) => {
        const clampVal = Math.max(1, Number(value) || 1);
        let from = new Date(start);
        let to = new Date(end);
        switch (type) {
            case "Yesterday":
            case "Week":
            case "Month": {
                to = new Date();
                to.setHours(23, 59, 59, 999);
                from = new Date(to);
                if (unit === "weeks") from.setDate(to.getDate() - clampVal * 7);
                else if (unit === "months")
                    from.setMonth(to.getMonth() - clampVal);
                else from.setDate(to.getDate() - clampVal);
                from.setHours(0, 0, 0, 0);
                break;
            }
            case "Today":
            case "Period":
            default: {
                from = new Date(start);
                to = new Date(end);
                break;
            }
        }
        return { from, to };
    };
    const fetchTotalsAndMap = async (from, to) => {
        // if (!apiToken) return toast.error("API Token is missing.");
        setLoading(true);
        setError("");
        setInvalidCount(0);
        try {
            const totalsPayload = {
                vehicle_no: selectedUnit,
                from_datetime: formatDate(from),
                to_datetime: formatDate(to),
                limit: 0,
                page: 1,
            };
            const headers = {
                "Content-Type": "application/json",
                "X-Token-ID": apiToken,
            };
            const totalsRes = await fetch(MESSAGES_API_BASE, {
                method: "POST",
                headers,
                body: JSON.stringify(totalsPayload),
            });
            if (!totalsRes.ok)
                throw new Error(`Totals API error: ${totalsRes.statusText}`);
            const totalsResult = await totalsRes.json();
            if (totalsResult.Response !== "200")
                throw new Error(
                    totalsResult.Message || "Failed to fetch totals"
                );
            const totalsData = Array.isArray(totalsResult.data)
                ? totalsResult.data
                : [];
            const totalsCount =
                Number(totalsResult.total_count ?? totalsData.length) || 0;
            const totalsPages = Math.max(
                1,
                Math.ceil(totalsCount / rowsPerPage)
            );
            const validTotals = totalsData.filter((msg) => {
                const lat = parseFloat(msg.latitude);
                const lon = parseFloat(msg.longitude);
                return (
                    !isNaN(lat) &&
                    !isNaN(lon) &&
                    lat >= -90 &&
                    lat <= 90 &&
                    lon >= -180 &&
                    lon <= 180
                );
            });
            const route = validTotals.map((msg) => [
                parseFloat(msg.latitude),
                parseFloat(msg.longitude),
            ]);
            // let matchedRoute = route;
            // try {
            // matchedRoute = await matchRouteWithCorridor(
            // route,
            // CORRIDOR_RADIUS_METERS
            // );
            // } catch {
            // /* ignore */
            // }
            // setRouteCoordinates(decimate(matchedRoute, MAX_ROUTE_POINTS));
            // Use raw GPS coordinates — matches Track page behavior
            setRouteCoordinates(decimate(route, MAX_ROUTE_POINTS));
            const lastPos =
                validTotals.length > 0
                    ? {
                          lat: parseFloat(validTotals[0].latitude),
                          lng: parseFloat(validTotals[0].longitude),
                          direction: parseInt(validTotals[0].direction || 0),
                          timestamp: validTotals[0].msg_timestamp,
                          speed: parseFloat(validTotals[0].speed || 0),
                          ignition:
                              validTotals[0].ignition === 1 ? "On" : "Off",
                      }
                    : null;
            setLastPosition(lastPos);
            const allMsgsForMap = validTotals.map((msg, index) => ({
                s_no: index + 1,
                vehicle_no: msg.vehicle_no || "N/A",
                trip: msg.trip || "N/A",
                time: msg.msg_timestamp
                    ? new Date(msg.msg_timestamp).toLocaleString()
                    : "N/A",
                latitude: msg.latitude || "N/A",
                longitude: msg.longitude || "N/A",
                speed: msg.speed ? parseInt(msg.speed, 10) : 0,
                ignition: msg.ignition === 1 ? "On" : "Off",
                angle: msg.direction || 0,
                coordinates: [
                    parseFloat(msg.latitude) || null,
                    parseFloat(msg.longitude) || null,
                ],
            }));
            setAllMessages(decimate(allMsgsForMap, MAX_MARKERS));
            setInvalidCount(totalsData.length - validTotals.length);
            const durationHours = totalsResult.total_duration_hours || 0;
            const hours = Math.floor(durationHours);
            const minutes = Math.floor((durationHours - hours) * 60);
            const seconds = Math.round(
                ((durationHours - hours) * 60 - minutes) * 60
            );
            console.log("Totals Result:", messagesData);
            setStatistics({
                totalMessages: totalsCount,
                totalTime: `${String(hours).padStart(2, "0")}:${String(
                    minutes
                ).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
                mileage: `${(totalsResult.total_distance_km || 0).toFixed(
                    1
                )} km`,
                averageSpeed: `${(totalsResult.average_speed_kmh || 0).toFixed(
                    1
                )} km/h`,
                maxSpeed: `${Math.max(
                    0,
                    ...totalsData.map((m) => parseInt(m.speed, 10) || 0)
                )} km/h`,
            });
            setExportData(
                totalsData.map((msg, index) => ({
                    "S.No": index + 1,
                    "Vehicle No": msg.vehicle_no || "",
                    "Trip Id": msg.trip || "",
                    "Msg Time": msg.msg_timestamp || "",
                    Latitude: msg.latitude || "",
                    Longitude: msg.longitude || "",
                    Speed: `${parseInt(msg.speed, 10) || 0} km/h`,
                    Ignition: msg.ignition === 1 ? "On" : "Off",
                    Angle: msg.direction || "",
                }))
            );
            setTotalMessages(totalsCount);
            setTotalPages(totalsPages);
            setShowTrackData(true);
            if (totalsCount === 0)
                setError("No messages found for the selected criteria.");
        } catch (err) {
            setError(`Error fetching totals/map: ${err.message}`);
            setShowTrackData(false);
            setAllMessages([]);
            setRouteCoordinates([]);
            setLastPosition(null);
            setStatistics({
                totalMessages: 0,
                totalTime: "00:00:00",
                mileage: "0 km",
                averageSpeed: "0 km/h",
                maxSpeed: "0 km/h",
            });
            setTotalMessages(0);
            setTotalPages(1);
            setExportData([]);
            setInvalidCount(0);
        } finally {
            setLoading(false);
        }
    };
    const fetchPageData = async (page = 1, from, to) => {
        if (!selectedUnit) {
            setError("Please select a vehicle to proceed.");
            return;
        }
        if (!apiToken) return toast.error("API Token is missing.");
        setPageLoading(true);
        setError("");
        try {
            const pagePayload = {
                vehicle_no: selectedUnit,
                from_datetime: formatDate(from),
                to_datetime: formatDate(to),
                limit: rowsPerPage,
                page,
                page_no: page,
                per_page: rowsPerPage,
                offset: (page - 1) * rowsPerPage,
            };
            const headers = {
                "Content-Type": "application/json",
                "X-Token-ID": apiToken,
            };
            const pageRes = await fetch(MESSAGES_API_BASE, {
                method: "POST",
                headers,
                body: JSON.stringify(pagePayload),
            });
            if (!pageRes.ok)
                throw new Error(`Page API error: ${pageRes.statusText}`);
            const pageResult = await pageRes.json();
            if (pageResult.Response !== "200")
                throw new Error(
                    pageResult.Message || "Failed to fetch page data"
                );
            const pageDataRaw = Array.isArray(pageResult.data)
                ? pageResult.data
                : [];
            const pageData = pageDataRaw.slice(0, rowsPerPage);
            const paginatedMessages = pageData.map((msg, index) => ({
                s_no: (page - 1) * rowsPerPage + index + 1,
                vehicle_no: msg.vehicle_no || "N/A",
                trip: msg.trip || "N/A",
                time: msg.msg_timestamp
                    ? new Date(msg.msg_timestamp).toLocaleString()
                    : "N/A",
                latitude: msg.latitude || "N/A",
                longitude: msg.longitude || "N/A",
                speed: msg.speed ? parseInt(msg.speed, 10) : 0,
                ignition: msg.ignition === 1 ? "On" : "Off",
                angle: msg.direction || 0,
                coordinates: [
                    parseFloat(msg.latitude) || null,
                    parseFloat(msg.longitude) || null,
                ],
            }));
            setMessagesData((prev) =>
                sortData(
                    paginatedMessages,
                    sortConfig.key,
                    sortConfig.direction
                )
            );
            setCurrentPage(page);
        } catch (err) {
            setError(`Error fetching page: ${err.message}`);
            setMessagesData([]);
        } finally {
            setPageLoading(false);
        }
    };
    const handleExecute = async () => {
        const { from, to } = computeRange(
            activeType,
            startDate,
            endDate,
            timeValue,
            timeUnit
        );
        if (to <= from) {
            setError("End date must be after start date");
            return;
        }
        setCurrentPage(1);
        await fetchTotalsAndMap(from, to);
        await fetchPageData(1, from, to);
    };
    const handleClear = () => {
        setSelectedUnit("");
        setActiveType("Today");
        const from = new Date();
        from.setHours(0, 0, 0, 0);
        const to = new Date();
        to.setHours(23, 59, 59, 999);
        setStartDate(from);
        setEndDate(to);
        setShowTrackData(false);
        setMessagesData([]);
        setAllMessages([]);
        setRouteCoordinates([]);
        setLastPosition(null);
        setShowRedPoints(false);
        setStatistics({
            totalMessages: 0,
            totalTime: "00:00:00",
            mileage: "0 km",
            averageSpeed: "0 km/h",
            maxSpeed: "0 km/h",
        });
        setTotalMessages(0);
        setTotalPages(1);
        setCurrentPage(1);
        setExportData([]);
        setError("");
        setInvalidCount(0);
        setSortConfig({ key: "s_no", direction: "asc" });
    };
    const handleTypeChange = (type) => {
        setActiveType(type);
        if (type === "Today") {
            const d = new Date();
            const todayStart = new Date(
                d.getFullYear(),
                d.getMonth(),
                d.getDate(),
                0,
                0,
                0,
                0
            );
            const todayEnd = new Date(
                d.getFullYear(),
                d.getMonth(),
                d.getDate(),
                23,
                59,
                59,
                999
            );
            setStartDate(todayStart);
            setEndDate(todayEnd);
        } else if (UNIT_BY_TYPE[type]) {
            setTimeUnit(UNIT_BY_TYPE[type]);
            if (!timeValue || timeValue < 1) setTimeValue(1);
        }
    };
    useEffect(() => {
        if (["Yesterday", "Week", "Month"].includes(activeType)) {
            const { from, to } = computeRange(
                activeType,
                startDate,
                endDate,
                timeValue,
                timeUnit
            );
            setStartDate(from);
            setEndDate(to);
        }
    }, [timeValue, timeUnit, activeType]);
    const handlePageChange = (newPage) => {
        if (loading || pageLoading) return;
        if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
            const { from, to } = computeRange(
                activeType,
                startDate,
                endDate,
                timeValue,
                timeUnit
            );
            fetchPageData(newPage, from, to);
        }
    };
    const renderPageNumbers = () => {
        const pages = [];
        const pageNeighbours = 1;
        const totalNumbers = pageNeighbours * 2 + 5;
        if (totalPages <= totalNumbers) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            const leftBound = currentPage - pageNeighbours;
            const rightBound = currentPage + pageNeighbours;
            const hasLeftSpill = leftBound > 2;
            const hasRightSpill = rightBound < totalPages - 1;
            pages.push(1);
            if (hasLeftSpill) pages.push("...");
            const startPage = hasLeftSpill ? leftBound : 2;
            const endPage = hasRightSpill ? rightBound : totalPages - 1;
            for (let i = startPage; i <= endPage; i++) pages.push(i);
            if (hasRightSpill) pages.push("...");
            pages.push(totalPages);
        }
        return pages.map((page, index) => {
            if (page === "...")
                return (
                    <span
                        key={`dots-${index}`}
                        className="mx-1 align-self-center"
                    >
                        ...
                    </span>
                );
            return (
                <button
                    key={page}
                    className={`btn btn-sm ${
                        currentPage === page
                            ? "btn-primary"
                            : "btn-outline-secondary"
                    }`}
                    onClick={() => handlePageChange(page)}
                >
                    {page}
                </button>
            );
        });
    };
    return (
        <div className="monitoring-container mb-5">
            <ToastContainer position="top-right" autoClose={3000} />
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
                        className="sidebar-container p-3"
                        style={{
                            width: `${leftWidth}%`,
                            minWidth: "300px",
                            transition: isResizing
                                ? "none"
                                : "width 0.2s ease-out",
                            overflowY: "auto",
                            backgroundColor: "#f8f9fa",
                            borderRight: "1px solid #dee2e6",
                        }}
                    >
                        <div className="mb-3 row align-items-center">
                            <label className="col-sm-3 col-form-label fw-bold">
                                Vehicle:
                            </label>
                            <div className="col-sm-9">
                                <Select
                                    options={unitOptions}
                                    value={unitOptions.find(
                                        (o) => o.value === selectedUnit
                                    )}
                                    onChange={(opt) =>
                                        setSelectedUnit(opt ? opt.value : "")
                                    }
                                    styles={customStyles}
                                    isSearchable
                                    isLoading={isVehicleLoading}
                                    placeholder={
                                        isVehicleLoading
                                            ? "Loading..."
                                            : "Select Vehicle"
                                    }
                                    isDisabled={isVehicleLoading}
                                />
                            </div>
                        </div>
                        <div className="mb-3 row align-items-center">
                            <label
                                className="col-sm-3 col-form-label fw-bold"
                                htmlFor="showRedPoints"
                            >
                                Show Messages:
                            </label>
                            <div className="col-sm-9">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id="showRedPoints"
                                    checked={showRedPoints}
                                    onChange={(e) =>
                                        setShowRedPoints(e.target.checked)
                                    }
                                />
                            </div>
                        </div>
                        <div className="mb-3 row align-items-center">
                            <div
                                className="btn-group btn-sm w-100"
                                role="group"
                            >
                                {[
                                    "Today",
                                    "Yesterday",
                                    "Week",
                                    "Month",
                                    "Period",
                                ].map((label) => (
                                    <button
                                        key={label}
                                        type="button"
                                        className={`btn btn-sm w-100 ${
                                            activeType === label
                                                ? "btn-primary"
                                                : "btn-outline-secondary"
                                        }`}
                                        onClick={() => handleTypeChange(label)}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {["Today", "Period"].includes(activeType) && (
                            <div className="mb-3">
                                <div className="row">
                                    <label className="col-sm-3 col-form-label fw-bold">
                                        From:
                                    </label>
                                    <div className="col-sm-9">
                                        <DatePicker
                                            selected={startDate}
                                            onChange={(date) =>
                                                setStartDate(date || new Date())
                                            }
                                            showTimeSelect
                                            dateFormat="dd-MM-yyyy HH:mm"
                                            className="form-control form-control-sm"
                                            timeFormat="HH:mm"
                                        />
                                    </div>
                                </div>
                                <div className="row mt-2">
                                    <label className="col-sm-3 col-form-label fw-bold">
                                        To:
                                    </label>
                                    <div className="col-sm-9">
                                        <DatePicker
                                            selected={endDate}
                                            onChange={(date) =>
                                                setEndDate(date || new Date())
                                            }
                                            showTimeSelect
                                            dateFormat="dd-MM-yyyy HH:mm"
                                            className="form-control form-control-sm"
                                            timeFormat="HH:mm"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                        {(activeType === "Yesterday" ||
                            activeType === "Week" ||
                            activeType === "Month") && (
                            <div className="mb-3">
                                <div className="row">
                                    <label className="col-sm-3 col-form-label fw-bold">
                                        For previous:
                                    </label>
                                    <div className="col-sm-9 d-flex align-items-center">
                                        <input
                                            type="number"
                                            className="form-control form-control-sm"
                                            value={timeValue}
                                            onChange={(e) =>
                                                setTimeValue(
                                                    Math.max(
                                                        1,
                                                        parseInt(
                                                            e.target.value
                                                        ) || 1
                                                    )
                                                )
                                            }
                                            min="1"
                                            style={{ width: "30%" }}
                                        />
                                        <select
                                            className="form-select form-select-sm ms-2"
                                            style={{ width: "70%" }}
                                            value={timeUnit}
                                            onChange={(e) =>
                                                setTimeUnit(e.target.value)
                                            }
                                        >
                                            <option
                                                value="days"
                                                disabled={
                                                    activeType !== "Yesterday"
                                                }
                                            >
                                                days
                                            </option>
                                            <option
                                                value="weeks"
                                                disabled={activeType !== "Week"}
                                            >
                                                weeks
                                            </option>
                                            <option
                                                value="months"
                                                disabled={
                                                    activeType !== "Month"
                                                }
                                            >
                                                months
                                            </option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div className="d-flex justify-content-end gap-2 mt-3">
                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={handleClear}
                            >
                                Clear
                            </button>
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={handleExecute}
                                disabled={
                                    loading || isVehicleLoading || !selectedUnit
                                }
                            >
                                {loading ? "Executing..." : "Execute"}
                            </button>
                        </div>

                        <div>
                            {loading ? (
                                <div
                                    className="d-flex justify-content-center align-items-center"
                                    style={{ height: "30vh" }}
                                >
                                    <div className="text-center">
                                        <div
                                            className="spinner-border text-primary"
                                            role="status"
                                        >
                                            <span className="visually-hidden">
                                                Loading...
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                showTrackData && (
                                    <div className="mt-3">
                                        <h6 className="fw-bold mb-2">
                                            Statistics
                                        </h6>
                                        <div className="table-responsive">
                                            <table className="table table-sm table-bordered table-striped">
                                                <tbody>
                                                    <tr>
                                                        <th>Total Messages</th>
                                                        <td>
                                                            {
                                                                statistics.totalMessages
                                                            }
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <th>Total Time</th>
                                                        <td>
                                                            {
                                                                statistics.totalTime
                                                            }
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <th>Mileage</th>
                                                        <td>
                                                            {statistics.mileage}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <th>Average Speed</th>
                                                        <td>
                                                            {
                                                                statistics.averageSpeed
                                                            }
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <th>Maximum Speed</th>
                                                        <td>
                                                            {
                                                                statistics.maxSpeed
                                                            }
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )
                            )}
                        </div>
                        {error && (
                            <div
                                className="text-danger mt-2"
                                style={{ fontSize: "0.8rem" }}
                            >
                                {error}
                            </div>
                        )}
                        {invalidCount > 0 && (
                            <div
                                className="text-warning mt-2"
                                style={{ fontSize: "0.8rem" }}
                            >
                                {invalidCount} messages have invalid location
                                data.
                            </div>
                        )}
                    </div>
                )}
                {isSidebarVisible && (
                    <div
                        className="resizer-line"
                        onMouseDown={handleMouseDown}
                        style={{
                            cursor: "col-resize",
                            width: "5px",
                            backgroundColor: "#dee2e6",
                        }}
                    />
                )}
                <div
                    className="right-content-container"
                    style={{
                        width: isSidebarVisible
                            ? `${100 - leftWidth}%`
                            : "100%",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        transition: isResizing ? "none" : "width 0.2s ease-out",
                    }}
                >
                    <div
                        className="map-container"
                        style={{
                            height: showTrackData ? "60%" : "100%",
                            width: "100%",
                            transition: "height 0.3s ease",
                            borderBottom: showTrackData
                                ? "1px solid #dee2e6"
                                : "none",
                        }}
                    >
                        <MapComponent
                            key={mapKey}
                            isSidebarVisible={isSidebarVisible}
                            routeCoordinates={routeCoordinates}
                            allMessages={allMessages}
                            lastPosition={lastPosition}
                            showRedPoints={showRedPoints}
                            pageType="track"
                        />
                    </div>
                    {showTrackData && (
                        <div
                            className="track-data-container mb-2"
                            style={{
                                height: "40%",
                                backgroundColor: "#fff",
                                padding: "15px",
                                overflowY: "auto",
                                borderTop: "1px solid #dee2e6",
                            }}
                        >
                            <div className="d-flex justify-content-between">
                                <div>
                                    <h6 className="mb-3 fw-bold">
                                        Messages{" "}
                                        <span className="text-danger fs-15">
                                            ({totalMessages})
                                        </span>
                                    </h6>
                                </div>
                                <div>
                                    <CSVLink
                                        data={exportData}
                                        filename={`vehicle_${selectedUnit}_messages.csv`}
                                        className="btn btn-outline-secondary btn-sm"
                                        disabled={exportData.length === 0}
                                    >
                                        CSV
                                    </CSVLink>
                                </div>
                            </div>
                            {loading ||
                            (pageLoading && messagesData.length === 0) ? (
                                <p className="d-flex justify-content-center align-items-center">
                                    <img
                                        src={LoaderGif}
                                        alt="Loading..."
                                        style={{ height: 40 }}
                                    />
                                </p>
                            ) : messagesData.length > 0 ? (
                                <>
                                    <div className="table-responsive mb-0">
                                        <table className="table table-sm table-bordered table-hover table-striped">
                                            <thead className="table-dark">
                                                <tr>
                                                    <th
                                                        style={{
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() =>
                                                            handleSort("s_no")
                                                        }
                                                    >
                                                        {" "}
                                                        S.No{" "}
                                                        {sortConfig.key ===
                                                            "s_no" &&
                                                            (sortConfig.direction ===
                                                            "asc"
                                                                ? "↑"
                                                                : "↓")}
                                                    </th>
                                                    <th
                                                        style={{
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() =>
                                                            handleSort(
                                                                "vehicle_no"
                                                            )
                                                        }
                                                    >
                                                        {" "}
                                                        Vehicle No{" "}
                                                        {sortConfig.key ===
                                                            "vehicle_no" &&
                                                            (sortConfig.direction ===
                                                            "asc"
                                                                ? "↑"
                                                                : "↓")}
                                                    </th>
                                                    <th
                                                        style={{
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() =>
                                                            handleSort("trip")
                                                        }
                                                    >
                                                        {" "}
                                                        Trip Id{" "}
                                                        {sortConfig.key ===
                                                            "trip" &&
                                                            (sortConfig.direction ===
                                                            "asc"
                                                                ? "↑"
                                                                : "↓")}
                                                    </th>
                                                    <th
                                                        style={{
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() =>
                                                            handleSort("time")
                                                        }
                                                    >
                                                        {" "}
                                                        Msg Time{" "}
                                                        {sortConfig.key ===
                                                            "time" &&
                                                            (sortConfig.direction ===
                                                            "asc"
                                                                ? "↑"
                                                                : "↓")}
                                                    </th>
                                                    <th
                                                        style={{
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() =>
                                                            handleSort(
                                                                "latitude"
                                                            )
                                                        }
                                                    >
                                                        {" "}
                                                        Lat{" "}
                                                        {sortConfig.key ===
                                                            "latitude" &&
                                                            (sortConfig.direction ===
                                                            "asc"
                                                                ? "↑"
                                                                : "↓")}
                                                    </th>
                                                    <th
                                                        style={{
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() =>
                                                            handleSort(
                                                                "longitude"
                                                            )
                                                        }
                                                    >
                                                        {" "}
                                                        Long{" "}
                                                        {sortConfig.key ===
                                                            "longitude" &&
                                                            (sortConfig.direction ===
                                                            "asc"
                                                                ? "↑"
                                                                : "↓")}
                                                    </th>
                                                    <th
                                                        style={{
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() =>
                                                            handleSort("speed")
                                                        }
                                                    >
                                                        {" "}
                                                        Speed (km/h){" "}
                                                        {sortConfig.key ===
                                                            "speed" &&
                                                            (sortConfig.direction ===
                                                            "asc"
                                                                ? "↑"
                                                                : "↓")}
                                                    </th>
                                                    <th
                                                        style={{
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() =>
                                                            handleSort(
                                                                "ignition"
                                                            )
                                                        }
                                                    >
                                                        {" "}
                                                        Ignition{" "}
                                                        {sortConfig.key ===
                                                            "ignition" &&
                                                            (sortConfig.direction ===
                                                            "asc"
                                                                ? "↑"
                                                                : "↓")}
                                                    </th>
                                                    <th
                                                        style={{
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() =>
                                                            handleSort("angle")
                                                        }
                                                    >
                                                        {" "}
                                                        Angle{" "}
                                                        {sortConfig.key ===
                                                            "angle" &&
                                                            (sortConfig.direction ===
                                                            "asc"
                                                                ? "↑"
                                                                : "↓")}
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {messagesData.map((row) => (
                                                    <tr key={row.s_no}>
                                                        <td>{row.s_no}</td>
                                                        <td>
                                                            {row.vehicle_no}
                                                        </td>
                                                        <td>{row.trip}</td>
                                                        <td>
                                                            {new Date(row.time)
                                                                .toLocaleString(
                                                                    "en-GB",
                                                                    {
                                                                        day: "2-digit",
                                                                        month: "2-digit",
                                                                        year: "numeric",
                                                                        hour: "numeric",
                                                                        minute: "numeric",
                                                                        second: "numeric",
                                                                        hour12: true,
                                                                    }
                                                                )
                                                                .replaceAll(
                                                                    "/",
                                                                    "-"
                                                                )}
                                                        </td>
                                                        <td>{row.latitude}</td>
                                                        <td>{row.longitude}</td>
                                                        <td>{row.speed}</td>
                                                        <td className="text-center">
                                                            <i
                                                                className={`bx bx-power-off fw-bold ${
                                                                    row.ignition ===
                                                                    "On"
                                                                        ? "text-success"
                                                                        : "text-danger"
                                                                }`}
                                                                title={
                                                                    row.ignition
                                                                }
                                                                style={{
                                                                    fontSize:
                                                                        "1rem",
                                                                }}
                                                            ></i>
                                                        </td>
                                                        <td>{row.angle}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center fs-13 mt-2">
                                        <div>
                                            Page {currentPage} of {totalPages}
                                        </div>
                                        {totalPages > 1 && (
                                            <div className="d-flex align-items-center gap-1">
                                                <button
                                                    className="btn btn-sm btn-outline-secondary"
                                                    onClick={() =>
                                                        handlePageChange(1)
                                                    }
                                                    disabled={currentPage === 1}
                                                    title="First"
                                                >
                                                    <i
                                                        className="bx bx-chevrons-left"
                                                        style={{
                                                            fontSize: "1.2rem",
                                                        }}
                                                    ></i>
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-secondary"
                                                    onClick={() =>
                                                        handlePageChange(
                                                            currentPage - 1
                                                        )
                                                    }
                                                    disabled={currentPage === 1}
                                                    title="Previous"
                                                >
                                                    <i
                                                        className="bx bx-chevron-left"
                                                        style={{
                                                            fontSize: "1.2rem",
                                                        }}
                                                    ></i>
                                                </button>
                                                {renderPageNumbers()}
                                                <button
                                                    className="btn btn-sm btn-outline-secondary"
                                                    onClick={() =>
                                                        handlePageChange(
                                                            currentPage + 1
                                                        )
                                                    }
                                                    disabled={
                                                        currentPage ===
                                                        totalPages
                                                    }
                                                    title="Next"
                                                >
                                                    <i
                                                        className="bx bx-chevron-right"
                                                        style={{
                                                            fontSize: "1.2rem",
                                                        }}
                                                    ></i>
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-secondary"
                                                    onClick={() =>
                                                        handlePageChange(
                                                            totalPages
                                                        )
                                                    }
                                                    disabled={
                                                        currentPage ===
                                                        totalPages
                                                    }
                                                    title="Last"
                                                >
                                                    <i
                                                        className="bx bx-chevrons-right"
                                                        style={{
                                                            fontSize: "1.2rem",
                                                        }}
                                                    ></i>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <p className="text-muted">
                                    No messages to display.
                                </p>
                            )}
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
export default Messages;
