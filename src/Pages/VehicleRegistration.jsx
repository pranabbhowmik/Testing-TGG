//*  another way of solving excel\

// import React, { useState, useEffect, useMemo } from "react";
// import Select from "react-select";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import LoaderGif from "../assets/images/loading.gif";
// import api from "../Apicalling/api";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { jsPDF } from "jspdf";
// import autoTable from "jspdf-autotable";
// import Footer from "../Components/Footer";

// const getTodayDateString = () => new Date().toISOString().split("T")[0];
// const pad2 = (n) => String(n).padStart(2, "0");
// const formatDisplayDateTime = (s) => {
//   if (!s) return "N/A";
//   const d = new Date(s);
//   if (isNaN(d)) return "N/A";
//   return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(
//     d.getDate()
//   )} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
// };
// const toParamT = (date) =>
//   `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
//     date.getDate()
//   )}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(
//     date.getSeconds()
//   )}`;
// const dayStartT = (dateStr) => {
//   const d = new Date(dateStr);
//   d.setHours(0, 0, 0, 0);
//   return toParamT(d);
// };
// const dayEndT = (dateStr) => {
//   const d = new Date(dateStr);
//   d.setHours(23, 59, 59, 999);
//   return toParamT(d);
// };

// const VehicleRegistration = () => {
//   // State variables...
//   const [fromDate, setFromDate] = useState(getTodayDateString());
//   const [toDate, setToDate] = useState(getTodayDateString());
//   const [selectedVehicleRegNo, setSelectedVehicleRegNo] = useState(null);
//   const [selectedDistrictId, setSelectedDistrictId] = useState(null);
//   const [allVehicles, setAllVehicles] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [vehicleRegNoOptions, setVehicleRegNoOptions] = useState([]);
//   const [districtNameOptions, setDistrictNameOptions] = useState([]);
//   const [deviceTypeOptions, setDeviceTypeOptions] = useState([]);
//   const [page, setPage] = useState(1);
//   const limit = 10;
//   const [isAccordionOpen, setIsAccordionOpen] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [formData, setFormData] = useState({
//     id: null,
//     vehicleNo: "",
//     imeiNo: "",
//     deviceType: "",
//     district: "",
//     districtId: "",
//     driverName: "",
//     driverNo: "",
//     phoneNumber: "",
//     license: "",
//   });
//   const [formLoading, setFormLoading] = useState(false);
//   const [apiToken, setApiToken] = useState("");
//   const [sortConfig, setSortConfig] = useState({
//     key: "created_at",
//     direction: "desc",
//   });
//   const [districtLoading, setDistrictLoading] = useState(false);

//   // API Fetching... (no changes here, same as previous correct version)
//   const fetchVehicles = async ({
//     token,
//     fromDate: f,
//     toDate: t,
//     vehicleNo,
//     districtId,
//   }) => {
//     // if (!token) {
//     //   toast.error("API Token not available. Please re-login.");
//     //   setLoading(false);
//     //   return;
//     // }
//     setLoading(true);
//     setError("");
//     try {
//       const params = new URLSearchParams();
//       // params.append("token", token);
//       params.append("fromdate", dayStartT(f));
//       params.append("todate", dayEndT(t));
//       if (vehicleNo) params.append("vehicleNo", vehicleNo);
//       if (districtId) {
//         const distOption = districtNameOptions.find(
//           (o) => o.value === districtId
//         );
//         if (distOption) params.append("district", distOption.label);
//       }
//       const res = await api.get(`vehicle/list?${params.toString()}`);
//       if (res.data.status === "success" && Array.isArray(res.data.data)) {
//         setAllVehicles(
//           res.data.data.sort(
//             (a, b) => new Date(b.created_at) - new Date(a.created_at)
//           )
//         );
//       } else {
//         throw new Error(res.data.message || "Invalid response from server");
//       }
//     } catch (err) {
//       setError(
//         err?.response?.data?.message || err.message || "Failed to load vehicles"
//       );
//       setAllVehicles([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     const initialize = async () => {
//       setLoading(true);
//       const userData = JSON.parse(localStorage.getItem("userData"));
//       const token = userData?.api_token;
//       if (token) {
//         setApiToken(token);}
//       try {
//         await Promise.all([
//           api.get("district/list").then((res) => {
//             if (Array.isArray(res.data))
//               setDistrictNameOptions(
//                 res.data.map((d) => ({ value: d.id, label: d.name }))
//               );
//           }),
//           api.get("vehicle_names").then((res) => {
//             if (res.data?.status === "success" && Array.isArray(res.data.data))
//               setVehicleRegNoOptions(
//                 res.data.data
//                   .filter(Boolean)
//                   .map((no) => ({ value: no.vehicleNo, label: no.vehicleNo }))
//               );
//           }),
//           import("../data/deviceTypeOptions.json").then((mod) => {
//             const dt = mod?.default ?? [];
//             if (dt.length > 0)
//               setDeviceTypeOptions(
//                 dt.map((item) =>
//                   typeof item === "string" ? { value: item, label: item } : item
//                 )
//               );
//           }),
//         ]);
//         await fetchVehicles({
//           token,
//           fromDate: getTodayDateString(),
//           toDate: getTodayDateString(),
//         });
//       } catch (err) {
//         toast.error("Failed to load initial page data.");
//         setError("Could not load initial data.");
//       }
//       // } else {
//       //   // toast.error("User API token not found. Please log in again.");
//       //   // setError("Authentication token is missing.");
//       // }
//       setLoading(false);
//     };
//     initialize();
//   }, []);

//   // Memoized data processing
//   const districtIdToName = useMemo(
//     () =>
//       districtNameOptions.reduce(
//         (acc, d) => ({ ...acc, [d.value]: d.label }),
//         {}
//       ),
//     [districtNameOptions]
//   );

//   const searchedVehicles = useMemo(() => {
//     const s = searchTerm.trim().toLowerCase();
//     if (!s) return allVehicles;
//     return allVehicles.filter((v) =>
//       [
//         v.vehicleNo,
//         v.imeiNo,
//         v.deviceType,
//         v.district,
//         v.driverName,
//         v.driverNo,
//         v.license,
//       ].some((val) =>
//         String(val || "")
//           .toLowerCase()
//           .includes(s)
//       )
//     );
//   }, [allVehicles, searchTerm]);

//   // *** FIX: Re-introduced sorting logic ***
//   const sortedVehicles = useMemo(() => {
//     let sortableItems = [...searchedVehicles];
//     if (sortConfig.key !== null) {
//       sortableItems.sort((a, b) => {
//         if (a[sortConfig.key] < b[sortConfig.key]) {
//           return sortConfig.direction === "asc" ? -1 : 1;
//         }
//         if (a[sortConfig.key] > b[sortConfig.key]) {
//           return sortConfig.direction === "asc" ? 1 : -1;
//         }
//         return 0;
//       });
//     }
//     return sortableItems;
//   }, [searchedVehicles, sortConfig]);

