// import React, { useEffect, useState, useRef } from "react";
// import {
//   MapContainer,
//   TileLayer,
//   Marker,
//   Popup,
//   Polyline,
//   CircleMarker,
//   Tooltip,
//   useMap,
// } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import Select from "react-select";

// import redDot from "../assets/images/redmap.png";
// import online from "../assets/images/icon-library/A_4.png";
// import parking from "../assets/images/icon-library/A_5.png";
// import stop from "../assets/images/icon-library/A_1.png";
// import marker from "../assets/images/marker-icon.png";
// import marker2x from "../assets/images/marker-icon-2x.png";

// /* ---------- Leaflet default icon fix ---------- */
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl: marker2x,
//   iconUrl: marker,
// });

// /* ---------- Icons used by the original pages ---------- */
// const truckIcon = L.icon({
//   iconUrl: redDot,
//   iconSize: [22, 22],
//   iconAnchor: [16, 32],
//   popupAnchor: [0, -32],
//   shadowSize: [41, 41],
// });

// const trackTruckIcon = L.icon({
//   iconUrl: online,
//   iconSize: [32, 32],
//   iconAnchor: [16, 32],
//   popupAnchor: [0, -32],
//   shadowSize: [41, 41],
// });

// const parkingIcon = L.icon({
//   iconUrl: parking,
//   iconSize: [32, 32],
//   iconAnchor: [16, 32],
//   popupAnchor: [0, -32],
//   shadowSize: [41, 41],
// });

// const stopIcon = L.icon({
//   iconUrl: stop,
//   iconSize: [32, 32],
//   iconAnchor: [16, 32],
//   popupAnchor: [0, -32],
//   shadowSize: [41, 41],
// });

// /* ---------- MONITORING: status icons ---------- */
// const getVehicleIcon = (status) => {
//   switch (status) {
//     case "Online":
//       return trackTruckIcon;
//     case "Parking":
//       return parkingIcon;
//     case "Offline":
//     case "Idle":
//       return stopIcon;
//     default:
//       return stopIcon;
//   }
// };

// /* ---------- Error boundary ---------- */
// class MapErrorBoundary extends React.Component {
//   state = { hasError: false, error: null };
//   static getDerivedStateFromError(error) {
//     return { hasError: true, error };
//   }
//   render() {
//     if (this.state.hasError) {
//       return (
//         <div className="text-danger text-center p-3">
//           Map error: {this.state.error?.message || "unknown"}.
//         </div>
//       );
//     }
//     return this.props.children;
//   }
// }

// /* ---------- Map-type selector ---------- */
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
//     menuList: (base) => ({ ...base, maxHeight: "150px", overflowY: "auto" }),
//     control: (p) => ({
//       ...p,
//       minHeight: "30px",
//       height: "30px",
//       width:"150px",
//       fontSize: "12px",
//       margin: "0px",
//       borderRadius: "0.25rem",
//       borderColor: "#ced4da", // Bootstrap default input border color
//       "&:hover": {
//         borderColor: "#80bdff", // Bootstrap focus border color
//       },
//       boxShadow: "none", // Remove default react-select shadow
//     }),
//     valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//     indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//     dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
//     clearIndicator: (p) => ({ ...p, padding: "4px" }),
//     option: (p, { isSelected, isFocused }) => ({
//       ...p,
//       fontSize: "12px",
//       padding: "6px 10px",

//       backgroundColor: isSelected ? "#0d6efd" : isFocused ? "#e9ecef" : null,
//       color: isSelected ? "white" : "black",
//       "&:active": {
//         backgroundColor: "#0d6efd",
//         color: "white",
//       },
//     }),
//     menu: (p) => ({
//       ...p,
//       zIndex: 9999,
//       boxShadow: "0 0.5rem 1rem rgba(0, 0, 0, 0.15)", // Bootstrap like shadow
//       borderColor: "#dee2e6",
//     }),
//     singleValue: (p) => ({ ...p, color: "#212529" }), // Text color for selected value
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
//   }, [map, showDropdown]);

//   return (
//     <div
//       style={{
//         position: "absolute",
//         top: "40px",
//         left: "10px",
//         zIndex: 10000,
//         display: showDropdown ? "block" : "none",
//       }}
//       onClick={(e) => e.stopPropagation()}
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

// /* ---------- Debounce ---------- */
// const debounce = (fn, delay) => {
//   let t;
//   return (...args) => {
//     clearTimeout(t);
//     t = setTimeout(() => fn(...args), delay);
//   };
// };

// /* ---------- Duration helper ---------- */
// const formatDuration = (ms) => {
//   if (!ms) return "0 sec";
//   const s = Math.floor(ms / 1000);
//   const m = Math.floor(s / 60);
//   return m ? `${m} min ${s % 60} sec` : `${s} sec`;
// };

// /* ---------- MONITORING: playback component ---------- */
// const MapWithResizeAndPlayback = ({
//   isSidebarVisible,
//   leftWidth,
//   mapType,
//   shownTracks,
//   currentIndices,
//   isPlaying,
//   playbackSpeeds,
//   setCurrentIndices,
//   setIsPlaying,
// }) => {
//   const map = useMap();
//   const animRefs = useRef({});

//   /* ----- resize handling ----- */
//   useEffect(() => {
//     const resize = () => setTimeout(() => map.invalidateSize(), 10);
//     resize();
//     const deb = debounce(resize, 100);
//     window.addEventListener("resize", deb);
//     return () => window.removeEventListener("resize", deb);
//   }, [isSidebarVisible, leftWidth, map]);

