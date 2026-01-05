import React, { useState, useEffect, useMemo, useCallback } from "react";
import Select from "react-select"; // For advanced dropdowns
import { CSVLink } from "react-csv"; // For CSV export
import * as XLSX from "xlsx"; // For Excel export
import { saveAs } from "file-saver"; // For saving the Excel file
import jsPDF from "jspdf"; // For PDF export
import "jspdf-autotable"; // For PDF table generation
import "../styles/Tripdetails.css"; // Assuming this CSS file exists
import { API_BASE_URL } from "../Apicalling/api"; // Corrected import name based on previous assumption
import MapModal from "./MapModal"; // We will create this component

// Helper function to get today's date in YYYY-MM-DD format
const getTodayDateString = () => {
  return new Date().toISOString().split("T")[0];
};

// Helper function to calculate date ranges
const getDateRange = (type) => {
  const today = new Date();
  let fromDate = new Date();
  let toDate = new Date();

  switch (type) {
    case "today":
      fromDate = today;
      toDate = today;
      break;
    case "yesterday":
      fromDate.setDate(today.getDate() - 1);
      toDate.setDate(today.getDate() - 1);
      break;
    case "lastWeek":
      fromDate.setDate(today.getDate() - 6);
      break;
    case "lastMonth":
      fromDate.setMonth(today.getMonth() - 1);
      break;
    case "custom":
    default:
      // These will be controlled by state variables when custom is selected
      break;
  }
  return {
    fromDate: fromDate.toISOString().split("T")[0],
    toDate: toDate.toISOString().split("T")[0],
  };
};

