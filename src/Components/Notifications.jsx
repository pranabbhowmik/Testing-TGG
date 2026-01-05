// FILE: src/Components/Notifications.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

const Notifications = ({ notifications }) => {
  const navigate = useNavigate();

  const visibleNotifications = notifications?.slice(0, 10) || [];

  return (
    <div className="tn-box">
      <div className="tn-header">
        <h5 className="tn-title">
          <i className="bx bx-bell me-2"></i>Notifications
        </h5>
        {/* {notifications?.length > 10 && (
          <small className="tn-count">+{notifications.length - 10} more</small>
        )} */}
      </div>

      {/* Scrollable List */}
      <div className="tn-list">
        {visibleNotifications.length === 0 ? (
          <div className="tn-empty-state">
            <i className="bx bx-bell-slash fs-2 text-muted mb-2"></i>
            <p className="mb-0 text-muted">No notifications yet</p>
            <small className="text-muted">Stay tuned for updates!</small>
          </div>
        ) : (
          visibleNotifications.map((item) => (
            <div key={item.id} className="tn-item">
              <div className="tn-icon">
                <i className="bx bx-error-alt text-warning"></i>
              </div>
              <div className="tn-content">
                <div className="tn-message">{item.alert_message}</div>
                <div className="tn-meta">
                  <span className="tn-vehicle">
                    <i className="bx bx-car me-1"></i>
                    {item.vehicle_no}
                  </span>
                  <span className="tn-time">
                    <i className="bx bx-time-five me-1"></i>
                    {formatTimestamp(item.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* View All Button - Always visible */}
      <button
        className="tn-viewall-btn"
        onClick={() => navigate("/all-notifications")}
      >
        <i className="bx bx-list-ul me-1"></i>
        View All ({notifications?.length || 0})
      </button>
    </div>
  );
};

// Helper to format timestamp (assuming ISO string)
const formatTimestamp = (timestamp) => {
  if (!timestamp) return "Just now";
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;

  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;

  // Custom format: dd-mm-yyyy hh:mm AM/PM
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12;
  hours = hours ? hours : 12; // Convert "0" hour to "12"
  const hourStr = String(hours).padStart(2, "0");

  return `${day}-${month}-${year} ${hourStr}:${minutes} ${ampm}`;
};

export default Notifications;