//   /* ----- tile layers ----- */
//   const layers = {
//     openstreetmap: L.tileLayer(
//       "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
//       { attribution: "© OpenStreetMap contributors" }
//     ),
//     esri: L.tileLayer(
//       "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
//       { attribution: "© Esri" }
//     ),
//     opentopomap: L.tileLayer(
//       "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
//       {
//         attribution: "© OpenTopoMap (CC-BY-SA)",
//       }
//     ),
//     carto_voyager: L.tileLayer(
//       "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
//       { attribution: "© CARTO" }
//     ),
//     carto_dark: L.tileLayer(
//       "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
//       { attribution: "© CARTO" }
//     ),
//     transport: L.tileLayer(
//       "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
//       { attribution: "© OpenStreetMap contributors" }
//     ),
//   };
//   useEffect(() => {
//     Object.values(layers).forEach((l) => map.hasLayer(l) && map.removeLayer(l));
//     layers[mapType].addTo(map);
//   }, [mapType, map]);

//   /* ----- playback animation per vehicle ----- */
//   useEffect(() => {
//     Object.keys(shownTracks).forEach((vid) => {
//       const track = shownTracks[vid];
//       const idx = currentIndices[vid] ?? 0;

//       if (
//         !isPlaying[vid] ||
//         !track ||
//         track.length < 2 ||
//         idx >= track.length - 1
//       ) {
//         clearInterval(animRefs.current[vid]);
//         return;
//       }

//       const start = track[idx];
//       const end = track[idx + 1];
//       if (
//         !start.latitude ||
//         !start.longitude ||
//         !end.latitude ||
//         !end.longitude
//       ) {
//         setCurrentIndices((p) => ({ ...p, [vid]: p[vid] + 1 }));
//         return;
//       }

//       const timeDiff =
//         new Date(end.msg_timestamp).getTime() -
//         new Date(start.msg_timestamp).getTime();
//       const steps = Math.max(
//         10,
//         Math.floor((timeDiff / playbackSpeeds[vid]) * 10)
//       );
//       let step = 0;

//       animRefs.current[vid] = setInterval(() => {
//         step++;
//         if (step >= steps) {
//           setCurrentIndices((p) => {
//             const next = (p[vid] ?? 0) + 1;
//             if (next >= track.length - 1)
//               setIsPlaying((pp) => ({ ...pp, [vid]: false }));
//             return { ...p, [vid]: next };
//           });
//           clearInterval(animRefs.current[vid]);
//           return;
//         }
//         const prog = step / steps;
//         const lat = start.latitude + (end.latitude - start.latitude) * prog;
//         const lng = start.longitude + (end.longitude - start.longitude) * prog;

//         setCurrentIndices((p) => ({
//           ...p,
//           animatedPosition: { ...p.animatedPosition, [vid]: [lat, lng] },
//         }));
//         map.flyTo([lat, lng], 15, { duration: 0.25 });
//       }, playbackSpeeds[vid] / steps);
//     });

//     return () => {
//       Object.values(animRefs.current).forEach(clearInterval);
//     };
//   }, [
//     isPlaying,
//     currentIndices,
//     shownTracks,
//     playbackSpeeds,
//     map,
//     setCurrentIndices,
//     setIsPlaying,
//   ]);

//   return (
//     <>
//       {Object.keys(shownTracks).map((vid) => {
//         const track = shownTracks[vid];
//         const idx = currentIndices[vid] ?? 0;
//         const pos =
//           currentIndices.animatedPosition?.[vid] ??
//           (track?.[idx]?.latitude && track[idx].longitude
//             ? [track[idx].latitude, track[idx].longitude]
//             : null);
//         return (
//           pos && (
//             <Marker key={`anim-${vid}`} position={pos} icon={trackTruckIcon}>
//               <Popup autoOpen={isPlaying[vid]}>
//                 <div>
//                   <strong>Vehicle: {track[idx]?.vehicle_no || ""}</strong>
//                   <br />
//                   Time: {track[idx]?.time || ""}
//                   <br />
//                   Speed: {track[idx]?.speed || 0} km/h
//                   <br />
//                   Location: {track[idx]?.location || "Loading..."}
//                   <br />
//                   Ignition:{" "}
//                   <span
//                     className={
//                       track[idx]?.ignition === "On"
//                         ? "text-success"
//                         : "text-danger"
//                     }
//                   >
//                     {track[idx]?.ignition || ""}
//                   </span>
//                   <br />
//                   Angle: {track[idx]?.angle || ""}
//                 </div>
//               </Popup>
//             </Marker>
//           )
//         );
//       })}
//     </>
//   );
// };

// /* ---------- Existing Track-page component (unchanged) ---------- */
// const MapWithResizeAndLayers = ({
//   isSidebarVisible,
//   routeCoordinates,
//   mapType,
//   trackData,
//   currentIndex,
//   isPlaying,
//   playbackSpeed,
//   setCurrentIndex,
//   setIsPlaying,
//   pageType,
// }) => {
//   const map = useMap();
//   const animRef = useRef(null);
//   const startRef = useRef(null);
//   const [animPos, setAnimPos] = useState(null);

//   /* resize */
//   useEffect(() => {
//     const r = () => setTimeout(() => map.invalidateSize(), 100);
//     r();
//     const d = debounce(r, 100);
//     window.addEventListener("resize", d);
//     return () => window.removeEventListener("resize", d);
//   }, [isSidebarVisible, map]);

//   /* fit bounds */
//   useEffect(() => {
//     if (!routeCoordinates?.length) return;
//     const valid = routeCoordinates.filter(
//       (c) => Array.isArray(c) && c.length === 2 && !isNaN(c[0]) && !isNaN(c[1])
//     );
//     if (valid.length) map.fitBounds(valid, { padding: [20, 20] });
//   }, [routeCoordinates, map]);

//   /* playback (track page) */
//   useEffect(() => {
//     if (pageType !== "track") return;
//     if (
//       !isPlaying ||
//       trackData.length < 2 ||
//       currentIndex >= trackData.length - 1
//     ) {
//       if (animRef.current) cancelAnimationFrame(animRef.current);
//       if (trackData[0]?.latitude)
//         setAnimPos([trackData[0].latitude, trackData[0].longitude]);
//       return;
//     }

