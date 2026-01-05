import React, { useRef, useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import "../styles/Monitoring.css";
import Footer from '../Components/Footer';

// Leaflet icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const MapWithResize = ({ isSidebarVisible, leftWidth }) => {
  const map = useMap();

  useEffect(() => {
    const resizeMap = () => {
      setTimeout(() => {
        map.invalidateSize();
      }, 10);
    };

    resizeMap();

    // Add debounced resize listener
    const debouncedResize = debounce(resizeMap, 100);
    window.addEventListener('resize', debouncedResize);

    return () => {
      window.removeEventListener('resize', debouncedResize);
    };
  }, [isSidebarVisible, leftWidth, map]);

  return null;
};

// Simple debounce function
const debounce = (func, delay) => {
  let timeout;
  return function () {
    const context = this;
    const args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), delay);
  };
};

const iconList = [
  { icon: "target-lock", label: "Track unit on map" },
  { icon: "minus-circle", label: "Latest State: moving" },
  { icon: "pause", label: "Pause tracking" },
  { icon: "circle", label: "Status indicator" },
  { icon: "image", label: "Image" },
  { icon: "video", label: "Live Video" },
  { icon: "play-circle", label: "Play history" },
]; 
const VehicleDetailsCard = ({ position, onMouseEnter, onMouseLeave }) => {
  const tableStyle = {
    width: '100%',
    marginBottom: '8px',
    borderCollapse: 'collapse',
    border: '1px solid #ccc',
  };

  const cellStyle = {
    border: '1px solid #ccc',
    padding: '4px 6px',
    verticalAlign: 'top',
  };

  return (
    <div
      className="vehicle-details-card"
      style={{
        position: 'fixed',
        left: `${position.x + 15}px`,
        top: `${position.y + 15}px`,
        zIndex: 1000,
        width: '400px',
        maxHeight: '500px',
        overflowY: 'scroll',
        backgroundColor: 'white',
        padding: '12px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        pointerEvents: 'auto',
        fontSize: '13px'
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div>
          <h5 style={{ marginBottom: '4px', color: '#2c3e50' }}>Volvo-77</h5>
        </div>
        <div style={{ fontSize: '12px', color: '#888', marginBottom: '6px' }}>
          2025-04-11 18:13:38
        </div>
      </div>
      <p style={{ marginBottom: '8px' }}>
        Velma Wada ,Mallaram, 2-54/2, Mallaram, Malharrao, Jayashankar Bhupalapally, Telangana 505184, India
      </p>

      <table style={tableStyle}>
        <tbody>
          <tr>
            <td style={cellStyle}>🚗 23 km/h</td>
            <td style={cellStyle}>📡 14</td>
          </tr>
        </tbody>
      </table>

      <strong>Sensor values:</strong>
      <table style={tableStyle}>
        <tbody>
          <tr>
            <td style={cellStyle}><strong>Ignition:</strong> On</td>
            <td style={cellStyle}><strong>Engine Hours:</strong> On</td>
          </tr>
          <tr>
            <td style={cellStyle}><strong>Main Power:</strong> 26.52 V</td>
            <td style={cellStyle}><strong>Number of Satellites:</strong> 14.00</td>
          </tr>
        </tbody>
      </table>

      <strong>Parameters:</strong>
      <table style={tableStyle}>
        <tbody>
          <tr><td style={cellStyle}>battery: 4.13</td><td style={cellStyle}>box: 1</td></tr>
          <tr><td style={cellStyle}>can_1: 0</td><td style={cellStyle}>can_10: 0</td></tr>
          <tr><td style={cellStyle}>can_11: 209859658653839</td><td style={cellStyle}>can_12: 0</td></tr>
          <tr><td style={cellStyle}>can_13: 0</td><td style={cellStyle}>can_14: 0</td></tr>
          <tr><td style={cellStyle}>can_2: 0</td><td style={cellStyle}>can_3: 0</td></tr>
          <tr><td style={cellStyle}>can_4: 26520</td><td style={cellStyle}>can_5: 173</td></tr>
          <tr><td style={cellStyle}>can_6: 1</td><td style={cellStyle}>can_7: 0</td></tr>
          <tr><td style={cellStyle}>can_8: 0</td><td style={cellStyle}>can_9: 0</td></tr>
          <tr><td style={{ ...cellStyle }} colSpan="2">ccid_num: 89914906500020016630</td></tr>
          <tr><td style={{ ...cellStyle }} colSpan="2">fw_ver: 55L_TGG_CC_V1.14</td></tr>
        </tbody>
      </table>
    </div>
  );
};



const Monitoring = () => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [leftWidth, setLeftWidth] = useState(42);
  const containerRef = useRef(null);
  const [showPopup, setShowPopup] = useState(false);
  const [hoveredVehicle, setHoveredVehicle] = useState(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  const vehicles = [
    { id: 1, name: 'Volvo_Excavator_11', location: 'Velma Wada, Mallaram', status: 'Active', lastUpdate: '5 mins ago', speed: '42 km/h' },
    { id: 2, name: 'Volvo_Excavator_58', location: 'Velma Wada, Mallaram', status: 'Idle', lastUpdate: '12 mins ago', speed: '0 km/h' },
    { id: 3, name: 'CAT_Truck_09', location: 'Bheemgal Road, Telangana', status: 'Active', lastUpdate: '3 mins ago', speed: '38 km/h' },
    { id: 4, name: 'JCB_Backhoe_24', location: 'Kamareddy District, TS', status: 'Maintenance', lastUpdate: '1 hour ago', speed: '0 km/h' },
    { id: 5, name: 'Tata_Tipper_32', location: 'Mancherial Mines Area', status: 'Active', lastUpdate: '7 mins ago', speed: '55 km/h' },
    { id: 6, name: 'AshokLeyland_Dumper_17', location: 'Godavari Bridge East', status: 'Active', lastUpdate: '2 mins ago', speed: '28 km/h' },
    { id: 7, name: 'Komatsu_Dozer_03', location: 'Adilabad Sector Zone 2', status: 'Idle', lastUpdate: '15 mins ago', speed: '0 km/h' },
    { id: 8, name: 'Hitachi_Excavator_19', location: 'Warangal Industrial Belt', status: 'Active', lastUpdate: '4 mins ago', speed: '0 km/h' },
    { id: 9, name: 'Hyundai_Truck_41', location: 'Nagpur Ring Road', status: 'Moving', lastUpdate: '1 min ago', speed: '62 km/h' },
    { id: 10, name: 'Mahindra_Tipper_10', location: 'Medchal Depot Yard', status: 'Active', lastUpdate: '8 mins ago', speed: '0 km/h' },
  ];

  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  const handleIconClick = (iconName, vehicle) => {
    console.log(`Icon "${iconName}" clicked for vehicle:`, vehicle);
  };

  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    setSelectedVehicles(newSelectAll ? vehicles.map(v => v.id) : []);
  };

  const handleRowSelect = (id) => {
    const updated = selectedVehicles.includes(id)
      ? selectedVehicles.filter(item => item !== id)
      : [...selectedVehicles, id];
    setSelectedVehicles(updated);
    setSelectAll(updated.length === vehicles.length);
  };

  const handleMouseDown = (e) => {
    if (!isSidebarVisible) return;
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const container = containerRef.current;
    const startX = e.clientX;
    const containerWidth = container.offsetWidth;
    const startWidth = containerWidth * (leftWidth / 100);

    const handleMouseMove = (e) => {
      const dx = e.clientX - startX;
      let newLeftWidth = ((startWidth + dx) / containerWidth) * 100;

      // Constrain between 25% and 65%
      newLeftWidth = Math.max(30, Math.min(45, newLeftWidth));

      setLeftWidth(newLeftWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleVehicleNameHover = (vehicle, e) => {
    setHoveredVehicle(vehicle);
    const rect = e.target.getBoundingClientRect();
    setHoverPosition({
      x: rect.left,
      y: rect.top
    });
  };

  const handleVehicleNameLeave = () => {
    if (!isCardHovered) {
      setHoveredVehicle(null);
    }
  };

  const handleCardMouseEnter = () => {
    setIsCardHovered(true);
  };

  const handleCardMouseLeave = () => {
    setIsCardHovered(false);
    setHoveredVehicle(null);
  };

  return (
    <div className="monitoring-container">
      <div
        ref={containerRef}
        className="d-flex main-content-wrapper"
        style={{
          height: 'calc(100vh - 60px)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Sidebar */}
        <div
          className={`sidebar-container ${isSidebarVisible ? 'visible' : 'hidden'}`}
          style={{
            width: isSidebarVisible ? `${leftWidth}%` : '0',
            minWidth: isSidebarVisible ? '250px' : '0',
            transition: isResizing ? 'none' : 'width 0.2s ease-out'
          }}
        >
          <div className="sidebar-header">
            <input
              type="text"
              className="form-control form-control-sm search-input"
              placeholder="Search vehicles..."
            />
            <div className="sidebar-actions" onClick={() => setShowPopup(!showPopup)}>
              <i className="bx bx-dots-vertical-rounded fs-15" />
            </div>
          </div>

          <div className="table-container">
            <table className="table table-hover align-middle vehicle-table">
              <thead>
                <tr>
                  <th className="checkbox-cell">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={selectAll}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th colSpan={4} className="vehicle-actions-header">Vehicle Actions</th>
                </tr>
              </thead>
              <tbody className='table-body'>
                {vehicles.map((vehicle, vIndex) => (
                  <tr className="vehicle-row" key={vehicle.id}>
                    <td className="checkbox-cell">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selectedVehicles.includes(vehicle.id)}
                        onChange={() => handleRowSelect(vehicle.id)}
                      />
                    </td>
                    <td className="vehicle-info-cell">
                      <div className="d-flex align-items-center gap-2 text-truncate">
                        <img
                          src="https://cdn-icons-png.flaticon.com/512/743/743007.png"
                          className="vehicle-icon"
                          alt="vehicle"
                        />
                        <span
                          className="vehicle-name"
                          title={vehicle.name}
                          onMouseEnter={(e) => handleVehicleNameHover(vehicle, e)}
                          onMouseLeave={handleVehicleNameLeave}
                        >
                          {vehicle.name}
                        </span>
                      </div>
                    </td>
                    <td className="vehicle-location-cell text-truncate" title={vehicle.location}>
                      {vehicle.location}
                    </td>
                    <td className="action-icons-cell">
                      <div className="d-flex justify-content-center">
                        {iconList.map((item, index) => (
                          <span
                            key={index}
                            className="action-icon-wrapper"
                            onMouseEnter={() => setHoveredIndex(`${vIndex}-${index}`)}
                            onMouseLeave={() => setHoveredIndex(null)}
                            onClick={() => handleIconClick(item.icon, vehicle)}
                          >
                            <i className={`bx bx-${item.icon} action-icon`}></i>
                            {hoveredIndex === `${vIndex}-${index}` && (
                              <div className="icon-tooltip">{item.label}</div>
                            )}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Resizer Line */}
        {isSidebarVisible && (
          <div
            className="resizer-line"
            onMouseDown={handleMouseDown}
            style={{ cursor: 'col-resize' }}
          />
        )}

        {/* Map Container */}
        <div
          className="map-container"
          style={{
            width: isSidebarVisible ? `${100 - leftWidth}%` : '100%',
            height: '98%',
            transition: isResizing ? 'none' : 'width 0.2s ease-out'
          }}
        >
          <MapContainer
            center={[21.1458, 79.0882]}
            zoom={6}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
            />
            <MapWithResize isSidebarVisible={isSidebarVisible} leftWidth={leftWidth} />
            <Marker position={[21.1458, 79.0882]}>
              <Popup>Vehicle Location</Popup>
            </Marker>
          </MapContainer>
        </div>

        {/* Vehicle Details Card */}
        {hoveredVehicle && (
          <VehicleDetailsCard
            vehicle={hoveredVehicle}
            position={hoverPosition}
            onMouseEnter={handleCardMouseEnter}
            onMouseLeave={handleCardMouseLeave}
          />
        )}
      </div>

      <Footer onToggleSidebar={() => setIsSidebarVisible(!isSidebarVisible)} />
    </div>
  );
};

export default Monitoring;