// src/components/MapModal.js
import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../styles/MapModal.css";

// Fix for default Leaflet icon issue with Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Custom Icon for Source 'S'
const sourceIcon = L.divIcon({
  className: 'custom-div-icon',
  html: "<div class='marker-label marker-label-s'>S</div>",
  iconSize: [30, 42],
  iconAnchor: [15, 42],
  popupAnchor: [0, -35]
});

// Custom Icon for Destination 'D'
const destinationIcon = L.divIcon({
  className: 'custom-div-icon',
  html: "<div class='marker-label marker-label-d'>D</div>",
  iconSize: [30, 42],
  iconAnchor: [15, 42],
  popupAnchor: [0, -35]
});

// Custom Icon for numbered destinations (if implementing multiple)
const numberedDestinationIcon = (number) => L.divIcon({
  className: 'custom-div-icon',
  html: `<div class='marker-label marker-label-numbered'>${number}</div>`,
  iconSize: [30, 42],
  iconAnchor: [15, 42],
  popupAnchor: [0, -35]
});


const MapModal = ({ isOpen, onClose, tripData }) => {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null); // Ref to store the Leaflet map instance

  useEffect(() => {
    if (isOpen && mapRef.current && tripData) {
      // Initialize Leaflet map only if it hasn't been initialized yet
      if (!leafletMapRef.current) {
        leafletMapRef.current = L.map(mapRef.current, {
          center: [20.5937, 78.9629], // Default center (e.g., center of India)
          zoom: 5,
          layers: [
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            })
          ]
        });
      }

      const map = leafletMapRef.current;
      map.invalidateSize(); // Invalidate size when modal opens, crucial for correct display

      // Clear existing markers/layers
      map.eachLayer((layer) => {
        if (layer instanceof L.Marker || layer instanceof L.Polyline) {
          map.removeLayer(layer);
        }
      });

      // --- Map Data Logic (Replace with actual API coordinates) ---
      // For demonstration, using dummy coordinates.
      // In a real app, tripData would have `source_lat`, `source_lng`, `dest_lat`, `dest_lng`
      // and potentially `current_lat`, `current_lng` for live tracking.

      const dummyCoordinates = {
        source: { lat: 13.0827, lng: 80.2707, name: tripData.sources_name || 'Source' }, // Chennai
        destination: { lat: 11.0168, lng: 76.9558, name: tripData.destinations_name || 'Destination' }, // Coimbatore
        // If you had an array of intermediate destinations:
        // intermediate_destinations: [
        //   { lat: 12.9716, lng: 77.5946, name: 'Bengaluru' },
        //   { lat: 10.7905, lng: 78.7047, name: 'Tiruchirappalli' },
        // ]
      };

      const pathPoints = [];
      let bounds = L.latLngBounds([]);

      // Add Source Marker 'S'
      const sLatLng = L.latLng(dummyCoordinates.source.lat, dummyCoordinates.source.lng);
      L.marker(sLatLng, { icon: sourceIcon })
        .addTo(map)
        .bindPopup(`<b>Source:</b> ${dummyCoordinates.source.name}`)
        .openPopup(); // Open source popup initially
      pathPoints.push(sLatLng);
      bounds.extend(sLatLng);

      // Add Multiple Destinations (if tripData supports it)
      // Assuming tripData.intermediate_destinations is an array of objects with lat/lng/name
      // if (tripData.intermediate_destinations && Array.isArray(tripData.intermediate_destinations) && tripData.intermediate_destinations.length > 0) {
      //   tripData.intermediate_destinations.forEach((dest, idx) => {
      //     const numLatLng = L.latLng(dest.lat, dest.lng);
      //     L.marker(numLatLng, { icon: numberedDestinationIcon(idx + 1) })
      //       .addTo(map)
      //       .bindPopup(`<b>Waypoint ${idx + 1}:</b> ${dest.name}`);
      //     pathPoints.push(numLatLng);
      //     bounds.extend(numLatLng);
      //   });
      // }

      // Add Final Destination Marker 'D'
      const dLatLng = L.latLng(dummyCoordinates.destination.lat, dummyCoordinates.destination.lng);
      L.marker(dLatLng, { icon: destinationIcon })
        .addTo(map)
        .bindPopup(`<b>Destination:</b> ${dummyCoordinates.destination.name}`);
      pathPoints.push(dLatLng);
      bounds.extend(dLatLng);

      // Draw Polyline for the path (simple straight line)
      if (pathPoints.length > 1) {
        L.polyline(pathPoints, { color: '#007bff', weight: 4, opacity: 0.7, dashArray: '10, 10' }).addTo(map);
      }

      // Fit map to the bounds of all markers
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50] }); // Add padding around the markers
      } else {
        // If no valid bounds (e.g., only one point), set to a default view
        map.setView(sLatLng || [20.5937, 78.9629], 10);
      }

    }

    // Cleanup function when modal closes or component unmounts
    return () => {
        // To prevent map from being destroyed and re-initialized every time
        // the modal opens and closes, we just remove all layers.
        // Destroying the map (`leafletMapRef.current.remove()`) is often
        // preferred if the map is complex and shouldn't persist.
        if (leafletMapRef.current) {
            leafletMapRef.current.eachLayer((layer) => {
                if (layer instanceof L.Marker || layer instanceof L.Polyline) {
                    leafletMapRef.current.removeLayer(layer);
                }
            });
            // Optional: If you want to totally destroy the map on close:
            // if (!isOpen) {
            //     leafletMapRef.current.remove();
            //     leafletMapRef.current = null;
            // }
        }
    };
  }, [isOpen, tripData]);

  if (!isOpen) return null;

  return (
    <div className="map-modal-overlay animate__animated animate__fadeIn">
      <div className="map-modal animate__animated animate__zoomIn">
        <div className="map-modal-header">
          <h5>Track Trip: {tripData?.id} - {tripData?.vehicle_no}</h5>
          <button className="close-button" onClick={onClose}>
            &times;
          </button>
        </div>
        <div className="map-modal-body">
          <div id="mapid" ref={mapRef} style={{ height: "400px", width: "100%" }}></div>
          {/* Display some trip details */}
          <div className="trip-info mt-3">
            <p><strong>Driver:</strong> {tripData?.drivers_name || 'N/A'}</p>
            <p><strong>Product:</strong> {tripData?.products_name || 'N/A'}</p>
            <p><strong>Status:</strong> {tripData?.status === "0" ? "Ongoing" : tripData?.status === "1" ? "Completed" : "Cancelled"}</p>
            <p><strong>From:</strong> {tripData?.sources_name || 'N/A'} <strong>To:</strong> {tripData?.destinations_name || 'N/A'}</p>
          </div>
        </div>
        <div className="map-modal-footer">
          <button className="btn btn-secondary btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default MapModal;