//     const start = trackData[currentIndex];
//     const end = trackData[currentIndex + 1];
//     if (!start.latitude || !end.latitude) {
//       setCurrentIndex((i) => i + 1);
//       return;
//     }

//     const diff =
//       new Date(end.msg_timestamp).getTime() -
//       new Date(start.msg_timestamp).getTime();
//     const dur = diff / (1000 / playbackSpeed);
//     startRef.current = performance.now();

//     const animate = () => {
//       const elapsed = performance.now() - startRef.current;
//       const prog = elapsed / dur;
//       if (prog >= 1) {
//         setCurrentIndex((i) => {
//           const nxt = i + 1;
//           if (nxt >= trackData.length - 1) setIsPlaying(false);
//           return nxt;
//         });
//         return;
//       }
//       const lat = start.latitude + (end.latitude - start.latitude) * prog;
//       const lng = start.longitude + (end.longitude - start.longitude) * prog;
//       setAnimPos([lat, lng]);
//       map.panTo([lat, lng], { animate: false });
//       animRef.current = requestAnimationFrame(animate);
//     };
//     animRef.current = requestAnimationFrame(animate);
//     return () => cancelAnimationFrame(animRef.current);
//   }, [
//     pageType,
//     isPlaying,
//     currentIndex,
//     trackData,
//     playbackSpeed,
//     map,
//     setCurrentIndex,
//     setIsPlaying,
//   ]);

//   const layers = {
//     openstreetmap: L.tileLayer(
//       "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//     ),
//     esri: L.tileLayer(
//       "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
//     ),
//     opentopomap: L.tileLayer(
//       "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
//     ),
//     carto_voyager: L.tileLayer(
//       "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
//     ),
//     carto_dark: L.tileLayer(
//       "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
//     ),
//     transport: L.tileLayer(
//       "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//     ),
//   };
//   useEffect(() => {
//     Object.values(layers).forEach((l) => map.hasLayer(l) && map.removeLayer(l));
//     layers[mapType].addTo(map);
//   }, [mapType, map]);

//   return (
//     <>
//       {pageType === "track" && animPos && (
//         <Marker position={animPos} icon={trackTruckIcon}>
//           <Popup autoOpen={isPlaying}>
//             <div>
//               <strong>
//                 Vehicle: {trackData[currentIndex]?.vehicle_no || ""}
//               </strong>
//               <br />
//               Time: {trackData[currentIndex]?.time || ""}
//               <br />
//               Speed: {trackData[currentIndex]?.speed || 0} km/h
//               <br />
//               Location: {trackData[currentIndex]?.location || "Loading..."}
//               <br />
//               Ignition:{" "}
//               <span
//                 className={
//                   trackData[currentIndex]?.ignition === "On"
//                     ? "text-success"
//                     : "text-danger"
//                 }
//               >
//                 {trackData[currentIndex]?.ignition || ""}
//               </span>
//               <br />
//               Angle: {trackData[currentIndex]?.angle || ""}
//             </div>
//           </Popup>
//         </Marker>
//       )}
//     </>
//   );
// };

// /* ---------- Main MapComponent ---------- */
// const MapComponent = ({
//   mapKey,
//   isSidebarVisible,
//   routeCoordinates = [],
//   allMessages = [],
//   stopParkingPoints = [],
//   lineColor = "blue",
//   lineThickness = 4,
//   isPlaying = false,
//   currentIndex = 0,
//   playbackSpeed = 1000,
//   setCurrentIndex = () => {},
//   setIsPlaying = () => {},
//   showMessages = false,
//   mapType = "openstreetmap",
//   pageType = "default",
//   centerMap = () => {},

//   /* ----- MONITORING PROPS ----- */
//   leftWidth,
//   shownTracks = {},
//   currentIndices = {},
//   playbackSpeeds = {},
//   setCurrentIndices = () => {},
//   visibleVehicles = [],
//   selectedVehicles = [],
//   markersRef = {},
//   onMarkerClick = () => {},
//   onMarkerMouseOver = () => {},
//   onMarkerMouseOut = () => {},
// }) => {
//   const [curMapType, setCurMapType] = useState(mapType);

//   return (
//     <MapErrorBoundary>
//       <MapContainer
//         key={`map-${mapKey}`}
//         center={[21.1458, 79.0882]}
//         zoom={6}
//         scrollWheelZoom
//         style={{ height: "100%", width: "100%" }}
//         whenCreated={(m) => pageType === "track" && centerMap(m)}
//       >
//         {/* Choose the correct inner component */}
//         {pageType === "monitoring" ? (
//           <MapWithResizeAndPlayback
//             isSidebarVisible={isSidebarVisible}
//             leftWidth={leftWidth}
//             mapType={curMapType}
//             shownTracks={shownTracks}
//             currentIndices={currentIndices}
//             isPlaying={isPlaying}
//             playbackSpeeds={playbackSpeeds}
//             setCurrentIndices={setCurrentIndices}
//             setIsPlaying={setIsPlaying}
//           />
//         ) : (
//           <MapWithResizeAndLayers
//             isSidebarVisible={isSidebarVisible}
//             routeCoordinates={routeCoordinates}
//             mapType={curMapType}
//             trackData={allMessages}
//             currentIndex={currentIndex}
//             isPlaying={isPlaying}
//             playbackSpeed={playbackSpeed}
//             setCurrentIndex={setCurrentIndex}
//             setIsPlaying={setIsPlaying}
//             pageType={pageType}
//           />
//         )}

//         <MapTypeControl onMapTypeChange={setCurMapType} />

//         {/* polyline for any page */}
//         {routeCoordinates.length > 1 && (
//           <Polyline
//             positions={routeCoordinates}
//             color={lineColor}
//             weight={lineThickness}
//             opacity={0.7}
//           />
//         )}

