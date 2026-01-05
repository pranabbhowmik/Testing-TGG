//*  decrese the width by default

import React, {
  useState,
  useRef,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Polyline, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import MapComponent from "./MapComponent";
import Footer from "../Components/Footer";
import api from "../Apicalling/api";
import "../styles/Geofence.css";
import LoaderGif from "../assets/images/loading.gif";

// --- NEW: Import your custom icons ---
import startFlagIcon from "../assets/images/location2.png";
import finishFlagIcon from "../assets/images/location4.png";

// --- NEW: Define custom image icons using L.icon ---
const startIcon = L.icon({
  iconUrl: startFlagIcon,
  iconSize: [40, 40], // Size of the icon
  iconAnchor: [20, 40], // Point of the icon which will correspond to marker's location
  popupAnchor: [0, -40], // Point from which the popup should open relative to the iconAnchor
});

const endIcon = L.icon({
  iconUrl: finishFlagIcon,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

const TripReport = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { challanNo } = location.state || {};

  // --- State Management ---
  const [tripDetails, setTripDetails] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- NEW: State for the dynamic route width based on zoom level ---
  const [dynamicRouteWidth, setDynamicRouteWidth] = useState(5);

  // UI State
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [leftWidth, setLeftWidth] = useState(42);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const [mapKey, setMapKey] = useState(Date.now());

  // --- NEW: Function to calculate line width based on zoom ---
  const calculateWidth = useCallback(
    (zoom) => {
      if (!tripDetails) return 3; // Return a small default if details aren't loaded

      const minZoom = 5;
      const maxZoom = 18;
      const minWidth = 3;
      const maxWidth = tripDetails.width || 30; // Use width from API

      if (zoom <= minZoom) return minWidth;
      if (zoom >= maxZoom) return maxWidth;

      // Interpolate between min and max width based on the zoom level
      const zoomRatio = (zoom - minZoom) / (maxZoom - minZoom);
      const calculatedWidth = minWidth + (maxWidth - minWidth) * zoomRatio;

      return Math.round(calculatedWidth);
    },
    [tripDetails]
  );

  // --- Data Fetching (no changes here) ---
  const fetchRouteData = useCallback(async (tsNo) => {
    // ... (fetch logic remains the same)
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(
        `/trucksheet/route/list?challanNo=${tsNo}`
      );
      if (
        response.data?.status === "success" &&
        response.data?.data?.length > 0
      ) {
        const routeData = response.data.data[0];
        setTripDetails(routeData);
        const parsedCoords = JSON.parse(routeData.route_coords);
        setRouteCoordinates(parsedCoords);

        if (mapRef.current && parsedCoords.length > 0) {
          const bounds = L.latLngBounds(parsedCoords);
          mapRef.current.fitBounds(bounds, { padding: [50, 50] });
        }
      } else {
        throw new Error("No route data found for this trip.");
      }
    } catch (err) {
      console.error("Failed to fetch route data:", err);
      setError(err.message || "An error occurred while fetching the route.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    if (challanNo) {
      fetchRouteData(challanNo);
    } else {
      setError("No trip selected. Please go back and select a route.");
      setLoading(false);
    }
  }, [challanNo, fetchRouteData]);

  // --- NEW: Effect to handle map zoom events ---
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handleZoom = () => {
      const currentZoom = map.getZoom();
      setDynamicRouteWidth(calculateWidth(currentZoom));
    };

    // Set the initial width after the map has loaded and possibly zoomed
    handleZoom();

    map.on("zoomend", handleZoom);

    // Cleanup function to remove the event listener
    return () => {
      map.off("zoomend", handleZoom);
    };
  }, [mapRef.current, calculateWidth]); // Re-run if map or calculation logic changes

  // --- UI Handlers (no changes here) ---
  const toggleSidebar = () => {
    setIsSidebarVisible(!isSidebarVisible);
    setMapKey(Date.now());
  };
  const handleMouseDown = (e) => {
    if (!isSidebarVisible) return;
    e.preventDefault();
    setIsResizing(true);
    const startX = e.clientX;
    const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);
    const handleMouseMove = (e) => {
      const dx = e.clientX - startX;
      let newLeftWidth =
        ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
      setLeftWidth(Math.max(30, Math.min(42, newLeftWidth)));
    };
    const handleMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  // --- Render Functions ---
  const renderMapElements = useMemo(() => {
    if (routeCoordinates.length === 0 || !tripDetails) return null;

    const startPoint = routeCoordinates[0];
    const endPoint = routeCoordinates[routeCoordinates.length - 1];

    return (
      <>
        <Polyline
          positions={routeCoordinates}
          color="red"
          weight={dynamicRouteWidth} // MODIFIED: Use the dynamic width from state
        />
        {/* MODIFIED: Use the new image icons */}
        <Marker position={startPoint} icon={startIcon}>
          <Popup>Start of Trip: {tripDetails.source_id}</Popup>
        </Marker>
        <Marker position={endPoint} icon={endIcon}>
          <Popup>End of Trip: {tripDetails.destination_id}</Popup>
        </Marker>
      </>
    );
  }, [routeCoordinates, tripDetails, dynamicRouteWidth]); // MODIFIED: Add dependency

  const renderSidebarContent = () => {
    if (loading) {
      return (
        <div className="text-center p-4">
          <img src={LoaderGif} alt="Loading Route..." width={50} />
        </div>
      );
    }
    if (error) {
      return (
        <div className="p-3 text-danger">
          <p>{error}</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/trips")}
          >
            Go Back
          </button>
        </div>
      );
    }
    if (tripDetails) {
      return (
        <div className="p-3">
          <h5 className="mb-3">Trip Details</h5>

          <table className="table table-bordered table-striped">
            <tbody>
              <tr>
                <th>Truck Sheet</th>
                <td>{tripDetails.truck_sheet_no}</td>
              </tr>

              <tr>
                <th>Source</th>
                <td>{tripDetails.source_id}</td>
              </tr>

              <tr>
                <th>Destination</th>
                <td>{tripDetails.destination_id}</td>
              </tr>

              <tr>
                <th>Distance</th>
                <td>{(tripDetails.route_distance / 1000).toFixed(2)} km</td>
              </tr>

              <tr>
                <th>Est. Duration (ETA)</th>
                <td>{tripDetails.eta}</td>
              </tr>
              <tr>
                <th>Est. Duration (ETA)</th>
                <td>{tripDetails.eta}</td>
              </tr>

              {/* <tr>
        <th>Max Route Width</th>
        <td>{tripDetails.width}px</td>
      </tr> */}
            </tbody>
          </table>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="monitoring-container">
      <div
        ref={containerRef}
        className="d-flex main-content-wrapper"
        style={{ height: "calc(100vh - 60px)" }}
      >
        {isSidebarVisible && (
          <div
            className="sidebar-container d-flex flex-column"
            style={{
              width: `${leftWidth}%`,
              transition: isResizing ? "none" : "width 0.2s ease-out",
            }}
          >
            {renderSidebarContent()}
          </div>
        )}
        {isSidebarVisible && (
          <div className="resizer-line" onMouseDown={handleMouseDown} />
        )}
        <div
          className="right-content-container"
          style={{
            width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
            transition: isResizing ? "none" : "width 0.2s ease-out",
          }}
        >
          <MapComponent
            mapKey={`trip-report-map-${mapKey}`}
            center={[20.5937, 78.9629]}
            zoom={5}
            isSidebarVisible={isSidebarVisible}
            mapRef={mapRef}
          >
            {renderMapElements}
          </MapComponent>
        </div>
      </div>
      <Footer
        onToggleSidebar={toggleSidebar}
        isSidebarVisible={isSidebarVisible}
      />
    </div>
  );
};

export default TripReport;
