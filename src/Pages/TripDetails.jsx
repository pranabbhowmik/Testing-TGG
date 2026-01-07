// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import Select from "react-select";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import api from "../Apicalling/api";
// import LoaderGif from "../assets/images/loading.gif";
// import autoTable from "jspdf-autotable";
// import jsPDF from "jspdf";
// import Footer from "../Components/Footer";
// import "../styles/Tripdetails.css";

// // Helper Functions
// const getTodayDateString = () => new Date().toISOString().split("T")[0];

// const formatDate = (dateString) => {
//     if (!dateString) return "-";
//     try {
//         const d = new Date(dateString);
//         const yyyy = d.getFullYear();
//         const mm = String(d.getMonth() + 1).padStart(2, "0");
//         const dd = String(d.getDate()).padStart(2, "0");
//         return `${dd}-${mm}-${yyyy}`;
//     } catch {
//         return "-";
//     }
// };

// const formatDateTime = (dateString) => {
//     if (!dateString) return "-";
//     try {
//         const d = new Date(dateString);
//         const yyyy = d.getFullYear();
//         const mm = String(d.getMonth() + 1).padStart(2, "0");
//         const dd = String(d.getDate()).padStart(2, "0");
//         const hh = String(d.getHours()).padStart(2, "0");
//         const mi = String(d.getMinutes()).padStart(2, "0");
//         const ss = String(d.getSeconds()).padStart(2, "0");
//         return `${dd}-${mm}-${yyyy} ${hh}:${mi}:${ss}`;
//     } catch {
//         return "-";
//     }
// };

// const formatDistance = (distance) => {
//     if (!distance) return "-";
//     // Assuming raw value is in meters; convert to km and round to 2 decimals
//     const km = (parseFloat(distance) / 1000).toFixed(2);
//     return `${km} km`;
// };

// const createUniqueOptions = (data, key) => {
//     if (!Array.isArray(data)) return [];
//     return [
//         ...new Map(
//             data
//                 .filter((item) => item[key] != null)
//                 .map((item) => [
//                     item[key],
//                     { value: item[key], label: item[key] },
//                 ])
//         ).values(),
//     ];
// };

// const TripDetails = () => {
//     const navigate = useNavigate();

//     const [fromDate, setFromDate] = useState(getTodayDateString());
//     const [toDate, setToDate] = useState(getTodayDateString());
//     const [selectedTruckSheet, setSelectedTruckSheet] = useState(null);
//     const [selectedVehicle, setSelectedVehicle] = useState(null);
//     const [selectedSource, setSelectedSource] = useState(null);
//     const [selectedDestination, setSelectedDestination] = useState(null);
//     const [searchTerm, setSearchTerm] = useState("");

//     const [sheets, setSheets] = useState([]);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState(null);

//     const [truckSheetOptions, setTruckSheetOptions] = useState([]);
//     const [vehicleOptions, setVehicleOptions] = useState([]);
//     const [sourceOptions, setSourceOptions] = useState([]);
//     const [destinationOptions, setDestinationOptions] = useState([]);

//     const [page, setPage] = useState(1);
//     const limit = 10;

//     // Fetch Data
//     const fetchFilteredTruckSheets = useCallback(async (filters) => {
//         setLoading(true);
//         setError(null);
//         try {
//             const params = new URLSearchParams();
//             if (filters.challanNo)
//                 params.append("challanNo", filters.challanNo);
//             if (filters.vehicleNo)
//                 params.append("vehicleNo", filters.vehicleNo);
//             if (filters.sourceId) params.append("sourceId", filters.sourceId);
//             if (filters.destinationId)
//                 params.append("destinationId", filters.destinationId);
//             if (filters.fromDate)
//                 params.append("fromdate", `${filters.fromDate}T00:00:00`);
//             if (filters.toDate)
//                 params.append("todate", `${filters.toDate}T23:59:59`);

//             const response = await api.get(
//                 `/trucksheet/list?${params.toString()}`
//             );
//             if (
//                 response.data?.status === "success" &&
//                 Array.isArray(response.data.data)
//             ) {
//                 setSheets(response.data.data);
//             } else {
//                 throw new Error(
//                     response.data?.message || "Invalid response format."
//                 );
//             }
//         } catch (e) {
//             setError(e.message || "Failed to fetch data.");
//             setSheets([]);
//         } finally {
//             setLoading(false);
//         }
//     }, []);

//     const fetchInitialDropdowns = useCallback(async () => {
//         try {
//             const response = await api.get("/trucksheet/list");
//             if (
//                 response.data?.status === "success" &&
//                 Array.isArray(response.data.data)
//             ) {
//                 const allData = response.data.data;
//                 setTruckSheetOptions(createUniqueOptions(allData, "challanNo"));
//                 setVehicleOptions(createUniqueOptions(allData, "vehicleNo"));
//                 setSourceOptions(createUniqueOptions(allData, "sourceId"));
//                 setDestinationOptions(
//                     createUniqueOptions(allData, "destinationId")
//                 );
//             }
//         } catch (e) {
//             // ignore
//         }
//     }, []);

//     useEffect(() => {
//         fetchFilteredTruckSheets({
//             fromDate: getTodayDateString(),
//             toDate: getTodayDateString(),
//         });
//         fetchInitialDropdowns();
//     }, [fetchFilteredTruckSheets, fetchInitialDropdowns]);

//     const handleSubmitClick = () => {
//         setPage(1);
//         fetchFilteredTruckSheets({
//             fromDate,
//             toDate,
//             challanNo: selectedTruckSheet,
//             vehicleNo: selectedVehicle,
//             sourceId: selectedSource,
//             destinationId: selectedDestination,
//         });
//     };

//     const handleResetClick = () => {
//         setFromDate(getTodayDateString());
//         setToDate(getTodayDateString());
//         setSelectedTruckSheet(null);
//         setSelectedVehicle(null);
//         setSelectedSource(null);
//         setSelectedDestination(null);
//         setSearchTerm("");
//         setPage(1);
//         fetchFilteredTruckSheets({
//             fromDate: getTodayDateString(),
//             toDate: getTodayDateString(),
//         });
//     };

//     const handleViewRoute = (challanNo, sheet) => {
//         navigate("/tripreport", { state: { challanNo, sheet } });
//     };

//     // Search & Pagination
//     const searchedSheets = useMemo(() => {
//         if (!searchTerm.trim()) return sheets;
//         const lower = searchTerm.toLowerCase();
//         return sheets.filter((s) =>
//             Object.values(s).some((v) =>
//                 String(v).toLowerCase().includes(lower)
//             )
//         );
//     }, [sheets, searchTerm]);

//     const paginatedSheets = useMemo(() => {
//         const start = (page - 1) * limit;
//         return searchedSheets.slice(start, start + limit);
//     }, [searchedSheets, page]);

//     const totalItems = searchedSheets.length;
//     const totalPages = Math.ceil(totalItems / limit);
//     const startItem = totalItems > 0 ? (page - 1) * limit + 1 : 0;
//     const endItem = Math.min(page * limit, totalItems);

//     // Excel Export (with start/end/status)
//     const handleExportExcel = () => {
//         const dataToExport = searchedSheets.map((sheet, index) => {
//             const status = sheet.reach_time ? "close" : "running";
//             return {
//                 "S.No": index + 1,
//                 "Truck Sheet No": sheet.challanNo,
//                 "Vehicle No": sheet.vehicleNo,

//                 "Source ID": sheet.sourceId,
//                 "Source Location": sheet.sourceLocation || "-",

//                 "Destination ID": sheet.destinationId,
//                 "Destination Location": sheet.destinationLocation || "-",

//                 "Trip Start Time": formatDateTime(sheet.start_time),
//                 "Trip End Time": formatDateTime(sheet.reach_time),
//                 Status: status,

//                 ETA: sheet.eta || "-",
//                 "Route Distance (KM)": formatDistance(sheet.route_distance),

//                 Item: sheet.item,
//                 Quantity: sheet.qty,
//                 "Driver Name": sheet.driverName,
//                 "Driver No": sheet.driverNo,
//                 "Created At": formatDate(sheet.created_at),
//             };
//         });

//         const worksheet = XLSX.utils.json_to_sheet(dataToExport);
//         const workbook = XLSX.utils.book_new();
//         XLSX.utils.book_append_sheet(workbook, worksheet, "TruckSheets");
//         saveAs(
//             new Blob([
//                 XLSX.write(workbook, { bookType: "xlsx", type: "array" }),
//             ]),
//             `TruckSheets_${getTodayDateString()}.xlsx`
//         );
//     };

//     // PDF Export (with start/end/status)
//     const handleExportPDF = () => {
//         const doc = new jsPDF({
//             orientation: "landscape",
//             unit: "pt",
//             format: "a4",
//         });
//         doc.setFontSize(14);
//         doc.text("Truck Sheet Details Report", 40, 40);

//         const headers = [
//             [
//                 "S.No",
//                 "Challan No",
//                 "Vehicle No",
//                 "Source ID",
//                 "Source Location",
//                 "Destination ID",
//                 "Destination Location",
//                 "Trip Start Time",
//                 "Trip End Time",
//                 "Status",
//                 "ETA",
//                 "Route Dist",
//                 "Item",
//                 "Qty",
//                 "Driver Name",
//                 "Driver No",
//                 "Created At",
//             ],
//         ];