//         {/* Track-page stop/parking markers */}
//         {pageType === "track" &&
//           allMessages.map((msg, i) => {
//             const sp = stopParkingPoints.find(
//               (s) => s.startIndex <= i && s.endIndex >= i
//             );
//             if (sp && i !== sp.startIndex) return null;
//             return (
//               msg.coordinates?.[0] != null &&
//               msg.coordinates?.[1] != null &&
//               (sp ? (
//                 <Marker
//                   key={`sp-${i}`}
//                   position={msg.coordinates}
//                   icon={sp.status === "Parking" ? parkingIcon : stopIcon}
//                 >
//                   <Tooltip>
//                     <div>
//                       <strong>{sp.status}</strong>
//                       <br />
//                       From: {sp.fromTime}
//                       <br />
//                       To: {sp.toTime}
//                       <br />
//                       Location: {sp.location}
//                       <br />
//                       Duration: {formatDuration(sp.duration)}
//                     </div>
//                   </Tooltip>
//                 </Marker>
//               ) : (
//                 showMessages && (
//                   <CircleMarker
//                     key={i}
//                     center={msg.coordinates}
//                     radius={4}
//                     color="black"
//                     weight={1}
//                     fillColor="red"
//                     fillOpacity={0.8}
//                   >
//                     <Tooltip permanent>{msg.time}</Tooltip>
//                   </CircleMarker>
//                 )
//               ))
//             );
//           })}

//         {/* Default page markers */}
//         {pageType !== "track" &&
//           routeCoordinates.map((c, i) => (
//             <Marker key={i} position={c} icon={truckIcon}>
//               <Popup>
//                 <table className="table table-bordered table-sm mb-0">
//                   <tbody>
//                     <tr>
//                       <th>S.No</th>
//                       <td>{allMessages[i]?.s_no || ""}</td>
//                     </tr>
//                     <tr>
//                       <th>Vehicle</th>
//                       <td>{allMessages[i]?.vehicle_no || ""}</td>
//                     </tr>
//                     <tr>
//                       <th>Time</th>
//                       <td>{allMessages[i]?.time || ""}</td>
//                     </tr>
//                     <tr>
//                       <th>Location</th>
//                       <td>
//                         {c[0]}, {c[1]}
//                       </td>
//                     </tr>
//                     <tr>
//                       <th>Speed</th>
//                       <td>{allMessages[i]?.speed || 0} km/h</td>
//                     </tr>
//                     <tr>
//                       <th>Ignition</th>
//                       <td>
//                         <span
//                           className={
//                             allMessages[i]?.ignition === "On"
//                               ? "text-success fw-bold"
//                               : "text-danger fw-bold"
//                           }
//                         >
//                           {allMessages[i]?.ignition || ""}
//                         </span>
//                       </td>
//                     </tr>
//                     <tr>
//                       <th>Angle</th>
//                       <td>{allMessages[i]?.angle || ""}</td>
//                     </tr>
//                   </tbody>
//                 </table>
//               </Popup>
//             </Marker>
//           ))}

//         {/* ---------- MONITORING MARKERS ---------- */}
//         {pageType === "monitoring" &&
//           visibleVehicles
//             .filter((v) => selectedVehicles.includes(String(v.id)))
//             .map((v) =>
//               Number.isFinite(v.lat) && Number.isFinite(v.lng) ? (
//                 <Marker
//                   key={v.id}
//                   position={[v.lat, v.lng]}
//                   icon={getVehicleIcon(v.status)}
//                   ref={(r) => r && (markersRef.current[v.id] = r)}
//                   eventHandlers={{
//                     // click: (e) => onMarkerClick(v, e),
//                     mouseover: (e) => onMarkerMouseOver(v, e),
//                     mouseout: onMarkerMouseOut,
//                   }}
//                 >
//                   {/* ---------- NEW: permanent tooltip with vehicle name ---------- */}
//                   <Tooltip
//                     permanent
//                     direction="bottom"
//                     offset={[0, 10]} // push the label a little below the icon
//                     className="vehicle-name-tooltip"
//                   >
//                     {v.name}
//                   </Tooltip>
//                   {/* ----------------------------------------------------------- */}

//                   {/* <Popup>
//                     <div>
//                       <strong>{v.name}</strong>
//                       <br />
//                       {v.group}
//                       <br />
//                       Last update:{" "}
//                       {v.lastUpdate
//                         ? new Date(v.lastUpdate * 1000).toLocaleString()
//                         : "Never"}
//                     </div>
//                   </Popup> */}
//                 </Marker>
//               ) : null
//             )}

//         {/* ---------- MONITORING POLYLINES ---------- */}
//         {pageType === "monitoring" &&
//           Object.entries(shownTracks).map(
//             ([id, pts]) =>
//               pts?.length > 1 && (
//                 <Polyline
//                   key={id}
//                   positions={pts.map((p) => [p.latitude, p.longitude])}
//                   color="blue"
//                   weight={4}
//                   opacity={0.7}
//                 />
//               )
//           )}
//       </MapContainer>
//     </MapErrorBoundary>
//   );
// };

// export default MapComponent;

//*   08 nov 2025

// import React, { useState, useEffect, useRef } from "react";
// import { MapContainer, TileLayer, useMap } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import Select from "react-select";

// // --- Leaflet Icon Fix ---
// // This ensures Leaflet's default markers work correctly with bundlers like Webpack
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
//   iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
//   shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
// });

// // --- Utility: Debounce function for resizing ---
// const debounce = (func, delay) => {
//   let timeout;
//   return function (...args) {
//     clearTimeout(timeout);
//     timeout = setTimeout(() => func.apply(this, args), delay);
//   };
// };

