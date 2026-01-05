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

const StageKey = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // State variables
  const [allStages, setAllStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    stage_key: "",
    name: "",
    description: "",
  });
  const [formLoading, setFormLoading] = useState(false);
  const [apiToken, setApiToken] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: "created_at",
    direction: "desc",
  });
  const [dataLoaded, setDataLoaded] = useState(false);
  const isInitialMount = useRef(true);

  // Fetch stages function
  const fetchStages = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("stages");

      if (res.data.status === "success" && Array.isArray(res.data.data)) {
        setAllStages(
          res.data.data.sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          )
        );
      } else {
        throw new Error(res.data.message || "Invalid response from server");
      }
    } catch (err) {
      setError(
        err?.response?.data?.message || err.message || "Failed to load stages"
      );
      setAllStages([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      setError("");
      const userData = JSON.parse(localStorage.getItem("userData"));
      const token = userData?.api_token;
      if (token) {
        setApiToken(token);
      }
      try {
        // Initial stages fetch
        await fetchStages();

        // Set dataLoaded after everything
        setDataLoaded(true);
      } catch (err) {
        toast.error("Failed to load initial page data.");
        setError("Could not load initial data.");
        setAllStages([]);
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, []);

  // Search filtering
  const searchedStages = useMemo(() => {
    const s = searchTerm.trim().toLowerCase();
    if (!s) return allStages;
    return allStages.filter((stage) =>
      [stage.stage_key, stage.name, stage.description].some((val) =>
        String(val || "")
          .toLowerCase()
          .includes(s)
      )
    );
  }, [allStages, searchTerm]);

  // Sorting
  const sortedStages = useMemo(() => {
    let sortableItems = [...searchedStages];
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
  }, [searchedStages, sortConfig]);

  // Pagination
  const totalItems = sortedStages.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const paginatedStages = useMemo(
    () => sortedStages.slice((page - 1) * limit, page * limit),
    [sortedStages, page, limit]
  );
  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  // Form handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.stage_key?.trim()) {
      toast.error("Stage Key is required");
      return false;
    }
    if (!formData.name?.trim()) {
      toast.error("Name is required");
      return false;
    }
    if (!formData.description?.trim()) {
      toast.error("Description is required");
      return false;
    }
    return true;
  };

  const handleFormSubmit = async () => {
    if (!validateForm()) return;
    setFormLoading(true);
    try {
      const payload = {
        stage_key: formData.stage_key.trim(),
        name: formData.name.trim(),
        description: formData.description.trim(),
      };
      const res = await api.post("stages/", payload);
      if (res.data.status === "success") {
        toast.success("Stage registered!");
        resetForm();
        await fetchStages();
      } else {
        console.log("Error response:", res.data);
        throw new Error(res.data.message || "An unknown error occurred.");
      }
    } catch (err) {
      console.error("Full error:", err); // For debugging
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
      stage_key: "",
      name: "",
      description: "",
    });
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

  // Reset form on search change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
    resetForm(); // Reset form if searching
  };

  // Exports
  const handleExportExcel = () => {
    const dataToExport = sortedStages.map((s, i) => ({
      "S.No": i + 1,
      "Stage Key": s.stage_key || "N/A",
      Name: s.name || "N/A",
      Description: s.description || "N/A",
      "Created Date": formatDisplayDateTime(s.created_at),
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stages");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buf]), `Stages_${getTodayDateString()}.xlsx`);
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF("l", "pt", "a4");
      const columns = [
        "S.No",
        "Stage Key",
        "Name",
        "Description",
        "Created Date",
      ];
      const rows = sortedStages.map((s, i) => [
        i + 1,
        s.stage_key || "N/A",
        s.name || "N/A",
        s.description || "N/A",
        formatDisplayDateTime(s.created_at),
      ]);
      doc.text("Stages Report", 40, 30);
      autoTable(doc, {
        head: [columns],
        body: rows,
        startY: 40,
        styles: { fontSize: 8 },
      });
      doc.save(`Stages_${getTodayDateString()}.pdf`);
    } catch (e) {
      console.error("PDF Export Error:", e);
      toast.error("Failed to export PDF");
    }
  };

  return (
    <div className="dashboard-container ">
      <div className=" p-3 mb-5">
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
        />

        {/* Form */}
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
              <i className="bx bx-key me-2"></i>
              Register New Stage
            </div>
            <div className="fs-12 text-warning fw-bold">
              API Token: <span className="text-light">{apiToken}</span>
            </div>
          </div>
          <div className="card-body p-3 bg-light rounded-bottom border-top">
            <div className="row g-3">
              <div className="col-12 col-sm-6 col-md-3">
                <label className="form-label fs-12 fw-bold">
                  Stage Key <span className="text-danger">*</span>
                </label>
                <input
                  name="stage_key"
                  className="form-control form-control-sm"
                  value={formData.stage_key}
                  onChange={handleInputChange}
                />
              </div>

              <div className="col-12 col-sm-6 col-md-3">
                <label className="form-label fs-12 fw-bold">
                  Name <span className="text-danger">*</span>
                </label>
                <input
                  name="name"
                  className="form-control form-control-sm"
                  value={formData.name}
                  onChange={handleInputChange}
                />
              </div>

              <div className="col-12 col-sm-6 col-md-3">
                <label className="form-label fs-12 fw-bold">
                  Description <span className="text-danger">*</span>
                </label>
                <textarea
                  name="description"
                  maxLength={150}
                  className="form-control form-control-sm"
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </div>

              <div className="col-12 col-sm-6 col-md-3 d-flex gap-1 align-items-end">
                <div className="d-flex justify-content-start gap-2 mt-4 align-items-center">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={handleFormSubmit}
                    disabled={formLoading}
                  >
                    {formLoading ? "Saving..." : "Register"}
                  </button>

                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={resetForm}
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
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
                <i className="bx bxs-spreadsheet me-1"></i> Excel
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
                  placeholder="Search in results..."
                  value={searchTerm}
                  onChange={handleSearchChange}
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
                    onClick={() => handleSort("stage_key")}
                  >
                    Stage Key {getSortIndicator("stage_key")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("name")}
                  >
                    Name {getSortIndicator("name")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("description")}
                  >
                    Description {getSortIndicator("description")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("created_at")}
                  >
                    Created Date {getSortIndicator("created_at")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4">
                      <img
                        src={LoaderGif}
                        alt="Loading..."
                        style={{ height: 40 }}
                      />
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="5" className="text-center text-danger py-3">
                      {error}
                    </td>
                  </tr>
                ) : totalItems === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      No stages found
                    </td>
                  </tr>
                ) : (
                  paginatedStages.map((s, i) => (
                    <tr key={s.id}>
                      <td>{(page - 1) * limit + i + 1}</td>
                      <td>{s.stage_key}</td>
                      <td>{s.name}</td>
                      <td>{s.description}</td>
                      <td>{formatDisplayDateTime(s.created_at)}</td>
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
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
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
                          onClick={() => setPage(pno)}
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
                              pno === page
                                ? "btn-primary"
                                : "btn-outline-primary"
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
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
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

export default StageKey;