//         const rows = searchedSheets.map((sheet, i) => {
//             const status = sheet.reach_time ? "close" : "running";
//             return [
//                 i + 1,
//                 sheet.challanNo,
//                 sheet.vehicleNo,
//                 sheet.sourceId,
//                 sheet.sourceLocation || "-",
//                 sheet.destinationId,
//                 sheet.destinationLocation || "-",
//                 formatDateTime(sheet.start_time),
//                 formatDateTime(sheet.reach_time),
//                 status,
//                 sheet.eta || "-",
//                 formatDistance(sheet.route_distance),
//                 sheet.item,
//                 sheet.qty,
//                 sheet.driverName,
//                 sheet.driverNo,
//                 formatDate(sheet.created_at),
//             ];
//         });

//         autoTable(doc, {
//             head: headers,
//             body: rows,
//             startY: 60,
//             styles: { fontSize: 8, cellPadding: 3 },
//             headStyles: { fillColor: [0, 169, 56] },
//             columnStyles: { 0: { cellWidth: 24 } },
//         });

//         doc.save(`TruckSheets_${getTodayDateString()}.pdf`);
//     };

//     return (
//         <div className="dashboard-container mb-5">
//             <div className="p-3 mb-5">
//                 {/* Filter Section */}
//                 <div className="row mb-3 g-2 align-items-center justify-content-start p-3 border rounded bg-light">
//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             From Date
//                         </label>
//                         <input
//                             type="date"
//                             className="form-control form-control-sm"
//                             value={fromDate}
//                             onChange={(e) => setFromDate(e.target.value)}
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             To Date
//                         </label>
//                         <input
//                             type="date"
//                             className="form-control form-control-sm"
//                             value={toDate}
//                             onChange={(e) => setToDate(e.target.value)}
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             Challan No
//                         </label>
//                         <Select
//                             options={truckSheetOptions}
//                             value={truckSheetOptions.find(
//                                 (o) => o.value === selectedTruckSheet
//                             )}
//                             onChange={(opt) =>
//                                 setSelectedTruckSheet(opt?.value ?? null)
//                             }
//                             isClearable
//                             isSearchable
//                             placeholder="All"
//                             styles={{
//                                 control: (p) => ({
//                                     ...p,
//                                     minHeight: 30,
//                                     height: 30,
//                                     paddingBottom: 30,
//                                     fontSize: 12,
//                                 }),

//                                 /* Scrollable menu */
//                                 menuList: (base) => ({
//                                     ...base,
//                                     maxHeight: 160,
//                                     overflowY: "auto",
//                                     scrollbarWidth: "thin",
//                                     scrollbarColor: "#c1c1c1 transparent",
//                                 }),

//                                 /* Smaller option font */
//                                 option: (base) => ({
//                                     ...base,
//                                     fontSize: 14,
//                                     padding: "4px 8px",
//                                 }),

//                                 menu: (base) => ({
//                                     ...base,
//                                     zIndex: 9999,
//                                 }),
//                             }}
//                             classNamePrefix="challan-select"
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             Vehicle No
//                         </label>
//                         <Select
//                             options={vehicleOptions}
//                             value={vehicleOptions.find(
//                                 (o) => o.value === selectedVehicle
//                             )}
//                             onChange={(opt) =>
//                                 setSelectedVehicle(opt?.value ?? null)
//                             }
//                             isClearable
//                             isSearchable
//                             placeholder="All"
//                             styles={{
//                                 control: (p) => ({
//                                     ...p,
//                                     minHeight: 30,
//                                     height: 30,
//                                     paddingBottom: 30,
//                                     fontSize: 12,
//                                 }),

//                                 /* Scrollable dropdown */
//                                 menuList: (base) => ({
//                                     ...base,
//                                     maxHeight: 150,
//                                     overflowY: "auto",

//                                     /* very thin scrollbar */
//                                     scrollbarWidth: "thin",
//                                     scrollbarColor: "#c1c1c1 transparent",
//                                 }),

//                                 /* Smaller option font */
//                                 option: (base) => ({
//                                     ...base,
//                                     fontSize: 14,
//                                     padding: "4px 8px",
//                                 }),

//                                 menu: (base) => ({
//                                     ...base,
//                                     zIndex: 9999,
//                                 }),
//                             }}
//                             classNamePrefix="vehicle-select"
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             Source ID
//                         </label>
//                         <Select
//                             options={sourceOptions}
//                             value={sourceOptions.find(
//                                 (o) => o.value === selectedSource
//                             )}
//                             onChange={(opt) =>
//                                 setSelectedSource(opt?.value ?? null)
//                             }
//                             isClearable
//                             isSearchable
//                             placeholder="All"
//                             styles={{
//                                 control: (p) => ({
//                                     ...p,
//                                     minHeight: 30,
//                                     height: 30,
//                                     paddingBottom: 30,
//                                     fontSize: 12,
//                                 }),

//                                 /* Scrollable dropdown */
//                                 menuList: (base) => ({
//                                     ...base,
//                                     maxHeight: 150,
//                                     overflowY: "auto",
//                                     scrollbarWidth: "thin",
//                                     scrollbarColor: "#c1c1c1 transparent",
//                                 }),

//                                 /* Smaller option text */
//                                 option: (base) => ({
//                                     ...base,
//                                     fontSize: 14,
//                                     padding: "4px 8px",
//                                 }),

//                                 menu: (base) => ({
//                                     ...base,
//                                     zIndex: 9999,
//                                 }),
//                             }}
//                             classNamePrefix="source-select"
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             Destination ID
//                         </label>
//                         <Select
//                             options={destinationOptions}
//                             value={destinationOptions.find(
//                                 (o) => o.value === selectedDestination
//                             )}
//                             onChange={(opt) =>
//                                 setSelectedDestination(opt?.value ?? null)
//                             }
//                             isClearable
//                             isSearchable
//                             placeholder="All"
//                             styles={{
//                                 control: (p) => ({
//                                     ...p,
//                                     minHeight: 30,
//                                     height: 30,
//                                     paddingBottom: 30,
//                                     fontSize: 12,
//                                 }),

//                                 /* Scrollable dropdown */
//                                 menuList: (base) => ({
//                                     ...base,
//                                     maxHeight: 150,
//                                     overflowY: "auto",
//                                     scrollbarWidth: "thin",
//                                     scrollbarColor: "#c1c1c1 transparent",
//                                 }),

//                                 /* Small option font */
//                                 option: (base) => ({
//                                     ...base,
//                                     fontSize: 14,
//                                     padding: "4px 8px",
//                                 }),

//                                 menu: (base) => ({
//                                     ...base,
//                                     zIndex: 9999,
//                                 }),
//                             }}
//                             classNamePrefix="destination-select"
//                         />
//                     </div>

//                     <div className="col-md-1 d-flex gap-1 align-items-end mt-4">
//                         <button
//                             className="btn btn-primary btn-sm w-100"
//                             onClick={handleSubmitClick}
//                             disabled={loading}
//                         >
//                             {loading ? "Searching..." : "Submit"}
//                         </button>
//                     </div>

//                     <div className="col-md-1 d-flex gap-1 align-items-end mt-4">
//                         <button
//                             className="btn btn-secondary btn-sm w-100"
//                             onClick={handleResetClick}
//                         >
//                             Reset
//                         </button>
//                     </div>
//                 </div>

//                 {/* Export & Search */}
//                 <div className="row g-2 mb-3 p-3 bg-light rounded border mb-10">
//                     <div className="d-flex justify-content-between align-items-center mb-2">
//                         <div className="d-flex gap-2">
//                             <button
//                                 onClick={handleExportExcel}
//                                 className="btn btn-success btn-sm me-2"
//                                 disabled={
//                                     loading || searchedSheets.length === 0
//                                 }
//                             >
//                                 Excel
//                             </button>
//                             <button
//                                 onClick={handleExportPDF}
//                                 className="btn btn-danger btn-sm"
//                                 disabled={
//                                     loading || searchedSheets.length === 0
//                                 }
//                             >
//                                 PDF
//                             </button>
//                         </div>

//                         <div className="d-flex gap-2">
//                             <div style={{ minWidth: 200 }}>
//                                 <input
//                                     type="text"
//                                     className="form-control form-control-sm"
//                                     placeholder="Search ..."
//                                     value={searchTerm}
//                                     onChange={(e) => {
//                                         setSearchTerm(e.target.value);
//                                         setPage(1);
//                                     }}
//                                 />
//                             </div>
//                         </div>
//                     </div>

//                     {/* Table */}
//                     <div className="card1">
//                         <div className="table-responsive">
//                             <table className="table table-bordered table-striped table-hover">
//                                 <thead className="table-dark">
//                                     <tr>
//                                         <th>S.No</th>
//                                         <th>Challan No</th>
//                                         <th>Vehicle No</th>

//                                         <th>Source ID</th>
//                                         <th>Source Location</th>

//                                         <th>Destination ID</th>
//                                         <th>Destination Location</th>

//                                         <th>Trip Start Time</th>
//                                         <th>Trip End Time</th>
//                                         <th>Status</th>

//                                         <th>ETA Duration </th>
//                                         <th>ETA Distance</th>

//                                         <th>Item</th>
//                                         <th>Qty (Mt)</th>
//                                         <th>Driver Name</th>
//                                         <th>Driver No</th>
//                                         <th>Created At</th>
//                                         <th>Route</th>
//                                     </tr>
//                                 </thead>

