// import React, { useState, useEffect } from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Navigate,
//   useLocation,
// } from "react-router-dom";
// import Login from "./Components/LoginPage";
// import Header from "./Components/Header";
// import Monitoring from "./Pages/Monitoring";
// // import { GeofenceProvider } from "./context/GeofenceContext";  context provider

// import "leaflet/dist/leaflet.css";
// import "./App.css";
// import "./styles/Constants.css";
// import "animate.css";
// import "./styles/UserCreation.css";
// import "./styles/MapComponent.css";

// const ScrollToTop = () => {
//   const { pathname } = useLocation();
//   useEffect(() => {
//     window.scrollTo(0, 0);
//   }, [pathname]);
//   return null;
// };

// const App = () => {
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [userName, setUserName] = useState("");
//   const [loading, setLoading] = useState(true);

//   const handleLogin = (name) => {
//     setIsAuthenticated(true);
//     setUserName(name);
//     sessionStorage.setItem("isAuthenticated", "true");
//     sessionStorage.setItem("userName", name);
//   };

//   const handleLogout = () => {
//     setIsAuthenticated(false);
//     setUserName("");
//     sessionStorage.removeItem("isAuthenticated");
//     sessionStorage.removeItem("userName");
//   };

//   useEffect(() => {
//     const storedAuth = sessionStorage.getItem("isAuthenticated");
//     const storedName = sessionStorage.getItem("userName");
//     if (storedAuth === "true" && storedName) {
//       setIsAuthenticated(true);
//       setUserName(storedName);
//     }
//     setLoading(false);
//   }, []);

//   if (loading) {
//     return (
//       <div
//         style={{
//           height: "100vh",
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//         }}
//       >
//         Loading...
//       </div>
//     );
//   }

//   return (
//     <Router>
//       {/* <GeofenceProvider>  */}
//         <ScrollToTop />
//         <Routes>
//           <Route
//             path="/login"
//             element={
//               isAuthenticated ? (
//                 <Navigate to="/monitoring" replace />
//               ) : (
//                 <Login onLogin={handleLogin} />
//               )
//             }
//           />

//           <Route
//             path="/*"
//             element={
//               isAuthenticated ? (
//                 <Header onLogout={handleLogout} userName={userName} />
//               ) : (
//                 <Navigate to="/login" replace />
//               )
//             }
//           >
//             <Route path="monitoring" element={<Monitoring />} />
//             {/* 👇 you will add your other pages here */}
//             {/* <Route path="geofences" element={<Geofence />} /> */}
//             {/* <Route path="track" element={<Track />} /> */}
//           </Route>

//           <Route
//             path="/"
//             element={
//               <Navigate
//                 to={isAuthenticated ? "/monitoring" : "/login"}
//                 replace
//               />
//             }
//           />
//         </Routes>
//       {/* </GeofenceProvider> */}
//     </Router>
//   );
// };

// export default App;

//*--------------

// import React, { useState, useEffect } from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Navigate,
//   useLocation,
// } from "react-router-dom";

// import { ToastContainer } from "react-toastify";
// import Login from "./Components/LoginPage";
// import Header from "./Components/Header";

// import Monitoring from "./Pages/Monitoring";
// import Messages from "./Pages/Messages";
// import Track from "./Pages/Track";
// import Reports from "./Pages/Trips";
// import Geofence from "./Pages/Geofence";
// import Units from "./Pages/Units";
// import Dashboard from "./Pages/Dashboard";
// import TripDetails from "./Pages/TripDetails";
// import Paddy from "./Pages/Paddy";
// import VehicleRegistration from "./Pages/VehicleRegistration";
// import MovementToGodown from "./Pages/MovementToGodown";
// import Stage1 from "./Pages/Stage1";
// import Stage2 from "./Pages/Stage2";
// import UserCreation from "./Pages/UserCreation";
// import ResetPassword from "./Pages/ResetPassword";
// import TripReport from "./Pages/TripReport";
// import AllNotifications from "./Pages/AllNotification";
// import StageKey from "./Pages/StageKey";
// import TripRoute from "./Pages/TripRoute";
// import "leaflet/dist/leaflet.css";
// import "./App.css";
// import "./styles/Constants.css";
// import "animate.css";
// import "./styles/UserCreation.css";
// import "./styles/MapComponent.css";
// import "./styles/ResetPassword.css";
// import "./styles/NetworkStatus.css";
// import "./styles/TripNotifications.css";

// const ScrollToTop = () => {
//   const { pathname } = useLocation();
//   useEffect(() => {
//     window.scrollTo(0, 0);
//   }, [pathname]);
//   return null;
// };

// const App = () => {
//   const [isAuthenticated, setIsAuthenticated] = useState(
//     !!localStorage.getItem("accessToken")
//   );
//   const [loading, setLoading] = useState(true);

