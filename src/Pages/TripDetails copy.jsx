



import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import Select from "react-select";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import api from "../Apicalling/api";
import LoaderGif from "../assets/images/loading.gif";
import autoTable from "jspdf-autotable";
import jsPDF from "jspdf";
import Footer from "../Components/Footer";
import "../styles/Tripdetails.css";

// Helper functions (assuming they are correct as provided)
const getTodayDateString = () => new Date().toISOString().split("T")[0];
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  } catch (error) {
    return "N/A";
  }
};
const createUniqueOptions = (data, key) => {
  if (!Array.isArray(data)) return [];
  return [
    ...new Map(
      data
        .filter((item) => item[key] != null)
        .map((item) => [item[key], { value: item[key], label: item[key] }])
    ).values(),
  ];
};

const TripDetails = () => {
  const navigate = useNavigate(); // Initialize useNavigate hook

  // === State for Filters ===
  const [fromDate, setFromDate] = useState(getTodayDateString());
  const [toDate, setToDate] = useState(getTodayDateString());
  const [selectedTruckSheet, setSelectedTruckSheet] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // === State for API Data ===
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // === State for Dropdown Options ===
  const [truckSheetOptions, setTruckSheetOptions] = useState([]);
  const [vehicleOptions, setVehicleOptions] = useState([]);
  const [sourceOptions, setSourceOptions] = useState([]);
  const [destinationOptions, setDestinationOptions] = useState([]);

  // === State for Pagination ===
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  // --- API Calls ---
  const fetchFilteredTruckSheets = useCallback(async (filters) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.challanNo)
        params.append("challanNo", filters.challanNo);
      if (filters.vehicleNo) params.append("vehicleNo", filters.vehicleNo);
      if (filters.sourceId) params.append("sourceId", filters.sourceId);
      if (filters.destinationId)
        params.append("destinationId", filters.destinationId);
      if (filters.fromDate)
        params.append("fromdate", `${filters.fromDate}T00:00:00`);
      if (filters.toDate) params.append("todate", `${filters.toDate}T23:59:59`);

      const response = await api.get(`/trucksheet/list?${params.toString()}`);
      if (
        response.data?.status === "success" &&
        Array.isArray(response.data.data)
      ) {
        setSheets(response.data.data);
      } else {
        throw new Error(response.data.message || "Invalid response format.");
      }
    } catch (e) {
      console.error("Error fetching truck sheet data:", e);
      setError(e.message || "Failed to fetch data.");
      setSheets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchInitialDataForDropdowns = useCallback(async () => {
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
        setDestinationOptions(createUniqueOptions(allData, "destinationId"));
      }
    } catch (e) {
      console.error("Failed to populate dropdowns:", e);
    }
  }, []);

  useEffect(() => {
    fetchFilteredTruckSheets({
      fromDate: getTodayDateString(),
      toDate: getTodayDateString(),
    });
    fetchInitialDataForDropdowns();
  }, [fetchFilteredTruckSheets, fetchInitialDataForDropdowns]);

  // --- Event Handlers ---
  const handleViewRoute = (challanNo) => {
    if (!challanNo) {
      console.error("No Truck Sheet Number provided.");
      return;
    }
    // Navigate to the TripReport page with the challanNo in state
    navigate("/tripreport", { state: { challanNo } });
  };

  const handleSubmitClick = () => {
    setPage(1);
    setSearchTerm("");
    fetchFilteredTruckSheets({
      fromDate,
      toDate,
      challanNo: selectedTruckSheet,
      vehicleNo: selectedVehicle,
      sourceId: selectedSource,
      destinationId: selectedDestination,
    });
  };

    const handleResetClick = () => {
    setFromDate(getTodayDateString());
    setToDate(getTodayDateString());
    setSelectedTruckSheet(null);
    setSelectedVehicle(null);
    setSelectedSource(null);
    setSelectedDestination(null);
    setSearchTerm(""); // Also reset search term
    setPage(1);
    fetchFilteredTruckSheets({
      fromDate: getTodayDateString(),
      toDate: getTodayDateString(),
    });
  };
  const toggleSidebar = () => {
    setIsSidebarVisible(!isSidebarVisible);
    setMapKey((prev) => prev + 1);
  };
  // 

  // --- Memoized Values ---
  const searchedSheets = useMemo(() => {
    if (!searchTerm.trim()) return sheets;
    const lowercasedTerm = searchTerm.toLowerCase();
    return sheets.filter((sheet) =>
      Object.values(sheet).some((value) =>
        String(value).toLowerCase().includes(lowercasedTerm)
      )
    );
  }, [sheets, searchTerm]);

  const paginatedSheets = useMemo(() => {
    const startIndex = (page - 1) * limit;
    return searchedSheets.slice(startIndex, startIndex + limit);
  }, [searchedSheets, page, limit]);

  const totalItems = searchedSheets.length;
  const totalPages = Math.ceil(totalItems / limit);
  const startItem = totalItems > 0 ? (page - 1) * limit + 1 : 0;
  const endItem = Math.min(page * limit, totalItems);

     const customStyles = {
    control: (p) => ({
      ...p,
      minHeight: 28,
      height: 28,
      fontSize: 12,
    }),
    valueContainer: (p) => ({
      ...p,
      height: 28,
      padding: "0 6px",
    }),
    input: (p) => ({
      ...p,
      margin: 0,
      fontSize: 12,
    }),
    indicatorsContainer: (p) => ({
      ...p,
      height: 28,
    }),
    dropdownIndicator: (p) => ({
      ...p,
      padding: 3,
    }),
    option: (p) => ({
      ...p,
      fontSize: 12,
      padding: "4px 8px", // reduced vertical padding
      lineHeight: "16px", // tighter line spacing
    }),
    menu: (p) => ({
      ...p,
      zIndex: 9999,
      paddingTop: 0,
      paddingBottom: 0,
    }),
    menuList: (p) => ({
      ...p,
      maxHeight: 120, // optional: limit menu height
      paddingTop: 0,
      paddingBottom: 0,
    }),
  };

  const handleExportExcel = () => {
    const dataToExport = searchedSheets.map((sheet, index) => ({
      "S.No": index + 1,
      "Truck Sheet No": sheet.challanNo,
      "Vehicle No": sheet.vehicleNo,
      "Source ID": sheet.sourceId,
      "Destination ID": sheet.destinationId,
      Item: sheet.item,
      Quantity: sheet.qty,
      "Driver Name": sheet.driverName,
      "Driver No": sheet.driverNo,
      "Created At": formatDate(sheet.created_at), // MODIFIED: Using formatDate
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "TruckSheets");
    saveAs(
      new Blob([XLSX.write(workbook, { bookType: "xlsx", type: "array" })]),
      `TruckSheets_${getTodayDateString()}.xlsx`
    );
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "a4",
    });
    doc.setFontSize(16);
    doc.text("Truck Sheet Details Report", 40, 40);
    const headers = [
      [
        "S.No",
        "Truck Sheet No",
        "Vehicle No",
        "Source ID",
        "Dest ID",
        "Item",
        "Qty",
        "Driver Name",
        "Driver No",
        "Created At",
      ],
    ];
    const rows = searchedSheets.map((sheet, index) => [
      index + 1,
      sheet.challanNo,
      sheet.vehicleNo,
      sheet.sourceId,
      sheet.destinationId,
      sheet.item,
      sheet.qty,
      sheet.driverName,
      sheet.driverNo,
      formatDate(sheet.created_at), // MODIFIED: Using formatDate
    ]);
    autoTable(doc, {
      head: headers,
      body: rows,
      startY: 60,
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [0, 169, 56] },
      columnStyles: { 9: { cellWidth: 90 } },
    });
    doc.save(`TruckSheets_${getTodayDateString()}.pdf`);
  };

  return (
    <div className="dashboard-container mb-5">
      <div className=" p-3 mb-5">
        {/* Filter Section remains the same */}
        <div className="row mb-3 g-2 align-items-center justify-content-start p-3 border rounded bg-light">
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">From Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">To Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Truck Sheet No</label>
            <Select
              options={truckSheetOptions}
              value={truckSheetOptions.find(
                (o) => o.value === selectedTruckSheet
              )}
              onChange={(opt) => setSelectedTruckSheet(opt?.value ?? null)}
              isClearable
              isSearchable
              placeholder="All"
              styles={customStyles}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Vehicle No</label>
            <Select
              options={vehicleOptions}
              value={vehicleOptions.find((o) => o.value === selectedVehicle)}
              onChange={(opt) => setSelectedVehicle(opt?.value ?? null)}
              isClearable
              isSearchable
              placeholder="All"
              styles={customStyles}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Source ID</label>
            <Select
              options={sourceOptions}
              value={sourceOptions.find((o) => o.value === selectedSource)}
              onChange={(opt) => setSelectedSource(opt?.value ?? null)}
              isClearable
              isSearchable
              placeholder="All"
              styles={customStyles}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Destination ID</label>
            <Select
              options={destinationOptions}
              value={destinationOptions.find(
                (o) => o.value === selectedDestination
              )}
              onChange={(opt) => setSelectedDestination(opt?.value ?? null)}
              isClearable
              isSearchable
              placeholder="All"
              styles={customStyles}
            />
          </div>
          <div className="col-md-1 d-flex gap-1 align-items-end mt-4">
            <button
              className="btn btn-primary btn-sm w-100"
              onClick={handleSubmitClick}
              disabled={loading}
            >
              {loading ? "Searching..." : "Submit"}
            </button>
          </div>
        </div>
        <div className="row g-2 mb-3 p-3 bg-light rounded border mb-10">
          {/* Export and Search Section remains the same */}
            <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex gap-2">
              <button
                onClick={handleExportExcel}
                className="btn btn-success btn-sm me-2"
                disabled={loading || searchedSheets.length === 0}
              >
                <i className="bx bxs-spreadsheet me-1"></i> Excel
              </button>
              <button
                onClick={handleExportPDF}
                className="btn btn-danger btn-sm"
                disabled={loading || searchedSheets.length === 0}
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

          {/* Table Section */}
          <div className="card1">
            <div className="table-responsive">
              <table className="table table-bordered table-striped table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>S.No</th>
                    <th>Truck Sheet No</th>
                    <th>Vehicle No</th>
                    <th>Source ID</th>
                    <th>Destination ID</th>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Driver Name</th>
                    <th>Driver No</th>
                    <th>Created At</th>
                    <th>Route</th> {/* NEW COLUMN */}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="11" className="text-center py-4">
                        <img
                          src={LoaderGif}
                          alt="Loading..."
                          style={{ height: "40px" }}
                        />
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan="11" className="text-center py-4 text-danger">
                        Error: {error}
                      </td>
                    </tr>
                  ) : paginatedSheets.length > 0 ? (
                    paginatedSheets.map((sheet, index) => (
                      <tr key={sheet.id || index}>
                        <td>{(page - 1) * limit + index + 1}</td>
                        <td>{sheet.challanNo || "N/A"}</td>
                        <td>{sheet.vehicleNo || "N/A"}</td>
                        <td>{sheet.sourceId || "N/A"}</td>
                        <td>{sheet.destinationId || "N/A"}</td>
                        <td>{sheet.item || "N/A"}</td>
                        <td>{sheet.qty || "N/A"}</td>
                        <td>{sheet.driverName || "N/A"}</td>
                        <td>{sheet.driverNo || "N/A"}</td>
                        <td>{formatDate(sheet.created_at)}</td>
                        <td>
                          {" "}
                          {/* NEW CELL */}
                          <button
                            className="btn btn-sm btn-outline-primary"
                            title="View Route"
                            onClick={() => handleViewRoute(sheet.challanNo)}
                          >
                            <i className="bx bx-map-alt"></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="11" className="text-center py-4">
                        No records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

           {!loading && totalItems > 0 && (
            <div className="d-flex justify-content-between align-items-center">
              <div className="text-muted fs-13">
                Showing {startItem} to {endItem} of {totalItems} entries
              </div>
              {/* This block now renders even for a single page */}
              <div className="d-flex justify-content-center">
                <div className="btn-group" role="group">
                  <button
                    className="btn btn-outline-primary btn-sm"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>
                  {[1, 2].map(
                    (pno) =>
                      pno <= totalPages && (
                        <button
                          key={pno}
                          className={`btn btn-sm ${
                            pno === page ? "btn-primary" : "btn-outline-primary"
                          }`}
                          onClick={() => setPage(pno)}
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
                  {totalPages > 4 && page > 2 && page < totalPages - 1 && (
                    <button
                      className={`btn btn-sm btn-primary`}
                      onClick={() => setPage(page)}
                    >
                      {page}
                    </button>
                  )}
                  {totalPages > 4 && page < totalPages - 2 && (
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      disabled
                    >
                      ...
                    </button>
                  )}
                  {[totalPages - 1, totalPages].map(
                    (pno) =>
                      pno > 2 &&
                      pno <= totalPages && (
                        <button
                          key={pno}
                          className={`btn btn-sm ${
                            pno === page ? "btn-primary" : "btn-outline-primary"
                          }`}
                          onClick={() => setPage(pno)}
                        >
                          {pno}
                        </button>
                      )
                  )}
                  <button
                    className="btn btn-outline-primary btn-sm"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default TripDetails;