// // --- Child Component: Handles map resizing logic ---
// const MapResizer = ({ isSidebarVisible }) => {
//   const map = useMap();
//   useEffect(() => {
//     // Invalidate map size after a short delay to allow UI transitions to complete
//     const resizeMap = () => setTimeout(() => map.invalidateSize(), 300);
//     const debouncedResize = debounce(resizeMap, 350);

//     // Trigger resize when sidebar visibility changes or window is resized
//     resizeMap();
//     window.addEventListener("resize", debouncedResize);

//     return () => window.removeEventListener("resize", debouncedResize);
//   }, [isSidebarVisible, map]);
//   return null;
// };

// // --- Child Component: Provides a dropdown to change map type ---
// const MapTypeControl = ({ onMapTypeChange }) => {
//     const map = useMap();
//     const [showDropdown, setShowDropdown] = useState(false);
//     const mapTypes = [
//       { value: "openstreetmap", label: "Street Map" },
//       { value: "esri", label: "Satellite" },
//       { value: "opentopomap", label: "OpenTopoMap" },
//       { value: "carto_voyager", label: "CartoDB Voyager" },
//     ];

//     const customStyles = {
//         control: (p) => ({ ...p, minHeight: "30px", height: "30px", width: "150px", fontSize: "12px" }),
//         valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//         input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//         indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//         option: (p, { isSelected }) => ({ ...p, fontSize: "12px", padding: "6px 10px", backgroundColor: isSelected ? "#0d6efd" : "white", color: isSelected ? "white" : "black" }),
//         menu: (p) => ({ ...p, zIndex: 9999 }),
//     };

//     useEffect(() => {
//       // Create a custom Leaflet control for the map type icon
//       const controlContainer = L.DomUtil.create("div", "leaflet-control leaflet-control-custom");
//       controlContainer.innerHTML = '<span style="cursor:pointer; font-size: 1.2rem;">🗺️</span>';

//       const MapTypeControl = L.Control.extend({
//         options: { position: "topleft" },
//         onAdd: () => {
//           L.DomEvent.on(controlContainer, "click", (e) => {
//             e.stopPropagation();
//             setShowDropdown((v) => !v);
//           });
//           return controlContainer;
//         },
//       });

//       const instance = new MapTypeControl().addTo(map);
//       return () => instance.remove();
//     }, [map]);

//     return (
//       <div style={{ position: "absolute", top: "50px", left: "10px", zIndex: 1000, display: showDropdown ? "block" : "none" }}>
//         <Select
//           options={mapTypes}
//           onChange={(selected) => {
//             onMapTypeChange(selected.value);
//             setShowDropdown(false);
//           }}
//           styles={customStyles}
//           placeholder="Select Map Type"
//           menuIsOpen={showDropdown}
//           onMenuClose={() => setShowDropdown(false)}
//         />
//       </div>
//     );
// };

// // --- Main Reusable Map Component ---
// const MapComponent = ({
//   mapKey,
//   center,
//   zoom,
//   isSidebarVisible,
//   mapRef,
//   children, // This is key for reusability
// }) => {
//   const [mapType, setMapType] = useState("openstreetmap");

//   const mapUrls = {
//     openstreetmap: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
//     esri: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
//     opentopomap: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
//     carto_voyager: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
//   };

//   const mapAttributions = {
//     openstreetmap: '© <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
//     esri: 'Tiles &copy; Esri',
//     opentopomap: 'Map data: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
//     carto_voyager: '© <a href="https://carto.com/attributions">CARTO</a>',
//   };

//   return (
//     <MapContainer
//       key={mapKey}
//       center={center}
//       zoom={zoom}
//       scrollWheelZoom={true}
//       style={{ height: "100%", width: "100%" }}
//       ref={mapRef}
//     >
//       <TileLayer
//         key={mapType} // Re-renders the layer when mapType changes
//         url={mapUrls[mapType]}
//         attribution={mapAttributions[mapType]}
//       />
//       <MapResizer isSidebarVisible={isSidebarVisible} />
//       <MapTypeControl onMapTypeChange={setMapType} />

//       {/* Render any markers, circles, polylines passed from the parent */}
//       {children}
//     </MapContainer>
//   );
// };

// export default MapComponent;

//*  10 nov 2025

// import React, { useState, useEffect, useRef, useCallback } from "react";
// import {
//   MapContainer,
//   TileLayer,
//   Marker,
//   Popup,
//   Polyline,
//   CircleMarker,
//   Tooltip,
//   useMap,
// } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import Select from "react-select";

// // --- Asset Imports ---
// import redDot from "../assets/images/redmap.png";
// import online from "../assets/images/icon-library/A_4.png";
// import parking from "../assets/images/icon-library/A_5.png";
// import stop from "../assets/images/icon-library/A_1.png";
// import startFlagIcon from '../assets/images/start-flag.png';
// import finishFlagIcon from '../assets/images/finish-flag.png';

// // --- Leaflet Icon Fix ---
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
//   iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
//   shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
// });

// // --- Icon Definitions ---
// const trackTruckIcon = L.icon({ iconUrl: online, iconSize: [32, 32], iconAnchor: [16, 32] });
// const parkingIcon = L.icon({ iconUrl: parking, iconSize: [32, 32], iconAnchor: [16, 32] });
// const stopIcon = L.icon({ iconUrl: stop, iconSize: [32, 32], iconAnchor: [16, 32] });
// const startIcon = L.icon({ iconUrl: startFlagIcon, iconSize: [40, 40], iconAnchor: [20, 40], popupAnchor: [0, -40] });
// const endIcon = L.icon({ iconUrl: finishFlagIcon, iconSize: [40, 40], iconAnchor: [20, 40], popupAnchor: [0, -40] });

// const getVehicleIcon = (status) => {
//   switch (status) {
//     case "Online": return trackTruckIcon;
//     case "Parking": return parkingIcon;
//     case "Offline": case "Idle": return stopIcon;
//     default: return stopIcon;
//   }
// };