//   // Pagination now works on sorted and searched data
//   const totalItems = sortedVehicles.length;
//   const totalPages = Math.max(1, Math.ceil(totalItems / limit));
//   const paginatedVehicles = useMemo(
//     () => sortedVehicles.slice((page - 1) * limit, page * limit),
//     [sortedVehicles, page, limit]
//   );
//   const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
//   const endItem = Math.min(page * limit, totalItems);

//   // Form handlers... (no changes here)
//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     if (name === "phoneNumber" || name === "driverNo") {
//       setFormData((prev) => ({ ...prev, [name]: value.replace(/\D/g, "") }));
//     } else {
//       setFormData((prev) => ({ ...prev, [name]: value }));
//     }
//   };
//   const handleSelectChange = (name, option) =>
//     setFormData((prev) => ({ ...prev, [name]: option ? option.value : "" }));
//   const handleDistrictSelect = (option) =>
//     setFormData((prev) => ({
//       ...prev,
//       districtId: option ? String(option.value) : "",
//       district: option ? option.label : "",
//     }));

//   const validateForm = () => {
//     if (!formData.vehicleNo?.trim()) {
//       toast.error("Vehicle No is required");
//       return false;
//     }
//     if (!/^\d{15,}$/.test(formData.imeiNo?.trim())) {
//       toast.error("IMEI No must be 15 digits");
//       return false;
//     }
//     if (!formData.deviceType) {
//       toast.error("Device Type is required");
//       return false;
//     }
//     if (!formData.districtId) {
//       toast.error("District is required");
//       return false;
//     }
//     if (!/^\d{10}$/.test(formData.phoneNumber?.trim())) {
//       toast.error("Phone Number must be 10 digits");
//       return false;
//     }
//     return true;
//   };

//   const handleFormSubmit = async () => {
//     if (!validateForm()) return;
//     setFormLoading(true);
//     try {
//       if (!apiToken)
//         throw new Error("API token not found. Please log in again.");

//       const payload = {
//         token: apiToken,
//         vehicleNo: formData.vehicleNo.trim(),
//         imeiNo: formData.imeiNo.trim(),
//         deviceType: formData.deviceType,
//         district: formData.district,
//         districtId: Number(formData.districtId),
//         driverName: formData.driverName?.trim() || "0",
//         driverNo: formData.driverNo?.trim() || "0",
//         phone_number: formData.phoneNumber.trim(),
//         license: formData.license?.trim() || "0",
//       };

//       const res = await api.post(
//         "vehicle",
//         formData.id ? { ...payload, id: formData.id } : payload
//       );

//       if (res.data.status === "success") {
//         toast.success(formData.id ? "Vehicle updated!" : "Vehicle registered!");
//         resetForm();
//         await handleApplyClick();
//       } else {
//         throw new Error(res.data.message || "An unknown error occurred.");
//       }
//     } catch (err) {
//       const errorMsg =
//         err?.response?.data?.detail || // API’s "detail" message (e.g. Duplicate IMEI)
//         err?.response?.data?.message || // Fallback for other APIs
//         err.message || // JavaScript Error object
//         "Save failed"; // Default

//       toast.error(errorMsg);
//     } finally {
//       setFormLoading(false);
//     }
//   };

