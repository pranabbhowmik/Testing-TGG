// import React, {
//   useRef,
//   useState,
//   useEffect,
//   useCallback,
//   useMemo,
// } from "react";
// import {
//   MapContainer,
//   TileLayer,
//   Popup,
//   useMap,
//   Circle,
//   Tooltip,
// } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import Footer from "../Components/Footer";
// import "../styles/Geofence.css";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import api from "../Apicalling/api";
// import Select from "react-select";
// import { BiLoaderAlt } from "react-icons/bi";

// // --- Leaflet Icon Fix ---
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
//   iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
//   shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
// });

// // --- Utility Functions ---
// const debounce = (func, delay) => {
//   let timeout;
//   return function (...args) {
//     clearTimeout(timeout);
//     timeout = setTimeout(() => func.apply(this, args), delay);
//   };
// };

// // --- Map Controls ---
// const MapTypeControl = ({ onMapTypeChange }) => {
//   const map = useMap();
//   const [showDropdown, setShowDropdown] = useState(false);
//   const mapTypes = [
//     { value: "openstreetmap", label: "Street Map" },
//     { value: "esri", label: "Satellite" },
//     { value: "opentopomap", label: "OpenTopoMap" },
//     { value: "carto_voyager", label: "CartoDB Voyager" },
//   ];
//   const customStyles = {
//     control: (p) => ({
//       ...p,
//       minHeight: "30px",
//       height: "30px",
//       width: "150px",
//       fontSize: "12px",
//     }),
//     valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//     indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//     option: (p, { isSelected }) => ({
//       ...p,
//       fontSize: "12px",
//       padding: "6px 10px",
//       backgroundColor: isSelected ? "#0d6efd" : "white",
//       color: isSelected ? "white" : "black",
//     }),
//     menu: (p) => ({ ...p, zIndex: 9999 }),
//   };

//   useEffect(() => {
//     const div = L.DomUtil.create(
//       "div",
//       "leaflet-control leaflet-control-custom"
//     );
//     div.style.backgroundColor = "white";
//     div.style.padding = "5px";
//     div.style.border = "2px solid rgba(0,0,0,0.2)";
//     div.style.borderRadius = "5px";
//     div.innerHTML = '<span style="cursor:pointer;">🗺️</span>';

//     const ctrl = L.Control.extend({
//       options: { position: "topleft" },
//       onAdd: () => {
//         L.DomEvent.on(div, "click", (e) => {
//           e.stopPropagation();
//           setShowDropdown((v) => !v);
//         });
//         return div;
//       },
//     });
//     const instance = new ctrl().addTo(map);
//     return () => instance.remove();
//   }, [map]);

//   return (
//     <div
//       style={{
//         position: "absolute",
//         top: "50px",
//         left: "10px",
//         zIndex: 1000,
//         display: showDropdown ? "block" : "none",
//       }}
//     >
//       <Select
//         options={mapTypes}
//         onChange={(s) => {
//           onMapTypeChange(s.value);
//           setShowDropdown(false);
//         }}
//         styles={customStyles}
//         placeholder="Select Map Type"
//         menuIsOpen={showDropdown}
//         onMenuClose={() => setShowDropdown(false)}
//       />
//     </div>
//   );
// };

// const MapWithResize = ({ isSidebarVisible, leftWidth }) => {
//   const map = useMap();
//   useEffect(() => {
//     const resizeMap = () =>
//       setTimeout(() => {
//         if (map) map.invalidateSize();
//       }, 300);
//     const debouncedResize = debounce(resizeMap, 350);
//     window.addEventListener("resize", debouncedResize);
//     if (map) {
//       resizeMap();
//     }
//     return () => window.removeEventListener("resize", debouncedResize);
//   }, [isSidebarVisible, leftWidth, map]);
//   return null;
// };

// const Geofence = () => {
//   // --- State Management ---
//   const [loading, setLoading] = useState(true);
//   const [geofences, setGeofences] = useState([]);
//   const [selectedGeofences, setSelectedGeofences] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [mapType, setMapType] = useState("openstreetmap");

//   // Pagination state
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalItems, setTotalItems] = useState(0);
//   const limit = 20; // 20 items per page

//   // UI State
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeTab, setActiveTab] = useState("Centers");
//   const containerRef = useRef(null);
//   const mapRef = useRef(null);
//   const [mapKey, setMapKey] = useState(Date.now());

//   // --- Data Fetching ---
//   const fetchGeofenceData = useCallback(
//     async (pageNum = 1) => {
//       setLoading(true);
//       try {
//         const response = await api.get(
//           `geofence/list?page=${pageNum}&page_size=${limit}`
//         );

