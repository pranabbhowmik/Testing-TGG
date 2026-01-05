// FILE: src/Pages/AllNotifications.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../Apicalling/api";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { BiErrorCircle, BiRefresh, BiLoaderAlt } from "react-icons/bi";
import { FaBellSlash } from "react-icons/fa";
import Select from "react-select";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const getTodayDateString = () => new Date().toISOString().split("T")[0];
const pad2 = (n) => String(n).padStart(2, "0");
const formatDisplayDateTime = (s) => {
  if (!s) return "N/A";
  const d = new Date(s);
  if (isNaN(d)) return "N/A";
  const year = d.getFullYear();
  const yy = String(year % 100).padStart(2, "0");
  const month = pad2(d.getMonth() + 1);
  const date = pad2(d.getDate());
  const hours = d.getHours();
  const minutes = pad2(d.getMinutes());
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${date}-${month}-${yy} ${displayHours}:${minutes}${ampm}`;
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

const AllNotifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedChallanNo, setSelectedChallanNo] = useState(null);
  const [challanOptions, setChallanOptions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const limit = 10;
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: "timestamp",
    direction: "desc",
  });

  const fetchAllNotifications = async ({
    fromDate: f,
    toDate: t,
    challanNo,
    pageNum = 1,
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (f) params.append("from_time", dayStartT(f));
      if (t) params.append("to_time", dayEndT(t));
      if (challanNo) params.append("challanNo", challanNo);
      params.append("page", pageNum);
      params.append("page_size", limit);

      const res = await api.get(
        `vehicle/deviation_alerts?${params.toString()}`
      );
      console.log("API Response:", res.data);

      let data = [];
      let totalCount = 0;

      if (res.data?.status === "success") {
        data = res.data.data || [];
        totalCount = res.data.totalCount || res.data.total || data.length;
      } else if (Array.isArray(res.data)) {
        data = res.data;
        totalCount = data.length;
      } else {
        setError("Unexpected response format");
        return;
      }

      // Server-side sorting by timestamp
      data = data.sort((a, b) => {
        const timeA = a.timestamp ? new Date(a.timestamp) : 0;
        const timeB = b.timestamp ? new Date(b.timestamp) : 0;
        return timeB - timeA;
      });

      setNotifications(data);
      setTotalItems(totalCount);
      setTotalPages(Math.max(1, Math.ceil(totalCount / limit)));
      setPage(pageNum);
    } catch (err) {
      console.error(
        "Error fetching notifications:",
        err.response?.data || err.message
      );
      setError("Failed to fetch notifications. Please check your connection.");
      toast.error("Failed to fetch notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      try {
        await Promise.all([
          // Fetch challan numbers
          api.get("trucksheet_names/names").then((res) => {
            if (res.data?.status === "success" && Array.isArray(res.data.data))
              setChallanOptions(
                res.data.data
                  .filter(Boolean)
                  .map((challanNo) => ({ value: challanNo, label: challanNo }))
              );
          }),
        ]);
        await fetchAllNotifications({
          fromDate: "",
          toDate: "",
          challanNo: null,
          pageNum: 1,
        });
      } catch (err) {
        toast.error("Failed to load initial data.");
        setError("Could not load initial data.");
      }
      setLoading(false);
    };
    initialize();
  }, []);

  const searchedNotifications = useMemo(() => {
    const s = searchTerm.trim().toLowerCase();
    if (!s) return notifications;
    return notifications.filter((n) =>
      [n.alert_message, n.challanNo, n.vehicle_no, n.timestamp].some((val) =>
        String(val || "")
          .toLowerCase()
          .includes(s)
      )
    );
  }, [notifications, searchTerm]);

  const sortedNotifications = useMemo(() => {
    let sortableItems = [...searchedNotifications];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        if (sortConfig.key === "timestamp") {
          aVal = aVal ? new Date(aVal) : 0;
          bVal = bVal ? new Date(bVal) : 0;
        } else if (typeof aVal === "number") {
          // Numeric sort
        } else {
          aVal = String(aVal || "").toLowerCase();
          bVal = String(bVal || "").toLowerCase();
        }
        if (aVal < bVal) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (aVal > bVal) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [searchedNotifications, sortConfig]);

  const paginatedNotifications = useMemo(
    () => sortedNotifications.slice(0, limit), // Client-side pagination for searched results
    [sortedNotifications, limit]
  );

  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  const handleApplyClick = async () => {
    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);
      if (from > to) {
        return toast.error("From date cannot be after To date");
      }
      await fetchAllNotifications({
        fromDate,
        toDate,
        challanNo: selectedChallanNo,
        pageNum: 1,
      });
    } else if (!fromDate && !toDate) {
      await fetchAllNotifications({
        fromDate: "",
        toDate: "",
        challanNo: selectedChallanNo,
        pageNum: 1,
      });
    } else {
      return toast.error("Please select both From and To dates");
    }
  };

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

  const handleExportExcel = () => {
    const dataToExport = sortedNotifications.map((n, i) => ({
      "S.No": i + 1,
      "Challan No": n.challanNo || "N/A",
      "Vehicle No": n.vehicle_no || "N/A",
      "Alert Message": n.alert_message || "N/A",
      "Distance from Route (km)": n.distance_from_route || "N/A",
      "Distance Travelled (km)": n.distance_travelled || "N/A",
      Latitude: n.latitude || "N/A",
      Longitude: n.longitude || "N/A",
      Timestamp: formatDisplayDateTime(n.timestamp),
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Notifications");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buf]), `Notifications_${getTodayDateString()}.xlsx`);
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF("l", "pt", "a4");
      const columns = [
        "S.No",
        "Challan No",
        "Vehicle No",
        "Alert Message",
        "Distance from Route (Kms)",
        "Distance Travelled",
        "Latitude",
        "Longitude",
        "Timestamp",
      ];
      const rows = sortedNotifications.map((n, i) => [
        i + 1,
        n.challanNo || "N/A",
        n.vehicle_no || "N/A",
        (n.alert_message || "N/A").substring(0, 50) + "...",
        n.distance_from_route || "N/A",
        n.distance_travelled || "N/A",
        n.latitude || "N/A",
        n.longitude || "N/A",
        formatDisplayDateTime(n.timestamp),
      ]);

      doc.text("Notifications Report", 40, 30);
      autoTable(doc, {
        head: [columns],
        body: rows,
        startY: 40,
        styles: { fontSize: 8 },
      });
      doc.save(`Notifications_${getTodayDateString()}.pdf`);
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

  if (loading && notifications.length === 0) {
    return (
      <div className="dashboard-container">
        <div className="p-3 mb-5">
          <div className="loading-container">
            <BiLoaderAlt className="fs-1 text-primary spin" />
            <p className="mb-0">Loading notifications...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="p-3 mb-5">
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
        />

        {error && (
          <div className="error-banner">
            <BiErrorCircle className="me-2 fs-4" />
            <span>{error}</span>
            <button
              onClick={() =>
                fetchAllNotifications({
                  fromDate: "",
                  toDate: "",
                  challanNo: null,
                  pageNum: 1,
                })
              }
              className="retry-btn ms-3"
            >
              <BiRefresh className="me-1" />
              Retry
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="row g-2 mb-3 p-3 bg-light rounded border d-flex">
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Challan No</label>
            <Select
              options={challanOptions}
              value={
                challanOptions.find((o) => o.value === selectedChallanNo) ||
                null
              }
              onChange={(opt) => {
                setSelectedChallanNo(opt?.value ?? null);
                setPage(1);
              }}
              isClearable
              styles={customSelectStyles}
              placeholder="All"
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">From Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={fromDate}
              max={toDate || getTodayDateString()}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">To Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDate}
              min={fromDate}
              max={getTodayDateString()}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <div className="col-md-1 d-flex gap-1 align-items-end">
            <button
              className="btn btn-primary btn-sm"
              onClick={handleApplyClick}
              disabled={loading}
            >
              Submit
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="card mt-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex gap-2 w-100">
              <button
                onClick={handleExportExcel}
                className="btn btn-success btn-sm"
                disabled={loading || totalItems === 0}
              >
                Excel
              </button>

              <button
                onClick={handleExportPDF}
                className="btn btn-danger btn-sm"
                disabled={loading || totalItems === 0}
              >
                PDF
              </button>

              <div className="ms-auto" style={{ minWidth: 200 }}>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Search..."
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
                    onClick={() => handleSort("challanNo")}
                  >
                    Challan No {getSortIndicator("challanNo")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("vehicle_no")}
                  >
                    Vehicle No {getSortIndicator("vehicle_no")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("alert_message")}
                  >
                    Alert Message {getSortIndicator("alert_message")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("distance_from_route")}
                  >
                    Distance from Route (Kms)
                    {getSortIndicator("distance_from_route")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("distance_travelled")}
                  >
                    Distance Travelled (Kms)
                    {getSortIndicator("distance_travelled")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("latitude")}
                  >
                    Latitude {getSortIndicator("latitude")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("longitude")}
                  >
                    Longitude {getSortIndicator("longitude")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("timestamp")}
                  >
                    Timestamp {getSortIndicator("timestamp")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="9" className="text-center py-4">
                      <BiLoaderAlt className="fs-3 mx-auto text-primary spin" />
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="9" className="text-center text-danger py-3">
                      {error}
                    </td>
                  </tr>
                ) : totalItems === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center py-4 text-muted">
                      <FaBellSlash className="fs-3 mb-2" />
                      No notifications found
                    </td>
                  </tr>
                ) : (
                  paginatedNotifications.map((item, i) => (
                    <tr key={item.id}>
                      <td>{(page - 1) * limit + i + 1}</td>
                      <td>{item.challanNo || "N/A"}</td>
                      <td>{item.vehicle_no || "N/A"}</td>
                      <td>{item.alert_message || "N/A"}</td>
                      <td>{item.distance_from_route || "N/A"}</td>
                      <td>{item.distance_travelled || "N/A"} </td>
                      <td>{item.latitude || "N/A"}</td>
                      <td>{item.longitude || "N/A"}</td>
                      <td>{formatDisplayDateTime(item.timestamp)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Moved pagination outside table-responsive to ensure visibility */}
          <div className="d-flex justify-content-between align-items-center p-2 border-top bg-light">
            <div className="text-muted fs-13">
              {totalItems === 0
                ? "No items"
                : `Showing ${startItem} to ${endItem} of ${totalItems} entries`}
            </div>

            {totalItems > 0 && (
              <div className="d-flex justify-content-center mt-3">
                <div
                  className="btn-group"
                  role="group"
                  aria-label="Pagination Buttons"
                >
                  <button
                    className="btn btn-outline-primary btn-sm"
                    disabled={page === 1}
                    onClick={() =>
                      fetchAllNotifications({
                        fromDate,
                        toDate,
                        challanNo: selectedChallanNo,
                        pageNum: page - 1,
                      })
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
                            pno === page ? "btn-primary" : "btn-outline-primary"
                          }`}
                          onClick={() =>
                            fetchAllNotifications({
                              fromDate,
                              toDate,
                              challanNo: selectedChallanNo,
                              pageNum: pno,
                            })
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
                          pno === page ? "btn-primary" : "btn-outline-primary"
                        }`}
                        onClick={() =>
                          fetchAllNotifications({
                            fromDate,
                            toDate,
                            challanNo: selectedChallanNo,
                            pageNum: pno,
                          })
                        }
                      >
                        {pno}
                      </button>
                    ))}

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
                      pno > 2 && (
                        <button
                          key={pno}
                          className={`btn btn-sm ${
                            pno === page ? "btn-primary" : "btn-outline-primary"
                          }`}
                          onClick={() =>
                            fetchAllNotifications({
                              fromDate,
                              toDate,
                              challanNo: selectedChallanNo,
                              pageNum: pno,
                            })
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
                      fetchAllNotifications({
                        fromDate,
                        toDate,
                        challanNo: selectedChallanNo,
                        pageNum: page + 1,
                      })
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {totalItems > 0 && (
          <div className="all-nt-footer">
            <button
              onClick={() =>
                fetchAllNotifications({
                  fromDate: "",
                  toDate: "",
                  challanNo: null,
                  pageNum: 1,
                })
              }
              className="refresh-all-btn"
            >
              <BiRefresh className="me-1" />
              Refresh List
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllNotifications;