// // --- Error Boundary ---
// class MapErrorBoundary extends React.Component {
//   state = { hasError: false, error: null };
//   static getDerivedStateFromError(error) {
//     return { hasError: true, error };
//   }
//   render() {
//     if (this.state.hasError) {
//       return <div className="text-danger text-center p-3">Map error: {this.state.error?.message || "unknown"}.</div>;
//     }
//     return this.props.children;
//   }
// }

// // --- Helper Functions ---
// const debounce = (func, delay) => {
//   let timeout;
//   return (...args) => {
//     clearTimeout(timeout);
//     timeout = setTimeout(() => func.apply(this, args), delay);
//   };
// };
// const formatDuration = (ms) => {
//     if (!ms) return "0 sec";
//     const s = Math.floor(ms / 1000);
//     const m = Math.floor(s / 60);
//     return m ? `${m} min ${s % 60} sec` : `${s} sec`;
// };

// // --- Child Components for Map ---
// const MapResizer = ({ isSidebarVisible }) => {
//     const map = useMap();
//     useEffect(() => {
//         const resizeMap = () => setTimeout(() => map.invalidateSize(), 300);
//         const debouncedResize = debounce(resizeMap, 350);
//         resizeMap();
//         window.addEventListener("resize", debouncedResize);
//         return () => window.removeEventListener("resize", debouncedResize);
//     }, [isSidebarVisible, map]);
//     return null;
// };

// const MapTypeControl = ({ onMapTypeChange }) => {
//     const map = useMap();
//     const [showDropdown, setShowDropdown] = useState(false);
//     const mapTypes = [
//       { value: "openstreetmap", label: "Street Map" }, { value: "esri", label: "Satellite" },
//       { value: "opentopomap", label: "OpenTopoMap" }, { value: "carto_voyager", label: "CartoDB Voyager" },
//     ];

//     useEffect(() => {
//       const controlContainer = L.DomUtil.create("div", "leaflet-control leaflet-control-custom");
//       controlContainer.innerHTML = '<span style="cursor:pointer; font-size: 1.2rem;">🗺️</span>';

//       const CustomControl = L.Control.extend({
//         options: { position: "topleft" },
//         onAdd: () => {
//           L.DomEvent.on(controlContainer, "click", (e) => { e.stopPropagation(); setShowDropdown((v) => !v); });
//           return controlContainer;
//         },
//       });

//       const instance = new CustomControl().addTo(map);
//       return () => instance.remove();
//     }, [map]);

//     return (
//       <div style={{ position: "absolute", top: "50px", left: "10px", zIndex: 1000, display: showDropdown ? "block" : "none" }}>
//         <Select
//           options={mapTypes}
//           onChange={(selected) => { onMapTypeChange(selected.value); setShowDropdown(false); }}
//           placeholder="Select Map Type" menuIsOpen={showDropdown} onMenuClose={() => setShowDropdown(false)}
//         />
//       </div>
//     );
// };

// // --- Main Reusable Map Component ---
// const MapComponent = ({
//   // General props
//   mapKey,
//   mapRef: parentMapRef, // FIXED: Rename the incoming prop to avoid conflicts
//   isSidebarVisible,
//   center = [21.1458, 79.0882],
//   zoom = 6,
//   pageType = "default",
//   children,

//   // Route & Polyline props
//   routeCoordinates = [],
//   lineColor = "blue",
//   lineThickness = 5,
//   dynamicLineThickness = false,

//   // Track page specific props
//   allMessages = [],
//   stopParkingPoints = [],
//   showMessages = true, // Default to true for 'track' page type

//   // Playback props
//   isPlaying = false, currentIndex = 0, playbackSpeed = 1000,
//   setCurrentIndex = () => {}, setIsPlaying = () => {},

//   // Monitoring page specific props
//   shownTracks = {}, currentIndices = {}, playbackSpeeds = {},
//   setCurrentIndices = () => {}, visibleVehicles = [], selectedVehicles = [],
//   markersRef = {}, onMarkerMouseOver = () => {}, onMarkerMouseOut = () => {},
// }) => {
//   // --- FIXED: Internal ref handling ---
//   const internalMapRef = useRef(null);
//   const mapRef = parentMapRef || internalMapRef; // Use parent's ref if provided, otherwise use internal one

//   const [mapType, setMapType] = useState("openstreetmap");
//   const [animPos, setAnimPos] = useState(null);
//   const animRef = useRef(null);
//   const animRefs = useRef({});

//   const mapUrls = { /* ... urls ... */ };
//   const mapAttributions = { /* ... attributions ... */ };

//   // --- LOGIC FOR DYNAMIC LINE THICKNESS (TripReport) ---
//   const [dynamicWidth, setDynamicWidth] = useState(lineThickness);
//   const calculateWidth = useCallback((zoom) => {
//     const minZoom = 5, maxZoom = 18, minWidth = 3, maxWidth = lineThickness;
//     if (zoom <= minZoom) return minWidth; if (zoom >= maxZoom) return maxWidth;
//     const zoomRatio = (zoom - minZoom) / (maxZoom - minZoom);
//     return Math.round(minWidth + (maxWidth - minWidth) * zoomRatio);
//   }, [lineThickness]);

//   useEffect(() => {
//     const map = mapRef.current;
//     if (!map || !dynamicLineThickness) return;
//     const handleZoom = () => setDynamicWidth(calculateWidth(map.getZoom()));
//     handleZoom();
//     map.on('zoomend', handleZoom);
//     return () => map.off('zoomend', handleZoom);
//   }, [mapRef, dynamicLineThickness, calculateWidth]);

//   // Effect to fit bounds when routeCoordinates change
//   useEffect(() => {
//     const map = mapRef.current;
//     if(map && routeCoordinates && routeCoordinates.length > 1) {
//       const bounds = L.latLngBounds(routeCoordinates);
//       map.fitBounds(bounds, { padding: [50, 50] });
//     }
//   }, [routeCoordinates, mapRef]);