//                                 <tbody>
//                                     {loading ? (
//                                         <tr>
//                                             <td
//                                                 colSpan="18"
//                                                 className="text-center py-4"
//                                             >
//                                                 <img
//                                                     src={LoaderGif}
//                                                     alt="Loading..."
//                                                     style={{ height: "40px" }}
//                                                 />
//                                             </td>
//                                         </tr>
//                                     ) : error ? (
//                                         <tr>
//                                             <td
//                                                 colSpan="18"
//                                                 className="text-center py-4 text-danger"
//                                             >
//                                                 Error: {error}
//                                             </td>
//                                         </tr>
//                                     ) : paginatedSheets.length > 0 ? (
//                                         paginatedSheets.map((sheet, index) => {
//                                             const status = sheet.reach_time
//                                                 ? "close"
//                                                 : "running";
//                                             return (
//                                                 <tr key={sheet.id || index}>
//                                                     <td>
//                                                         {(page - 1) * limit +
//                                                             index +
//                                                             1}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.challanNo || "-"}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.vehicleNo || "-"}
//                                                     </td>

//                                                     <td>
//                                                         {sheet.sourceId ?? "-"}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.sourceLocation ||
//                                                             "-"}
//                                                     </td>

//                                                     <td>
//                                                         {sheet.destinationId ??
//                                                             "-"}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.destinationLocation ||
//                                                             "-"}
//                                                     </td>

//                                                     <td>
//                                                         {formatDateTime(
//                                                             sheet.start_time
//                                                         )}
//                                                     </td>
//                                                     <td>
//                                                         {formatDateTime(
//                                                             sheet.reach_time
//                                                         )}
//                                                     </td>
//                                                     <td>
//                                                         <span
//                                                             className={`badge ${
//                                                                 status ===
//                                                                 "running"
//                                                                     ? "bg-success"
//                                                                     : "bg-danger"
//                                                             }`}
//                                                             style={{
//                                                                 textTransform:
//                                                                     "capitalize",
//                                                             }}
//                                                         >
//                                                             {status}
//                                                         </span>
//                                                     </td>

//                                                     <td>{sheet.eta || "-"}</td>
//                                                     <td>
//                                                         {formatDistance(
//                                                             sheet.route_distance
//                                                         )}
//                                                     </td>

//                                                     <td>{sheet.item || "-"}</td>
//                                                     <td>{sheet.qty ?? "-"}</td>
//                                                     <td>
//                                                         {sheet.driverName ||
//                                                             "-"}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.driverNo || "-"}
//                                                     </td>
//                                                     <td>
//                                                         {formatDate(
//                                                             sheet.created_at
//                                                         )}
//                                                     </td>

//                                                     <td>
//                                                         <button
//                                                             className="btn btn-sm btn-outline-primary"
//                                                             title="View Route"
//                                                             onClick={() =>
//                                                                 handleViewRoute(
//                                                                     sheet.challanNo,
//                                                                     sheet
//                                                                 )
//                                                             }
//                                                         >
//                                                             <i className="bx bx-map-alt"></i>
//                                                         </button>
//                                                     </td>
//                                                 </tr>
//                                             );
//                                         })
//                                     ) : (
//                                         <tr>
//                                             <td
//                                                 colSpan="18"
//                                                 className="text-center py-4"
//                                             >
//                                                 No records found.
//                                             </td>
//                                         </tr>
//                                     )}
//                                 </tbody>
//                             </table>
//                         </div>
//                     </div>

//                     {/* Pagination */}
//                     {!loading && totalItems > 0 && (
//                         <div className="d-flex justify-content-between align-items-center mt-3">
//                             <div className="text-muted fs-13">
//                                 Showing {startItem} to {endItem} of {totalItems}{" "}
//                                 entries
//                             </div>
//                             <div className="d-flex justify-content-center">
//                                 <div className="btn-group" role="group">
//                                     <button
//                                         className="btn btn-outline-primary btn-sm"
//                                         disabled={page === 1}
//                                         onClick={() => setPage((p) => p - 1)}
//                                     >
//                                         Previous
//                                     </button>
//                                     {Array.from({
//                                         length: Math.min(totalPages, 5),
//                                     }).map((_, i) => {
//                                         const pno = i + 1;
//                                         return (
//                                             <button
//                                                 key={pno}
//                                                 className={`btn btn-sm ${
//                                                     pno === page
//                                                         ? "btn-primary"
//                                                         : "btn-outline-primary"
//                                                 }`}
//                                                 onClick={() => setPage(pno)}
//                                             >
//                                                 {pno}
//                                             </button>
//                                         );
//                                     })}
//                                     <button
//                                         className="btn btn-outline-primary btn-sm"
//                                         disabled={page === totalPages}
//                                         onClick={() => setPage((p) => p + 1)}
//                                     >
//                                         Next
//                                     </button>
//                                 </div>
//                             </div>
//                         </div>
//                     )}
//                 </div>
//             </div>

//             <Footer />
//         </div>
//     );
// };

// export default TripDetails;

// -------------------------------------------------------
// !!!!!!!!!!!!!!!!!!!!! BAckup cpde !!!!!!!!!!!!!!!!!!!!!
// ------------------------------------------------------
// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import Select from "react-select";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import api from "../Apicalling/api";
// import LoaderGif from "../assets/images/loading.gif";
// import autoTable from "jspdf-autotable";
// import jsPDF from "jspdf";
// import Footer from "../Components/Footer";
// import "../styles/Tripdetails.css";

// // Helper Functions
// const getTodayDateString = () => new Date().toISOString().split("T")[0];

// const formatDate = (dateString) => {
//   if (!dateString) return "-";
//   try {
//     const d = new Date(dateString);
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     return `${dd}-${mm}-${yyyy}`;
//   } catch {
//     return "-";
//   }
// };

// const formatDateTime = (dateString) => {
//   if (!dateString) return "-";
//   try {
//     const d = new Date(dateString);
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     const hh = String(d.getHours()).padStart(2, "0");
//     const mi = String(d.getMinutes()).padStart(2, "0");
//     const ss = String(d.getSeconds()).padStart(2, "0");
//     return `${dd}-${mm}-${yyyy} ${hh}:${mi}:${ss}`;
//   } catch {
//     return "-";
//   }
// };

// const formatDistance = (distance) => {
//   if (!distance) return "-";
//   // Assuming raw value is in meters; convert to km and round to 2 decimals
//   const km = (parseFloat(distance) / 1000).toFixed(2);
//   return `${km} km`;
// };

// const createUniqueOptions = (data, key) => {
//   if (!Array.isArray(data)) return [];
//   return [
//     ...new Map(
//       data
//         .filter((item) => item[key] != null)
//         .map((item) => [item[key], { value: item[key], label: item[key] }])
//     ).values(),
//   ];
// };
// const formatToHHMMSS = (hours) => {
//   if (hours == null || isNaN(hours)) return "-";

//   // Convert hours to total seconds
//   const totalSeconds = Math.round(hours * 3600);

//   const h = Math.floor(totalSeconds / 3600);
//   const m = Math.floor((totalSeconds % 3600) / 60);
//   const s = totalSeconds % 60;

//   const hh = String(h).padStart(1, "0"); // You want 0:02:50 (not 00:02:50)
//   const mm = String(m).padStart(2, "0");
//   const ss = String(s).padStart(2, "0");

//   return `${hh}:${mm}:${ss}`;
// };

// const TripDetails = () => {
//   const navigate = useNavigate();

//   const [fromDate, setFromDate] = useState(getTodayDateString());
//   const [toDate, setToDate] = useState(getTodayDateString());
//   const [selectedTruckSheet, setSelectedTruckSheet] = useState(null);
//   const [selectedVehicle, setSelectedVehicle] = useState(null);
//   const [selectedSource, setSelectedSource] = useState(null);
//   const [selectedDestination, setSelectedDestination] = useState(null);
//   const [selectedStatus, setSelectedStatus] = useState(null);
//   const [selectedReachTime, setSelectedReachTime] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   const [sheets, setSheets] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const [truckSheetOptions, setTruckSheetOptions] = useState([]);
//   const [vehicleOptions, setVehicleOptions] = useState([]);
//   const [sourceOptions, setSourceOptions] = useState([]);
//   const [destinationOptions, setDestinationOptions] = useState([]);

//   // Static options for new filters
//   const statusOptions = [
//     { value: "running", label: "Running" },
//     { value: "completed", label: "Completed" },
//   ];

//   const reachTimeOptions = [
//     { value: "delayed", label: "Delayed" },
//     { value: "eta", label: "On ETA" },
//   ];

//   const [page, setPage] = useState(1);
//   const limit = 10;

//   // Fetch Data
//   const fetchFilteredTruckSheets = useCallback(async (filters) => {
//     setLoading(true);
//     setError(null);
//     try {
//       const params = new URLSearchParams();
//       if (filters.challanNo) params.append("challanNo", filters.challanNo);
//       if (filters.vehicleNo) params.append("vehicleNo", filters.vehicleNo);
//       if (filters.sourceId) params.append("sourceId", filters.sourceId);
//       if (filters.destinationId)
//         params.append("destinationId", filters.destinationId);
//       // Removed status param for client-side filtering
//       if (filters.reachedTime)
//         params.append("reached_time", filters.reachedTime);
//       if (filters.fromDate)
//         params.append("fromdate", `${filters.fromDate}T00:00:00`);
//       if (filters.toDate) params.append("todate", `${filters.toDate}T23:59:59`);