//         if (
//           response.data &&
//           response.data.status === "success" &&
//           Array.isArray(response.data.data)
//         ) {
//           const formattedGeofences = response.data.data.map((item) => ({
//             id: item.id,
//             name: item.centerName,
//             centerType: item.centerType,
//             lat: parseFloat(item.latitude),
//             lng: parseFloat(item.longitude),
//             radius: parseFloat(item.radius),
//             taluka: item.taluka,
//             village: item.village,
//             district: item.district,
//             enabled: item.status === "Active",
//           }));

//           setGeofences(formattedGeofences);

//           // Automatically select all geofences on current page
//           setSelectedGeofences(formattedGeofences.map((g) => g.id));

//           // Set pagination info
//           setTotalItems(
//             response.data.totalCount ||
//               response.data.total ||
//               formattedGeofences.length
//           );
//           setTotalPages(
//             Math.max(
//               1,
//               Math.ceil(
//                 (response.data.totalCount ||
//                   response.data.total ||
//                   formattedGeofences.length) / limit
//               )
//             )
//           );
//           setPage(pageNum);
//         } else {
//           toast.error(
//             "Failed to fetch geofence data: Invalid response format."
//           );
//           setGeofences([]);
//           setTotalItems(0);
//           setTotalPages(1);
//         }
//       } catch (err) {
//         console.error("Failed to fetch geofences:", err);
//         toast.error(
//           err.response?.data?.message ||
//             err.message ||
//             "Failed to fetch geofences"
//         );
//         setGeofences([]);
//         setTotalItems(0);
//         setTotalPages(1);
//       } finally {
//         setLoading(false);
//       }
//     },
//     [limit]
//   );

//   useEffect(() => {
//     fetchGeofenceData(1);
//   }, [fetchGeofenceData]);

//   // --- Filtering ---
//   const filteredGeofences = useMemo(
//     () =>
//       geofences.filter((g) => {
//         const query = searchTerm.toLowerCase();
//         return (
//           g.name?.toLowerCase().includes(query) ||
//           g.centerType?.toLowerCase().includes(query) ||
//           g.taluka?.toLowerCase().includes(query) ||
//           g.village?.toLowerCase().includes(query) ||
//           g.district?.toLowerCase().includes(query)
//         );
//       }),
//     [geofences, searchTerm]
//   );

//   // --- Handlers ---
//   const handleTabChange = (tab) => setActiveTab(tab);

//   const toggleSidebar = () => {
//     setIsSidebarVisible(!isSidebarVisible);
//     setMapKey(Date.now());
//   };

//   const handleRowClick = (geofence) => {
//     if (mapRef.current && geofence.lat && geofence.lng) {
//       const zoomLevel = 15;
//       mapRef.current.setView([geofence.lat, geofence.lng], zoomLevel);
//     }
//   };

//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);
//     document.body.style.cursor = "col-resize";
//     document.body.style.userSelect = "none";

//     const localContainerRef = containerRef.current;
//     if (!localContainerRef) return;

//     const startX = e.clientX;
//     const containerWidth = localContainerRef.offsetWidth;
//     const startLeftPercent = leftWidth;

//     const handleMouseMove = (moveEvent) => {
//       const dx = moveEvent.clientX - startX;
//       let newLeftWidthPercent = startLeftPercent + (dx / containerWidth) * 100;
//       newLeftWidthPercent = Math.max(30, Math.min(42, newLeftWidthPercent));
//       setLeftWidth(newLeftWidthPercent);
//     };

//     const handleMouseUp = () => {
//       setIsResizing(false);
//       document.body.style.cursor = "";
//       document.body.style.userSelect = "";
//       document.removeEventListener("mousemove", handleMouseMove);
//       document.removeEventListener("mouseup", handleMouseUp);
//       setMapKey(Date.now());
//     };

//     document.addEventListener("mousemove", handleMouseMove);
//     document.addEventListener("mouseup", handleMouseUp);
//   };

//   const handleSelectAll = (e) => {
//     if (e.target.checked) {
//       setSelectedGeofences(filteredGeofences.map((g) => g.id));
//     } else {
//       setSelectedGeofences([]);
//     }
//   };

//   const handleSelectSingle = (id) => {
//     setSelectedGeofences((prev) =>
//       prev.includes(id) ? prev.filter((geoId) => geoId !== id) : [...prev, id]
//     );
//   };

//   const isAllSelected =
//     filteredGeofences.length > 0 &&
//     selectedGeofences.length === filteredGeofences.length;

//   // Pagination calculations
//   const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
//   const endItem = Math.min(page * limit, totalItems);