//   //-------code added for session persist on refresh

//   // Simplified handleLogin - just updates the state
//   const handleLogin = () => {
//     setIsAuthenticated(true);
//     sessionStorage.setItem("session-alive", "true"); // <-- IMPORTANT
//   };

//   // Simplified handleLogout
//   const handleLogout = () => {
//     localStorage.clear();
//     sessionStorage.clear();
//     setIsAuthenticated(false);
//   };
//   useEffect(() => {
//     const token = localStorage.getItem("accessToken");
//     const sessionAlive = sessionStorage.getItem("session-alive");

//     if (!token) {
//       // No token means user is not logged in
//       setIsAuthenticated(false);
//       return;
//     }

//     if (!sessionAlive) {
//       // Tab closed previously → clear everything
//       localStorage.clear();
//       setIsAuthenticated(false);
//     } else {
//       // Session still alive → keep user logged in
//       setIsAuthenticated(true);
//     }

//     // Restore session alive for this tab
//     sessionStorage.setItem("session-alive", "true");
//   }, []);

//   //---------code added for session persist on refresh

//   useEffect(() => {
//     // Main authentication check based on the reliable access token
//     const token = localStorage.getItem("accessToken");
//     setIsAuthenticated(!!token);
//     setLoading(false);
//   }, []);

//   if (loading) {
//     return (
//       <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//         <h5 className="text-white fw-semibold text-center">Loading...</h5>
//         <div className="loader-circle mt-3">
//           <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <Router>
//       <ToastContainer position="bottom-right" />
//       <ScrollToTop />

//       <Routes>
//         {/* 🔓 PUBLIC */}
//         <Route path="/" element={<Login onLogin={handleLogin} />} />
//         <Route path="/trip-route" element={<TripRoute />} />
//         {/* 🔐 PROTECTED */}
//         <Route
//           path="/*"
//           element={
//             isAuthenticated ? (
//               <Header onLogout={handleLogout} />
//             ) : (
//               <Navigate to="/" replace />
//             )
//           }
//         >
//           <Route path="dashboard" element={<Dashboard />} />
//           <Route path="monitoring" element={<Monitoring />} />
//           <Route path="messages" element={<Messages />} />
//           <Route path="track" element={<Track />} />
//           <Route path="reports" element={<Reports />} />
//           <Route path="geofence" element={<Geofence />} />
//           <Route path="units" element={<Units />} />
//           <Route path="trips" element={<TripDetails />} />
//           <Route path="tripreport" element={<TripReport />} />
//           <Route path="paddy" element={<Paddy />} />
//           <Route path="movement-to-godown" element={<MovementToGodown />} />
//           <Route path="stage1" element={<Stage1 />} />
//           <Route path="stage2" element={<Stage2 />} />
//           <Route path="vehicles" element={<VehicleRegistration />} />
//           <Route path="users" element={<UserCreation />} />
//           <Route path="reset-password" element={<ResetPassword />} />
//           <Route path="all-notifications" element={<AllNotifications />} />
//           <Route path="stage-key" element={<StageKey />} />
//         </Route>

//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </Router>
//   );
// };

// export default App;

// import React, { useState, useEffect } from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Navigate,
//   useLocation,
// } from "react-router-dom";

// import { ToastContainer } from "react-toastify";
// import Login from "./Components/LoginPage";
// import Header from "./Components/Header";
// import ResizableLayout from "./Components/ResizableLayout";
// import TripRoute from "./Pages/TripRoute";

// import "leaflet/dist/leaflet.css";
// import "./App.css";
// import "./styles/Constants.css";
// import "animate.css";
// import "./styles/UserCreation.css";
// import "./styles/MapComponent.css";
// import "./styles/ResetPassword.css";
// import "./styles/NetworkStatus.css";
// import "./styles/TripNotifications.css";

// const ScrollToTop = () => {
//   const { pathname } = useLocation();
//   useEffect(() => {
//     window.scrollTo(0, 0);
//   }, [pathname]);
//   return null;
// };

// const App = () => {
//   const [isAuthenticated, setIsAuthenticated] = useState(
//     !!localStorage.getItem("accessToken")
//   );
//   const [loading, setLoading] = useState(true);

//   const handleLogin = () => {
//     setIsAuthenticated(true);
//     sessionStorage.setItem("session-alive", "true");
//   };

//   const handleLogout = () => {
//     localStorage.clear();
//     sessionStorage.clear();
//     setIsAuthenticated(false);
//   };

//   useEffect(() => {
//     const token = localStorage.getItem("accessToken");
//     const sessionAlive = sessionStorage.getItem("session-alive");

//     if (!token || !sessionAlive) {
//       localStorage.clear();
//       setIsAuthenticated(false);
//     } else {
//       setIsAuthenticated(true);
//       sessionStorage.setItem("session-alive", "true");
//     }

