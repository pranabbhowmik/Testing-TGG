/////////////////////////////////////
////////////////////////////////////
//!!!!!!!!Server Code!!!!!!!!!!!!!!!
// import React, { useState, useEffect } from "react";
// import { Pie, Bar, Line } from "react-chartjs-2";
// import {
//   Chart as ChartJS,
//   ArcElement,
//   BarElement,
//   LineElement,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   Tooltip,
//   Legend,
//   Filler,
// } from "chart.js";
// import { useNavigate } from "react-router-dom";
// import Select from "react-select";
// import "../styles/Dashboard.css";
// import Footer from "../Components/Footer";
// import api from "../Apicalling/api";

// ChartJS.register(
//   ArcElement,
//   BarElement,
//   LineElement,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   Tooltip,
//   Legend,
//   Filler
// );

// const Dashboard = () => {
//   const navigate = useNavigate();
//   const [vehicleDistrictChartOnly, setVehicleDistrictChartOnly] = useState([]);
//   // -------------------------
//   // State: Dates & Period
//   // -------------------------
//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");
//   const [activePeriod, setActivePeriod] = useState("today");

//   // -------------------------
//   // State: Filters
//   // -------------------------
//   const [districtOptions, setDistrictOptions] = useState([]);
//   const [selectedDistrict, setSelectedDistrict] = useState(null);

//   // -------------------------
//   // State: Data & Loading
//   // -------------------------
//   const [loading, setLoading] = useState({
//     vehicleStats: false,
//     global: false, // For Trip Summary, Trends, Trucksheet Data
//     vehicleOverview: false, // Specific for Vehicle Status Overview section
//   });

//   // 1. Top Section: Real-time Vehicle Stats
//   const [vehicleStats, setVehicleStats] = useState({
//     total: 0,
//     online: 0,
//     offline: 0,
//     moving: 0,
//     parking: 0,
//     trucksheetcount: 0,
//   });

//   // 2. Global Data (Trip Summary, Trend, Trucksheet List)
//   const [truckSheetStats, setTruckSheetStats] = useState({
//     total_trips: 0,
//     running: 0,
//     completed: 0,
//     on_eta: 0,
//     delayed: 0,
//   });
//   const [tripTrendData, setTripTrendData] = useState({
//     labels: [],
//     datasets: [],
//   });
//   const [truckSheetDistricts, setTruckSheetDistricts] = useState([]);
//   const [truckSheetTotalDistricts, setTruckSheetTotalDistricts] = useState(0);

//   // 3. Specific Section Data (Vehicle Overview - Affected by District Filter)
//   const [vehicleDistrictData, setVehicleDistrictData] = useState([]);
//   const [vehicleTotalDistricts, setVehicleTotalDistricts] = useState(0);

//   // -------------------------
//   // Helpers
//   // -------------------------
//   const formatDateForInput = (d) => {
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     return `${yyyy}-${mm}-${dd}`;
//   };

//   const getToday = () => formatDateForInput(new Date());

//   const getYesterday = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 1);
//     return formatDateForInput(d);
//   };

//   const getWeekFrom = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 6);
//     return formatDateForInput(d);
//   };

//   const getMonthFrom = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 29);
//     return formatDateForInput(d);
//   };

//   // -------------------------
//   // Initial Load
//   // -------------------------
//   useEffect(() => {
//     const today = getToday();
//     setFromDate(today);
//     setToDate(today);

//     // 1. Fetch Static/Realtime Data
//     fetchDistrictList();
//     fetchVehicleStats();

//     // 2. Fetch Dashboard Data (Both Global and Specific)
//     fetchGlobalData(today, today);
//     fetchVehicleOverviewData(today, today, null);

//     // 3. Auto Refresh Realtime Stats
//     const interval = setInterval(() => {
//       fetchVehicleStats();
//     }, 30000);

//     return () => clearInterval(interval);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // -------------------------
//   // API Calls
//   // -------------------------

//   // 1. Fetch District Dropdown List
//   const fetchDistrictList = async () => {
//     try {
//       const response = await api.get("district/list");
//       if (response.data) {
//         const list = Array.isArray(response.data)
//           ? response.data
//           : response.data.data || [];
//         const options = list.map((d) => ({ value: d.id, label: d.name }));
//         setDistrictOptions(options);
//       }
//     } catch (err) {
//       console.error("Error fetching districts:", err);
//     }
//   };

//   // 2. Real-time Vehicle Stats
//   const fetchVehicleStats = async () => {
//     try {
//       const response = await api.get("vehicle/dashboard");
//       if (response.data && response.data.status === "success") {
//         const d = response.data.data;
//         setVehicleStats({
//           total: d.total_vehicles ?? 0,
//           online: d.online_vehicles ?? 0,
//           offline: d.offline_vehicles ?? 0,
//           moving: d.moving_vehicles ?? 0,
//           parking: d.parking_vehicles ?? 0,
//           trucksheetcount: d.trucksheet_count ?? 0,
//         });
//       }
//     } catch (err) {
//       console.error("fetchVehicleStats error:", err);
//     }
//   };

//   // 3. GLOBAL DATA (Ignores District Filter)
//   // Fetches: Trip Summary Cards, Weekly Trend, Trucksheet Sidebar/Chart
//   const fetchGlobalData = async (startStr, endStr) => {
//     setLoading((prev) => ({ ...prev, global: true }));

//     const params = {
//       from_date: `${startStr}T00:00:00`,
//       to_date: `${endStr}T23:59:59`,
//     };

//     try {
//       const [summaryRes, tsDistrictRes] = await Promise.all([
//         api.get("vehicle/dashboard_trucksheets", { params }),
//         api.get("vehicle/trucksheet_district_overview/", { params }),
//       ]);

