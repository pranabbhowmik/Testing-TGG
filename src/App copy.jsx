//*  19 april 2025


import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Components/LoginPage";
import Header from "./Components/Header";
import Monitoring from "./Pages/Monitoring";
import 'leaflet/dist/leaflet.css';
import './App.css';
import "./styles/Constants.css";
import 'animate.css'; // Import animate.css
import './styles/UserCreation.css';
const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");

  const handleLogin = (name) => {
    setIsAuthenticated(true);
    setUserName(name);
    // Store authentication state and username in sessionStorage
    sessionStorage.setItem("isAuthenticated", "true");
    sessionStorage.setItem("userName", name);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserName("");
    // Clear session storage
    sessionStorage.removeItem("isAuthenticated");
    sessionStorage.removeItem("userName");
  };

  // Check sessionStorage on initial load
  React.useEffect(() => {
    const storedAuth = sessionStorage.getItem("isAuthenticated");
    const storedName = sessionStorage.getItem("userName");
    if (storedAuth === "true" && storedName) {
      setIsAuthenticated(true);
      setUserName(storedName);
    }
  }, []);

  return (
    <Router>
      <Routes>
        {/* Login route - always accessible */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/monitoring" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />

        {/* Protected routes */}
        <Route
          path="/*"
          element={
            isAuthenticated || sessionStorage.getItem("isAuthenticated") ? (
              <Header 
                onLogout={handleLogout} 
                userName={userName || sessionStorage.getItem("userName")} 
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route path="monitoring" element={<Monitoring />} />
          {/* Add other protected routes here */}
        </Route>

        {/* Root path redirect */}
        <Route
          path="/"
          element={
            <Navigate to={isAuthenticated ? "/monitoring" : "/login"} replace />
          }
        />
      </Routes>
    </Router>
  );
};

export default App;