//   // --- Render Functions ---
//   const renderMapGeofences = useMemo(() => {
//     return geofences
//       .filter((gf) => selectedGeofences.includes(gf.id))
//       .map((geofence) => {
//         if (
//           isNaN(geofence.lat) ||
//           isNaN(geofence.lng) ||
//           isNaN(geofence.radius)
//         ) {
//           return null;
//         }
//         return (
//           <Circle
//             key={`map-geo-${geofence.id}`}
//             center={[geofence.lat, geofence.lng]}
//             radius={geofence.radius}
//             pathOptions={{
//               color: "#00a303ff",
//               fillColor: "#00da04ff",
//               fillOpacity: 0.2,
//             }}
//           >
//             <Popup className="design">
//               <div className="popup-table">
//                 <table>
//                   <tbody>
//                     <tr>
//                       <th>Name :</th>
//                       <td>{geofence.name}</td>
//                     </tr>
//                     <tr>
//                       <th>District :</th>
//                       <td>{geofence.district}</td>
//                     </tr>
//                     <tr>
//                       <th>Radius :</th>
//                       <td>{geofence.radius} m</td>
//                     </tr>
//                   </tbody>
//                 </table>
//               </div>
//             </Popup>

//             <Tooltip
//               permanent
//               direction="center"
//               offset={[0, 0]}
//               opacity={0.85}
//               className="geofence-map-label"
//             >
//               {geofence.name}
//             </Tooltip>
//           </Circle>
//         );
//       });
//   }, [geofences, selectedGeofences]);

//   const renderCentersTable = () => (
//     <div className="table-container">
//       <table className="table table-sm table-hover small">
//         <thead className="table-light sticky-top">
//           <tr>
//             <th>
//               <input
//                 type="checkbox"
//                 className="form-check-input"
//                 checked={isAllSelected}
//                 onChange={handleSelectAll}
//                 title="Select/Deselect All"
//               />
//             </th>
//             <th>S.No</th>
//             <th>Center Name</th>
//             <th>Center Type</th>
//             <th>Taluka</th>
//             <th>Village</th>
//             <th>Status</th>
//           </tr>
//         </thead>
//         <tbody>
//           {filteredGeofences.map((gf, index) => (
//             <tr
//               key={gf.id}
//               onClick={() => handleRowClick(gf)}
//               style={{ cursor: "pointer" }}
//             >
//               <td>
//                 <input
//                   type="checkbox"
//                   className="form-check-input"
//                   checked={selectedGeofences.includes(gf.id)}
//                   onChange={(e) => {
//                     e.stopPropagation();
//                     handleSelectSingle(gf.id);
//                   }}
//                 />
//               </td>
//               <td>{(page - 1) * limit + index + 1}</td>
//               <td>{gf.name}</td>
//               <td>{gf.centerType}</td>
//               <td>{gf.taluka}</td>
//               <td>{gf.village}</td>
//               <td>
//                 <span
//                   className={`badge bg-${gf.enabled ? "success" : "secondary"}`}
//                 >
//                   {gf.enabled ? "Active" : "Inactive"}
//                 </span>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>

//       {/* Pagination */}
//       {totalItems > 0 && (
//         <div className="d-flex justify-content-between align-items-center p-2 border-top bg-light">
//           <div className="text-muted fs-13">
//             {totalItems === 0
//               ? "No items"
//               : `Showing ${startItem} to ${endItem} of ${totalItems} entries`}
//           </div>

//           <div className="d-flex justify-content-center">
//             <div
//               className="btn-group"
//               role="group"
//               aria-label="Pagination Buttons"
//             >
//               <button
//                 className="btn btn-outline-primary btn-sm"
//                 disabled={page === 1}
//                 onClick={() => fetchGeofenceData(page - 1)}
//               >
//                 Previous
//               </button>

//               {[1, 2].map(
//                 (pno) =>
//                   pno <= totalPages && (
//                     <button
//                       key={pno}
//                       className={`btn btn-sm ${
//                         pno === page ? "btn-primary" : "btn-outline-primary"
//                       }`}
//                       onClick={() => fetchGeofenceData(pno)}
//                     >
//                       {pno}
//                     </button>
//                   )
//               )}

//               {totalPages > 4 && page > 3 && (
//                 <button className="btn btn-outline-secondary btn-sm" disabled>
//                   ...
//                 </button>
//               )}

//               {[...Array(totalPages)]
//                 .map((_, i) => i + 1)
//                 .filter(
//                   (pno) =>
//                     pno > 2 && pno < totalPages - 1 && Math.abs(page - pno) <= 1
//                 )
//                 .map((pno) => (
//                   <button
//                     key={pno}
//                     className={`btn btn-sm ${
//                       pno === page ? "btn-primary" : "btn-outline-primary"
//                     }`}
//                     onClick={() => fetchGeofenceData(pno)}
//                   >
//                     {pno}
//                   </button>
//                 ))}