//       // Process Trip Summary & Trend
//       if (summaryRes.data?.status === "success") {
//         const d = summaryRes.data.data || {};
//         setTruckSheetStats({
//           total_trips: d.total_trips ?? 0,
//           running: d.running ?? 0,
//           completed: d.completed ?? 0,
//           on_eta: d.on_eta ?? 0,
//           delayed: d.delayed ?? 0,
//         });

//         const trend = d.weekly_trip_trend || {};
//         setTripTrendData({
//           labels: trend.labels || [
//             "Mon",
//             "Tue",
//             "Wed",
//             "Thu",
//             "Fri",
//             "Sat",
//             "Sun",
//           ],
//           datasets: [
//             {
//               label: "Trips Completed",
//               data: trend.series?.completed || [0, 0, 0, 0, 0, 0, 0],
//               borderColor: "#3b82f6",
//               backgroundColor: "rgba(59, 130, 246, 0.1)",
//               fill: true,
//               tension: 0.4,
//             },
//           ],
//         });
//       }

//       // Process Trucksheet Districts
//       if (tsDistrictRes.data?.status === "success") {
//         const d = tsDistrictRes.data.data || {};
//         setTruckSheetDistricts(d.districts || []);
//         setTruckSheetTotalDistricts(d.total_districts || 0);
//       }
//     } catch (err) {
//       console.error("Error fetching global data:", err);
//     } finally {
//       setLoading((prev) => ({ ...prev, global: false }));
//     }
//   };

//   // 4. SPECIFIC DATA (Uses District Filter)
//   // Fetches: District Vehicle Overview Chart & Vehicle Sidebar List
//   const fetchVehicleOverviewData = async (startStr, endStr, districtId) => {
//     setLoading((prev) => ({ ...prev, vehicleOverview: true }));

//     const params = {
//       from_date: `${startStr}T00:00:00`,
//       to_date: `${endStr}T23:59:59`,
//     };

//     if (districtId) {
//       params.districtId = districtId;
//     }

//     try {
//       const response = await api.get("vehicle/district_vehicles_overview", {
//         params,
//       });
//       if (response.data?.status === "success") {
//         const d = response.data.data || {};
//         // Sidebar always gets full data (unfiltered)
//         setVehicleDistrictData(d.districts || []);
//         setVehicleTotalDistricts(d.total_districts || 0);

//         // CHART should show filtered or full data depending on district selection
//         if (districtId) {
//           // Filtered
//           setVehicleDistrictChartOnly(
//             (d.districts || []).filter(
//               (item) => item.district_id === districtId
//             )
//           );
//         } else {
//           // No filter → full list
//           setVehicleDistrictChartOnly(d.districts || []);
//         }
//       }
//     } catch (err) {
//       console.error("Error fetching vehicle overview:", err);
//     } finally {
//       setLoading((prev) => ({ ...prev, vehicleOverview: false }));
//     }
//   };

//   // -------------------------
//   // Handlers
//   // -------------------------

//   // Date/Period Change: Resets data for ALL sections
//   const handlePeriodChange = (period) => {
//     setActivePeriod(period);
//     let fd = "",
//       td = getToday();

//     if (period === "today") {
//       fd = getToday();
//       td = getToday();
//     } else if (period === "yesterday") {
//       fd = getYesterday();
//       td = getYesterday();
//     } else if (period === "week") {
//       fd = getWeekFrom();
//       td = getToday();
//     } else if (period === "month") {
//       fd = getMonthFrom();
//       td = getToday();
//     }

//     setFromDate(fd);
//     setToDate(td);
//   };

//   // Submit Button: Fetches ALL sections based on dates + current district selection
//   const handleSubmit = () => {
//     if (fromDate && toDate) {
//       fetchGlobalData(fromDate, toDate);
//       fetchVehicleOverviewData(fromDate, toDate, selectedDistrict?.value);
//     } else {
//       alert("Please select dates");
//     }
//   };

//   // District Change: Updates ONLY the Vehicle Overview Section
//   const handleDistrictChange = (option) => {
//     setSelectedDistrict(option);
//     if (fromDate && toDate) {
//       fetchVehicleOverviewData(fromDate, toDate, option?.value);
//     }
//   };

//   // -------------------------
//   // Styles & Charts
//   // -------------------------
//   const customSelectStyles = {
//     control: (p) => ({ ...p, minHeight: 28, height: 28, fontSize: 12 }),
//     valueContainer: (p) => ({ ...p, height: 28, padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: 0, fontSize: 12 }),
//     indicatorsContainer: (p) => ({ ...p, height: 28 }),
//     dropdownIndicator: (p) => ({ ...p, padding: 3 }),
//     option: (p) => ({
//       ...p,
//       fontSize: 12,
//       padding: "4px 8px",
//       lineHeight: "16px",
//     }),
//     menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
//     menuList: (p) => ({
//       ...p,
//       maxHeight: 120,
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//   };

//   const commonOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "bottom",
//         labels: { usePointStyle: true, padding: 20 },
//       },
//       tooltip: {
//         backgroundColor: "rgba(255,255,255,0.95)",
//         titleColor: "#111827",
//         bodyColor: "#6b7280",
//         borderColor: "#e5e7eb",
//         borderWidth: 1,
//         cornerRadius: 8,
//         displayColors: true,
//       },
//     },
//     scales: {
//       x: { grid: { display: false } },
//       y: { grid: { color: "#f3f4f6" } },
//     },
//   };

//   // Chart Data Constructions
//   const vehicleStatusData = {
//     labels: ["Total", "Online", "Offline"],
//     datasets: [
//       {
//         data: [
//           vehicleStats.total,
//           vehicleStats.online,
//           vehicleStats.offline,
//           // vehicleStats.trucksheetcount,
//         ],
//         backgroundColor: ["#0059ceff", "#16a34a", "#dc2626"],
//         borderWidth: 0,
//       },
//     ],
//   };

//   const districtChartData = {
//     labels: truckSheetDistricts.map((d) => d.district_name),
//     datasets: [
//       {
//         label: "Total Trucksheets",
//         data: truckSheetDistricts.map((d) => d.total_trucksheets ?? 0),
//         backgroundColor: "#3b82f6",
//         borderRadius: 6,
//       },
//     ],
//   };