const MovementToGodown = () => {
  // State for filters
  const [fromDate, setFromDate] = useState(getTodayDateString());
  const [toDate, setToDate] = useState(getTodayDateString());
  const [dateRangeType, setDateRangeType] = useState("today"); // New: today, yesterday, lastWeek, lastMonth, custom

  const [selectedTripId, setSelectedTripId] = useState(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null); // New filter
  const [selectedOem, setSelectedOem] = useState(null); // New filter
  const [selectedSource, setSelectedSource] = useState(null); // New filter
  const [selectedDestination, setSelectedDestination] = useState(null); // New filter

  // State for API data
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [noDataMessage, setNoDataMessage] = useState(""); // For custom "No data found"

  // State for dropdown options
  const [tripIdOptions, setTripIdOptions] = useState([]);
  const [vehicleOptions, setVehicleOptions] = useState([]);
  const [districtOptions, setDistrictOptions] = useState([]); // New options
  const [oemOptions, setOemOptions] = useState([]); // New options
  const [sourceOptions, setSourceOptions] = useState([]); // New options
  const [destinationOptions, setDestinationOptions] = useState([]); // New options

  // State for pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(10); // Items per page
  const [hasNextPage, setHasNextPage] = useState(false);

  // State for Map Modal
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [selectedTripForTracking, setSelectedTripForTracking] = useState(null);

  // --- API Fetching Functions for Dropdowns ---
  const fetchOptions = useCallback(
    async (endpoint, keyField, labelField, setStateFunc) => {
      try {
        // Corrected API_BASE_URL to API_BASE_URL based on previous file
        const response = await fetch(`${API_BASE_URL}/${endpoint}`);
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        if (data.status === 200 && Array.isArray(data.data)) {
          const formattedOptions = data.data.map((item) => ({
            value: item[keyField],
            label: item[labelField],
          }));
          setStateFunc(formattedOptions);
        } else {
          console.warn(`No data or invalid format for ${endpoint}:`, data);
        }
      } catch (e) {
        console.error(`Error fetching ${endpoint}:`, e);
        // Optionally set an error state for dropdowns if needed
      }
    },
    []
  );

  // Function to fetch trip data from the API
  const fetchTrips = useCallback(
    async (currentPage = 1, filters = {}, shouldPopulateDropdowns = true) => {
      setLoading(true);
      setError(null);
      setNoDataMessage(""); // Clear previous messages

      // Use current state values if not overridden by filters
      const currentFilters = {
        tripId: filters.tripId !== undefined ? filters.tripId : selectedTripId?.value || "",
        vehicleId: filters.vehicleId !== undefined ? filters.vehicleId : selectedVehicleId?.value || "",
        district: filters.district !== undefined ? filters.district : selectedDistrict?.value || "",
        oem: filters.oem !== undefined ? filters.oem : selectedOem?.value || "",
        source: filters.source !== undefined ? filters.source : selectedSource?.label || "", // Use label for source/destination if stored as string
        destination: filters.destination !== undefined ? filters.destination : selectedDestination?.label || "",
        fromDate: filters.fromDate !== undefined ? filters.fromDate : fromDate,
        toDate: filters.toDate !== undefined ? filters.toDate : toDate,
      };

      const payload = {
        trip_id: currentFilters.tripId,
        vehicle_id: currentFilters.vehicleId,
        district_id: currentFilters.district, // Assuming API expects district_id
        oem_id: currentFilters.oem, // Assuming API expects oem_id
        source_name: currentFilters.source, // Changed to source_name as dropdown uses label
        destination_name: currentFilters.destination, // Changed to destination_name
        status: "", // Keep as is
        from_date: currentFilters.fromDate
          ? `${currentFilters.fromDate} 00:00:00`
          : "",
        to_date: currentFilters.toDate
          ? `${currentFilters.toDate} 23:59:59`
          : "",
        page: currentPage,
        limit: limit,
      };

      try {
        const response = await fetch(`${API_BASE_URL}/Trips`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok || data.status !== 200) {
          const errorMessage =
            data.message || `No data found for the selected criteria.`;
          setError(errorMessage);
          setNoDataMessage(errorMessage);
          setTrips([]);
          setHasNextPage(false);
        } else {
          const fetchedData = data.data || [];
          setTrips(fetchedData);
          setPage(currentPage);
          setHasNextPage(fetchedData.length === limit);
          setError(null);

          if (fetchedData.length === 0) {
            setNoDataMessage("No trips found for the selected criteria.");
          }

          // Only populate trip ID, source, and destination dropdowns if requested (e.g., on initial load or reset)
          if (shouldPopulateDropdowns && currentPage === 1) {
            const uniqueTripIds = [
              ...new Set(fetchedData.map((t) => t.id).filter(Boolean)),
            ];
            setTripIdOptions(uniqueTripIds.map((id) => ({ value: id, label: id })));

            const uniqueSources = [
              ...new Set(fetchedData.map((t) => t.sources_name).filter(Boolean)),
            ];
            setSourceOptions(uniqueSources.map((s) => ({ value: s, label: s })));

            const uniqueDestinations = [
              ...new Set(fetchedData.map((t) => t.destinations_name).filter(Boolean)),
            ];
            setDestinationOptions(uniqueDestinations.map((d) => ({ value: d, label: d })));
          }
        }
      } catch (e) {
        console.error("Error fetching trip data:", e);
        setError(e.message || "An unexpected error occurred.");
        setNoDataMessage(e.message || "An unexpected error occurred.");
        setTrips([]);
        setHasNextPage(false); // Ensure hasNextPage is false on error
      } finally {
        setLoading(false);
      }
    },
    [
      selectedTripId,
      selectedVehicleId,
      selectedDistrict,
      selectedOem,
      selectedSource,
      selectedDestination,
      fromDate,
      toDate,
      limit,
    ]
  );

  // Initial data fetch for dropdowns
  useEffect(() => {
    fetchOptions("Devices", "id", "name", setVehicleOptions);
    fetchOptions("Districts", "id", "name", setDistrictOptions);
    fetchOptions("Oems", "id", "name", setOemOptions);
    // Sources and Destinations are initially populated by fetchTrips or dynamically from user input
  }, [fetchOptions]);


  // Effect for handling date range type changes and triggering initial data fetch
  useEffect(() => {
    let initialFromDate = fromDate;
    let initialToDate = toDate;

    if (dateRangeType !== "custom") {
      const { fromDate: newFromDate, toDate: newToDate } = getDateRange(dateRangeType);
      initialFromDate = newFromDate;
      initialToDate = newToDate;
      setFromDate(newFromDate);
      setToDate(newToDate);
    }
    // Only trigger fetchTrips if it's the initial load OR if dateRangeType actually changed (and not custom)
    // The handleApplyClick will handle fetching when 'custom' dates are changed.
    if (dateRangeType !== "custom" || (performance.navigation.type === performance.navigation.TYPE_NAVIGATE || performance.navigation.type === performance.navigation.TYPE_RELOAD)) {
        fetchTrips(1, { fromDate: initialFromDate, toDate: initialToDate }, true);
    }
  }, [dateRangeType, fetchTrips]); // Depend on dateRangeType and fetchTrips (memoized)

  // Handle Apply Button Click
  const handleApplyClick = () => {
    setPage(1); // Reset to page 1 for new searches
    // When applying, repopulate dropdowns related to trip data
    fetchTrips(1, {}, true);
  };

  // Handle Reset Button Click
  const handleResetClick = () => {
    const today = getTodayDateString();
    // Reset all state variables
    setDateRangeType("today");
    setFromDate(today);
    setToDate(today);
    setSelectedTripId(null);
    setSelectedVehicleId(null);
    setSelectedDistrict(null);
    setSelectedOem(null);
    setSelectedSource(null);
    setSelectedDestination(null);
    setPage(1);
    setTrips([]); // Clear table immediately
    setNoDataMessage(""); // Clear no data message

    // Fetch data with reset values. Pass shouldPopulateDropdowns=true to re-fetch options.
    fetchTrips(1, {
      tripId: null,
      vehicleId: null,
      district: null,
      oem: null,
      source: null,
      destination: null,
      fromDate: today,
      toDate: today,
    }, true);
  };


  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage !== page) {
      // Don't repopulate dropdowns when only changing page
      fetchTrips(newPage, {}, false);
    }
  };

  const handleTrackClick = (trip) => {
    setSelectedTripForTracking(trip);
    setIsMapModalOpen(true);
  };

  // Custom styles for react-select
  const customStyles = {
    menuList: (base) => ({ ...base, maxHeight: "150px", overflowY: "auto" }),
    control: (p) => ({
      ...p,
      minHeight: "30px",
      height: "30px",
      fontSize: "12px",
      borderRadius: "0.25rem",
      borderColor: "#ced4da", // Bootstrap default input border color
      "&:hover": {
        borderColor: "#80bdff", // Bootstrap focus border color
      },
      boxShadow: "none", // Remove default react-select shadow
    }),
    valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
    input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
    indicatorsContainer: (p) => ({ ...p, height: "30px" }),
    dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
    clearIndicator: (p) => ({ ...p, padding: "4px" }),
    option: (p, { isSelected, isFocused }) => ({
      ...p,
      fontSize: "12px",
      padding: "6px 10px",
      backgroundColor: isSelected ? "#0d6efd" : isFocused ? "#e9ecef" : null,
      color: isSelected ? "white" : "black",
      "&:active": {
        backgroundColor: "#0d6efd",
        color: "white",
      },
    }),
    menu: (p) => ({
      ...p,
      zIndex: 9999,
      boxShadow: "0 0.5rem 1rem rgba(0, 0, 0, 0.15)", // Bootstrap like shadow
      borderColor: "#dee2e6",
    }),
    singleValue: (p) => ({ ...p, color: "#212529" }), // Text color for selected value
  };

  // --- Export Logic ---
  const exportHeaders = [
    { label: "S.No", key: "sno" },
    { label: "Trip ID", key: "id" },
    { label: "Vehicle No", key: "vehicle_no" },
    { label: "District", key: "district_name" },
    { label: "Driver Name", key: "drivers_name" },
    { label: "Driver Phone", key: "contact_number" },
    { label: "Product", key: "products_name" },
    { label: "Quantity", key: "product_count" },
    { label: "Source", key: "sources_name" },
    { label: "Destination", key: "destinations_name" },
    { label: "Trip Start Time", key: "trip_created_time" },
    { label: "Expected Arrival", key: "expected_time" },
    { label: "Expected KMS", key: "expected_kms" },
    { label: "Estimated Duration", key: "estimated_duration" },
    { label: "Status", key: "status" },
    { label: "Trip End Time", key: "trip_end_time" },
  ];

  const formatStatusForExport = (status) => {
    switch (status) {
      case "0":
        return "Ongoing";
      case "1":
        return "Completed";
      case "2":
        return "Cancelled";
      default:
        return "Unknown";
    }
  };

  const dataForExport = useMemo(
    () =>
      trips.map((trip, index) => ({
        sno: (page - 1) * limit + index + 1,
        id: trip.id || "N/A",
        vehicle_no: trip.vehicle_no || "N/A",
        district_name: trip.district_name || "N/A",
        drivers_name: trip.drivers_name || "N/A",
        contact_number: trip.contact_number || "N/A",
        products_name: trip.products_name || "N/A",
        product_count: trip.product_count || 0,
        sources_name: trip.sources_name || "N/A",
        destinations_name: trip.destinations_name || "N/A",
        trip_created_time: trip.trip_created_time
          ? new Date(trip.trip_created_time).toLocaleString()
          : "N/A",
        expected_time: trip.expected_time
          ? new Date(trip.expected_time).toLocaleString()
          : "N/A",
        expected_kms: trip.expected_kms || 0,
        estimated_duration: trip.estimated_duration || 0,
        status: formatStatusForExport(trip.status),
        trip_end_time: trip.trip_end_time || "N/A",
      })),
    [trips, page, limit]
  );

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(dataForExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "TripDetails");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });
    saveAs(data, `TripDetails_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({
      orientation: "landscape", // Set orientation to landscape
      unit: "pt",
      format: "a4",
    });

    const title = "Trip Details Report";
    const fileName = `TripDetails_${getTodayDateString()}.pdf`;

    // Set font for the title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(title, doc.internal.pageSize.getWidth() / 2, 40, { align: "center" }); // Center the title

    // Reset font for table
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    const tableColumn = exportHeaders.map((header) => header.label);
    const tableRows = dataForExport.map((row) =>
      exportHeaders.map((header) => row[header.key])
    );

    let finalY = doc.autoTable.previous.finalY || 60; // Get the Y position after the title

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: finalY + 10, // Start table below the title with some margin
      theme: "striped",
      styles: {
        fontSize: 8,
        cellPadding: 4,
        overflow: "linebreak", // Ensures text wraps in cells
        valign: "middle",
        halign: "left",
      },
      columnStyles: {
        // You might need to adjust these based on your content.
        // The total width should roughly fit A4 landscape (approx 800pt usable width)
        0: { cellWidth: 30 }, // S.No
        1: { cellWidth: 50 }, // Trip ID
        2: { cellWidth: 70 }, // Vehicle No
        3: { cellWidth: 60 }, // District
        4: { cellWidth: 70 }, // Driver Name
        5: { cellWidth: 70 }, // Driver Phone
        6: { cellWidth: 70 }, // Product Names
        7: { cellWidth: 70 }, // Source
        8: { cellWidth: 70 }, // Destination
        9: { cellWidth: 80 }, // Trip Start Time
        10: { cellWidth: 80 }, // Expected Arrival
        11: { cellWidth: 60 }, // Expected KMS
        12: { cellWidth: 60 }, // Estimated Duration
        13: { cellWidth: 60 }, // Status (This one might be tricky due to badges)
        14: { cellWidth: 40 }, // Track
      },
      headStyles: {
        fillColor: [33, 37, 41], // Dark header background
        textColor: 255, // White text
        fontStyle: "bold",
        halign: "center", // Center header text
      },
      alternateRowStyles: {
        fillColor: [248, 249, 250], // Light alternate row background
      },
      margin: { top: 50, right: 30, bottom: 30, left: 30 }, // Adjust margins
      didDrawPage: function (data) {
        // Footer for page numbers
        doc.setFontSize(8); // Smaller font for footer
        doc.text(
          `Page ${data.pageNumber}`,
          doc.internal.pageSize.width - data.settings.margin.right,
          doc.internal.pageSize.height - 20,
          { align: 'right' }
        );
      },
    });

    // To get the total number of pages for a "Page X of Y" format,
    // you typically need to iterate after generation or use a different library/approach.
    // For simplicity, `Page X` is often sufficient in `didDrawPage`.
    // If you strictly need "Page X of Y", you'd have to draw it in a separate pass or
    // use a more advanced `jspdf` feature or library.

    doc.save(fileName);
  };
  // --- End Export Logic ---

  const formatTripStatus = (status) => {
    switch (status) {
      case "0":
        return <span className="badge bg-warning text-dark">Ongoing</span>;
      case "1":
        return <span className="badge bg-success">Completed</span>;
      case "2":
        return <span className="badge bg-danger">Cancelled</span>;
      default:
        return <span className="badge bg-secondary">Unknown</span>;
    }
  };

  return (
    <div className="dashboard-container p-3 mb-5">
      {/* Filter Section */}
      <div className="row mb-3 g-2 align-items-center justify-content-center p-3 border rounded bg-light">
        {/* Trip ID Filter */}


        {/* Vehicle No Filter */}
        <div className="col-md-2">
          <label className="form-label fs-12 fw-bold">Vehicle No</label>
          <Select
            options={vehicleOptions}
            value={selectedVehicleId}
            onChange={(option) => setSelectedVehicleId(option)}
            isClearable
            isSearchable
            placeholder="All Vehicles"
            styles={customStyles}
          />
        </div>

        {/* District Filter */}
        <div className="col-md-2">
          <label className="form-label fs-12 fw-bold">District</label>
          <Select
            options={districtOptions}
            value={selectedDistrict}
            onChange={(option) => setSelectedDistrict(option)}
            isClearable
            isSearchable
            placeholder="All Districts"
            styles={customStyles}
          />
        </div>

        {/* OEM's Filter */}
        <div className="col-md-2">
          <label className="form-label fs-12 fw-bold">OEM's</label>
          <Select
            options={oemOptions}
            value={selectedOem}
            onChange={(option) => setSelectedOem(option)}
            isClearable
            isSearchable
            placeholder="All OEMs"
            styles={customStyles}
          />
        </div>

        {/* Source Filter */}
        <div className="col-md-2">
          <label className="form-label fs-12 fw-bold">Source</label>
          <Select
            options={sourceOptions}
            value={selectedSource}
            onChange={(option) => setSelectedSource(option)}
            isClearable
            isSearchable
            placeholder="All Sources"
            styles={customStyles}
          />
        </div>

        {/* Destination Filter */}
        <div className="col-md-2">
          <label className="form-label fs-12 fw-bold">Destination</label>
          <Select
            options={destinationOptions}
            value={selectedDestination}
            onChange={(option) => setSelectedDestination(option)}
            isClearable
            isSearchable
            placeholder="All Destinations"
            styles={customStyles}
          />
        </div>

        {/* Date Range Type Selector */}
        <div className="col-md-2">
          <label className="form-label fs-12 fw-bold">Date</label>
          <select
            className="form-select form-select-sm"
            value={dateRangeType}
            onChange={(e) => {
              const newType = e.target.value;
              setDateRangeType(newType);
              // Dates will be updated via the useEffect
            }}
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="lastWeek">Last 7 Days</option>
            <option value="lastMonth">Last 30 Days</option>
            <option value="custom">Custom</option>
          </select>
        </div>

        {/* Conditional From/To Date inputs for Custom */}
        {dateRangeType === "custom" && (
          <>
            <div className="col-md-2">
              <label className="form-label fs-12 fw-bold">From</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label fs-12 fw-bold">To</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          </>
        )}

        {/* Apply and Reset Buttons */}
        <div
          className={`col-md-${
            dateRangeType === "custom" ? "1" : "1"
          } d-flex align-items-end mt-3`}
        >
          <button
            className="btn btn-primary btn-sm w-100 me-2 mt-4"
            onClick={handleApplyClick}
            disabled={loading}
          >
            {loading ? "Loading..." : "Submit"}
          </button>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={handleResetClick}
            disabled={loading}
          >
            <i className="bx bx-reset"></i>
          </button>
        </div>
      </div>

      {/* Export Buttons */}
      <div className="d-flex justify-content-end mb-2">
        <CSVLink
          data={dataForExport}
          headers={exportHeaders}
          filename={`TripDetails_${getTodayDateString()}.csv`}
          className="btn btn-success btn-sm me-2"
        >
          <i className="bx bxs-file me-1"></i>
          CSV
        </CSVLink>
        <button
          onClick={handleExportExcel}
          className="btn btn-success btn-sm me-2"
        >
          <i className="bx bxs-spreadsheet me-1"></i> Excel
        </button>
        {/* <button onClick={handleExportPdf} className="btn btn-danger btn-sm">
          <i className="bx bxs-file-pdf me-1"></i> PDF
        </button> */}
      </div>

      {/* Table Section */}
      <div className="cardtable">
        <div className="table-responsive">
          <table className="table table-bordered table-striped table-hover">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Trip ID</th>
                <th>Vehicle No</th>
                <th>District</th>
                <th>Driver Name</th>
                <th>Driver Phone</th>
                <th>Product Names</th>
                <th>Source</th>
                <th>Destination</th>
                <th>Trip Start Time</th>
                <th>Expected Arrival</th>
                <th>Expected KMS</th>
                <th>Estimated Duration</th>
                <th>Status</th>
                <th>Track</th> {/* New Column */}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="15" className="text-center py-4">
                    Loading...
                  </td>
                </tr>
              ) : noDataMessage ? (
                <tr>
                  <td colSpan="15" className="text-center py-4 text-danger">
                    {noDataMessage}
                  </td>
                </tr>
              ) : (
                trips.map((trip, index) => (
                  <tr key={trip.id}>
                    <td>{(page - 1) * limit + index + 1}</td>
                    <td>{trip.id || "N/A"}</td>
                    <td>{trip.vehicle_no || "N/A"}</td>
                    <td>{trip.district_name || "N/A"}</td>
                    <td>{trip.drivers_name || "N/A"}</td>
                    <td>{trip.contact_number || "N/A"}</td>
                    <td>{trip.products_name || "N/A"}</td>
                    <td>{trip.sources_name || "N/A"}</td>
                    <td>{trip.destinations_name || "N/A"}</td>
                    <td>
                      {trip.trip_created_time
                        ? new Date(trip.trip_created_time).toLocaleString()
                        : "N/A"}
                    </td>
                    <td>
                      {trip.expected_time
                        ? new Date(trip.expected_time).toLocaleString()
                        : "N/A"}
                    </td>
                    <td>{trip.expected_kms || 0}</td>
                    <td>{trip.estimated_duration || 0}</td>
                    <td>
                      {formatTripStatus(trip.status)}
                      {trip.trip_end_time && (
                        <span className="badge bg-secondary mt-1 d-block">
                          End: {new Date(trip.trip_end_time).toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td className="text-center">
                      <button
                        className="btn btn-sm btn-info"
                        onClick={() => handleTrackClick(trip)}
                        title="Track Vehicle"
                      >
                        <i className="bx bx-map"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
              {!loading && !noDataMessage && trips.length === 0 && (
                <tr>
                  <td colSpan="15" className="text-center py-4">
                    No trips found for the selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination Section */}
        {!loading && (trips.length > 0 || page > 1) && (
          <div className="d-flex justify-content-end mt-2">
            <div className="btn-group" role="group">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1 || loading}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled
              >
                {page}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => handlePageChange(page + 1)}
                disabled={!hasNextPage || loading}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <br />
      <br />
      <br />

      {/* Map Modal Component */}
      <MapModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        tripData={selectedTripForTracking}
      />
    </div>
  );
};

export default MovementToGodown;