//   const resetForm = () => {
//     setFormData({
//       id: null,
//       vehicleNo: "",
//       imeiNo: "",
//       deviceType: "",
//       district: "",
//       districtId: "",
//       driverName: "",
//       driverNo: "",
//       phoneNumber: "",
//       license: "",
//     });
//     setIsAccordionOpen(false);
//   };
//   const resetfilter = () => {
//     setFormData({
//       id: null,
//       vehicleNo: "",
//       district: "",
//       fromDate: "",
//       toDate: "",
//     });
//     setIsAccordionOpen(false);
//   };
//   const handleEdit = (vehicle) => {
//     setFormData({
//       id: vehicle.id,
//       vehicleNo: vehicle.vehicleNo || "",
//       imeiNo: vehicle.imeiNo || "",
//       deviceType: vehicle.deviceType || "",
//       district: vehicle.district || districtIdToName[vehicle.districtId] || "",
//       districtId: vehicle.districtId ? String(vehicle.districtId) : "",
//       driverName: vehicle.driverName || "",
//       driverNo: vehicle.driverNo || "",
//       phoneNumber: vehicle.phone_number || "",
//       license: vehicle.license || "",
//     });
//     setIsAccordionOpen(true);
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   const handleApplyClick = async () => {
//     if (!fromDate || !toDate)
//       return toast.error("Please select From and To dates");
//     if (new Date(fromDate) > new Date(toDate))
//       return toast.error("From date cannot be after To date");
//     await fetchVehicles({
//       // token: apiToken,
//       fromDate,
//       toDate,
//       vehicleNo: selectedVehicleRegNo,
//       districtId: selectedDistrictId,
//     });
//     setPage(1);
//   };

//   const handleSort = (key) => {
//     let direction = "asc";
//     if (sortConfig.key === key && sortConfig.direction === "asc") {
//       direction = "desc";
//     }
//     setSortConfig({ key, direction });
//   };

//   const getSortIndicator = (key) => {
//     if (sortConfig.key !== key) return "↕";
//     return sortConfig.direction === "asc" ? "↑" : "↓";
//   };

//   // === EXPORT FUNCTIONS (CORRECTED) ===
//   const handleExportExcel = () => {
//     // *** FIX: Use the sortedVehicles variable which has all filters applied ***
//     const dataToExport = sortedVehicles.map((v, i) => ({
//       "S.No": i + 1,
//       "Vehicle No": v.vehicleNo || "N/A",
//       "IMEI No": v.imeiNo || "N/A",
//       "Device Type": v.deviceType || "N/A",
//       District: v.district || districtIdToName[v.districtId] || "N/A",
//       "Created Date": formatDisplayDateTime(
//         v.created_at || v.createdAt || v.updated_at
//       ),
//     }));

//     const ws = XLSX.utils.json_to_sheet(dataToExport);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Vehicles");
//     const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
//     saveAs(new Blob([buf]), `Vehicles_${getTodayDateString()}.xlsx`);
//   };

//   const handleExportPDF = () => {
//     try {
//       const doc = new jsPDF("l", "pt", "a4");
//       const columns = [
//         "S.No",
//         "Vehicle No",
//         "IMEI No",
//         "Device Type",
//         "District",
//         "Created Date",
//       ];

//       // *** FIX: Use the sortedVehicles variable which has all filters applied ***
//       const rows = sortedVehicles.map((v, i) => [
//         i + 1,
//         v.vehicleNo || "N/A",
//         v.imeiNo || "N/A",
//         v.deviceType || "N/A",
//         v.district || districtIdToName[v.districtId] || "N/A",
//         formatDisplayDateTime(v.created_at || v.createdAt || v.updated_at),
//       ]);

//       doc.text("Vehicles Report", 40, 30);
//       autoTable(doc, {
//         head: [columns],
//         body: rows,
//         startY: 40,
//         styles: { fontSize: 8 },
//       });
//       doc.save(`Vehicles_${getTodayDateString()}.pdf`);
//     } catch (e) {
//       console.error("PDF Export Error:", e);
//       toast.error("Failed to export PDF");
//     }
//   };

//   // const customSelectStyles = {
//   //   control: (p) => ({ ...p, minHeight: 30, height: 30, fontSize: 12 }),
//   //   valueContainer: (p) => ({ ...p, height: 30, padding: "0 6px" }),
//   //   input: (p) => ({ ...p, margin: 0, fontSize: 12 }),
//   //   indicatorsContainer: (p) => ({ ...p, height: 30 }),
//   //   dropdownIndicator: (p) => ({ ...p, padding: 4 }),
//   //   option: (p) => ({ ...p, fontSize: 12, padding: "6px 10px" }),
//   //   menu: (p) => ({ ...p, zIndex: 9999 }),
//   // };

//   const customSelectStyles = {
//     control: (p) => ({
//       ...p,
//       minHeight: 28,
//       height: 28,
//       fontSize: 12,
//     }),
//     valueContainer: (p) => ({
//       ...p,
//       height: 28,
//       padding: "0 6px",
//     }),
//     input: (p) => ({
//       ...p,
//       margin: 0,
//       fontSize: 12,
//     }),
//     indicatorsContainer: (p) => ({
//       ...p,
//       height: 28,
//     }),
//     dropdownIndicator: (p) => ({
//       ...p,
//       padding: 3,
//     }),
//     option: (p) => ({
//       ...p,
//       fontSize: 12,
//       padding: "4px 8px", // reduced vertical padding
//       lineHeight: "16px", // tighter line spacing
//     }),
//     menu: (p) => ({
//       ...p,
//       zIndex: 9999,
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//     menuList: (p) => ({
//       ...p,
//       maxHeight: 120, // optional: limit menu height
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//   };

//   return (
//     <div className="dashboard-container ">
//       <div className=" p-3 mb-5">
//         <ToastContainer
//           position="top-right"
//           autoClose={3000}
//           hideProgressBar={false}
//         />

//         {/* Accordion Form */}
//         <div className="card1 shadow-sm border-0 mb-3">
//           {/* Card Header */}
//           <div
//             className="card-header py-2 px-3 bgs-primary d-flex justify-content-between align-items-center"
//             style={{
//               color: "#fff",
//               fontWeight: "600",
//               fontSize: "15px",
//               borderTopLeftRadius: "6px",
//               borderTopRightRadius: "6px",
//             }}
//           >
//             <div>
//               <i className="bx bx-car me-2"></i>
//               {formData.id ? "Edit Vehicle" : "Register New Vehicle"}
//             </div>
//             <div className="fs-12 text-warning fw-bold">
//               API Token: <span className="text-light">{apiToken}</span>
//             </div>
//           </div>

//           {/* Card Body */}
//           <div className="card-body p-3 bg-light rounded-bottom border-top">
//             <div className="row g-3">
//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   Vehicle No <span className="text-danger">*</span>
//                 </label>
//                 <input
//                   name="vehicleNo"
//                   className="form-control form-control-sm"
//                   value={formData.vehicleNo}
//                   onChange={handleInputChange}
//                 />
//               </div>

//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   IMEI No <span className="text-danger">*</span>
//                 </label>
//                 <input
//                   name="imeiNo"
//                   className="form-control form-control-sm"
//                   value={formData.imeiNo}
//                   onChange={handleInputChange}
//                   minLength="15"
//                 />
//               </div>

//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   Device Type <span className="text-danger">*</span>
//                 </label>
//                 <Select
//                   options={deviceTypeOptions}
//                   value={
//                     deviceTypeOptions.find(
//                       (o) => o.value === formData.deviceType
//                     ) || null
//                   }
//                   onChange={(opt) => handleSelectChange("deviceType", opt)}
//                   isClearable
//                   placeholder="Select Device"
//                   styles={customSelectStyles}
//                 />
//               </div>

//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   District <span className="text-danger">*</span>
//                 </label>
//                 <Select
//                   options={districtNameOptions}
//                   value={
//                     formData.districtId
//                       ? districtNameOptions.find(
//                           (o) => o.value === Number(formData.districtId)
//                         )
//                       : null
//                   }
//                   onChange={handleDistrictSelect}
//                   isClearable
//                   placeholder="Select District"
//                   styles={customSelectStyles}
//                 />
//               </div>

//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   Phone Number <span className="text-danger">*</span>
//                 </label>
//                 <input
//                   name="phoneNumber"
//                   className="form-control form-control-sm"
//                   value={formData.phoneNumber}
//                   onChange={handleInputChange}
//                   maxLength="10"
//                 />
//               </div>
//                <div className="col-12 col-sm-6 col-md-4 col-lg-2 d-flex gap-1 align-items-end">
//                 <div className=" d-flex justify-content-start gap-2 mt-4 align-items-center">
//                   {/* <button
//                     className="btn btn-outline-secondary btn-sm"
//                     onClick={resetForm}
//                   >
//                     Cancel
//                   </button> */}
//                   <button
//                     className="btn btn-primary btn-sm"
//                     onClick={handleFormSubmit}
//                     disabled={formLoading}
//                   >
//                     {formLoading
//                       ? "Saving..."
//                       : formData.id
//                       ? "Update"
//                       : "Register "}
//                   </button>
//                 </div>
//               </div>
//               {/* Buttons */}
//             </div>
//           </div>
//         </div>

//         {/* Filters */}
//         <div className="row g-2 mb-3 p-3 bg-light rounded border d-flex">
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Vehicle No</label>
//             <Select
//               options={vehicleRegNoOptions}
//               value={
//                 vehicleRegNoOptions.find(
//                   (o) => o.value === selectedVehicleRegNo
//                 ) || null
//               }
//               onChange={(opt) => {
//                 setSelectedVehicleRegNo(opt?.value ?? null);
//                 setPage(1);
//               }}
//               isClearable
//               styles={customSelectStyles}
//               placeholder="All"
//             />
//           </div>
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">District</label>
//             <Select
//               options={districtNameOptions}
//               value={
//                 selectedDistrictId
//                   ? districtNameOptions.find(
//                       (o) => o.value === selectedDistrictId
//                     ) || null
//                   : null
//               }
//               onChange={(opt) => {
//                 setSelectedDistrictId(opt?.value ?? null);
//                 setPage(1);
//               }}
//               isClearable
//               styles={customSelectStyles}
//               isLoading={districtLoading}
//               placeholder={districtLoading ? "Loading..." : "Select District"}
//               noOptionsMessage={() =>
//                 districtError ? "Failed to load districts" : "No options"
//               }
//             />
//           </div>
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">From</label>
//             <input
//               type="date"
//               className="form-control form-control-sm"
//               value={fromDate}
//               onChange={(e) => setFromDate(e.target.value)}
//               max={getTodayDateString()}
//             />
//           </div>
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">To</label>
//             <input
//               type="date"
//               className="form-control form-control-sm"
//               value={toDate}
//               onChange={(e) => setToDate(e.target.value)}
//               max={getTodayDateString()}
//             />
//           </div>
//           <div className="col-md-1 d-flex gap-1 align-items-end">
//             {/* <button
//               className="btn btn-outline-secondary btn-sm"
//               onClick={resetfilter}
//             >
//               Cancel
//             </button> */}
//             <button
//               className="btn btn-primary btn-sm"
//               onClick={handleApplyClick}
//               disabled={loading}
//             >
//               Submit
//             </button>
//           </div>
//         </div>

//         {/* Search and Export Buttons */}

//         {/* Table */}
//         <div className="card mt-3">
//           <div className="d-flex justify-content-between align-items-center mb-2">
//             {/* <h5 className="mb-0">Registered Vehicles</h5> */}
//             <div className="d-flex gap-2">
//               <button
//                 onClick={handleExportExcel}
//                 className="btn btn-success btn-sm"
//                 disabled={loading || totalItems === 0}
//               >
//                 <i className="bx bxs-spreadsheet me-1"></i> Excel
//               </button>
//               <button
//                 onClick={handleExportPDF}
//                 className="btn btn-danger btn-sm"
//                 disabled={loading || totalItems === 0}
//               >
//                 <i className="bx bxs-file-pdf me-1"></i> PDF
//               </button>
//             </div>

//             <div className="d-flex gap-2">
//               <div style={{ minWidth: 200 }}>
//                 <input
//                   type="text"
//                   className="form-control form-control-sm"
//                   placeholder="Search..."
//                   value={searchTerm}
//                   onChange={(e) => {
//                     setSearchTerm(e.target.value);
//                     setPage(1);
//                   }}
//                 />
//               </div>
//             </div>
//           </div>
//           <div className="table-responsive">
//             <table className="table table-bordered table-striped table-hover mb-0">
//               <thead className="table-dark">
//                 <tr>
//                   <th>S.No</th>
//                   {/* FIX: Added sorting handlers */}
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("vehicleNo")}
//                   >
//                     Vehicle No {getSortIndicator("vehicleNo")}
//                   </th>
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("imeiNo")}
//                   >
//                     IMEI No {getSortIndicator("imeiNo")}
//                   </th>
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("deviceType")}
//                   >
//                     Device Type {getSortIndicator("deviceType")}
//                   </th>
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("district")}
//                   >
//                     District {getSortIndicator("district")}
//                   </th>
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("created_at")}
//                   >
//                     Created Date {getSortIndicator("created_at")}
//                   </th>
//                   {/* <th>Action</th> */}
//                 </tr>
//               </thead>
//               <tbody>
//                 {loading ? (
//                   <tr>
//                     <td colSpan="7" className="text-center py-4">
//                       <img
//                         src={LoaderGif}
//                         alt="Loading..."
//                         style={{ height: 40 }}
//                       />
//                     </td>
//                   </tr>
//                 ) : error ? (
//                   <tr>
//                     <td colSpan="7" className="text-center text-danger py-3">
//                       {error}
//                     </td>
//                   </tr>
//                 ) : totalItems === 0 ? (
//                   <tr>
//                     <td colSpan="7" className="text-center py-4 text-muted">
//                       No vehicles found
//                     </td>
//                   </tr>
//                 ) : (
//                   paginatedVehicles.map((v, i) => (
//                     <tr key={v.id}>
//                       <td>{(page - 1) * limit + i + 1}</td>
//                       <td>{v.vehicleNo}</td>
//                       <td>{v.imeiNo}</td>
//                       <td>{v.deviceType}</td>
//                       <td>{v.district || districtIdToName[v.districtId]}</td>
//                       <td>{
//                       // formatDisplayDateTime
//                       (v.created_at)}</td>
//                       {/* <td>
//                       <button
//                         className="btn btn-sm btn-warning"
//                         onClick={() => handleEdit(v)}
//                       >
//                         <i className="bx bx-edit"></i>
//                       </button>
//                     </td> */}
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//             <div className="d-flex justify-content-between align-items-center">
//               <div className="text-muted fs-13">
//                 {totalItems === 0
//                   ? "No items"
//                   : `Showing ${startItem} to ${endItem} of ${totalItems} entries`}
//               </div>