//   const vehicleDistrictChartData = {
//     labels: vehicleDistrictChartOnly.map((d) => d.district_name),
//     datasets: [
//       {
//         label: "Online",
//         data: vehicleDistrictChartOnly.map((d) => d.online ?? 0),
//         backgroundColor: "#16a34a",
//       },
//       {
//         label: "Offline",
//         data: vehicleDistrictChartOnly.map((d) => d.offline ?? 0),
//         backgroundColor: "#dc2626",
//       },
//       {
//         label: "Total Vehicles",
//         data: vehicleDistrictChartOnly.map((d) => d.total_vehicles ?? 0),
//         backgroundColor: "#2663dc",
//       },
//     ],
//   };

//   const vehicleCards = [
//     {
//       key: "total",
//       label: "Total Vehicles",
//       value: vehicleStats.total,
//       icon: "🚗",
//       type: "total",
//     },
//     {
//       key: "online",
//       label: "Online",
//       value: vehicleStats.online,
//       icon: "🟢",
//       type: "online",
//     },
//     {
//       key: "offline",
//       label: "Offline",
//       value: vehicleStats.offline,
//       icon: "🔴",
//       type: "offline",
//     },
//     {
//       key: "trucksheetcount",
//       label: "Truckchit's",
//       value: vehicleStats.trucksheetcount,
//       icon: "📋",
//       type: "trucksheetcount",
//     },
//   ];

//   const tripCards = [
//     {
//       key: "total",
//       label: "Total Trips",
//       value: truckSheetStats.total_trips,
//       icon: "📋",
//     },
//     {
//       key: "running",
//       label: "Running",
//       value: truckSheetStats.running,
//       icon: "🔄",
//     },
//     {
//       key: "completed",
//       label: "Completed",
//       value: truckSheetStats.completed,
//       icon: "✅",
//     },
//     {
//       key: "on_eta",
//       label: "On ETA",
//       value: truckSheetStats.on_eta,
//       icon: "⏱️",
//     },
//     {
//       key: "delayed",
//       label: "Delayed",
//       value: truckSheetStats.delayed,
//       icon: "⚠️",
//     },
//   ];

//   // -------------------------
//   // Render
//   // -------------------------
//   return (
//     <div className="dashboard-container pb-5">
//       <div className="dashboard-header">
//         <div className="header-content">
//           <div className="header-title">
//             <h1>Vehicle Dashboard</h1>
//             <p className="typing-text">Real-time monitoring and analytics</p>
//           </div>
//           <div className="header-actions">
//             <div className="date-display">
//               {new Date().toLocaleDateString("en-US", {
//                 weekday: "long",
//                 year: "numeric",
//                 month: "long",
//                 day: "numeric",
//               })}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="dashboard-content mb-10">
//         {/* Top Cards */}
//         <div className="quick-stats">
//           {vehicleCards.map((card) => (
//             <div
//               key={card.key}
//               className={`stat-card ${card.type}`}
//               onClick={() => {
//                 if (card.key === "total") navigate("/vehicles");
//                 else if (card.key === "online" || card.key === "offline")
//                   navigate("/monitoring");
//                 else if (card.key === "trucksheetcount") navigate("/trips");
//               }}
//               style={{ cursor: "pointer" }}
//             >
//               <div className="stat-content">
//                 <div className="stat-icon">{card.icon}</div>
//                 <div className="stat-info">
//                   <div className="stat-number">{card.value}</div>
//                   <div className="stat-label">{card.label}</div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="dashboard-grid">
//           <div className="charts-section">
//             {/* 1. Vehicle Pie Chart */}
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">Vehicle Status Distribution</div>
//               </div>
//               <div className="chart-wrapper">
//                 <Pie data={vehicleStatusData} options={commonOptions} />
//               </div>
//             </div>

//             {/* 2. Weekly Trend Line Chart */}
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">Weekly Trip Trend</div>
//               </div>
//               <div className="chart-wrapper">
//                 {loading.global ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : (
//                   <Line data={tripTrendData} options={commonOptions} />
//                 )}
//               </div>
//             </div>

//             {/* 3. District Trip Summary (Global) */}
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">District-wise Trip Summary</div>
//                 <div className="section-subtitle badge bg-success text-white rounded-pill">
//                   {fromDate} - {toDate}
//                 </div>
//               </div>
//               <div className="chart-wrapper">
//                 {loading.global ? (
//                   <div className="text-center p-5">Loading data...</div>
//                 ) : (
//                   <Bar data={districtChartData} options={commonOptions} />
//                 )}
//               </div>
//             </div>

//             {/* 4. District Vehicle Overview (Specific with Filter) */}

//             <div className="row d-flex justify-content-center">
//               <div className="col-sm-4">
//                 <label htmlFor="" className="fs-12">Select District </label>
//                 <div style={{ width: "240px" }}>
//                   <Select
//                     options={districtOptions}
//                     value={selectedDistrict}
//                     onChange={handleDistrictChange}
//                     placeholder="Filter by District"
//                     isClearable
//                     className="react-select-container"
//                     classNamePrefix="react-select"
//                     styles={customSelectStyles}
//                   />
//                 </div>
//               </div>
//             </div>
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">
//                   District Vehicle Status Overview
//                 </div>
//                 <div className="section-subtitle badge bg-success text-white rounded-pill">
//                   {fromDate} - {toDate}
//                 </div>
//               </div>
//               {/* Dropdown Filter (Affects only this section) */}