//       const response = await api.get(`/trucksheet/list?${params.toString()}`);
//       if (
//         response.data?.status === "success" &&
//         Array.isArray(response.data.data)
//       ) {
//         setSheets(response.data.data);
//       } else {
//         throw new Error(response.data?.message || "Invalid response format.");
//       }
//     } catch (e) {
//       setError(e.message || "Failed to fetch data.");
//       setSheets([]);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   const fetchInitialDropdowns = useCallback(async () => {
//     try {
//       const response = await api.get("/trucksheet/list");
//       if (
//         response.data?.status === "success" &&
//         Array.isArray(response.data.data)
//       ) {
//         const allData = response.data.data;
//         setTruckSheetOptions(createUniqueOptions(allData, "challanNo"));
//         setVehicleOptions(createUniqueOptions(allData, "vehicleNo"));
//         setSourceOptions(createUniqueOptions(allData, "sourceId"));
//         setDestinationOptions(createUniqueOptions(allData, "destinationId"));
//       }
//     } catch (e) {
//       // ignore
//     }
//   }, []);

//   useEffect(() => {
//     fetchFilteredTruckSheets({
//       fromDate: getTodayDateString(),
//       toDate: getTodayDateString(),
//     });
//     fetchInitialDropdowns();
//   }, [fetchFilteredTruckSheets, fetchInitialDropdowns]);

//   const handleSubmitClick = () => {
//     setPage(1);
//     fetchFilteredTruckSheets({
//       fromDate,
//       toDate,
//       challanNo: selectedTruckSheet,
//       vehicleNo: selectedVehicle,
//       sourceId: selectedSource,
//       destinationId: selectedDestination,
//       // status not passed to API
//       reachedTime: selectedReachTime,
//     });
//   };

//   const handleResetClick = () => {
//     setFromDate(getTodayDateString());
//     setToDate(getTodayDateString());
//     setSelectedTruckSheet(null);
//     setSelectedVehicle(null);
//     setSelectedSource(null);
//     setSelectedDestination(null);
//     setSelectedStatus(null);
//     setSelectedReachTime(null);
//     setSearchTerm("");
//     setPage(1);
//     fetchFilteredTruckSheets({
//       fromDate: getTodayDateString(),
//       toDate: getTodayDateString(),
//     });
//   };

//   const handleViewRoute = (challanNo, sheet) => {
//     navigate("/tripreport", { state: { challanNo, sheet } });
//   };

//   // Client-side filtering for status
//   const statusFilteredSheets = useMemo(() => {
//     let filtered = sheets;
//     if (selectedStatus) {
//       const targetCompleted = selectedStatus === "completed";
//       filtered = filtered.filter((sheet) => {
//         const sheetCompleted = !!sheet.reach_time;
//         return sheetCompleted === targetCompleted;
//       });
//     }
//     return filtered;
//   }, [sheets, selectedStatus]);

//   // Search & Pagination
//   const searchedSheets = useMemo(() => {
//     let data = statusFilteredSheets;
//     if (!searchTerm.trim()) return data;
//     const lower = searchTerm.toLowerCase();
//     return data.filter((s) =>
//       Object.values(s).some((v) => String(v).toLowerCase().includes(lower))
//     );
//   }, [statusFilteredSheets, searchTerm]);

//   const paginatedSheets = useMemo(() => {
//     const start = (page - 1) * limit;
//     return searchedSheets.slice(start, start + limit);
//   }, [searchedSheets, page]);

//   const totalItems = searchedSheets.length;
//   const totalPages = Math.ceil(totalItems / limit);
//   const startItem = totalItems > 0 ? (page - 1) * limit + 1 : 0;
//   const endItem = Math.min(page * limit, totalItems);

//   // Excel Export (with start/end/status)
//   const handleExportExcel = () => {
//     const dataToExport = searchedSheets.map((sheet, index) => {
//       const status = sheet.reach_time ? "Completed" : "Running";
//       return {
//         "S.No": index + 1,
//         "Challan No": sheet.challanNo,
//         "Vehicle No": sheet.vehicleNo,

//         "Source ID": sheet.sourceId,
//         "Source Location": sheet.sourceLocation || "-",

//         "Destination ID": sheet.destinationId,
//         "Destination Location": sheet.destinationLocation || "-",

//         "Trip Start Time": formatDateTime(sheet.start_time),
//         "Trip End Time": formatDateTime(sheet.reach_time),

//         Status: status,

//         "ETA Duration": sheet.eta || "-",
//         "ETA Distance": formatDistance(sheet.route_distance),

//         "Total Distance (KM's)": sheet.total_kms,
//         "Total Duration (Hours)	": sheet.total_duration_hours,

//         Item: sheet.item,
//         Quantity: sheet.qty,
//         "Driver Name": sheet.driverName,
//         "Driver No": sheet.driverNo,
//         // "Created At": formatDate(sheet.created_at),
//       };
//     });

//     const worksheet = XLSX.utils.json_to_sheet(dataToExport);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "TruckSheets");
//     saveAs(
//       new Blob([XLSX.write(workbook, { bookType: "xlsx", type: "array" })]),
//       `TruckSheets_${getTodayDateString()}.xlsx`
//     );
//   };

//   // PDF Export (with start/end/status)
//   const handleExportPDF = () => {
//     const doc = new jsPDF({
//       orientation: "landscape",
//       unit: "pt",
//       format: "a4",
//     });

//     doc.setFontSize(14);
//     doc.text("Truck Sheet Details Report", 40, 40);

//     const headers = [
//       [
//         "S.No",
//         "Challan No",
//         "Vehicle No",

//         "Source ID",
//         "Source Location",

//         "Destination ID",
//         "Destination Location",

//         "Trip Start Time",
//         "Trip End Time",
//         "Status",

//         "ETA Duration",
//         "ETA Distance",
//         "Total Distance (KM's)",
//         "Total Duration (Hours)",

//         "Item",
//         "Qty (Mt)",
//         "Driver Name",
//         "Driver No",
//       ],
//     ];

//     const rows = searchedSheets.map((sheet, index) => {
//       const status = sheet.reach_time ? "Completed" : "Running";

//       return [
//         index + 1,
//         sheet.challanNo,
//         sheet.vehicleNo,

//         sheet.sourceId,
//         sheet.sourceLocation || "-",

//         sheet.destinationId,
//         sheet.destinationLocation || "-",

//         formatDateTime(sheet.start_time),
//         formatDateTime(sheet.reach_time),

//         status,

//         sheet.eta || "-",
//         formatDistance(sheet.route_distance),

//         sheet.total_kms,
//         sheet.total_duration_hours,

//         sheet.item,
//         sheet.qty,
//         sheet.driverName,
//         sheet.driverNo,
//       ];
//     });

//     autoTable(doc, {
//       head: headers,
//       body: rows,
//       startY: 60,
//       styles: { fontSize: 8, cellPadding: 3 },
//       headStyles: { fillColor: [0, 169, 56] },
//       columnStyles: { 0: { cellWidth: 24 } },
//     });

//     doc.save(`TruckSheets_${getTodayDateString()}.pdf`);
//   };

//   return (
//     <div className="dashboard-container mb-5">
//       <div className="p-3 mb-5">
//         {/* Filter Section */}
//         <div className="row mb-3 g-2 align-items-center justify-content-start p-3 border rounded bg-light">
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">From Date</label>
//             <input
//               type="date"
//               className="form-control form-control-sm"
//               value={fromDate}
//               onChange={(e) => setFromDate(e.target.value)}
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">To Date</label>
//             <input
//               type="date"
//               className="form-control form-control-sm"
//               value={toDate}
//               onChange={(e) => setToDate(e.target.value)}
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Challan No</label>
//             <Select
//               options={truckSheetOptions}
//               value={truckSheetOptions.find(
//                 (o) => o.value === selectedTruckSheet
//               )}
//               onChange={(opt) => setSelectedTruckSheet(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable menu */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 160,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Smaller option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="challan-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Vehicle No</label>
//             <Select
//               options={vehicleOptions}
//               value={vehicleOptions.find((o) => o.value === selectedVehicle)}
//               onChange={(opt) => setSelectedVehicle(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",

//                   /* very thin scrollbar */
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Smaller option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="vehicle-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Source ID</label>
//             <Select
//               options={sourceOptions}
//               value={sourceOptions.find((o) => o.value === selectedSource)}
//               onChange={(opt) => setSelectedSource(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Smaller option text */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="source-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Destination ID</label>
//             <Select
//               options={destinationOptions}
//               value={destinationOptions.find(
//                 (o) => o.value === selectedDestination
//               )}
//               onChange={(opt) => setSelectedDestination(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Small option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="destination-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Status</label>
//             <Select
//               options={statusOptions}
//               value={statusOptions.find((o) => o.value === selectedStatus)}
//               onChange={(opt) => setSelectedStatus(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Small option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="status-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Reach Time</label>
//             <Select
//               options={reachTimeOptions}
//               value={reachTimeOptions.find(
//                 (o) => o.value === selectedReachTime
//               )}
//               onChange={(opt) => setSelectedReachTime(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Small option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="reach-time-select"
//             />
//           </div>

//           <div className="col-md-1 d-flex gap-1 align-items-end mt-5 pb-2">
//             <button
//               className="btn btn-primary btn-sm w-100"
//               onClick={handleSubmitClick}
//               disabled={loading}
//             >
//               {loading ? "Searching..." : "Submit"}
//             </button>
//           </div>

//           <div className="col-md-1 d-flex gap-1 align-items-end mt-5 pb-2">
//             <button
//               className="btn btn-secondary btn-sm "
//               onClick={handleResetClick}
//             >
//               <i className="bx bx-reset"></i>
//             </button>
//           </div>
//         </div>