//               {totalItems > 0 && (
//                 <div className="d-flex justify-content-center mt-3">
//                   <div
//                     className="btn-group"
//                     role="group"
//                     aria-label="Pagination Buttons"
//                   >
//                     {/* Previous Button */}
//                     <button
//                       className="btn btn-outline-primary btn-sm"
//                       disabled={page === 1}
//                       onClick={() => setPage((p) => Math.max(1, p - 1))}
//                     >
//                       Previous
//                     </button>

//                     {/* First two pages */}
//                     {[1, 2].map(
//                       (pno) =>
//                         pno <= totalPages && (
//                           <button
//                             key={pno}
//                             className={`btn btn-sm ${
//                               pno === page
//                                 ? "btn-primary"
//                                 : "btn-outline-primary"
//                             }`}
//                             onClick={() => setPage(pno)}
//                           >
//                             {pno}
//                           </button>
//                         )
//                     )}

//                     {/* Ellipsis (if more than 4 pages) */}
//                     {totalPages > 4 && (
//                       <button
//                         className="btn btn-outline-secondary btn-sm"
//                         disabled
//                       >
//                         ...
//                       </button>
//                     )}

//                     {/* Last two pages */}
//                     {[totalPages - 1, totalPages].map(
//                       (pno) =>
//                         pno > 2 && (
//                           <button
//                             key={pno}
//                             className={`btn btn-sm ${
//                               pno === page
//                                 ? "btn-primary"
//                                 : "btn-outline-primary"
//                             }`}
//                             onClick={() => setPage(pno)}
//                           >
//                             {pno}
//                           </button>
//                         )
//                     )}

//                     {/* Next Button */}
//                     <button
//                       className="btn btn-outline-primary btn-sm"
//                       disabled={page === totalPages}
//                       onClick={() =>
//                         setPage((p) => Math.min(totalPages, p + 1))
//                       }
//                     >
//                       Next
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Pagination */}

