// src/pages/TripReport.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Polyline, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import MapComponent from "./MapComponent";
import Footer from "../Components/Footer";
import api from "../Apicalling/api";
import "../styles/Geofence.css";
import LoaderGif from "../assets/images/loading.gif";

// images (make sure these exist in your assets)
import startFlagIcon from "../assets/images/location2.png";
import finishFlagIcon from "../assets/images/location4.png";
import navigationArrow from "../assets/images/navigation-arrow.png";

const startIcon = L.icon({
  iconUrl: startFlagIcon,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
});
const endIcon = L.icon({
  iconUrl: finishFlagIcon,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
});
const navigationIcon = L.icon({
  iconUrl: navigationArrow,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const TRIP_API_BASE = "http://184.168.124.219:8005/get-client-messages";

const TripReport = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // read passed state from TripDetails
  const { challanNo, vehicleNo, createdAt, apiToken } = location.state || {};

  // local state
  const [tripDetails, setTripDetails] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]); // static trip route (red)
  const [liveRoute, setLiveRoute] = useState([]); // live messages (blue)
  const [navigationPosition, setNavigationPosition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const mapRef = useRef(null);
  const intervalRef = useRef(null);

  // small helper to format datetime to "YYYY-MM-DD HH:mm:ss"
  const formatDT = (d) => {
    if (!d) return "";
    const dt = new Date(d);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    const hh = String(dt.getHours()).padStart(2, "0");
    const mi = String(dt.getMinutes()).padStart(2, "0");
    const ss = String(dt.getSeconds()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
  };

  // fetch static trip route (trucksheet route)
  const fetchStaticRoute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // If you want to keep original endpoint, use challanNo / truck_sheet_no
      const ts = challanNo;
      if (!ts) {
        // try to query by vehicleNo & createdAt if challan missing
        // for simplicity call list endpoint with vehicleNo and date window
      }
      const res = await api.get(`/trucksheet/route/list?challanNo=${ts}`);
      if (res?.data?.status === "success" && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const routeData = res.data.data[0];
        setTripDetails(routeData);
        try {
          const parsed = JSON.parse(routeData.route_coords);
          setRouteCoordinates(parsed);
          if (mapRef.current && parsed.length > 0) {
            const bounds = L.latLngBounds(parsed);
            mapRef.current.fitBounds(bounds, { padding: [50, 50] });
          }
        } catch (err) {
          console.warn("Failed to parse route_coords", err);
        }
      } else {
        setError("No static route found for this trip.");
      }
    } catch (err) {
      console.error("fetchStaticRoute error", err);
      setError("Failed to load trip route.");
    } finally {
      setLoading(false);
    }
  }, [challanNo]);

  // fetch live messages (POST)
  const fetchLiveMessages = useCallback(async () => {
    // guards
    if (!vehicleNo || !apiToken || !createdAt) {
      // nothing to fetch
      return;
    }

    const headers = {
      "Content-Type": "application/json",
      "X-Token-ID": apiToken,
    };

    const body = {
      vehicle_no: vehicleNo,
      limit: 0,
      from_datetime: formatDT(createdAt),
      to_datetime: formatDT(new Date()),
    };

    try {
      const resp = await fetch(TRIP_API_BASE, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        mode: "cors",
      });

      if (!resp.ok) {
        const txt = await resp.text();
        console.warn("messages api non-ok", resp.status, txt);
        return;
      }
      const json = await resp.json();
      // expected json.data => array
      if (!json || !Array.isArray(json.data)) return;

      // convert and filter valid lat/lng
      const newPoints = json.data
        .map((m) => {
          const lat = parseFloat(m.latitude);
          const lng = parseFloat(m.longitude);
          if (Number.isFinite(lat) && Number.isFinite(lng)) return [lat, lng];
          return null;
        })
        .filter(Boolean);

      if (newPoints.length === 0) return;

      // merge intelligently avoiding duplicates to prevent jumps
      setLiveRoute((prev) => {
        if (!prev || prev.length === 0) return newPoints;
        const merged = [...prev];
        newPoints.forEach((pt) => {
          const exists = merged.some((p) => Math.abs(p[0] - pt[0]) < 1e-6 && Math.abs(p[1] - pt[1]) < 1e-6);
          if (!exists) merged.push(pt);
        });
        return merged;
      });

      // update navigation position to last point & move camera smoothly
      const last = newPoints[newPoints.length - 1];
      setNavigationPosition(last);
      if (mapRef.current && last) {
        try {
          // keep current zoom or zoom to 14 min
          const curZoom = mapRef.current.getZoom ? mapRef.current.getZoom() : 14;
          mapRef.current.flyTo(last, Math.max(curZoom, 14), { duration: 0.9 });
        } catch (e) {
          // ignore
        }
      }
    } catch (err) {
      console.error("fetchLiveMessages error:", err);
    }
  }, [vehicleNo, apiToken, createdAt]);

  useEffect(() => {
    // initial load
    fetchStaticRoute();
    // start polling live messages every 5s
    // ensure fetchLiveMessages has the latest token/vehicle
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      fetchLiveMessages();
    }, 5000);

    // call once immediately
    fetchLiveMessages();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchStaticRoute, fetchLiveMessages]);

  // smooth polyline rendering: we can simply render arrays, Leaflet redraws them
  const mapElements = useMemo(() => {
    const startPoint = routeCoordinates && routeCoordinates.length ? routeCoordinates[0] : null;
    const endPoint = routeCoordinates && routeCoordinates.length ? routeCoordinates[routeCoordinates.length - 1] : null;

    return (
      <>
        {/* static trip route (red) */}
        {routeCoordinates && routeCoordinates.length > 0 && (
          <Polyline positions={routeCoordinates} color="red" weight={4} />
        )}

        {/* live messages route (blue, dashed) */}
        {liveRoute && liveRoute.length > 0 && (
          <Polyline positions={liveRoute} color="#1976d2" weight={6} dashArray="6" />
        )}

        {/* start/end markers */}
        {startPoint && <Marker position={startPoint} icon={startIcon}><Popup>Start</Popup></Marker>}
        {endPoint && <Marker position={endPoint} icon={endIcon}><Popup>End</Popup></Marker>}

        {/* navigation symbol (blue arrow) at last live point */}
        {navigationPosition && (
          <Marker position={navigationPosition} icon={navigationIcon}>
            <Popup>Live Vehicle Location</Popup>
          </Marker>
        )}
      </>
    );
  }, [routeCoordinates, liveRoute, navigationPosition]);

  return (
    <div className="monitoring-container">
      <div className="d-flex" style={{ height: "calc(100vh - 60px)" }}>
        <div style={{ width: "32%" }} className="sidebar-container p-3">
          {loading ? (
            <div className="text-center"><img src={LoaderGif} width={50} alt="loading" /></div>
          ) : error ? (
            <div className="text-danger">{error}</div>
          ) : tripDetails ? (
            <table className="table table-bordered">
              <tbody>
                <tr><th>Truck Sheet</th><td>{tripDetails.truck_sheet_no || tripDetails.challanNo}</td></tr>
                <tr><th>Vehicle</th><td>{vehicleNo}</td></tr>
                <tr><th>Source</th><td>{tripDetails.source_id}</td></tr>
                <tr><th>Destination</th><td>{tripDetails.destination_id}</td></tr>
                <tr><th>Created At</th><td>{tripDetails.created_at || createdAt}</td></tr>
              </tbody>
            </table>
          ) : (
            <div>No trip details</div>
          )}
        </div>

        <div style={{ flex: 1 }}>
          <MapComponent mapKey={`trip-report-${challanNo || vehicleNo || Date.now()}`} center={[20.5937, 78.9629]} zoom={5} mapRef={mapRef}>
            {mapElements}
          </MapComponent>
        </div>
      </div>

      <Footer onToggleSidebar={() => {}} isSidebarVisible={true} />
    </div>
  );
};

export default TripReport;