//               {totalPages > 4 && page < totalPages - 2 && (
//                 <button className="btn btn-outline-secondary btn-sm" disabled>
//                   ...
//                 </button>
//               )}

//               {[totalPages - 1, totalPages].map(
//                 (pno) =>
//                   pno > 2 && (
//                     <button
//                       key={pno}
//                       className={`btn btn-sm ${
//                         pno === page ? "btn-primary" : "btn-outline-primary"
//                       }`}
//                       onClick={() => fetchGeofenceData(pno)}
//                     >
//                       {pno}
//                     </button>
//                   )
//               )}

//               <button
//                 className="btn btn-outline-primary btn-sm"
//                 disabled={page === totalPages}
//                 onClick={() => fetchGeofenceData(page + 1)}
//               >
//                 Next
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );

//   const mapUrls = {
//     openstreetmap: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
//     esri: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
//     opentopomap: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
//     carto_voyager:
//       "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
//   };

//   const mapAttributions = {
//     openstreetmap:
//       '© <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
//     esri: "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
//     opentopomap:
//       'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)',
//     carto_voyager:
//       '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
//   };

//   return (
//     <div className="monitoring-container">
//       <ToastContainer
//         position="top-right"
//         autoClose={3000}
//         hideProgressBar={false}
//       />

//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{ height: "calc(100vh - 60px)" }}
//       >
//         {isSidebarVisible && (
//           <div
//             className="sidebar-container p-3"
//             style={{
//               width: `${leftWidth}%`,
//               transition: isResizing ? "none" : "width 0.2s ease-out",
//               overflowY: "auto",
//               backgroundColor: "#f8f9fa",
//               borderRight: "1px solid #dee2e6",
//             }}
//           >
//             <div className="sidebar-header d-flex justify-content-between align-items-center p-0">
//               <ul className="nav nav-tabs border-0 w-100 d-flex justify-content-around">
//                 <li className="nav-item flex-fill text-center">
//                   <button
//                     className={`nav-link border-0 rounded-0 w-100 ${
//                       activeTab === "Centers"
//                         ? "active txt-primary border-bottom border-2 border-primary"
//                         : "text-secondary"
//                     }`}
//                     onClick={() => handleTabChange("Centers")}
//                   >
//                     Centers
//                   </button>
//                 </li>
//               </ul>
//             </div>

//             <div className="d-flex flex-column flex-grow-1 overflow-hidden">
//               <div className="d-flex align-items-center gap-2 px-3 py-2 border-bottom flex-wrap bg-white">
//                 <div className="ms-auto">
//                   <div
//                     className="input-group input-group-sm"
//                     style={{ width: "200px" }}
//                   >
//                     <span className="input-group-text">
//                       <i className="bx bx-search"></i>
//                     </span>
//                     <input
//                       type="text"
//                       className="form-control"
//                       placeholder="Search..."
//                       value={searchTerm}
//                       onChange={(e) => setSearchTerm(e.target.value)}
//                     />
//                   </div>
//                 </div>
//               </div>

//               <div className="flex-grow-1" style={{ overflowY: "auto" }}>
//                 {loading ? (
//                   <div
//                     className="d-flex justify-content-center align-items-center"
//                     style={{ height: "50vh" }}
//                   >
//                     <BiLoaderAlt className="fs-3 mx-auto text-primary spin" />
//                   </div>
//                 ) : filteredGeofences.length > 0 ? (
//                   activeTab === "Centers" ? (
//                     renderCentersTable()
//                   ) : (
//                     <div className="p-4 text-center text-muted">
//                       Points tab content
//                     </div>
//                   )
//                 ) : (
//                   <div className="p-4 text-center text-muted">
//                     No items found. {searchTerm && "Try adjusting your search."}
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}
//         {isSidebarVisible && (
//           <div className="resizer-line" onMouseDown={handleMouseDown} />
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
//           <MapContainer
//             key={`map-${mapKey}`}
//             center={[21.1458, 79.0882]}
//             zoom={6}
//             scrollWheelZoom={true}
//             style={{ height: "100%", width: "100%" }}
//             ref={mapRef}
//           >
//             <TileLayer
//               key={mapType}
//               url={mapUrls[mapType]}
//               attribution={mapAttributions[mapType]}
//             />
//             <MapWithResize
//               isSidebarVisible={isSidebarVisible}
//               leftWidth={leftWidth}
//             />
//             <MapTypeControl onMapTypeChange={setMapType} />
//             {renderMapGeofences}
//           </MapContainer>
//         </div>
//       </div>
//       <Footer
//         onToggleSidebar={toggleSidebar}
//         isSidebarVisible={isSidebarVisible}
//       />
//     </div>
//   );
// };

