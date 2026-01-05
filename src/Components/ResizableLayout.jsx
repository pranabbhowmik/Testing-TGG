// import React, { useRef, useState } from 'react';
// import { Routes, Route } from 'react-router-dom';
// import Monitoring from '../Pages/Monitoring';
// import Messages from '../Pages/Messages';
// import Track from '../Pages/Track';
// import Reports from '../Pages/Reports';
// import Geofence from '../Pages/Geofence';
// import Units from '../Pages/Units';

// const ResizableLayout = () => {
//   const containerRef = useRef(null);
//   const [leftWidth, setLeftWidth] = useState(40); // Initial width in %

//   const handleMouseDown = (e) => {
//     e.preventDefault();
//     const container = containerRef.current;

//     const startX = e.clientX;
//     const startWidth = container.offsetWidth * (leftWidth / 100);

//     const handleMouseMove = (e) => {
//       const dx = e.clientX - startX;
//       const newLeftWidth = ((startWidth + dx) / container.offsetWidth) * 100;

//       if (newLeftWidth >= 20 && newLeftWidth <= 70) {
//         setLeftWidth(newLeftWidth);
//       }
//     };

//     const handleMouseUp = () => {
//       document.removeEventListener('mousemove', handleMouseMove);
//       document.removeEventListener('mouseup', handleMouseUp);
//     };

//     document.addEventListener('mousemove', handleMouseMove);
//     document.addEventListener('mouseup', handleMouseUp);
//   };

//   return (
//     <div ref={containerRef} className="d-flex flex-grow-1 position-relative" style={{ height: '100%' }}>
//       <div
//         className="p-3 border-end overflow-auto bg-light"
//         style={{ width: `${leftWidth}%`, minWidth: '200px' }}
//       >
//         <Routes>
//           <Route path="/monitoring" element={<Monitoring />} />
//           <Route path="/messages" element={<Messages />} />
//           <Route path="/track" element={<Track />} />
//           <Route path="/reports" element={<Reports />} />
//           <Route path="/geofence" element={<Geofence />} />
//           <Route path="/units" element={<Units />} />
//         </Routes>
//       </div>

//       {/* Draggable Divider */}
//       <div
//         onMouseDown={handleMouseDown}
//         style={{
//           width: '5px',
//           cursor: 'col-resize',
//           backgroundColor: '#ccc',
//           zIndex: 100,
//         }}
//       />

//       <div className="p-4 flex-grow-1 bg-white">
//         <h5>Main Content (60%)</h5>
//         <p>This section remains static when switching tabs.</p>
//       </div>
//     </div>
//   );
// };

// export default ResizableLayout;

import React from "react";
import { Routes, Route } from "react-router-dom";
import Monitoring from "../Pages/Monitoring";
import Messages from "../Pages/Messages";
import Track from "../Pages/Track";
import Reports from "../Pages/Trips";
import Geofence from "../Pages/Geofence";
import Units from "../Pages/Units";
import Dashboard from "../Pages/Dashboard";
import TripCreation from "../Pages/TripCreation";
import TripDetails from "../Pages/TripDetails";
import Paddy from "../Pages/Paddy";
import VehicleRegistration from "../Pages/VehicleRegistration";
import MovementToGodown from "../Pages/MovementToGodown";
import Stage1 from "../Pages/Stage1";
import Stage2 from "../Pages/Stage2";
import UserCreation from "../Pages/UserCreation";
import ResetPassword from "../Pages/ResetPassword";
import TripReport from "../Pages/TripReport";
import AllNotifications from "../Pages/AllNotification";
import StageKey from "../Pages/StageKey";

const ResizableLayout = () => {
  return (
    <div className="flex-grow-1 d-flex flex-column" style={{ height: "100%" }}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/monitoring" element={<Monitoring />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/track" element={<Track />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/geofence" element={<Geofence />} />
        <Route path="/units" element={<Units />} />
        {/* <Route path="/trips" element={<TripCreation />} /> */}
        <Route path="/trips" element={<TripDetails />} />
        <Route path="/tripreport" element={<TripReport />} />
        <Route path="/paddy" element={<Paddy />} />
        <Route path="/movement-to-godown" element={<MovementToGodown />} />
        <Route path="/stage1" element={<Stage1 />} />
        <Route path="/stage2" element={<Stage2 />} />
        <Route path="/vehicles" element={<VehicleRegistration />} />
        <Route path="/users" element={<UserCreation />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/all-notifications" element={<AllNotifications />} />
        <Route path="/stage-key" element={<StageKey />} />
      </Routes>
    </div>
  );
};

export default ResizableLayout;