//   return (
//     <MapErrorBoundary>
//       <MapContainer
//         key={mapKey} center={center} zoom={zoom} scrollWheelZoom={true}
//         style={{ height: "100%", width: "100%" }} ref={mapRef}
//       >
//         <TileLayer key={mapType} url={mapUrls.openstreetmap} attribution={mapAttributions.openstreetmap} />
//         <MapResizer isSidebarVisible={isSidebarVisible} />
//         <MapTypeControl onMapTypeChange={setMapType} />

//         {/* --------- CONDITIONAL RENDERING BASED ON PAGETYPE --------- */}

//         {/* 1. Polyline (used by Track, TripReport, etc.) */}
//         {routeCoordinates.length > 1 && (
//           <Polyline
//             positions={routeCoordinates} color={lineColor}
//             weight={dynamicLineThickness ? dynamicWidth : lineThickness}
//           />
//         )}

//         {/* 2. Markers for TripReport Page */}
//         {pageType === 'tripreport' && routeCoordinates.length > 0 && (
//             <>
//                 <Marker position={routeCoordinates[0]} icon={startIcon}><Popup>Start of Trip</Popup></Marker>
//                 <Marker position={routeCoordinates[routeCoordinates.length-1]} icon={endIcon}><Popup>End of Trip</Popup></Marker>
//             </>
//         )}

//         {/* 3. Markers for Track Page (and your Messages Page) */}
//         {pageType === "track" && allMessages.map((msg, i) => {
//             if (!msg.coordinates || !msg.coordinates[0] || !msg.coordinates[1]) return null;
//             return showMessages && <CircleMarker key={`msg-${i}`} center={msg.coordinates} radius={4} color="black" weight={1} fillColor="red" fillOpacity={0.8} >
//               <Tooltip>{new Date(msg.time).toLocaleTimeString()}</Tooltip>
//             </CircleMarker>
//         })}

//         {/* 4. Markers for Monitoring Page */}
//         {pageType === "monitoring" && visibleVehicles.filter(v => selectedVehicles.includes(String(v.id))).map((v) =>
//               Number.isFinite(v.lat) && Number.isFinite(v.lng) ? (
//                 <Marker key={v.id} position={[v.lat, v.lng]} icon={getVehicleIcon(v.status)}
//                   ref={(r) => r && (markersRef.current[v.id] = r)}
//                   eventHandlers={{ mouseover: (e) => onMarkerMouseOver(v, e), mouseout: onMarkerMouseOut }}
//                 >
//                   <Tooltip permanent direction="bottom" offset={[0, 10]} className="vehicle-name-tooltip">{v.name}</Tooltip>
//                 </Marker>
//               ) : null
//         )}

//         {/* Render any additional children passed from parent (e.g., Geofence circles) */}
//         {children}

//       </MapContainer>
//     </MapErrorBoundary>
//   );
// };

// export default MapComponent;

//* another way

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  CircleMarker,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Select from "react-select";

// --- Asset Imports ---
import online from "../assets/images/icon-library/icon.png";
import parking from "../assets/images/icon-library/A_5.png";
import stop from "../assets/images/icon-library/A_1.png";
import startFlagIcon from "../assets/images/start-flag.png";
import finishFlagIcon from "../assets/images/finish-flag.png";

// --- Leaflet Icon Fix ---
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// --- Icon Definitions ---
const trackTruckIcon = L.icon({
  iconUrl: online,
  iconSize: [32, 32],
  iconAnchor: [16, 24],
});
const parkingIcon = L.icon({
  iconUrl: parking,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});
const stopIcon = L.icon({
  iconUrl: stop,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});
const startIcon = L.icon({
  iconUrl: startFlagIcon,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});