//         {/* Export & Search */}
//         <div className="row g-2 mb-3 p-3 bg-light rounded border mb-10">
//           <div className="d-flex justify-content-between align-items-center mb-2">
//             <div className="d-flex gap-2">
//               <button
//                 onClick={handleExportExcel}
//                 className="btn btn-success btn-sm me-2"
//                 disabled={loading || searchedSheets.length === 0}
//               >
//                 Excel
//               </button>
//               <button
//                 onClick={handleExportPDF}
//                 className="btn btn-danger btn-sm"
//                 disabled={loading || searchedSheets.length === 0}
//               >
//                 PDF
//               </button>
//             </div>

//             <div className="d-flex gap-2">
//               <div style={{ minWidth: 200 }}>
//                 <input
//                   type="text"
//                   className="form-control form-control-sm"
//                   placeholder="Search ..."
//                   value={searchTerm}
//                   onChange={(e) => {
//                     setSearchTerm(e.target.value);
//                     setPage(1);
//                   }}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Table */}
//           <div className="card1">
//             <div className="table-responsive">
//               <table className="table table-bordered table-striped table-hover mb-0">
//                 <thead className="table-dark">
//                   <tr>
//                     <th>S.No</th>
//                     <th>Challan No</th>
//                     <th>Vehicle No</th>

//                     <th>Source ID</th>
//                     <th>Source Location</th>

//                     <th>Destination ID</th>
//                     <th>Destination Location</th>

//                     <th>Trip Start Time</th>
//                     <th>Trip End Time</th>
//                     <th>Status</th>

//                     <th>ETA Duration </th>
//                     <th>ETA Distance</th>
//                     <th>Total Distance (KM's)</th>
//                     <th>Total Duration (Hours) </th>

//                     <th>Item</th>
//                     <th>Qty (Mt)</th>
//                     <th>Driver Name</th>
//                     <th>Driver No</th>
//                     {/* <th>Created At</th> */}
//                     <th>Route</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {loading ? (
//                     <tr>
//                       <td colSpan="19" className="text-center py-4">
//                         <img
//                           src={LoaderGif}
//                           alt="Loading..."
//                           style={{ height: "40px" }}
//                         />
//                       </td>
//                     </tr>
//                   ) : error ? (
//                     <tr>
//                       <td colSpan="19" className="text-center py-4 text-danger">
//                         Error: {error}
//                       </td>
//                     </tr>
//                   ) : paginatedSheets.length > 0 ? (
//                     paginatedSheets.map((sheet, index) => {
//                       const status = sheet.reach_time ? "Completed" : "Running";
//                       return (
//                         <tr key={sheet.id || index}>
//                           <td>{(page - 1) * limit + index + 1}</td>
//                           <td>{sheet.challanNo || "-"}</td>
//                           <td>{sheet.vehicleNo || "-"}</td>

//                           <td>{sheet.sourceId ?? "-"}</td>
//                           <td>{sheet.sourceLocation || "-"}</td>

//                           <td>{sheet.destinationId ?? "-"}</td>
//                           <td>{sheet.destinationLocation || "-"}</td>

//                           <td>{formatDateTime(sheet.start_time)}</td>
//                           <td>{formatDateTime(sheet.reach_time)}</td>
//                           <td>
//                             <span
//                               className="d-inline-flex align-items-center px-2 py-1 rounded-pill"
//                               style={{
//                                 backgroundColor:
//                                   status === "Running" ? "#e6f4ea" : "#fdecea",
//                                 color:
//                                   status === "Running" ? "#b3261e" : "#188038",
//                                 fontSize: "12px",
//                                 fontWeight: 600,
//                               }}
//                             >
//                               <span
//                                 style={{
//                                   width: "8px",
//                                   height: "8px",
//                                   backgroundColor:
//                                     status === "Running"
//                                       ? "#b3261e"
//                                       : "#188038",
//                                   borderRadius: "50%",
//                                   marginRight: "6px",
//                                 }}
//                               ></span>
//                               {status}
//                             </span>
//                           </td>

//                           <td>{sheet.eta || "-"}</td>
//                           <td>{formatDistance(sheet.route_distance)}</td>

//                           <td>{sheet.total_kms || "-"}</td>
//                           <td>{formatToHHMMSS(sheet.total_duration_hours)}</td>

//                           <td>{sheet.item || "-"}</td>
//                           <td>{sheet.qty ?? "-"}</td>
//                           <td>{sheet.driverName || "-"}</td>
//                           <td>{sheet.driverNo || "-"}</td>
//                           {/* <td>
//                                                         {formatDate(
//                                                             sheet.created_at
//                                                         )}
//                                                     </td> */}

//                           <td>
//                             <button
//                               className="btn btn-sm btn-outline-primary"
//                               title="View Route"
//                               onClick={() =>
//                                 handleViewRoute(sheet.challanNo, sheet)
//                               }
//                             >
//                               <i className="bx bx-map-alt"></i>
//                             </button>
//                           </td>
//                         </tr>
//                       );
//                     })
//                   ) : (
//                     <tr>
//                       <td colSpan="19" className="text-center py-4">
//                         No records found.
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Pagination */}
//           {!loading && totalItems > 0 && (
//             <div className="d-flex justify-content-between align-items-center mt-3">
//               <div className="text-muted fs-13">
//                 Showing {startItem} to {endItem} of {totalItems} entries
//               </div>
//               <div className="d-flex justify-content-center">
//                 <div className="btn-group" role="group">
//                   <button
//                     className="btn btn-outline-primary btn-sm"
//                     disabled={page === 1}
//                     onClick={() => setPage((p) => p - 1)}
//                   >
//                     Previous
//                   </button>
//                   {Array.from({
//                     length: Math.min(totalPages, 5),
//                   }).map((_, i) => {
//                     const pno = i + 1;
//                     return (
//                       <button
//                         key={pno}
//                         className={`btn btn-sm ${
//                           pno === page ? "btn-primary" : "btn-outline-primary"
//                         }`}
//                         onClick={() => setPage(pno)}
//                       >
//                         {pno}
//                       </button>
//                     );
//                   })}
//                   <button
//                     className="btn btn-outline-primary btn-sm"
//                     disabled={page === totalPages}
//                     onClick={() => setPage((p) => p + 1)}
//                   >
//                     Next
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       <Footer />
//     </div>
//   );
// };

// export default TripDetails;

///////////////////////////////////////
// !!!!!!!!!!!!!!!!!04/12/2025!!!!!!!!!
//////////////////////////////////////

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import Select from "react-select";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import api from "../Apicalling/api";
import LoaderGif from "../assets/images/loading.gif";
import autoTable from "jspdf-autotable";
import jsPDF from "jspdf";
import Footer from "../Components/Footer";
import "../styles/Tripdetails.css";
import { toast } from "react-toastify";

// Helper Functions
const getTodayDateString = () => new Date().toISOString().split("T")[0];

const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
        const d = new Date(dateString);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        return `${dd}-${mm}-${yyyy}`;
    } catch {
        return "-";
    }
};

const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    try {
        const d = new Date(dateString);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        const hh = String(d.getHours()).padStart(2, "0");
        const mi = String(d.getMinutes()).padStart(2, "0");
        const ss = String(d.getSeconds()).padStart(2, "0");
        return `${dd}-${mm}-${yyyy} ${hh}:${mi}:${ss}`;
    } catch {
        return "-";
    }
};

const formatDistance = (distance) => {
    if (!distance) return "-";
    // Assuming raw value is in meters; convert to km and round to 2 decimals
    const km = (parseFloat(distance) / 1000).toFixed(2);
    return `${distance} km`;
};

const createUniqueOptions = (data, key) => {
    if (!Array.isArray(data)) return [];
    return [
        ...new Map(
            data
                .filter((item) => item[key] != null)
                .map((item) => [
                    item[key],
                    { value: item[key], label: item[key] },
                ])
        ).values(),
    ];
};
const formatToHHMMSS = (hours) => {
    if (hours == null || isNaN(hours)) return "-";

    // Convert hours to total seconds
    const totalSeconds = Math.round(hours * 3600);

    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;

    const hh = String(h).padStart(1, "0"); // You want 0:02:50 (not 00:02:50)
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");

    return `${hh}:${mm}:${ss}`;
};

const customSelectStyles = {
    control: (p) => ({ ...p, minHeight: 28, height: 28, fontSize: 12 }),
    valueContainer: (p) => ({ ...p, height: 28, padding: "0 6px" }),
    input: (p) => ({ ...p, margin: 0, fontSize: 12 }),
    indicatorsContainer: (p) => ({ ...p, height: 28 }),
    dropdownIndicator: (p) => ({ ...p, padding: 3 }),
    option: (p) => ({
        ...p,
        fontSize: 12,
        padding: "4px 8px",
        lineHeight: "16px",
    }),
    menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
    menuList: (p) => ({
        ...p,
        maxHeight: 120,
        paddingTop: 0,
        paddingBottom: 0,
    }),
};