//     setLoading(false);
//   }, []);

//   if (loading) {
//     return (
//       <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//         <h5 className="text-white fw-semibold">Loading...</h5>
//         <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//       </div>
//     );
//   }

//   return (
//     <Router>
//       <ToastContainer position="bottom-right" />
//       <ScrollToTop />

//       <Routes>
//         {/* 🔓 PUBLIC */}
//         <Route path="/" element={<Login onLogin={handleLogin} />} />
//         <Route path="/trip-route" element={<TripRoute />} />

//         {/* 🔐 PROTECTED */}
//         <Route
//           path="/*"
//           element={
//             isAuthenticated ? (
//               <Header onLogout={handleLogout} />
//             ) : (
//               <Navigate to="/" replace />
//             )
//           }
//         >
//           {/* 🔥 ALL PAGES COME FROM ResizableLayout */}
//           <Route path="*" element={<ResizableLayout />} />
//         </Route>

//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </Router>
//   );
// };

// export default App;

import React, { useState, useEffect } from "react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
    useLocation,
} from "react-router-dom";

import { ToastContainer } from "react-toastify";
import Header from "./Components/Header";
import Login from "./Components/LoginPage";
import TripRoute from "./Pages/TripRoute";

// 🔹 NORMAL IMPORTS (NO LAZY)
import Dashboard from "./Pages/Dashboard";
import Monitoring from "./Pages/Monitoring";
import Messages from "./Pages/Messages";
import Track from "./Pages/Track";
import Reports from "./Pages/Trips";
import Geofence from "./Pages/Geofence";
import Units from "./Pages/Units";
import TripDetails from "./Pages/TripDetails";
import TripReport from "./Pages/TripReport";
import Paddy from "./Pages/Paddy";
import MovementToGodown from "./Pages/MovementToGodown";
import Stage1 from "./Pages/Stage1";
import Stage2 from "./Pages/Stage2";
import VehicleRegistration from "./Pages/VehicleRegistration";
import UserCreation from "./Pages/UserCreation";
import ResetPassword from "./Pages/ResetPassword";
import AllNotifications from "./Pages/AllNotification";
import StageKey from "./Pages/StageKey";

// 🔹 Scroll to top on route change
const ScrollToTop = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
};

const App = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(
        !!localStorage.getItem("accessToken")
    );
    const [loading, setLoading] = useState(true);

    const handleLogin = () => {
        setIsAuthenticated(true);
        sessionStorage.setItem("session-alive", "true");
    };

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        setIsAuthenticated(false);
    };

    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        const sessionAlive = sessionStorage.getItem("session-alive");

        if (!token || !sessionAlive) {
            localStorage.clear();
            setIsAuthenticated(false);
        } else {
            setIsAuthenticated(true);
            sessionStorage.setItem("session-alive", "true");
        }

        setLoading(false);
    }, []);

    if (loading) {
        return (
            <div className="page-loader d-flex flex-column align-items-center justify-content-center">
                <h5 className="text-white fw-semibold">Loading...</h5>
                <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
            </div>
        );
    }

    return (
        <Router>
            <ToastContainer position="bottom-right" />
            <ScrollToTop />

            <Routes>
                {/* 🔓 PUBLIC ROUTES */}
                <Route path="/" element={<Login onLogin={handleLogin} />} />
                <Route path="/trip-route" element={<TripRoute />} />

                {/* 🔐 PROTECTED ROUTES */}
                <Route
                    path="/*"
                    element={
                        isAuthenticated ? (
                            <Header onLogout={handleLogout} />
                        ) : (
                            <Navigate to="/" replace />
                        )
                    }
                >
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="monitoring" element={<Monitoring />} />
                    <Route path="messages" element={<Messages />} />
                    <Route path="track" element={<Track />} />
                    <Route path="reports" element={<Reports />} />
                    <Route path="geofence" element={<Geofence />} />
                    <Route path="units" element={<Units />} />
                    <Route path="trips" element={<TripDetails />} />
                    <Route path="tripreport" element={<TripReport />} />
                    <Route path="paddy" element={<Paddy />} />
                    <Route
                        path="movement-to-godown"
                        element={<MovementToGodown />}
                    />
                    <Route path="stage1" element={<Stage1 />} />
                    <Route path="stage2" element={<Stage2 />} />
                    <Route path="vehicles" element={<VehicleRegistration />} />
                    <Route path="users" element={<UserCreation />} />
                    <Route path="reset-password" element={<ResetPassword />} />
                    <Route
                        path="all-notifications"
                        element={<AllNotifications />}
                    />
                    <Route path="stage-key" element={<StageKey />} />
                </Route>

                {/* ❌ FALLBACK */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
};

export default App;