//               <div className="chart-wrapper">
//                 {loading.vehicleOverview ? (
//                   <div className="text-center p-5">Loading data...</div>
//                 ) : (
//                   <Bar
//                     data={vehicleDistrictChartData}
//                     options={commonOptions}
//                   />
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Sidebar */}
//           <div className="sidebar">
//             <div className="filter-section">
//               <div className="filter-title">
//                 <span>📊</span> Search Filter
//               </div>
//               <div className="period-tabs">
//                 {["today", "yesterday", "week", "month"].map((p) => (
//                   <button
//                     key={p}
//                     className={`period-tab ${
//                       activePeriod === p ? "active" : ""
//                     }`}
//                     onClick={() => handlePeriodChange(p)}
//                   >
//                     {p.charAt(0).toUpperCase() + p.slice(1)}
//                   </button>
//                 ))}
//               </div>
//               <div className="date-inputs">
//                 <div className="date-group">
//                   <label>From Date</label>
//                   <input
//                     type="date"
//                     className="date-input"
//                     value={fromDate}
//                     onChange={(e) => {
//                       setFromDate(e.target.value);
//                       setActivePeriod("");
//                     }}
//                   />
//                 </div>
//                 <div className="date-group">
//                   <label>To Date</label>
//                   <input
//                     type="date"
//                     className="date-input"
//                     value={toDate}
//                     onChange={(e) => {
//                       setToDate(e.target.value);
//                       setActivePeriod("");
//                     }}
//                   />
//                 </div>
//               </div>
//               <button
//                 className="apply-btn"
//                 onClick={handleSubmit}
//                 disabled={loading.global || loading.vehicleOverview}
//               >
//                 {loading.global ? "Loading..." : "Submit"}
//               </button>
//             </div>

//             <div className="filter-section text-center">
//               <div className="filter-title">
//                 <span>🚛</span> Trip Summary
//               </div>
//               <div className="trip-cards-grid text-center">
//                 {loading.global ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : (
//                   tripCards.map((card, i) => (
//                     <div key={i} className="trip-stat-card">
//                       <div className="trip-stat-content">
//                         <div className="trip-stat-info">
//                           <div className="trip-stat-number">{card.value}</div>
//                           <div className="trip-stat-label">{card.label}</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             </div>

//             {/* Sidebar List: Trucksheet Overview (Global) */}
//             <div className="district-list-container">
//               <div className="filter-title">
//                 <span>🗺️</span> District Trucksheets{" "}
//                 <span className="district-count">
//                   ({truckSheetTotalDistricts})
//                 </span>
//               </div>
//               <div className="district-list-scroll">
//                 {loading.global ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : truckSheetDistricts.length > 0 ? (
//                   truckSheetDistricts.map((d, idx) => (
//                     <div key={idx} className="district-item">
//                       <div className="district-info">
//                         <div className="district-name">{d.district_name}</div>
//                         <div className="district-vehicles">
//                           {d.total_trucksheets ?? 0} sheets
//                         </div>
//                       </div>
//                       <div className="district-stats">
//                         <div className="district-stat online">
//                           <div className="district-number text-warning">
//                             {d.running ?? 0}
//                           </div>
//                           <div className="district-label">Run</div>
//                         </div>
//                         <div className="district-stat offline">
//                           <div className="district-number text-success">
//                             {d.completed ?? 0}
//                           </div>
//                           <div className="district-label">Done</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="no-data-message small">
//                     No trucksheet data found
//                   </div>
//                 )}
//               </div>
//             </div>
//             {/* Sidebar List: Vehicle Overview (Specific with Filter) */}
//             <div
//               className="district-list-container"
//               style={{ marginBottom: "20px" }}
//             >
//               <div className="filter-title">
//                 <span>🚘</span> District Vehicles{" "}
//                 <span className="district-count">
//                   ({vehicleTotalDistricts})
//                 </span>
//               </div>
//               <div className="district-list-scroll">
//                 {loading.vehicleOverview ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : vehicleDistrictData.length > 0 ? (
//                   vehicleDistrictData.map((d, idx) => (
//                     <div key={idx} className="district-item">
//                       <div className="district-info">
//                         <div className="district-name">{d.district_name}</div>
//                         <div
//                           className="district-vehicles"
//                           style={{ color: "#6b7280" }}
//                         >
//                           Total: {d.total_vehicles}
//                         </div>
//                       </div>
//                       <div className="district-stats">
//                         <div className="district-stat online">
//                           <div className="district-number text-success">
//                             {d.online ?? 0}
//                           </div>
//                           <div className="district-label">Online</div>
//                         </div>
//                         <div className="district-stat offline">
//                           <div className="district-number text-danger">
//                             {d.offline ?? 0}
//                           </div>
//                           <div className="district-label">Offline</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="no-data-message small">
//                     No vehicle data found
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//       <Footer />
//     </div>
//   );
// };

// export default Dashboard;
// !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
// !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
// --------------04/12/2025----------------------

import React, { useState, useEffect } from "react";
import { Pie, Bar, Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    ArcElement,
    BarElement,
    LineElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Tooltip,
    Legend,
    Filler,
} from "chart.js";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import "../styles/Dashboard.css";
import Footer from "../Components/Footer";
import api from "../Apicalling/api";

ChartJS.register(
    ArcElement,
    BarElement,
    LineElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Tooltip,
    Legend,
    Filler
);

function convertDateFormat(dateString) {
    if (!dateString || typeof dateString !== "string") {
        return null;
    }

    const parts = dateString.split("-");
    if (parts.length !== 3) {
        return null;
    }

    const [year, month, day] = parts;
    if (year.length !== 4 || month.length !== 2 || day.length !== 2) {
        return null;
    }

    // Optional: Validate if it's a valid date
    const date = new Date(year, month - 1, day);
    if (
        date.getFullYear() !== parseInt(year, 10) ||
        date.getMonth() + 1 !== parseInt(month, 10) ||
        date.getDate() !== parseInt(day, 10)
    ) {
        return null;
    }

    return `${day}-${month}-${year}`;
}