const TripDetails = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();

    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [selectedTruckSheet, setSelectedTruckSheet] = useState(null);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [selectedSource, setSelectedSource] = useState(null);
    const [selectedDestination, setSelectedDestination] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [selectedReachTime, setSelectedReachTime] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    const [sheets, setSheets] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [truckSheetOptions, setTruckSheetOptions] = useState([]);
    const [vehicleOptions, setVehicleOptions] = useState([]);
    const [sourceOptions, setSourceOptions] = useState([]);
    const [destinationOptions, setDestinationOptions] = useState([]);
    const [districtOptions, setDistrictOptions] = useState([]);
    console.log("Sheets", sheets);
    // Static options for new filters
    const statusOptions = [
        { value: "running", label: "Running" },
        { value: "completed", label: "Completed" },
    ];

    const reachTimeOptions = [
        { value: "delayed", label: "Delayed" },
        { value: "eta", label: "On ETA" },
    ];

    const [page, setPage] = useState(1);
    const limit = 10;

    // Sorting state
    const [sortConfig, setSortConfig] = useState({
        key: null,
        direction: "asc",
    });

    const handleSort = (key) => {
        let direction = "asc";
        if (sortConfig.key === key && sortConfig.direction === "asc") {
            direction = "desc";
        }
        setSortConfig({ key, direction });
    };

    const getSortIndicator = (key) => {
        if (sortConfig.key !== key) return "↕";
        return sortConfig.direction === "asc" ? "↑" : "↓";
    };

    // Fetch Data
    const fetchFilteredTruckSheets = useCallback(async (filters) => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            if (filters.challanNo)
                params.append("challanNo", filters.challanNo);
            if (filters.vehicleNo)
                params.append("vehicleNo", filters.vehicleNo);
            if (filters.sourceId) params.append("sourceId", filters.sourceId);
            if (filters.destinationId)
                params.append("destinationId", filters.destinationId);
            if (filters.status) params.append("status", filters.status);
            if (filters.reachedTime)
                params.append("reached_time", filters.reachedTime);
            if (filters.districtId)
                params.append("districtId", filters.districtId);
            if (filters.fromDate)
                params.append("fromdate", `${filters.fromDate}T00:00:00`);
            if (filters.toDate)
                params.append("todate", `${filters.toDate}T23:59:59`);

            const response = await api.get(
                `/trucksheet/list?${params.toString()}`
            );
            if (
                response.data?.status === "success" &&
                Array.isArray(response.data.data)
            ) {
                setSheets(response.data.data);
            } else {
                throw new Error(
                    response.data?.message || "Invalid response format."
                );
            }
        } catch (e) {
            setError(e.message || "Failed to fetch data.");
            setSheets([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchInitialDropdowns = useCallback(async () => {
        try {
            const response = await api.get("/trucksheet/list");
            if (
                response.data?.status === "success" &&
                Array.isArray(response.data.data)
            ) {
                const allData = response.data.data;
                setTruckSheetOptions(createUniqueOptions(allData, "challanNo"));
                setVehicleOptions(createUniqueOptions(allData, "vehicleNo"));
                setSourceOptions(createUniqueOptions(allData, "sourceId"));
                setDestinationOptions(
                    createUniqueOptions(allData, "destinationId")
                );
            }
        } catch (e) {
            // ignore
        }

        try {
            const districtRes = await api.get("/district/list");
            if (districtRes.data && Array.isArray(districtRes.data)) {
                setDistrictOptions(
                    districtRes.data.map((d) => ({
                        value: d.code,
                        label: d.name,
                    }))
                );
            }
        } catch (e) {
            // ignore
        }
    }, []);

    useEffect(() => {
        const fromParam = searchParams.get("fromDate");
        const toParam = searchParams.get("toDate");
        const statusParam = searchParams.get("status");
        const reachedTimeParam = searchParams.get("reached_time");
        const districtParam = searchParams.get("districtId");
        const showAllParam = searchParams.get("showAll");

        const isShowAll = showAllParam === "true";

        let initialFrom = null;
        let initialTo = null;

        if (!isShowAll) {
            initialFrom = fromParam || getTodayDateString();
            initialTo = toParam || getTodayDateString();
        }

        const initialStatus = statusParam || null;
        const initialReachTime = reachedTimeParam || null;
        const initialDistrict = districtParam
            ? parseInt(districtParam, 10)
            : null;

        setFromDate(initialFrom);
        setToDate(initialTo);
        setSelectedStatus(initialStatus);
        setSelectedReachTime(initialReachTime);
        setSelectedDistrict(initialDistrict);

        fetchFilteredTruckSheets({
            fromDate: initialFrom,
            toDate: initialTo,
            status: initialStatus,
            reachedTime: initialReachTime,
            districtId: initialDistrict,
        });
        fetchInitialDropdowns();
    }, [searchParams, fetchFilteredTruckSheets, fetchInitialDropdowns]);

    const handleSubmitClick = () => {
        setPage(1);
        const newParams = new URLSearchParams(searchParams);

        if (fromDate) {
            newParams.set("fromDate", fromDate);
        } else {
            newParams.delete("fromDate");
        }

        if (toDate) {
            newParams.set("toDate", toDate);
        } else {
            newParams.delete("toDate");
        }

        if (selectedStatus) newParams.set("status", selectedStatus);
        else newParams.delete("status");
        if (selectedReachTime) newParams.set("reached_time", selectedReachTime);
        else newParams.delete("reached_time");
        if (selectedDistrict) newParams.set("districtId", selectedDistrict);
        else newParams.delete("districtId");

        // If no dates, set showAll for persistence
        if (!fromDate && !toDate) {
            newParams.set("showAll", "true");
        } else {
            newParams.delete("showAll");
        }

        setSearchParams(newParams);
        fetchFilteredTruckSheets({
            fromDate,
            toDate,
            challanNo: selectedTruckSheet,
            vehicleNo: selectedVehicle,
            sourceId: selectedSource,
            destinationId: selectedDestination,
            status: selectedStatus,
            reachedTime: selectedReachTime,
            districtId: selectedDistrict,
        });
    };

    const handleResetClick = () => {
        const showAllParam = searchParams.get("showAll");
        const isShowAll = showAllParam === "true";

        setSelectedTruckSheet(null);
        setSelectedVehicle(null);
        setSelectedSource(null);
        setSelectedDestination(null);
        setSelectedStatus(null);
        setSelectedReachTime(null);
        setSelectedDistrict(null);
        setSearchTerm("");
        setPage(1);

        let newParams;
        if (isShowAll) {
            setFromDate(null);
            setToDate(null);
            newParams = new URLSearchParams();
            newParams.set("showAll", "true");
            fetchFilteredTruckSheets({});
        } else {
            const today = getTodayDateString();
            setFromDate(today);
            setToDate(today);
            newParams = new URLSearchParams();
            newParams.set("fromDate", today);
            newParams.set("toDate", today);
            fetchFilteredTruckSheets({
                fromDate: today,
                toDate: today,
            });
        }

        setSearchParams(newParams);
    };

    const handleViewRoute = (tripId, sheet) => {
        navigate("/tripreport", { state: { tripId, sheet } });
    };

    // Search & Pagination
    const searchedSheets = useMemo(() => {
        if (!searchTerm.trim()) return sheets;
        const lower = searchTerm.toLowerCase();
        return sheets.filter((s) =>
            Object.values(s).some((v) =>
                String(v).toLowerCase().includes(lower)
            )
        );
    }, [sheets, searchTerm]);

    // Sorting
    const sortedSheets = useMemo(() => {
        let sortableItems = [...searchedSheets];
        if (sortConfig.key !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === "asc" ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === "asc" ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [searchedSheets, sortConfig]);

    const paginatedSheets = useMemo(() => {
        const start = (page - 1) * limit;
        return sortedSheets.slice(start, start + limit);
    }, [sortedSheets, page]);

    const totalItems = sortedSheets.length;
    const totalPages = Math.ceil(totalItems / limit);

    const getPageNumbers = useMemo(() => {
        const maxVisible = 5;
        const pages = [];
        if (totalPages <= maxVisible) {
            // Show all pages if total <= maxVisible
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            // Sliding window logic
            let start = Math.max(1, page - Math.floor((maxVisible - 1) / 2));
            let end = Math.min(totalPages, start + maxVisible - 1);

            // Adjust start if needed to fit the window
            if (end - start + 1 < maxVisible) {
                start = Math.max(1, end - maxVisible + 1);
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
        }
        return pages;
    }, [page, totalPages]);

    const startItem = totalItems > 0 ? (page - 1) * limit + 1 : 0;
    const endItem = Math.min(page * limit, totalItems);

    // Excel Export (with start/end/status)
    const handleExportExcel = () => {
        const dataToExport = sortedSheets.map((sheet, index) => {
            const status = sheet.status;
            return {
                "S.No": index + 1,
                "Challan No": sheet.challanNo,
                "Trip ID": sheet.trip_id || "-",
                "Vehicle No": sheet.vehicleNo,

                "Source ID": sheet.sourceId,
                "Source Location": sheet.sourceLocation || "-",

                "Destination ID": sheet.destinationId,
                "Destination Location": sheet.destinationLocation || "-",

                "Trip Start Time": formatDateTime(sheet.start_time),
                "Trip End Time": formatDateTime(sheet.reach_time),

                Status: status,

                "ETA Duration": sheet.eta || "-",
                "ETA Distance": formatDistance(sheet.route_distance),

                "Total Distance (KM's)": sheet.total_kms,
                "Total Duration (Hours)	": sheet.total_duration_hours,

                Item: sheet.item,
                Quantity: sheet.qty,
                "Driver Name": sheet.driverName,
                "Driver No": sheet.driverNo,
                // "Created At": formatDate(sheet.created_at),
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "TruckSheets");
        saveAs(
            new Blob([
                XLSX.write(workbook, { bookType: "xlsx", type: "array" }),
            ]),
            `TruckSheets_${getTodayDateString()}.xlsx`
        );
    };

    // PDF Export (with start/end/status)
    const handleExportPDF = () => {
        const doc = new jsPDF({
            orientation: "landscape",
            unit: "pt",
            format: "a4",
        });

        doc.setFontSize(14);
        doc.text("Truck Sheet Details Report", 40, 40);

        const headers = [
            [
                "S.No",
                "Challan No",
                "Trip ID",
                "Vehicle No",

                "Source ID",
                "Source Location",

                "Destination ID",
                "Destination Location",

                "Trip Start Time",
                "Trip End Time",
                "Status",

                "ETA Duration",
                "ETA Distance",
                "Total Distance (KM's)",
                "Total Duration (Hours)",

                "Item",
                "Qty (Mt)",
                "Driver Name",
                "Driver No",
            ],
        ];

        const rows = sortedSheets.map((sheet, index) => {
            const status = sheet.status;

            return [
                index + 1,
                sheet.challanNo,
                sheet.trip_id || "-",
                sheet.vehicleNo,

                sheet.sourceId,
                sheet.sourceLocation || "-",

                sheet.destinationId,
                sheet.destinationLocation || "-",

                formatDateTime(sheet.start_time),
                formatDateTime(sheet.reach_time),

                status,

                sheet.eta || "-",
                formatDistance(sheet.route_distance),

                sheet.total_kms,
                sheet.total_duration_hours,

                sheet.item,
                sheet.qty,
                sheet.driverName,
                sheet.driverNo,
            ];
        });

        autoTable(doc, {
            head: headers,
            body: rows,
            startY: 60,
            styles: { fontSize: 8, cellPadding: 3 },
            headStyles: { fillColor: [0, 169, 56] },
            columnStyles: { 0: { cellWidth: 24 } },
        });

        doc.save(`TruckSheets_${getTodayDateString()}.pdf`);
    };

    // New: Function to render rows with rowspan for Route column
    const renderPaginatedRows = useMemo(() => {
        if (paginatedSheets.length === 0) return [];

        const rows = [];
        let i = 0;
        const baseIndex = (page - 1) * limit; // For calculating S.No

        while (i < paginatedSheets.length) {
            const currentSheet = paginatedSheets[i];
            const vehicleNo = currentSheet.vehicleNo ?? "unknown";
            const sourceId = currentSheet.sourceId ?? "unknown";
            const stageKey = currentSheet.stage_key ?? "unknown";
            const startTime = currentSheet.start_time ?? "unknown";
            const groupKey = `${vehicleNo}-${sourceId}-${stageKey}-${startTime}`;

            // Calculate group size by looking ahead
            let groupSize = 0;
            for (let j = i; j < paginatedSheets.length; j++) {
                const nextSheet = paginatedSheets[j];
                const nextVehicleNo = nextSheet.vehicleNo ?? "unknown";
                const nextSourceId = nextSheet.sourceId ?? "unknown";
                const nextStageKey = nextSheet.stage_key ?? "unknown";
                const nextStartTime = nextSheet.start_time ?? "unknown";
                const nextKey = `${nextVehicleNo}-${nextSourceId}-${nextStageKey}-${nextStartTime}`;
                if (nextKey === groupKey) {
                    groupSize++;
                } else {
                    break;
                }
            }

            // Render first row of the group (with rowspan on Trip ID and Route td)
            const firstGlobalIndex = baseIndex + i;
            const firstSNo = firstGlobalIndex + 1;
            const statusFirst = currentSheet.status;
            rows.push(
                <tr key={`group-${groupKey}-first-${currentSheet.id || i}`}>
                    <td>{firstSNo}</td>
                    <td>{currentSheet.challanNo || "-"}</td>
                    <td rowSpan={groupSize}>{currentSheet.trip_id || "-"}</td>
                    <td>{currentSheet.vehicleNo || "-"}</td>
                    <td>{currentSheet.sourceId ?? "-"}</td>
                    <td>{currentSheet.sourceLocation || "-"}</td>
                    <td>{currentSheet.destinationId ?? "-"}</td>
                    <td>{currentSheet.destinationLocation || "-"}</td>
                    <td>{formatDateTime(currentSheet.start_time)}</td>
                    <td>{formatDateTime(currentSheet.reach_time)}</td>
                    <td>
                        <span
                            className="d-inline-flex align-items-center px-2 py-1 rounded-pill"
                            style={{
                                backgroundColor:
                                    statusFirst == "running"
                                        ? "#e6f4ea"
                                        : "#fdecea",
                                color:
                                    statusFirst == "running"
                                        ? "#b3261e"
                                        : "#188038",
                                fontSize: "12px",
                                fontWeight: 600,
                            }}
                        >
                            <span
                                style={{
                                    width: "8px",
                                    height: "8px",
                                    backgroundColor:
                                        statusFirst == "running"
                                            ? "#b3261e"
                                            : "#188038",
                                    borderRadius: "50%",
                                    marginRight: "6px",
                                }}
                            ></span>
                            {statusFirst == "running" ? "Running" : "Completed"}
                        </span>
                    </td>
                    <td>{currentSheet.eta || "-"}</td>
                    <td>{formatDistance(currentSheet.route_distance)}</td>
                    <td>{currentSheet.total_kms || "-"}</td>
                    <td>{formatToHHMMSS(currentSheet.total_duration_hours)}</td>
                    <td>{currentSheet.item || "-"}</td>
                    <td>{currentSheet.qty ?? "-"}</td>
                    <td>{currentSheet.driverName || "-"}</td>
                    <td>{currentSheet.driverNo || "-"}</td>
                    <td rowSpan={groupSize}>
                        <button
                            className="btn btn-sm btn-outline-primary"
                            title="View Route"
                            onClick={() =>
                                handleViewRoute(
                                    currentSheet.trip_id,
                                    currentSheet
                                )
                            }
                        >
                            <i className="bx bx-map-alt"></i>
                        </button>
                    </td>
                </tr>
            );

            // Render subsequent rows in the group (without Trip ID and Route td)
            for (let k = 1; k < groupSize; k++) {
                const subSheet = paginatedSheets[i + k];
                const subGlobalIndex = baseIndex + i + k;
                const subSNo = subGlobalIndex + 1;
                const statusSub = subSheet.status;
                rows.push(
                    <tr
                        key={`group-${groupKey}-sub-${k}-${
                            subSheet.id || i + k
                        }`}
                    >
                        <td>{subSNo}</td>
                        <td>{subSheet.challanNo || "-"}</td>
                        {/* Skip Trip ID td */}
                        <td>{subSheet.vehicleNo || "-"}</td>
                        <td>{subSheet.sourceId ?? "-"}</td>
                        <td>{subSheet.sourceLocation || "-"}</td>
                        <td>{subSheet.destinationId ?? "-"}</td>
                        <td>{subSheet.destinationLocation || "-"}</td>
                        <td>{formatDateTime(subSheet.start_time)}</td>
                        <td>{formatDateTime(subSheet.reach_time)}</td>
                        <td>
                            <span
                                className="d-inline-flex align-items-center px-2 py-1 rounded-pill"
                                style={{
                                    backgroundColor:
                                        statusSub == "running"
                                            ? "#e6f4ea"
                                            : "#fdecea",
                                    color:
                                        statusSub == "running"
                                            ? "#b3261e"
                                            : "#188038",
                                    fontSize: "12px",
                                    fontWeight: 600,
                                }}
                            >
                                <span
                                    style={{
                                        width: "8px",
                                        height: "8px",
                                        backgroundColor:
                                            statusSub == "running"
                                                ? "#b3261e"
                                                : "#188038",
                                        borderRadius: "50%",
                                        marginRight: "6px",
                                    }}
                                ></span>
                                {statusSub == "running"
                                    ? "Running"
                                    : "Completed"}
                            </span>
                        </td>
                        <td>{subSheet.eta || "-"}</td>
                        <td>{formatDistance(subSheet.route_distance)}</td>
                        <td>{subSheet.total_kms || "-"}</td>
                        <td>{formatToHHMMSS(subSheet.total_duration_hours)}</td>
                        <td>{subSheet.item || "-"}</td>
                        <td>{subSheet.qty ?? "-"}</td>
                        <td>{subSheet.driverName || "-"}</td>
                        <td>{subSheet.driverNo || "-"}</td>
                        {/* No <td> for Trip ID or Route - the previous ones span */}
                    </tr>
                );
            }

            i += groupSize;
        }

        return rows;
    }, [paginatedSheets, page, limit, handleViewRoute]);

    return (
        <div className="dashboard-container mb-5">
            <div className="p-3 mb-5">
                {/* Filter Section */}
                <div className="row mb-3 g-2 align-items-center justify-content-start p-3 border rounded bg-light">
                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            From Date
                        </label>
                        <input
                            type="date"
                            className="form-control form-control-sm"
                            value={fromDate || ""}
                            max={toDate || undefined}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>

                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            To Date
                        </label>
                        <input
                            type="date"
                            className="form-control form-control-sm"
                            value={toDate || ""}
                            min={fromDate || undefined}
                            onChange={(e) => setToDate(e.target.value)}
                        />
                    </div>

                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            Challan No
                        </label>
                        <Select
                            options={truckSheetOptions}
                            value={truckSheetOptions.find(
                                (o) => o.value === selectedTruckSheet
                            )}
                            onChange={(opt) =>
                                setSelectedTruckSheet(opt?.value ?? null)
                            }
                            isClearable
                            isSearchable
                            placeholder="All"
                            styles={customSelectStyles}
                            classNamePrefix="challan-select"
                        />
                    </div>

                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            Vehicle No
                        </label>
                        <Select
                            options={vehicleOptions}
                            value={vehicleOptions.find(
                                (o) => o.value === selectedVehicle
                            )}
                            onChange={(opt) =>
                                setSelectedVehicle(opt?.value ?? null)
                            }
                            isClearable
                            isSearchable
                            placeholder="All"
                            styles={customSelectStyles}
                            classNamePrefix="vehicle-select"
                        />
                    </div>

                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            Source ID
                        </label>
                        <Select
                            options={sourceOptions}
                            value={sourceOptions.find(
                                (o) => o.value === selectedSource
                            )}
                            onChange={(opt) =>
                                setSelectedSource(opt?.value ?? null)
                            }
                            isClearable
                            isSearchable
                            placeholder="All"
                            styles={customSelectStyles}
                            classNamePrefix="source-select"
                        />
                    </div>

                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            Destination ID
                        </label>
                        <Select
                            options={destinationOptions}
                            value={destinationOptions.find(
                                (o) => o.value === selectedDestination
                            )}
                            onChange={(opt) =>
                                setSelectedDestination(opt?.value ?? null)
                            }
                            isClearable
                            isSearchable
                            placeholder="All"
                            styles={customSelectStyles}
                            classNamePrefix="destination-select"
                        />
                    </div>

                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            District
                        </label>
                        <Select
                            options={districtOptions}
                            value={districtOptions.find(
                                (o) => o.value === selectedDistrict
                            )}
                            onChange={(opt) =>
                                setSelectedDistrict(opt?.value ?? null)
                            }
                            isClearable
                            isSearchable
                            placeholder="All"
                            styles={customSelectStyles}
                            classNamePrefix="district-select"
                        />
                    </div>

                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            Status
                        </label>
                        <Select
                            options={statusOptions}
                            value={statusOptions.find(
                                (o) => o.value === selectedStatus
                            )}
                            onChange={(opt) =>
                                setSelectedStatus(opt?.value ?? null)
                            }
                            isClearable
                            isSearchable
                            placeholder="All"
                            styles={customSelectStyles}
                            classNamePrefix="status-select"
                        />
                    </div>

                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            Reach Time
                        </label>
                        <Select
                            options={reachTimeOptions}
                            value={reachTimeOptions.find(
                                (o) => o.value === selectedReachTime
                            )}
                            onChange={(opt) =>
                                setSelectedReachTime(opt?.value ?? null)
                            }
                            isClearable
                            isSearchable
                            isDisabled={selectedStatus === "running"}
                            placeholder="All"
                            styles={customSelectStyles}
                            classNamePrefix="reach-time-select"
                        />
                    </div>

                    <div className="col-md-2 d-flex gap-1 align-items-end mt-3 ">
                        <button
                            className="btn btn-primary btn-sm mt-4"
                            onClick={handleSubmitClick}
                            disabled={loading}
                        >
                            {loading ? "Searching..." : "Submit"}
                        </button>
                        <button
                            className="btn btn-secondary btn-sm mt-4 me-1"
                            onClick={handleResetClick}
                        >
                            <i className="bx bx-reset"></i>
                        </button>
                    </div>
                </div>

                {/* Export & Search */}
                <div className="row g-2 mb-3 p-3 bg-light rounded border mb-10">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex gap-2">
                            <button
                                onClick={handleExportExcel}
                                className="btn btn-success btn-sm me-2"
                                disabled={loading || sortedSheets.length === 0}
                            >
                                <i className="bx bxs-spreadsheet me-1"></i>{" "}
                                Excel
                            </button>
                            <button
                                onClick={handleExportPDF}
                                className="btn btn-danger btn-sm"
                                disabled={loading || sortedSheets.length === 0}
                            >
                                <i className="bx bxs-file-pdf me-1"></i> PDF
                            </button>
                        </div>

                        <div className="d-flex gap-2">
                            <div style={{ minWidth: 200 }}>
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    placeholder="Search ..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setPage(1);
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="card1">
                        <div className="table-responsive">
                            <table className="table table-bordered table-striped table-hover mb-0">
                                <thead className="table-dark">
                                    <tr>
                                        <th>S.No</th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("challanNo")
                                            }
                                        >
                                            Challan No{" "}
                                            {getSortIndicator("challanNo")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("trip_id")
                                            }
                                        >
                                            Trip ID{" "}
                                            {getSortIndicator("trip_id")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("vehicleNo")
                                            }
                                        >
                                            Vehicle No{" "}
                                            {getSortIndicator("vehicleNo")}
                                        </th>

                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("sourceId")
                                            }
                                        >
                                            Source ID{" "}
                                            {getSortIndicator("sourceId")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("sourceLocation")
                                            }
                                        >
                                            Source Location{" "}
                                            {getSortIndicator("sourceLocation")}
                                        </th>

                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("destinationId")
                                            }
                                        >
                                            Destination ID{" "}
                                            {getSortIndicator("destinationId")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort(
                                                    "destinationLocation"
                                                )
                                            }
                                        >
                                            Destination Location{" "}
                                            {getSortIndicator(
                                                "destinationLocation"
                                            )}
                                        </th>

                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("start_time")
                                            }
                                        >
                                            Trip Start Time{" "}
                                            {getSortIndicator("start_time")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("reach_time")
                                            }
                                        >
                                            Trip End Time{" "}
                                            {getSortIndicator("reach_time")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() => handleSort("status")}
                                        >
                                            Status {getSortIndicator("status")}
                                        </th>

                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() => handleSort("eta")}
                                        >
                                            ETA Duration{" "}
                                            {getSortIndicator("eta")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("route_distance")
                                            }
                                        >
                                            ETA Distance{" "}
                                            {getSortIndicator("route_distance")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("total_kms")
                                            }
                                        >
                                            Total Distance (KM's){" "}
                                            {getSortIndicator("total_kms")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort(
                                                    "total_duration_hours"
                                                )
                                            }
                                        >
                                            Total Duration (Hours){" "}
                                            {getSortIndicator(
                                                "total_duration_hours"
                                            )}
                                        </th>

                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() => handleSort("item")}
                                        >
                                            Item {getSortIndicator("item")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() => handleSort("qty")}
                                        >
                                            Qty (Mt) {getSortIndicator("qty")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("driverName")
                                            }
                                        >
                                            Driver Name{" "}
                                            {getSortIndicator("driverName")}
                                        </th>
                                        <th
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSort("driverNo")
                                            }
                                        >
                                            Driver No{" "}
                                            {getSortIndicator("driverNo")}
                                        </th>
                                        {/* <th>Created At</th> */}
                                        <th>Route</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td
                                                colSpan="20"
                                                className="text-center py-4"
                                            >
                                                <img
                                                    src={LoaderGif}
                                                    alt="Loading..."
                                                    style={{ height: "40px" }}
                                                />
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td
                                                colSpan="20"
                                                className="text-center py-4 text-danger"
                                            >
                                                Error: {error}
                                            </td>
                                        </tr>
                                    ) : paginatedSheets.length > 0 ? (
                                        renderPaginatedRows
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="20"
                                                className="text-center py-4"
                                            >
                                                No records found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination */}
                    {!loading && (
                        <div className="d-flex justify-content-between align-items-center mt-3">
                            <div className="text-muted fs-13">
                                {totalItems === 0
                                    ? "No items"
                                    : `Showing ${startItem} to ${endItem} of ${totalItems} entries`}
                            </div>
                            {totalItems > 0 && (
                                <div className="d-flex justify-content-center">
                                    <div
                                        className="btn-group"
                                        role="group"
                                        aria-label="Pagination Buttons"
                                    >
                                        <button
                                            className="btn btn-outline-primary btn-sm"
                                            disabled={page === 1}
                                            onClick={() =>
                                                setPage((p) =>
                                                    Math.max(1, p - 1)
                                                )
                                            }
                                        >
                                            Previous
                                        </button>
                                        {[1, 2].map(
                                            (pno) =>
                                                pno <= totalPages && (
                                                    <button
                                                        key={pno}
                                                        className={`btn btn-sm ${
                                                            pno === page
                                                                ? "btn-primary"
                                                                : "btn-outline-primary"
                                                        }`}
                                                        onClick={() =>
                                                            setPage(pno)
                                                        }
                                                    >
                                                        {pno}
                                                    </button>
                                                )
                                        )}
                                        {totalPages > 4 && page > 3 && (
                                            <button
                                                className="btn btn-outline-secondary btn-sm"
                                                disabled
                                            >
                                                ...
                                            </button>
                                        )}
                                        {[...Array(totalPages)]
                                            .map((_, i) => i + 1)
                                            .filter(
                                                (pno) =>
                                                    pno > 2 &&
                                                    pno < totalPages - 1 &&
                                                    Math.abs(page - pno) <= 1
                                            )
                                            .map((pno) => (
                                                <button
                                                    key={pno}
                                                    className={`btn btn-sm ${
                                                        pno === page
                                                            ? "btn-primary"
                                                            : "btn-outline-primary"
                                                    }`}
                                                    onClick={() => setPage(pno)}
                                                >
                                                    {pno}
                                                </button>
                                            ))}
                                        {totalPages > 4 &&
                                            page < totalPages - 2 && (
                                                <button
                                                    className="btn btn-outline-secondary btn-sm"
                                                    disabled
                                                >
                                                    ...
                                                </button>
                                            )}
                                        {[totalPages - 1, totalPages].map(
                                            (pno) =>
                                                pno > 2 && (
                                                    <button
                                                        key={pno}
                                                        className={`btn btn-sm ${
                                                            pno === page
                                                                ? "btn-primary"
                                                                : "btn-outline-primary"
                                                        }`}
                                                        onClick={() =>
                                                            setPage(pno)
                                                        }
                                                    >
                                                        {pno}
                                                    </button>
                                                )
                                        )}
                                        <button
                                            className="btn btn-outline-primary btn-sm"
                                            disabled={page === totalPages}
                                            onClick={() =>
                                                setPage((p) =>
                                                    Math.min(totalPages, p + 1)
                                                )
                                            }
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default TripDetails;