//       </div>

//         <br />
//         <br />
//       <Footer />
//     </div>
//   );
// };

// export default VehicleRegistration;

//*--------------04 nov 2025

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Select from "react-select";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import LoaderGif from "../assets/images/loading.gif";
import api from "../Apicalling/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import Footer from "../Components/Footer";

const getTodayDateString = () => new Date().toISOString().split("T")[0];
const pad2 = (n) => String(n).padStart(2, "0");

const formatDisplayDateTime = (s) => {
    if (!s) return "N/A";
    // If the input is already in dd-mm-yyyy HH:MM:SS format, just remove the seconds
    if (s.match(/^\d{2}-\d{2}-\d{4} \d{2}:\d{2}:\d{2}$/)) {
        return s.replace(/:\d{2}$/, "");
    }
    // Otherwise, fall back to original Date parsing
    const d = new Date(s);
    if (isNaN(d)) return "N/A";
    return `${pad2(d.getDate())}-${pad2(
        d.getMonth() + 1
    )}-${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const toParamT = (date) =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
        date.getDate()
    )}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(
        date.getSeconds()
    )}`;

const dayStartT = (dateStr) => {
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    return toParamT(d);
};

const dayEndT = (dateStr) => {
    const d = new Date(dateStr);
    d.setHours(23, 59, 59, 999);
    return toParamT(d);
};

const VehicleRegistration = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    // State variables
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [selectedVehicleRegNo, setSelectedVehicleRegNo] = useState(null);
    const [selectedDistrictId, setSelectedDistrictId] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [allVehicles, setAllVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [autoFilterLoading, setAutoFilterLoading] = useState(false);
    const [error, setError] = useState("");
    const [vehicleRegNoOptions, setVehicleRegNoOptions] = useState([]);
    const [districtNameOptions, setDistrictNameOptions] = useState([]);
    const [deviceTypeOptions, setDeviceTypeOptions] = useState([]);
    const [page, setPage] = useState(1);
    const limit = 10;
    const [isAccordionOpen, setIsAccordionOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [formData, setFormData] = useState({
        id: null,
        vehicleNo: "",
        imeiNo: "",
        deviceType: "",
        district: "",
        districtId: "",
        driverName: "",
        driverNo: "",
        phoneNumber: "",
        license: "",
    });
    const [formLoading, setFormLoading] = useState(false);
    const [apiToken, setApiToken] = useState("");
    const [sortConfig, setSortConfig] = useState({
        key: "created_at",
        direction: "desc",
    });
    const [districtLoading, setDistrictLoading] = useState(false);
    const [dataLoaded, setDataLoaded] = useState(false);
    const [loggedUser, setLoggedUser] = useState(null);
    const [isAuthorized, setIsAuthorized] = useState(false);
    const isInitialMount = useRef(true);

    // Fetch vehicles function
    const fetchVehicles = async ({
        fromDate: f,
        toDate: t,
        vehicleNo,
        districtId,
        status,
    }) => {
        setLoading(true);
        setError("");
        try {
            const params = new URLSearchParams();

            if (f) params.append("fromdate", dayStartT(f));
            if (t) params.append("todate", dayEndT(t));
            if (vehicleNo) params.append("vehicleNo", vehicleNo);

            if (districtId) {
                const distOption = districtNameOptions.find(
                    (o) => o.value === districtId
                );
                if (distOption) params.append("district", distOption.label);
            }

            if (status) params.append("online_status", status);

            const res = await api.get(`vehicle/list?${params.toString()}`);

            if (res.data.status === "success" && Array.isArray(res.data.data)) {
                setAllVehicles(
                    res.data.data.sort(
                        (a, b) =>
                            new Date(b.created_at) - new Date(a.created_at)
                    )
                );
            } else {
                throw new Error(
                    res.data.message || "Invalid response from server"
                );
            }
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                    err.message ||
                    "Failed to load vehicles"
            );
            setAllVehicles([]);
        } finally {
            setLoading(false);
            setAutoFilterLoading(false);
        }
    };

    // Initial data loading
    useEffect(() => {
        const initialize = async () => {
            setLoading(true);
            setError("");
            const userData = JSON.parse(localStorage.getItem("userData"));
            if (userData) {
                setLoggedUser(userData);
                const allowedRoles = ["admin", "oem", "oem-executive"];
                const isAuthorized =
                    userData.roles?.some((role) =>
                        allowedRoles.includes(role.name.toLowerCase())
                    ) || false;
                setIsAuthorized(isAuthorized);
            }
            const token = userData?.api_token;
            if (token) {
                setApiToken(token);
            }
            try {
                // Load districts
                const districtRes = await api.get("district/list");
                if (Array.isArray(districtRes.data)) {
                    const districtOptions = districtRes.data.map((d) => ({
                        value: Number(d.code), // ensure integer
                        label: d.name,
                        id: d.id,
                    }));

                    setDistrictNameOptions(districtOptions);
                }

                // Load vehicle names
                const vehicleNamesRes = await api.get("vehicle/list");
                if (
                    vehicleNamesRes.data?.status === "success" &&
                    Array.isArray(vehicleNamesRes.data.data)
                ) {
                    const vehicleOptions = vehicleNamesRes.data.data
                        .filter(Boolean)
                        .map((no) => ({
                            value: no.vehicleNo,
                            label: no.vehicleNo,
                        }));
                    setVehicleRegNoOptions(vehicleOptions);
                }

                // Load device types
                const deviceModule = await import(
                    "../data/deviceTypeOptions.json"
                );
                const dt = deviceModule?.default ?? [];
                if (dt.length > 0) {
                    const deviceOptions = dt.map((item) =>
                        typeof item === "string"
                            ? { value: item, label: item }
                            : item
                    );
                    setDeviceTypeOptions(deviceOptions);
                }

                // Get URL params
                const fromParam = searchParams.get("fromDate") || "";
                const toParam = searchParams.get("toDate") || "";
                const districtIdParam = searchParams.get("districtId");
                const statusParam = searchParams.get("online_status");
                const vehicleNoParam = searchParams.get("vehicleNo");

                // Prepare params for initial fetch
                const params = new URLSearchParams();

                if (fromParam) params.append("fromdate", dayStartT(fromParam));
                if (toParam) params.append("todate", dayEndT(toParam));
                if (vehicleNoParam) params.append("vehicleNo", vehicleNoParam);

                if (districtIdParam) {
                    const distOption = districtRes.data.find(
                        (d) => Number(d.code) === Number(districtIdParam)
                    );

                    if (distOption) {
                        params.append("district", distOption.name);
                    }
                }

                if (statusParam) params.append("online_status", statusParam);

                // Initial vehicle fetch
                const vehicleListRes = await api.get(
                    `vehicle/list?${params.toString()}`
                );
                if (
                    vehicleListRes.data.status === "success" &&
                    Array.isArray(vehicleListRes.data.data)
                ) {
                    setAllVehicles(
                        vehicleListRes.data.data.sort(
                            (a, b) =>
                                new Date(b.created_at) - new Date(a.created_at)
                        )
                    );
                } else {
                    throw new Error(
                        vehicleListRes.data.message ||
                            "Invalid response from server"
                    );
                }

                // Set filter states after initial fetch
                setFromDate(fromParam);
                setToDate(toParam);
                setSelectedDistrictId(Number(districtIdParam) || null);

                setSelectedStatus(statusParam || null);
                setSelectedVehicleRegNo(vehicleNoParam || null);

                // Set dataLoaded after everything
                setDataLoaded(true);
            } catch (err) {
                toast.error("Failed to load initial page data.");
                setError("Could not load initial data.");
                setAllVehicles([]);
            } finally {
                setLoading(false);
            }
        };
        initialize();
    }, []);

    // Auto-filtering effect - triggers on filter changes
    useEffect(() => {
        if (!dataLoaded) return;

        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timer = setTimeout(() => {
            if (
                (fromDate && toDate) ||
                selectedDistrictId ||
                selectedStatus ||
                selectedVehicleRegNo
            ) {
                setAutoFilterLoading(true);
                handleApplyClickWithoutPageReset();
            } else if (
                fromDate === "" &&
                toDate === "" &&
                !selectedDistrictId &&
                !selectedStatus &&
                !selectedVehicleRegNo
            ) {
                // If all filters are cleared, fetch all vehicles
                setAutoFilterLoading(true);
                handleApplyClickWithoutPageReset();
            }
        }, 600); // 600ms debounce

        return () => clearTimeout(timer);
    }, [
        fromDate,
        toDate,
        selectedDistrictId,
        selectedStatus,
        selectedVehicleRegNo,
        dataLoaded,
    ]);

    // Filter change handlers - don't reset page
    const handleVehicleNoChange = (opt) => {
        setSelectedVehicleRegNo(opt?.value ?? null);
    };

    const handleDistrictChange = (opt) => {
        setSelectedDistrictId(opt?.value ?? null);
    };

    const handleStatusChange = (opt) => {
        setSelectedStatus(opt?.value ?? null);
    };

    // Fetch without resetting page (for auto-filtering)
    const handleApplyClickWithoutPageReset = async () => {
        // Validate date range
        if (fromDate && toDate && new Date(fromDate) > new Date(toDate)) {
            toast.error("From date cannot be after To date");
            return;
        }

        // Update URL params
        const newParams = new URLSearchParams();

        if (fromDate) newParams.set("fromDate", fromDate);
        if (toDate) newParams.set("toDate", toDate);
        if (selectedDistrictId) newParams.set("districtId", selectedDistrictId);
        if (selectedStatus) newParams.set("online_status", selectedStatus);
        if (selectedVehicleRegNo)
            newParams.set("vehicleNo", selectedVehicleRegNo);

        setSearchParams(newParams);

        // Fetch data
        await fetchVehicles({
            fromDate,
            toDate,
            vehicleNo: selectedVehicleRegNo,
            districtId: selectedDistrictId,
            status: selectedStatus,
        });
    };

    // Manual apply with page reset
    const handleApplyClick = async () => {
        // Validate date range
        if (fromDate && toDate && new Date(fromDate) > new Date(toDate)) {
            toast.error("From date cannot be after To date");
            return;
        }

        // Update URL params
        const newParams = new URLSearchParams();

        if (fromDate) newParams.set("fromDate", fromDate);
        if (toDate) newParams.set("toDate", toDate);
        if (selectedDistrictId) newParams.set("districtId", selectedDistrictId);
        if (selectedStatus) newParams.set("online_status", selectedStatus);
        if (selectedVehicleRegNo)
            newParams.set("vehicleNo", selectedVehicleRegNo);

        setSearchParams(newParams);

        // Fetch data
        await fetchVehicles({
            fromDate,
            toDate,
            vehicleNo: selectedVehicleRegNo,
            districtId: selectedDistrictId,
            status: selectedStatus,
        });

        setPage(1); // Reset page on manual submit
    };

    // Reset filters
    const handleResetClick = () => {
        setFromDate("");
        setToDate("");
        setSelectedVehicleRegNo(null);
        setSelectedDistrictId(null);
        setSelectedStatus(null);
        setSearchTerm("");
        setPage(1);
        setSearchParams(new URLSearchParams()); // Clear all params

        // Fetch all vehicles
        fetchVehicles({
            fromDate: "",
            toDate: "",
            status: null,
        });
    };

    // Memoized data processing
    const districtIdToName = useMemo(
        () =>
            districtNameOptions.reduce(
                (acc, d) => ({ ...acc, [d.value]: d.label }),
                {}
            ),
        [districtNameOptions]
    );

    // Search filtering
    const searchedVehicles = useMemo(() => {
        const s = searchTerm.trim().toLowerCase();
        if (!s) return allVehicles;
        return allVehicles.filter((v) =>
            [
                v.vehicleNo,
                v.imeiNo,
                v.deviceType,
                v.district,
                v.driverName,
                v.driverNo,
                v.license,
                v.online_status,
            ].some((val) =>
                String(val || "")
                    .toLowerCase()
                    .includes(s)
            )
        );
    }, [allVehicles, searchTerm]);

    // Sorting
    const sortedVehicles = useMemo(() => {
        let sortableItems = [...searchedVehicles];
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
    }, [searchedVehicles, sortConfig]);

    // Pagination
    const totalItems = sortedVehicles.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const paginatedVehicles = useMemo(
        () => sortedVehicles.slice((page - 1) * limit, page * limit),
        [sortedVehicles, page, limit]
    );
    const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
    const endItem = Math.min(page * limit, totalItems);

    // Form handlers
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === "phoneNumber" || name === "driverNo") {
            setFormData((prev) => ({
                ...prev,
                [name]: value.replace(/\D/g, ""),
            }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSelectChange = (name, option) =>
        setFormData((prev) => ({
            ...prev,
            [name]: option ? option.value : "",
        }));

    const handleDistrictSelect = (option) =>
        setFormData((prev) => ({
            ...prev,
            districtId: option ? option.value : null,
            district: option ? option.label : "",
        }));

    const validateForm = () => {
        if (!formData.vehicleNo?.trim()) {
            toast.error("Vehicle No is required");
            return false;
        }
        if (!/^\d{15,}$/.test(formData.imeiNo?.trim())) {
            toast.error("IMEI No must be at least 15 digits");
            return false;
        }
        if (!formData.deviceType) {
            toast.error("Device Type is required");
            return false;
        }
        if (!formData.districtId) {
            toast.error("District is required");
            return false;
        }
        if (!/^\d{10}$/.test(formData.phoneNumber?.trim())) {
            toast.error("Phone Number must be 10 digits");
            return false;
        }
        return true;
    };

    const handleFormSubmit = async () => {
        if (!validateForm()) return;
        setFormLoading(true);
        try {
            if (!apiToken)
                throw new Error("API token not found. Please log in again.");
            const payload = {
                token: apiToken,
                vehicleNo: formData.vehicleNo.trim(),
                imeiNo: formData.imeiNo.trim(),
                deviceType: formData.deviceType,
                district: formData.district,
                districtId: formData.districtId,
                driverName: formData.driverName?.trim() || "0",
                driverNo: formData.driverNo?.trim() || "0",
                phone_number: formData.phoneNumber.trim(),
                license: formData.license?.trim() || "0",
            };
            const res = await api.post(
                "vehicle",
                formData.id ? { ...payload, id: formData.id } : payload
            );
            if (res.data.status === "success") {
                toast.success(
                    formData.id ? "Vehicle updated!" : "Vehicle registered!"
                );
                resetForm();
                await handleApplyClickWithoutPageReset();
            } else {
                throw new Error(
                    res.data.message || "An unknown error occurred."
                );
            }
        } catch (err) {
            const errorMsg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err.message ||
                "Save failed";
            toast.error(errorMsg);
        } finally {
            setFormLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            id: null,
            vehicleNo: "",
            imeiNo: "",
            deviceType: "",
            district: "",
            districtId: "",
            driverName: "",
            driverNo: "",
            phoneNumber: "",
            license: "",
        });
        setIsAccordionOpen(false);
    };

    const handleEdit = (vehicle) => {
        setFormData({
            id: vehicle.id,
            vehicleNo: vehicle.vehicleNo || "",
            imeiNo: vehicle.imeiNo || "",
            deviceType: vehicle.deviceType || "",
            district:
                vehicle.district || districtIdToName[vehicle.districtId] || "",
            districtId: vehicle.districtId ? String(vehicle.districtId) : "",
            driverName: vehicle.driverName || "",
            driverNo: vehicle.driverNo || "",
            phoneNumber: vehicle.phone_number || "",
            license: vehicle.license || "",
        });
        setIsAccordionOpen(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Sorting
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

    // Exports
    const handleExportExcel = () => {
        const dataToExport = sortedVehicles.map((v, i) => ({
            "S.No": i + 1,
            "Vehicle No": v.vehicleNo || "N/A",
            "IMEI No": v.imeiNo || "N/A",
            "Device Type": v.deviceType || "N/A",
            Status:
                v.online_status === "online"
                    ? "Online"
                    : v.online_status === "offline"
                    ? "Offline"
                    : "N/A",
            District: v.district || districtIdToName[v.districtId] || "N/A",
            "Created Date": formatDisplayDateTime(
                v.created_at || v.createdAt || v.updated_at
            ),
        }));
        const ws = XLSX.utils.json_to_sheet(dataToExport);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Vehicles");
        const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([buf]), `Vehicles_${getTodayDateString()}.xlsx`);
    };

    const handleExportPDF = () => {
        try {
            const doc = new jsPDF("l", "pt", "a4");
            const columns = [
                "S.No",
                "Vehicle No",
                "IMEI No",
                "Device Type",
                "Status",
                "District",
                "Created Date",
            ];
            const rows = sortedVehicles.map((v, i) => [
                i + 1,
                v.vehicleNo || "N/A",
                v.imeiNo || "N/A",
                v.deviceType || "N/A",
                v.online_status === "online"
                    ? "Online"
                    : v.online_status === "offline"
                    ? "Offline"
                    : "N/A",
                v.district || districtIdToName[v.districtId] || "N/A",
                formatDisplayDateTime(
                    v.created_at || v.createdAt || v.updated_at
                ),
            ]);
            doc.text("Vehicles Report", 40, 30);
            autoTable(doc, {
                head: [columns],
                body: rows,
                startY: 40,
                styles: { fontSize: 8 },
            });
            doc.save(`Vehicles_${getTodayDateString()}.pdf`);
        } catch (e) {
            console.error("PDF Export Error:", e);
            toast.error("Failed to export PDF");
        }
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

    // Status options
    const statusOptions = [
        { value: "online", label: "Online" },
        { value: "offline", label: "Offline" },
    ];

    return (
        <div className="dashboard-container ">
            <div className=" p-3 mb-5">
                <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    hideProgressBar={false}
                />

                {/* Auto-filter loading indicator */}
                {/* {autoFilterLoading && (
                    <div
                        className="alert alert-info alert-dismissible fade show py-2 mb-2"
                        role="alert"
                    >
                        <div className="d-flex align-items-center">
                            <div
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                            >
                                <span className="visually-hidden">
                                    Loading...
                                </span>
                            </div>
                            <small className="mb-0">Updating results...</small>
                        </div>
                    </div>
                )} */}

                {/* Accordion Form */}
                {isAuthorized && (
                    <div className="card1 shadow-sm border-0 mb-3">
                        <div
                            className="card-header py-2 px-3 bgs-primary d-flex justify-content-between align-items-center"
                            style={{
                                color: "#fff",
                                fontWeight: "600",
                                fontSize: "15px",
                                borderTopLeftRadius: "6px",
                                borderTopRightRadius: "6px",
                            }}
                        >
                            <div>
                                <i className="bx bx-car me-2"></i>
                                {formData.id
                                    ? "Edit Vehicle"
                                    : "Register New Vehicle"}
                            </div>
                            <div className="fs-12 text-warning fw-bold">
                                API Token:{" "}
                                <span className="text-light">{apiToken}</span>
                            </div>
                        </div>
                        <div className="card-body p-3 bg-light rounded-bottom border-top">
                            <div className="row g-3">
                                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                                    <label className="form-label fs-12 fw-bold">
                                        Vehicle No{" "}
                                        <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        name="vehicleNo"
                                        className="form-control form-control-sm"
                                        value={formData.vehicleNo}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                                    <label className="form-label fs-12 fw-bold">
                                        IMEI No{" "}
                                        <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        name="imeiNo"
                                        className="form-control form-control-sm"
                                        value={formData.imeiNo}
                                        onChange={handleInputChange}
                                        minLength="15"
                                    />
                                </div>
                                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                                    <label className="form-label fs-12 fw-bold">
                                        Device Type{" "}
                                        <span className="text-danger">*</span>
                                    </label>
                                    <Select
                                        options={deviceTypeOptions}
                                        value={
                                            deviceTypeOptions.find(
                                                (o) =>
                                                    o.value ===
                                                    formData.deviceType
                                            ) || null
                                        }
                                        onChange={(opt) =>
                                            handleSelectChange(
                                                "deviceType",
                                                opt
                                            )
                                        }
                                        isClearable
                                        placeholder="Select Device"
                                        styles={customSelectStyles}
                                    />
                                </div>
                                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                                    <label className="form-label fs-12 fw-bold">
                                        District{" "}
                                        <span className="text-danger">*</span>
                                    </label>
                                    <Select
                                        options={districtNameOptions}
                                        value={
                                            formData.districtId
                                                ? districtNameOptions.find(
                                                      (o) =>
                                                          o.value ===
                                                          formData.districtId
                                                  )
                                                : null
                                        }
                                        onChange={handleDistrictSelect}
                                        isClearable
                                        placeholder="Select District"
                                        styles={customSelectStyles}
                                    />
                                </div>
                                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                                    <label className="form-label fs-12 fw-bold">
                                        Phone Number{" "}
                                        <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        name="phoneNumber"
                                        className="form-control form-control-sm"
                                        value={formData.phoneNumber}
                                        onChange={handleInputChange}
                                        maxLength="10"
                                    />
                                </div>
                                <div className="col-12 col-sm-6 col-md-4 col-lg-2 d-flex gap-1 align-items-end">
                                    <div className=" d-flex justify-content-start gap-2 mt-4 align-items-center">
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={handleFormSubmit}
                                            disabled={formLoading}
                                        >
                                            {formLoading
                                                ? "Saving..."
                                                : formData.id
                                                ? "Update"
                                                : "Register "}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="row g-2 mb-3 p-3 bg-light rounded border d-flex">
                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            Vehicle No
                        </label>
                        <Select
                            options={vehicleRegNoOptions}
                            value={
                                vehicleRegNoOptions.find(
                                    (o) => o.value === selectedVehicleRegNo
                                ) || null
                            }
                            onChange={handleVehicleNoChange}
                            isClearable
                            styles={customSelectStyles}
                            placeholder="All"
                        />
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            District
                        </label>
                        <Select
                            options={districtNameOptions}
                            value={
                                selectedDistrictId
                                    ? districtNameOptions.find(
                                          (o) => o.value === selectedDistrictId
                                      ) || null
                                    : null
                            }
                            onChange={handleDistrictChange}
                            isClearable
                            styles={customSelectStyles}
                            isLoading={districtLoading}
                            placeholder={
                                districtLoading
                                    ? "Loading..."
                                    : "Select District"
                            }
                        />
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            Status
                        </label>
                        <Select
                            options={statusOptions}
                            value={
                                selectedStatus
                                    ? statusOptions.find(
                                          (o) => o.value === selectedStatus
                                      ) || null
                                    : null
                            }
                            onChange={handleStatusChange}
                            isClearable
                            styles={customSelectStyles}
                            placeholder="All"
                        />
                    </div>
                    <div className="col-md-2">
                        <label className="form-label fs-12 fw-bold">
                            From Date
                        </label>
                        <input
                            type="date"
                            className="form-control form-control-sm"
                            value={fromDate}
                            max={toDate}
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
                            value={toDate}
                            min={fromDate}
                            onChange={(e) => setToDate(e.target.value)}
                        />
                    </div>
                    {/* <div className="col-md-1 d-flex gap-1 align-items-end">
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={handleApplyClick}
                            disabled={loading}
                        >
                            Apply
                        </button>
                    </div> */}
                    <div className="col-md-1 d-flex gap-1 align-items-end">
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={handleResetClick}
                        >
                            <i className="bx bx-reset"></i>
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="card mt-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex gap-2">
                            <button
                                onClick={handleExportExcel}
                                className="btn btn-success btn-sm"
                                disabled={loading || totalItems === 0}
                            >
                                <i className="bx bxs-spreadsheet me-1"></i>{" "}
                                Excel
                            </button>
                            <button
                                onClick={handleExportPDF}
                                className="btn btn-danger btn-sm"
                                disabled={loading || totalItems === 0}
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

                    <div className="table-responsive">
                        <table className="table table-bordered table-striped table-hover mb-0">
                            <thead className="table-dark">
                                <tr>
                                    <th>S.No</th>
                                    <th
                                        style={{ cursor: "pointer" }}
                                        onClick={() => handleSort("vehicleNo")}
                                    >
                                        Vehicle No{" "}
                                        {getSortIndicator("vehicleNo")}
                                    </th>
                                    <th
                                        style={{ cursor: "pointer" }}
                                        onClick={() => handleSort("imeiNo")}
                                    >
                                        IMEI No {getSortIndicator("imeiNo")}
                                    </th>
                                    <th
                                        style={{ cursor: "pointer" }}
                                        onClick={() => handleSort("deviceType")}
                                    >
                                        Device Type{" "}
                                        {getSortIndicator("deviceType")}
                                    </th>
                                    <th
                                        style={{ cursor: "pointer" }}
                                        onClick={() =>
                                            handleSort("online_status")
                                        }
                                    >
                                        Status{" "}
                                        {getSortIndicator("online_status")}
                                    </th>
                                    <th
                                        style={{ cursor: "pointer" }}
                                        onClick={() => handleSort("district")}
                                    >
                                        District {getSortIndicator("district")}
                                    </th>
                                    <th
                                        style={{ cursor: "pointer" }}
                                        onClick={() => handleSort("created_at")}
                                    >
                                        Created Date{" "}
                                        {getSortIndicator("created_at")}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center py-4"
                                        >
                                            <img
                                                src={LoaderGif}
                                                alt="Loading..."
                                                style={{ height: 40 }}
                                            />
                                        </td>
                                    </tr>
                                ) : error ? (
                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center text-danger py-3"
                                        >
                                            {error}
                                        </td>
                                    </tr>
                                ) : totalItems === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center py-4 text-muted"
                                        >
                                            No vehicles found
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedVehicles.map((v, i) => (
                                        <tr key={v.id}>
                                            <td>
                                                {(page - 1) * limit + i + 1}
                                            </td>
                                            <td>{v.vehicleNo}</td>
                                            <td>{v.imeiNo}</td>
                                            <td>{v.deviceType}</td>
                                            <td>
                                                {v.online_status ===
                                                "online" ? (
                                                    <span className="badge bg-success">
                                                        Online
                                                    </span>
                                                ) : v.online_status ===
                                                  "offline" ? (
                                                    <span className="badge bg-danger">
                                                        Offline
                                                    </span>
                                                ) : (
                                                    <span className="badge bg-secondary">
                                                        N/A
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                {v.district ||
                                                    districtIdToName[
                                                        v.districtId
                                                    ]}
                                            </td>
                                            <td>
                                                {formatDisplayDateTime(
                                                    v.created_at
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>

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
                    </div>
                </div>
            </div>
            <br />
            <br />
            <Footer />
        </div>
    );
};

export default VehicleRegistration;