const Dashboard = () => {
    const navigate = useNavigate();
    const [vehicleDistrictChartOnly, setVehicleDistrictChartOnly] = useState(
        []
    );
    // -------------------------
    // State: Dates & Period
    // -------------------------
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [activePeriod, setActivePeriod] = useState("today");

    // -------------------------
    // State: Filters
    // -------------------------
    const [districtOptions, setDistrictOptions] = useState([]);
    const [selectedDistrict, setSelectedDistrict] = useState(null);

    // -------------------------
    // State: Data & Loading
    // -------------------------
    const [loading, setLoading] = useState({
        vehicleStats: false,
        global: false, // For Trip Summary, Trends, Trucksheet Data
        vehicleOverview: false, // Specific for Vehicle Status Overview section
    });

    // 1. Top Section: Real-time Vehicle Stats
    const [vehicleStats, setVehicleStats] = useState({
        total: 0,
        online: 0,
        offline: 0,
        moving: 0,
        parking: 0,
        trucksheetcount: 0,
    });

    // 2. Global Data (Trip Summary, Trend, Trucksheet List)
    const [truckSheetStats, setTruckSheetStats] = useState({
        total_trips: 0,
        running: 0,
        completed: 0,
        on_eta: 0,
        delayed: 0,
    });
    const [tripTrendData, setTripTrendData] = useState({
        labels: [],
        datasets: [],
    });
    const [truckSheetDistricts, setTruckSheetDistricts] = useState([]);
    const [truckSheetTotalDistricts, setTruckSheetTotalDistricts] = useState(0);

    // 3. Specific Section Data (Vehicle Overview - Affected by District Filter)
    const [vehicleDistrictData, setVehicleDistrictData] = useState([]);
    const [vehicleTotalDistricts, setVehicleTotalDistricts] = useState(0);

    // -------------------------
    // Helpers
    // -------------------------
    const formatDateForInput = (d) => {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}`;
    };

    const getToday = () => formatDateForInput(new Date());

    const getYesterday = () => {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        return formatDateForInput(d);
    };

    const getWeekFrom = () => {
        const d = new Date();
        d.setDate(d.getDate() - 6);
        return formatDateForInput(d);
    };

    const getMonthFrom = () => {
        const d = new Date();
        d.setDate(d.getDate() - 29);
        return formatDateForInput(d);
    };

    // -------------------------
    // Initial Load
    // -------------------------
    useEffect(() => {
        const today = getToday();
        setFromDate(today);
        setToDate(today);

        // 1. Fetch Static/Realtime Data
        fetchDistrictList();
        fetchVehicleStats();

        // 2. Fetch Dashboard Data (Both Global and Specific)
        fetchGlobalData(today, today);
        fetchVehicleOverviewData(today, today, null);

        // 3. Auto Refresh Realtime Stats
        const interval = setInterval(() => {
            fetchVehicleStats();
        }, 30000);

        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // -------------------------
    // API Calls
    // -------------------------

    // 1. Fetch District Dropdown List
    const fetchDistrictList = async () => {
        try {
            const response = await api.get("district/list");
            if (response.data) {
                const list = Array.isArray(response.data)
                    ? response.data
                    : response.data.data || [];
                const options = list.map((d) => ({
                    value: d.id,
                    label: d.name,
                }));
                setDistrictOptions(options);
            }
        } catch (err) {
            console.error("Error fetching districts:", err);
        }
    };
    // 2. Real-time Vehicle Stats
    const fetchVehicleStats = async () => {
        try {
            const response = await api.get("vehicle/dashboard");
            if (response.data && response.data.status === "success") {
                const d = response.data.data;
                setVehicleStats({
                    total: d.total_vehicles ?? 0,
                    online: d.online_vehicles ?? 0,
                    offline: d.offline_vehicles ?? 0,
                    moving: d.moving_vehicles ?? 0,
                    parking: d.parking_vehicles ?? 0,
                    trucksheetcount: d.trucksheet_count ?? 0,
                });
            }
        } catch (err) {
            console.error("fetchVehicleStats error:", err);
        }
    };

    // 3. GLOBAL DATA (Ignores District Filter)
    // Fetches: Trip Summary Cards, Weekly Trend, Trucksheet Sidebar/Chart
    const fetchGlobalData = async (startStr, endStr) => {
        setLoading((prev) => ({ ...prev, global: true }));

        const params = {
            from_date: `${startStr}T00:00:00`,
            to_date: `${endStr}T23:59:59`,
        };

        try {
            const [summaryRes, tsDistrictRes] = await Promise.all([
                api.get("vehicle/dashboard_trucksheets", { params }),
                api.get("vehicle/trucksheet_district_overview/", { params }),
            ]);

            // Process Trip Summary & Trend
            if (summaryRes.data?.status === "success") {
                const d = summaryRes.data.data || {};
                setTruckSheetStats({
                    total_trips: d.total_trips ?? 0,
                    running: d.running ?? 0,
                    completed: d.completed ?? 0,
                    on_eta: d.on_eta ?? 0,
                    delayed: d.delayed ?? 0,
                });

                const trend = d.weekly_trip_trend || {};
                setTripTrendData({
                    labels: trend.labels || [
                        "Mon",
                        "Tue",
                        "Wed",
                        "Thu",
                        "Fri",
                        "Sat",
                        "Sun",
                    ],
                    datasets: [
                        {
                            label: "Trips Completed",
                            data: trend.series?.completed || [
                                0, 0, 0, 0, 0, 0, 0,
                            ],
                            borderColor: "#3b82f6",
                            backgroundColor: "rgba(59, 130, 246, 0.1)",
                            fill: true,
                            tension: 0.4,
                        },
                    ],
                });
            }

            // Process Trucksheet Districts
            if (tsDistrictRes.data?.status === "success") {
                const d = tsDistrictRes.data.data || {};
                setTruckSheetDistricts(d.districts || []);
                setTruckSheetTotalDistricts(d.total_districts || 0);
            }
        } catch (err) {
            console.error("Error fetching global data:", err);
        } finally {
            setLoading((prev) => ({ ...prev, global: false }));
        }
    };

    // 4. SPECIFIC DATA (Uses District Filter)
    // Fetches: District Vehicle Overview Chart & Vehicle Sidebar List
    const fetchVehicleOverviewData = async (startStr, endStr, districtId) => {
        // Always show loading in both sidebar and chart
        // setLoading((prev) => ({ ...prev, vehicleOverview: true }));

        const params = {
            from_date: `${startStr}T00:00:00`,
            to_date: `${endStr}T23:59:59`,
        };

        try {
            const response = await api.get(
                "vehicle/district_vehicles_overview",
                {
                    params,
                }
            );

            if (response.data?.status === "success") {
                const d = response.data.data || {};
                const allDistricts = d.districts || [];

                // 1. Sidebar → Always full list
                setVehicleDistrictData(allDistricts);
                setVehicleTotalDistricts(d.total_districts || 0);

                // 2. Chart → Filtered or full
                if (districtId) {
                    const filtered = allDistricts.filter(
                        (item) => item.district_id === districtId
                    );
                    setVehicleDistrictChartOnly(
                        filtered.length > 0 ? filtered : allDistricts
                    );
                } else {
                    setVehicleDistrictChartOnly(allDistricts);
                }
            }
        } catch (err) {
            console.error("Error fetching vehicle overview:", err);
            // Optional: show error state
        } finally {
            // This will ALWAYS run → loading spinner disappears reliably
            setLoading((prev) => ({ ...prev, vehicleOverview: false }));
        }
    };

    // -------------------------
    // Handlers
    // -------------------------

    // Date/Period Change: Resets data for ALL sections
    const handlePeriodChange = (period) => {
        setActivePeriod(period);
        let fd = "",
            td = getToday();

        if (period === "today") {
            fd = getToday();
            td = getToday();
        } else if (period === "yesterday") {
            fd = getYesterday();
            td = getYesterday();
        } else if (period === "week") {
            fd = getWeekFrom();
            td = getToday();
        } else if (period === "month") {
            fd = getMonthFrom();
            td = getToday();
        }

        setFromDate(fd);
        setToDate(td);
    };

    // Submit Button: Fetches ALL sections based on dates + current district selection
    const handleSubmit = () => {
        if (fromDate && toDate) {
            fetchGlobalData(fromDate, toDate);
            fetchVehicleOverviewData(fromDate, toDate, selectedDistrict?.value);
        } else {
            alert("Please select dates");
        }
    };

    // District Change: Updates ONLY the Vehicle Overview Section
    const handleDistrictChange = (option) => {
        setSelectedDistrict(option);
        if (fromDate && toDate) {
            fetchVehicleOverviewData(fromDate, toDate, option?.value);
        }
    };

    // Navigation to Trips with filters
    const navigateToTrips = (filterType) => {
        let url = `/trips?fromDate=${fromDate}&toDate=${toDate}`;
        switch (filterType) {
            case "running":
                url += "&status=running";
                break;
            case "completed":
                url += "&status=completed";
                break;
            case "on_eta":
                url += "&reached_time=eta";
                break;
            case "delayed":
                url += "&status=completed&reached_time=delayed";
                break;
            // For total_trips, no additional filter
            default:
                break;
        }
        navigate(url);
    };

    // Navigation to Vehicles with filters
    const navigateToVehicles = (code, onlineStatus) => {
        let url = `/vehicles?fromDate=${fromDate}&toDate=${toDate}&districtId=${code}`;
        if (onlineStatus) {
            url += `&online_status=${onlineStatus}`;
        }
        navigate(url);
    };

    // Navigation to Vehicles with filters
    const navigateToTripPage = (districtId, status) => {
        let url = `/trips?fromDate=${fromDate}&toDate=${toDate}&districtId=${districtId}`;
        if (status) {
            url += `&status=${status}`;
        }
        navigate(url);
    };

    // -------------------------
    // Styles & Charts
    // -------------------------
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

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom",
                labels: { usePointStyle: true, padding: 20 },
            },
            tooltip: {
                backgroundColor: "rgba(255,255,255,0.95)",
                titleColor: "#111827",
                bodyColor: "#6b7280",
                borderColor: "#e5e7eb",
                borderWidth: 1,
                cornerRadius: 8,
                displayColors: true,
            },
        },
        scales: {
            x: { grid: { display: false } },
            y: { grid: { color: "#f3f4f6" } },
        },
    };

    // Chart Data Constructions
    const vehicleStatusData = {
        labels: ["Total", "Online", "Offline"],
        datasets: [
            {
                data: [
                    vehicleStats.total,
                    vehicleStats.online,
                    vehicleStats.offline,
                    // vehicleStats.trucksheetcount,
                ],
                backgroundColor: ["#0059ceff", "#16a34a", "#dc2626"],
                borderWidth: 0,
            },
        ],
    };

    const districtChartData = {
        labels: truckSheetDistricts.map((d) => d.district_name),
        datasets: [
            {
                label: "Total Trucksheets",
                data: truckSheetDistricts.map((d) => d.total_trucksheets ?? 0),
                backgroundColor: "#3b82f6",
                borderRadius: 6,
            },
        ],
    };

    const vehicleDistrictChartData = {
        labels: vehicleDistrictChartOnly.map((d) => d.district_name),
        datasets: [
            {
                label: "Online",
                data: vehicleDistrictChartOnly.map((d) => d.online ?? 0),
                backgroundColor: "#16a34a",
            },
            {
                label: "Offline",
                data: vehicleDistrictChartOnly.map((d) => d.offline ?? 0),
                backgroundColor: "#dc2626",
            },
            {
                label: "Total Vehicles",
                data: vehicleDistrictChartOnly.map(
                    (d) => d.total_vehicles ?? 0
                ),
                backgroundColor: "#2663dc",
            },
        ],
    };

    const vehicleCards = [
        {
            key: "total",
            label: "Total Vehicles",
            value: vehicleStats.total,
            icon: "🚗",
            type: "total",
        },
        {
            key: "online",
            label: "Online",
            value: vehicleStats.online,
            icon: "🟢",
            type: "online",
        },
        {
            key: "offline",
            label: "Offline",
            value: vehicleStats.offline,
            icon: "🔴",
            type: "offline",
        },
        {
            key: "trucksheetcount",
            label: "Truckchit's",
            value: vehicleStats.trucksheetcount,
            icon: "📋",
            type: "trucksheetcount",
        },
    ];

    const tripCards = [
        {
            key: "total_trips",
            label: "Total Trips",
            value: truckSheetStats.total_trips,

            filterType: null,
        },
        {
            key: "running",
            label: "Running",
            value: truckSheetStats.running,

            filterType: "running",
        },
        {
            key: "completed",
            label: "Completed",
            value: truckSheetStats.completed,

            filterType: "completed",
        },
        {
            key: "on_eta",
            label: "On ETA",
            value: truckSheetStats.on_eta,

            filterType: "on_eta",
        },
        {
            key: "delayed",
            label: "Delayed",
            value: truckSheetStats.delayed,

            filterType: "delayed",
        },
    ];

    // -------------------------
    // Render
    // -------------------------
    return (
        <div className="dashboard-container pb-5">
            <div className="dashboard-header">
                <div className="header-content">
                    <div className="header-title">
                        <h1>Vehicle Dashboard</h1>
                        <p className="typing-text">
                            Real-time monitoring and analytics
                        </p>
                    </div>
                    <div className="header-actions">
                        <div className="date-display">
                            {new Date().toLocaleDateString("en-US", {
                                weekday: "long",
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <div className="dashboard-content mb-10">
                {/* Top Cards */}
                <div className="quick-stats">
                    {vehicleCards.map((card) => (
                        <div
                            key={card.key}
                            className={`stat-card ${card.type}`}
                            onClick={() => {
                                if (card.key === "total") navigate("/vehicles");
                                else if (
                                    card.key === "online" ||
                                    card.key === "offline"
                                )
                                    navigate(`/monitoring?status=${card.key}`);
                                else if (card.key === "trucksheetcount")
                                    navigate("/trips?showAll=true");
                            }}
                            style={{ cursor: "pointer" }}
                        >
                            <div className="stat-content">
                                <div className="stat-icon">{card.icon}</div>
                                <div className="stat-info">
                                    <div className="stat-number">
                                        {card.value}
                                    </div>
                                    <div className="stat-label">
                                        {card.label}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="dashboard-grid">
                    <div className="charts-section">
                        {/* 1. Vehicle Pie Chart */}
                        <div className="chart-container">
                            <div className="chart-header">
                                <div className="chart-title">
                                    Vehicle Status Distribution
                                </div>
                            </div>
                            <div className="chart-wrapper">
                                <Pie
                                    data={vehicleStatusData}
                                    options={commonOptions}
                                />
                            </div>
                        </div>

                        {/* 2. Weekly Trend Line Chart */}
                        <div className="chart-container">
                            <div className="chart-header">
                                <div className="chart-title">
                                    Weekly Trip Trend
                                </div>
                            </div>
                            <div className="chart-wrapper">
                                {loading.global ? (
                                    <div className="text-center">
                                        <div
                                            className="spinner-border text-primary"
                                            role="status"
                                        />
                                    </div>
                                ) : (
                                    <Line
                                        data={tripTrendData}
                                        options={commonOptions}
                                    />
                                )}
                            </div>
                        </div>

                        {/* 3. District Trip Summary (Global) */}
                        <div className="chart-container">
                            <div className="chart-header">
                                <div className="chart-title">
                                    District-wise Trip Summary
                                </div>
                                <div className="section-subtitle badge bg-success text-white rounded-pill">
                                    {convertDateFormat(fromDate)} -{" "}
                                    {convertDateFormat(toDate)}
                                </div>
                            </div>
                            <div className="chart-wrapper">
                                {loading.global ? (
                                    <div className="text-center p-5">
                                        Loading data...
                                    </div>
                                ) : (
                                    <Bar
                                        data={districtChartData}
                                        options={commonOptions}
                                    />
                                )}
                            </div>
                        </div>

                        {/* 4. District Vehicle Overview (Specific with Filter) */}

                        <div className="row d-flex justify-content-center">
                            <div className="col-sm-4">
                                <label htmlFor="" className="fs-12">
                                    Select District{" "}
                                </label>
                                <div className="district-select-wrapper">
                                    <Select
                                        options={districtOptions}
                                        value={selectedDistrict}
                                        onChange={handleDistrictChange}
                                        placeholder="Filter by District"
                                        isClearable
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        styles={customSelectStyles}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="chart-container">
                            <div className="chart-header">
                                <div className="chart-title">
                                    District Vehicle Status Overview
                                </div>
                                <div className="section-subtitle badge bg-success text-white rounded-pill">
                                    {convertDateFormat(fromDate)} -{" "}
                                    {convertDateFormat(toDate)}
                                </div>
                            </div>
                            {/* Dropdown Filter (Affects only this section) */}

                            <div className="chart-wrapper">
                                {loading.vehicleOverview ? (
                                    <div className="text-center p-5">
                                        Loading data...
                                    </div>
                                ) : (
                                    <Bar
                                        data={vehicleDistrictChartData}
                                        options={commonOptions}
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="sidebar">
                        <div className="filter-section">
                            <div className="filter-title">
                                <span>📊</span> Search Filter
                            </div>
                            <div className="period-tabs">
                                {["today", "yesterday", "week", "month"].map(
                                    (p) => (
                                        <button
                                            key={p}
                                            className={`period-tab ${
                                                activePeriod === p
                                                    ? "active"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                handlePeriodChange(p)
                                            }
                                        >
                                            {p.charAt(0).toUpperCase() +
                                                p.slice(1)}
                                        </button>
                                    )
                                )}
                            </div>
                            <div className="date-inputs">
                                <div className="date-group">
                                    <label>From Date</label>
                                    <input
                                        type="date"
                                        className="date-input"
                                        value={fromDate}
                                        max={toDate}
                                        onChange={(e) => {
                                            setFromDate(e.target.value);
                                            setActivePeriod("");
                                        }}
                                    />
                                </div>
                                <div className="date-group">
                                    <label>To Date</label>
                                    <input
                                        type="date"
                                        className="date-input"
                                        value={toDate}
                                        min={fromDate}
                                        max={getToday()}
                                        onChange={(e) => {
                                            setToDate(e.target.value);
                                            setActivePeriod("");
                                        }}
                                    />
                                </div>
                            </div>
                            <button
                                className="apply-btn"
                                onClick={handleSubmit}
                                disabled={
                                    loading.global || loading.vehicleOverview
                                }
                            >
                                {loading.global ? "Loading..." : "Submit"}
                            </button>
                        </div>

                        <div className="filter-section text-center">
                            <div className="filter-title">
                                <span>🚛</span> Trip Summary
                            </div>
                            <div className="trip-cards-grid text-center">
                                {loading.global ? (
                                    <div className="text-center">
                                        <div
                                            className="spinner-border text-primary"
                                            role="status"
                                        />
                                    </div>
                                ) : (
                                    tripCards.map((card, i) => (
                                        <div
                                            key={i}
                                            className="trip-stat-card"
                                            onClick={() =>
                                                navigateToTrips(card.filterType)
                                            }
                                            style={{ cursor: "pointer" }}
                                        >
                                            <div className="trip-stat-content">
                                                <div className="trip-stat-info">
                                                    <div className="trip-stat-number">
                                                        {card.value}
                                                    </div>
                                                    <div className="trip-stat-label">
                                                        {card.label}
                                                    </div>
                                                </div>
                                                <div className="trip-icon">
                                                    {card.icon}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Sidebar List: Trucksheet Overview (Global) */}
                        <div className="district-list-container">
                            <div className="filter-title">
                                <span>🗺️</span> District Trucksheets{" "}
                                <span className="district-count">
                                    ({truckSheetTotalDistricts})
                                </span>
                            </div>
                            <div className="district-list-scroll">
                                {loading.global ? (
                                    <div className="text-center">
                                        <div
                                            className="spinner-border text-primary"
                                            role="status"
                                        />
                                    </div>
                                ) : truckSheetDistricts.length > 0 ? (
                                    truckSheetDistricts.map((d, idx) => (
                                        <div
                                            key={idx}
                                            className="district-item"
                                        >
                                            <div className="district-info">
                                                <div className="district-name">
                                                    {d.district_name}
                                                </div>
                                                <div className="district-vehicles">
                                                    {d.total_trucksheets ?? 0}{" "}
                                                    sheets
                                                </div>
                                            </div>
                                            <div className="district-stats">
                                                <div
                                                    className="district-stat online"
                                                    style={{
                                                        cursor: "pointer",
                                                    }}
                                                    onClick={() =>
                                                        navigateToTripPage(
                                                            d.district_code,
                                                            "running"
                                                        )
                                                    }
                                                >
                                                    <div className="district-number text-warning">
                                                        {d.running ?? 0}
                                                    </div>
                                                    <div className="district-label">
                                                        Running
                                                    </div>
                                                </div>
                                                <div
                                                    className="district-stat offline"
                                                    style={{
                                                        cursor: "pointer",
                                                    }}
                                                    onClick={() =>
                                                        navigateToTripPage(
                                                            d.district_code,
                                                            "completed"
                                                        )
                                                    }
                                                >
                                                    <div className="district-number text-success">
                                                        {d.completed ?? 0}
                                                    </div>
                                                    <div className="district-label">
                                                        Completed
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-data-message small">
                                        No trucksheet data found
                                    </div>
                                )}
                            </div>
                        </div>
                        {/* Sidebar List: Vehicle Overview (Specific with Filter) */}
                        <div
                            className="district-list-container"
                            style={{ marginBottom: "20px" }}
                        >
                            <div className="filter-title">
                                <span>🚘</span> District Vehicles{" "}
                                <span className="district-count">
                                    ({vehicleTotalDistricts})
                                </span>
                            </div>
                            <div className="district-list-scroll">
                                {loading.vehicleOverview ? (
                                    <div className="text-center">
                                        <div
                                            className="spinner-border text-primary"
                                            role="status"
                                        />
                                    </div>
                                ) : vehicleDistrictData.length > 0 ? (
                                    vehicleDistrictData.map((d, idx) => (
                                        <div
                                            key={idx}
                                            className="district-item"
                                        >
                                            <div className="district-info">
                                                <div className="district-name">
                                                    {d.district_name}
                                                </div>
                                                <div
                                                    className="district-vehicles"
                                                    style={{ color: "#6b7280" }}
                                                >
                                                    Total: {d.total_vehicles}
                                                </div>
                                            </div>
                                            <div className="district-stats">
                                                <div
                                                    className="district-stat online"
                                                    style={{
                                                        cursor: "pointer",
                                                    }}
                                                    onClick={() =>
                                                        navigateToVehicles(
                                                            d.district_code,
                                                            "online"
                                                        )
                                                    }
                                                >
                                                    <div className="district-number text-success">
                                                        {d.online ?? 0}
                                                    </div>
                                                    <div className="district-label">
                                                        Online
                                                    </div>
                                                </div>
                                                <div
                                                    className="district-stat offline"
                                                    style={{
                                                        cursor: "pointer",
                                                    }}
                                                    onClick={() =>
                                                        navigateToVehicles(
                                                            d.district_code,
                                                            "offline"
                                                        )
                                                    }
                                                >
                                                    <div className="district-number text-danger">
                                                        {d.offline ?? 0}
                                                    </div>
                                                    <div className="district-label">
                                                        Offline
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-data-message small">
                                        No vehicle data found
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Dashboard;