const endIcon = L.icon({
  iconUrl: finishFlagIcon,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

const getVehicleIcon = (status) => {
  switch (status) {
    case "Online":
      return trackTruckIcon;
    case "Parking":
      return parkingIcon;
    case "Offline":
    case "Idle":
      return stopIcon;
    default:
      return stopIcon;
  }
};

// --- Error Boundary ---
class MapErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="text-danger text-center p-3 border rounded bg-light">
          Map error: {this.state.error?.message || "An unknown error occurred"}.
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Helper Functions ---
const debounce = (func, delay) => {
  /* ... debounce logic ... */
};
const formatDuration = (ms) => {
  /* ... formatDuration logic ... */
};

// --- Child Components for Map ---
const MapResizer = ({ isSidebarVisible }) => {
  const map = useMap();
  useEffect(() => {
    const resizeMap = () => setTimeout(() => map.invalidateSize(), 300);
    const debouncedResize = debounce(resizeMap, 350);
    resizeMap();
    window.addEventListener("resize", debouncedResize);
    return () => window.removeEventListener("resize", debouncedResize);
  }, [isSidebarVisible, map]);
  return null;
};

const MapTypeControl = ({ onMapTypeChange }) => {
  const map = useMap();
  const [showDropdown, setShowDropdown] = useState(false);
  const mapTypes = [
    { value: "openstreetmap", label: "Street Map" },
    { value: "esri", label: "Satellite" },
    { value: "opentopomap", label: "OpenTopoMap" },
    { value: "carto_voyager", label: "CartoDB Voyager" },
  ];

  useEffect(() => {
    const controlContainer = L.DomUtil.create(
      "div",
      "leaflet-control leaflet-control-custom"
    );
    controlContainer.innerHTML =
      '<span style="cursor:pointer; font-size:1rem; background-color:#ffffff; border:2px solid rgba(0,0,0,0.2); border-radius:5px; padding:4px;">🗺️</span>';

    const CustomControl = L.Control.extend({
      options: { position: "topleft" },
      onAdd: () => {
        L.DomEvent.on(controlContainer, "click", (e) => {
          e.stopPropagation();
          setShowDropdown((v) => !v);
        });
        return controlContainer;
      },
    });

    const instance = new CustomControl().addTo(map);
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
        onChange={(selected) => {
          onMapTypeChange(selected.value);
          setShowDropdown(false);
        }}
        placeholder="Select Map Type"
        menuIsOpen={showDropdown}
        onMenuClose={() => setShowDropdown(false)}
      />
    </div>
  );
};

// --- Main Reusable Map Component ---
const MapComponent = ({
  // General props
  mapKey,
  mapRef: parentMapRef,
  isSidebarVisible,
  center = [21.1458, 79.0882],
  zoom = 6,
  pageType = "default",
  children,
  // Route & Polyline props
  routeCoordinates = [],
  lineColor = "blue",
  lineThickness = 5,
  dynamicLineThickness = false,
  // Track page specific props
  allMessages = [],
  showMessages = true,
  lastPosition = null,
  showRedPoints = false,
  // ... other props
}) => {
  const internalMapRef = useRef(null);
  const mapRef = parentMapRef || internalMapRef;

  const [mapType, setMapType] = useState("openstreetmap");

  // --- FIXED: Fully define the URL and attribution objects ---
  const mapUrls = {
    openstreetmap: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    esri: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    opentopomap: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    carto_voyager:
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
  };
  const mapAttributions = {
    openstreetmap:
      '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    esri: "Tiles &copy; Esri",
    opentopomap:
      'Map data: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    carto_voyager: '© <a href="https://carto.com/attributions">CARTO</a>',
  };

  // --- LOGIC FOR DYNAMIC LINE THICKNESS (TripReport) ---
  const [dynamicWidth, setDynamicWidth] = useState(lineThickness);
  const calculateWidth = useCallback(
    (zoom) => {
      const minZoom = 5,
        maxZoom = 18,
        minWidth = 3,
        maxWidth = lineThickness;
      if (zoom <= minZoom) return minWidth;
      if (zoom >= maxZoom) return maxWidth;
      const zoomRatio = (zoom - minZoom) / (maxZoom - minZoom);
      return Math.round(minWidth + (maxWidth - minWidth) * zoomRatio);
    },
    [lineThickness]
  );

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !dynamicLineThickness) return;
    const handleZoom = () => setDynamicWidth(calculateWidth(map.getZoom()));
    handleZoom();
    map.on("zoomend", handleZoom);
    return () => map.off("zoomend", handleZoom);
  }, [mapRef, dynamicLineThickness, calculateWidth]);

  // Effect to fit bounds when routeCoordinates change
  useEffect(() => {
    const map = mapRef.current;
    if (map && routeCoordinates && routeCoordinates.length > 1) {
      const bounds = L.latLngBounds(routeCoordinates);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [routeCoordinates, mapRef]);

  // Determine status for last position icon
  const getLastPositionStatus = (pos) => {
    if (!pos) return "Offline";
    if (pos.ignition === "On" && pos.speed > 0) return "Online";
    if (pos.ignition === "On") return "Parking";
    return "Offline";
  };

  return (
    <MapErrorBoundary>
      <MapContainer
        key={mapKey}
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
        ref={mapRef}
      >
        {/* --- FIXED: Use dynamic URL and attribution based on mapType state --- */}
        <TileLayer
          key={mapType}
          url={mapUrls[mapType]}
          attribution={mapAttributions[mapType]}
        />
        <MapResizer isSidebarVisible={isSidebarVisible} />
        <MapTypeControl onMapTypeChange={setMapType} />

        {/* --------- CONDITIONAL RENDERING BASED ON PAGETYPE --------- */}
        {routeCoordinates.length > 1 && (
          <Polyline
            positions={routeCoordinates}
            color={lineColor}
            weight={dynamicLineThickness ? dynamicWidth : lineThickness}
          />
        )}
        {pageType === "tripreport" && routeCoordinates.length > 0 && (
          <>
            <Marker position={routeCoordinates[0]} icon={startIcon}>
              <Popup>Start of Trip</Popup>
            </Marker>
            <Marker
              position={routeCoordinates[routeCoordinates.length - 1]}
              icon={endIcon}
            >
              <Popup>End of Trip</Popup>
            </Marker>
          </>
        )}
        {/* Vehicle icon at last position */}
        {lastPosition && (
          <Marker
            position={[lastPosition.lat, lastPosition.lng]}
            icon={getVehicleIcon(getLastPositionStatus(lastPosition))}
          >
            <Popup>
              Current Position
              <br /> Time: {new Date(lastPosition.timestamp).toLocaleString()}
              <br /> Speed: {lastPosition.speed} km/h
              <br /> Direction: {lastPosition.direction}°
              <br /> Ignition: {lastPosition.ignition}
            </Popup>
          </Marker>
        )}
        {pageType === "track" &&
          showRedPoints &&
          allMessages.map((msg, i) => {
            if (!msg.coordinates || !msg.coordinates[0] || !msg.coordinates[1])
              return null;

            const formattedDateTime = new Date(msg.time)
              .toLocaleString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
              })
              .replace(/\//g, "-");

            return (
              <CircleMarker
                key={`msg-${i}`}
                center={msg.coordinates}
                radius={5}
                color="#333"
                weight={1.5}
                fillColor="red"
                fillOpacity={0.9}
              >
                <Tooltip
                  permanent={false}
                  direction="top"
                  offset={[0, -10]}
                  opacity={0.9}
                >
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "bold",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formattedDateTime}
                    <br />
                    <small
                      style={{
                        fontWeight: "normal",
                        opacity: 0.8,
                      }}
                    >
                      Speed: {msg.speed} km/h
                    </small>
                  </div>
                </Tooltip>
              </CircleMarker>
            );
          })}
        {/* ... other pageType conditions ... */}
        {children}
      </MapContainer>
    </MapErrorBoundary>
  );
};

export default MapComponent;