// export default Geofence;
///////////////////////////////////////////////////
// !!!!!!!!!!!!!!!!!!!!!!! 04/12/2025!!!!!!!!!!!!!
//////////////////////////////////////////////////

import React, {
    useRef,
    useState,
    useEffect,
    useCallback,
    useMemo,
} from "react";
import {
    MapContainer,
    TileLayer,
    Popup,
    useMap,
    Circle,
    Tooltip,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Footer from "../Components/Footer";
import "../styles/Geofence.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import api from "../Apicalling/api";
import Select from "react-select";
import { BiLoaderAlt } from "react-icons/bi";

// --- Leaflet Icon Fix ---
L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// --- Custom Debounce Hook ---
function useDebounce(value, delay = 500) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

// --- Utility Functions ---
const debounce = (func, delay) => {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
};

// --- Map Controls ---
const MapTypeControl = ({ onMapTypeChange }) => {
    const map = useMap();
    const [showDropdown, setShowDropdown] = useState(false);
    const mapTypes = [
        { value: "openstreetmap", label: "Street Map" },
        { value: "esri", label: "Satellite" },
        { value: "opentopomap", label: "OpenTopoMap" },
        { value: "carto_voyager", label: "CartoDB Voyager" },
    ];
    const customStyles = {
        control: (p) => ({
            ...p,
            minHeight: "30px",
            height: "30px",
            width: "150px",
            fontSize: "12px",
        }),
        valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
        input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
        indicatorsContainer: (p) => ({ ...p, height: "30px" }),
        option: (p, { isSelected }) => ({
            ...p,
            fontSize: "12px",
            padding: "6px 10px",
            backgroundColor: isSelected ? "#0d6efd" : "white",
            color: isSelected ? "white" : "black",
        }),
        menu: (p) => ({ ...p, zIndex: 9999 }),
    };

    useEffect(() => {
        const div = L.DomUtil.create(
            "div",
            "leaflet-control leaflet-control-custom",
        );
        div.innerHTML =
            '<span style="cursor:pointer; font-size:1rem; background-color:#ffffff; border:2px solid rgba(0,0,0,0.2); border-radius:5px; padding:4px;">🗺️</span>';

        const ctrl = L.Control.extend({
            options: { position: "topleft" },
            onAdd: () => {
                L.DomEvent.on(div, "click", (e) => {
                    e.stopPropagation();
                    setShowDropdown((v) => !v);
                });
                return div;
            },
        });
        const instance = new ctrl().addTo(map);
        return () => instance.remove();
    }, [map]);

    return (
        <div
            style={{
                position: "absolute",
                top: "50px",
                left: "10px",
                zIndex: 1000,
                display: showDropdown ? "block" : "none",
            }}
        >
            <Select
                options={mapTypes}
                onChange={(s) => {
                    onMapTypeChange(s.value);
                    setShowDropdown(false);
                }}
                styles={customStyles}
                placeholder="Select Map Type"
                menuIsOpen={showDropdown}
                onMenuClose={() => setShowDropdown(false)}
            />
        </div>
    );
};

const MapWithResize = ({ isSidebarVisible, leftWidth }) => {
    const map = useMap();
    useEffect(() => {
        const resizeMap = () =>
            setTimeout(() => {
                if (map) map.invalidateSize();
            }, 300);
        const debouncedResize = debounce(resizeMap, 350);
        window.addEventListener("resize", debouncedResize);
        if (map) {
            resizeMap();
        }
        return () => window.removeEventListener("resize", debouncedResize);
    }, [isSidebarVisible, leftWidth, map]);
    return null;
};

const Geofence = () => {
    // --- State Management ---
    const [loading, setLoading] = useState(true);
    const [geofences, setGeofences] = useState([]);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [selectedGeofencesData, setSelectedGeofencesData] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [mapType, setMapType] = useState("openstreetmap");

    // Pagination state
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const limit = 20;

    // UI State
    const [isSidebarVisible, setIsSidebarVisible] = useState(true);
    const [leftWidth, setLeftWidth] = useState(42);
    const [isResizing, setIsResizing] = useState(false);
    const [activeTab, setActiveTab] = useState("Centers");
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const [mapKey, setMapKey] = useState(Date.now());

    // Debounce the search term
    const debouncedSearchTerm = useDebounce(searchTerm, 500);

    // --- Data Fetching ---
    const fetchGeofenceData = useCallback(
        async (pageNum = 1, search = "") => {
            setLoading(true);
            try {
                const searchParam = search
                    ? `&centerName=${encodeURIComponent(search)}`
                    : "";
                const response = await api.get(
                    `geofence/list?page=${pageNum}&page_size=${limit}${searchParam}`,
                );

                if (
                    response.data &&
                    response.data.status === "success" &&
                    Array.isArray(response.data.data)
                ) {
                    const formattedGeofences = response.data.data.map(
                        (item) => ({
                            id: item.centerId,
                            name: item.centerName,
                            centerType: item.centerType,
                            lat: parseFloat(item.latitude),
                            lng: parseFloat(item.longitude),
                            radius: parseFloat(item.radius),
                            taluka: item.taluka,
                            village: item.village,
                            district: item.district,
                            enabled: item.status === "Active",
                        }),
                    );

                    setGeofences(formattedGeofences);
                    setTotalItems(
                        response.data.totalCount ||
                            response.data.total ||
                            formattedGeofences.length,
                    );
                    setTotalPages(
                        Math.max(
                            1,
                            Math.ceil(
                                (response.data.totalCount ||
                                    response.data.total ||
                                    formattedGeofences.length) / limit,
                            ),
                        ),
                    );
                    setPage(pageNum);
                } else {
                    toast.error(
                        "Failed to fetch geofence data: Invalid response format.",
                    );
                    setGeofences([]);
                    setTotalItems(0);
                    setTotalPages(1);
                }
            } catch (err) {
                console.error("Failed to fetch geofences:", err);
                toast.error(
                    err.response?.data?.message ||
                        err.message ||
                        "Failed to fetch geofences",
                );
                setGeofences([]);
                setTotalItems(0);
                setTotalPages(1);
            } finally {
                setLoading(false);
            }
        },
        [limit],
    );

    // Fetch when debounced search term changes or on mount
    useEffect(() => {
        setPage(1);
        fetchGeofenceData(1, debouncedSearchTerm);
    }, [debouncedSearchTerm, fetchGeofenceData]);

    const filteredGeofences = geofences;

    // --- Handlers ---
    const handleTabChange = (tab) => setActiveTab(tab);

    const toggleSidebar = () => {
        setIsSidebarVisible(!isSidebarVisible);
        setMapKey(Date.now());
    };

    const handleRowClick = (geofence) => {
        if (mapRef.current && geofence.lat && geofence.lng) {
            const zoomLevel = 15;
            mapRef.current.setView([geofence.lat, geofence.lng], zoomLevel);
        }
    };

    const handleMouseDown = (e) => {
        if (!isSidebarVisible) return;
        e.preventDefault();
        setIsResizing(true);
        document.body.style.cursor = "col-resize";
        document.body.style.userSelect = "none";

        const localContainerRef = containerRef.current;
        if (!localContainerRef) return;

        const startX = e.clientX;
        const containerWidth = localContainerRef.offsetWidth;
        const startLeftPercent = leftWidth;

        const handleMouseMove = (moveEvent) => {
            const dx = moveEvent.clientX - startX;
            let newLeftWidthPercent =
                startLeftPercent + (dx / containerWidth) * 100;
            newLeftWidthPercent = Math.max(
                34,
                Math.min(42, newLeftWidthPercent),
            );
            setLeftWidth(newLeftWidthPercent);
        };

        const handleMouseUp = () => {
            setIsResizing(false);
            document.body.style.cursor = "";
            document.body.style.userSelect = "";
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
            setMapKey(Date.now());
        };

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);
    };

    const handleSelectAll = (e) => {
        const checked = e.target.checked;
        if (checked) {
            const toAdd = filteredGeofences.filter(
                (gf) => !selectedIds.has(gf.id),
            );
            if (toAdd.length > 0) {
                setSelectedIds(
                    (prev) => new Set([...prev, ...toAdd.map((g) => g.id)]),
                );
                setSelectedGeofencesData((prev) => [...prev, ...toAdd]);
            }
        } else {
            const toRemoveIds = filteredGeofences
                .filter((gf) => selectedIds.has(gf.id))
                .map((gf) => gf.id);
            if (toRemoveIds.length > 0) {
                setSelectedIds((prev) => {
                    const newSet = new Set(prev);
                    toRemoveIds.forEach((id) => newSet.delete(id));
                    return newSet;
                });
                setSelectedGeofencesData((prev) =>
                    prev.filter((g) => !toRemoveIds.includes(g.id)),
                );
            }
        }
    };

    const handleSelectSingle = (id) => {
        setSelectedIds((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
                setSelectedGeofencesData((prevData) =>
                    prevData.filter((g) => g.id !== id),
                );
                return newSet;
            } else {
                const geo = geofences.find((g) => g.id === id);
                if (geo) {
                    setSelectedGeofencesData((prevData) => [...prevData, geo]);
                    newSet.add(id);
                }
                return newSet;
            }
        });
    };

    const isAllSelected =
        filteredGeofences.length > 0 &&
        filteredGeofences.every((g) => selectedIds.has(g.id));

    // Pagination calculations
    const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
    const endItem = Math.min(page * limit, totalItems);

    // --- Render Functions ---
    const renderMapGeofences = useMemo(() => {
        return selectedGeofencesData.map((geofence) => {
            if (
                isNaN(geofence.lat) ||
                isNaN(geofence.lng) ||
                isNaN(geofence.radius)
            ) {
                return null;
            }
            return (
                <Circle
                    key={`map-geo-${geofence.id}`}
                    center={[geofence.lat, geofence.lng]}
                    radius={geofence.radius}
                    pathOptions={{
                        color: "#00a303ff",
                        fillColor: "#00da04ff",
                        fillOpacity: 0.2,
                    }}
                >
                    <Popup className="design">
                        <div className="popup-table">
                            <table>
                                <tbody>
                                    <tr>
                                        <th>Name :</th>
                                        <td>{geofence.name}</td>
                                    </tr>
                                    <tr>
                                        <th>District :</th>
                                        <td>{geofence.district}</td>
                                    </tr>
                                    <tr>
                                        <th>Radius :</th>
                                        <td>{geofence.radius} m</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </Popup>

                    <Tooltip
                        permanent
                        direction="center"
                        offset={[0, 0]}
                        opacity={0.85}
                        className="geofence-map-label"
                    >
                        {geofence.name}
                    </Tooltip>
                </Circle>
            );
        });
    }, [selectedGeofencesData]);

    const renderCentersTable = () => (
        <div className="table-container">
            <table className="table table-sm table-hover small">
                <thead className="table-light sticky-top">
                    <tr>
                        <th>
                            <input
                                type="checkbox"
                                className="form-check-input"
                                checked={isAllSelected}
                                onChange={handleSelectAll}
                                title="Select/Deselect All"
                            />
                        </th>
                        <th>S.No</th>
                        <th>Center Name</th>
                        <th>Center ID</th>
                        <th>Center Type</th>
                        <th>District</th>
                        <th>Taluka</th>
                        <th>Village</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredGeofences.map((gf, index) => (
                        <tr
                            key={gf.id}
                            onClick={(e) => {
                                if (e.target.type !== "checkbox") {
                                    handleSelectSingle(gf.id);
                                }
                                handleRowClick(gf);
                            }}
                            style={{ cursor: "pointer" }}
                        >
                            <td>
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={selectedIds.has(gf.id)}
                                    onChange={(e) => {
                                        e.stopPropagation();
                                        handleSelectSingle(gf.id);
                                    }}
                                />
                            </td>
                            <td>{(page - 1) * limit + index + 1}</td>
                            <td>{gf.name}</td>
                            <td>{gf.id}</td>
                            <td>{gf.centerType}</td>
                            <td>{gf.district || "-"}</td>
                            <td>{gf.taluka || "-"}</td>
                            <td>{gf.village || "-"}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {totalItems > 0 && (
                <div className="d-flex justify-content-between align-items-center p-2 border-top bg-white">
                    <div className="text-muted fs-12">
                        Showing {startItem}–{endItem} of {totalItems}
                    </div>

                    <div>
                        <ul className="pagination pagination-sm mb-0 compact-pagination">
                            <li
                                className={`page-item ${page === 1 ? "disabled" : ""}`}
                            >
                                <button
                                    className="page-link"
                                    onClick={() =>
                                        fetchGeofenceData(
                                            page - 1,
                                            debouncedSearchTerm,
                                        )
                                    }
                                    disabled={page === 1}
                                >
                                    &larr;
                                </button>
                            </li>

                            <li
                                className={`page-item ${page === 1 ? "active" : ""}`}
                            >
                                <button
                                    className="page-link"
                                    onClick={() =>
                                        fetchGeofenceData(
                                            1,
                                            debouncedSearchTerm,
                                        )
                                    }
                                >
                                    1
                                </button>
                            </li>

                            {page > 3 && (
                                <li className="page-item disabled">
                                    <span className="page-link">...</span>
                                </li>
                            )}

                            {page !== 1 && page !== totalPages && (
                                <li className="page-item active">
                                    <button className="page-link">
                                        {page}
                                    </button>
                                </li>
                            )}

                            {page < totalPages - 2 && (
                                <li className="page-item disabled">
                                    <span className="page-link">...</span>
                                </li>
                            )}

                            {totalPages > 1 && (
                                <li
                                    className={`page-item ${page === totalPages ? "active" : ""}`}
                                >
                                    <button
                                        className="page-link"
                                        onClick={() =>
                                            fetchGeofenceData(
                                                totalPages,
                                                debouncedSearchTerm,
                                            )
                                        }
                                    >
                                        {totalPages}
                                    </button>
                                </li>
                            )}

                            <li
                                className={`page-item ${page === totalPages ? "disabled" : ""}`}
                            >
                                <button
                                    className="page-link"
                                    onClick={() =>
                                        fetchGeofenceData(
                                            page + 1,
                                            debouncedSearchTerm,
                                        )
                                    }
                                    disabled={page === totalPages}
                                >
                                    &rarr;
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );

    const mapUrls = {
        openstreetmap: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        esri: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        opentopomap: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
        carto_voyager:
            "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    };

    const mapAttributions = {
        openstreetmap:
            '© <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
        esri: "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
        opentopomap:
            'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)',
        carto_voyager:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    };

    return (
        <div className="monitoring-container">
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
            />

            <div
                ref={containerRef}
                className="d-flex main-content-wrapper"
                style={{ height: "calc(100vh - 60px)" }}
            >
                {isSidebarVisible && (
                    <div
                        className="sidebar-container p-3"
                        style={{
                            width: `${leftWidth}%`,
                            transition: isResizing
                                ? "none"
                                : "width 0.2s ease-out",
                            overflowY: "auto",
                            backgroundColor: "#f8f9fa",
                            borderRight: "1px solid #dee2e6",
                        }}
                    >
                        <div className="sidebar-header d-flex justify-content-between align-items-center p-0">
                            <ul className="nav nav-tabs border-0 w-100 d-flex justify-content-around">
                                <li className="nav-item flex-fill text-center">
                                    <button
                                        className={`nav-link border-0 rounded-0 w-100 ${
                                            activeTab === "Centers"
                                                ? "active txt-primary border-bottom border-2 border-primary"
                                                : "text-secondary"
                                        }`}
                                        onClick={() =>
                                            handleTabChange("Centers")
                                        }
                                    >
                                        Centers
                                    </button>
                                </li>
                            </ul>
                        </div>

                        <div className="d-flex flex-column flex-grow-1 overflow-hidden">
                            <div className="d-flex align-items-center gap-2 px-3 py-2 border-bottom flex-wrap bg-white">
                                <div className="ms-auto">
                                    <div
                                        className="input-group input-group-sm"
                                        style={{
                                            width: "200px",
                                            position: "relative",
                                        }}
                                    >
                                        <span className="input-group-text">
                                            <i className="bx bx-search"></i>
                                            {/* {loading ? (
                                                <BiLoaderAlt className="spin" />
                                            ) : (
                                                <i className="bx bx-search"></i>
                                            )} */}
                                        </span>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Search center name..."
                                            value={searchTerm}
                                            onChange={(e) =>
                                                setSearchTerm(e.target.value)
                                            }
                                        />
                                    </div>
                                </div>
                            </div>

                            <div
                                className="flex-grow-1"
                                style={{ overflowY: "auto" }}
                            >
                                {loading ? (
                                    <div
                                        className="d-flex justify-content-center align-items-center"
                                        style={{ height: "50vh" }}
                                    >
                                        <BiLoaderAlt className="fs-3 mx-auto text-primary spin" />
                                    </div>
                                ) : filteredGeofences.length > 0 ? (
                                    activeTab === "Centers" ? (
                                        renderCentersTable()
                                    ) : (
                                        <div className="p-4 text-center text-muted">
                                            Points tab content
                                        </div>
                                    )
                                ) : (
                                    <div className="p-4 text-center text-muted">
                                        No items found.
                                        {debouncedSearchTerm &&
                                            " Try adjusting your search."}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
                {isSidebarVisible && (
                    <div
                        className="resizer-line"
                        onMouseDown={handleMouseDown}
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
                    <MapContainer
                        key={`map-${mapKey}`}
                        center={[21.1458, 79.0882]}
                        zoom={6}
                        scrollWheelZoom={true}
                        style={{ height: "100%", width: "100%" }}
                        ref={mapRef}
                    >
                        <TileLayer
                            key={mapType}
                            url={mapUrls[mapType]}
                            attribution={mapAttributions[mapType]}
                        />
                        <MapWithResize
                            isSidebarVisible={isSidebarVisible}
                            leftWidth={leftWidth}
                        />
                        <MapTypeControl onMapTypeChange={setMapType} />
                        {renderMapGeofences}
                    </MapContainer>
                </div>
            </div>
            <Footer
                onToggleSidebar={toggleSidebar}
                isSidebarVisible={isSidebarVisible}
            />
        </div>
    );
};

export default Geofence;
