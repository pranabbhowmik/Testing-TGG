// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import "../styles/Login.css";
// import backgroundVideo from "../assets/video.mp4";

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);
//   const navigate = useNavigate(); // Keep for future use

//   useEffect(() => {
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!username.trim() || !password.trim()) {
//       setError("Please enter both username and password");
//       setLoading(false);
//       return;
//     }

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       if (response.data.access_token) {
//         localStorage.setItem("accessToken", response.data.access_token);
//         localStorage.setItem("userData", JSON.stringify({ username: username.trim() }));

//         if (onLogin) onLogin(username.trim());

//         // HARD REDIRECT — 100% WORKS
//         // window.location.href = "/monitoring";
//         navigate('/monitoring')
//       }
//     } catch (err) {
//       setError(err.response?.data?.detail || "Invalid Login Credentials.");
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword(s => !s);

//   return (
//     <>
//       {pageLoading && (
//         <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//           <div className="loader-circle mb-3">
//             <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//           </div>
//           <h5 className="text-white fw-semibold text-center">
//             WEST BENGAL CIVIL SUPPLIES PORTAL...
//           </h5>
//         </div>
//       )}

//       <div
//         className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`}
//         style={{ display: pageLoading ? "none" : "block" }}
//       >
//         <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//           Your browser does not support the video tag.
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img
//                 src="/assets/images/logo.webp"
//                 alt="Logo"
//                 width={75}
//                 height={75}
//                 className="me-2"
//                 onError={(e) => (e.target.style.display = "none")}
//               />
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Welcome Back</h5>

//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">Username</label>
//               <input
//                 type="text"
//                 id="username"
//                 className={`form-control ${error ? "is-invalid" : ""}`}
//                 placeholder="Enter Username"
//                 value={username}
//                 onChange={handleInputChange(setUsername)}
//                 autoFocus
//                 disabled={loading}
//               />
//             </div>

//             <div className="mb-4">
//               <label htmlFor="password" className="form-label">Password</label>
//               <div className="input-group">
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   id="password"
//                   className={`form-control ${error ? "is-invalid" : ""}`}
//                   placeholder="Enter Password"
//                   value={password}
//                   onChange={handleInputChange(setPassword)}
//                   disabled={loading}
//                 />
//                 <button
//                   type="button"
//                   className="btn btn-outline-secondary password-toggle-btn"
//                   onClick={toggleShowPassword}
//                   disabled={loading}
//                   title={showPassword ? "Hide password" : "Show password"}
//                   style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
//                 >
//                   <i className={`bx ${showPassword ? "bx-hide" : "bx-show"} fs-5`}></i>
//                 </button>
//               </div>
//             </div>

//             <button
//               type="submit"
//               className={`btn btn-primary w-100 mb-3 login-button ${error ? "shake" : ""}`}
//               disabled={loading || !username.trim() || !password.trim()}
//             >
//               {loading ? (
//                 <>
//                   <i className="bx bx-loader-alt bx-spin me-2"></i>
//                   Logging In...
//                 </>
//               ) : (
//                 "Login"
//               )}
//             </button>
//           </form>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Login;

//*     30 oct 2025

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import "../styles/Login.css";
// import backgroundVideo from "../assets/video.mp4";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!username.trim() || !password.trim()) {
//       setError("Please enter both username and password");
//       setLoading(false);
//       return;
//     }

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       const { access_token, user, first_login } = response.data;

//       if (access_token) {
//         // Store token and FULL user data
//         localStorage.setItem("accessToken", access_token);
//         localStorage.setItem("userData", JSON.stringify(user));

//         if (onLogin) onLogin(user.username);

//         // Check for first_login flag
//         if (first_login=="true") {
//           toast.info("This is your first login. Please reset your password.");
//           navigate('/reset-password');
//           return; // Stop further execution
//         }

//         // Role-based navigation
//         const isOem = user.roles.some(role => role.name === 'oem');
//         if (isOem) {
//           navigate('/vehicle-registration');
//         } else {
//           navigate('/monitoring');
//         }
//       }
//     } catch (err) {
//       setError(err.response?.data?.detail || "Invalid Login Credentials.");
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword(s => !s);

//   return (
//     <>
//       <ToastContainer position="top-right" autoClose={3000} />
//       {pageLoading && (
//         <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//           <div className="loader-circle mb-3">
//             <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//           </div>
//           <h5 className="text-white fw-semibold text-center">
//             WEST BENGAL CIVIL SUPPLIES PORTAL...
//           </h5>
//         </div>
//       )}

//       <div className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`} style={{ display: pageLoading ? "none" : "block" }}>
//         <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//           Your browser does not support the video tag.
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img src="/assets/images/logo.webp" alt="Logo" width={75} height={75} className="me-2" onError={(e) => (e.target.style.display = "none")}/>
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Welcome Back</h5>
//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">Username</label>
//               <input type="text" id="username" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Username" value={username} onChange={handleInputChange(setUsername)} autoFocus disabled={loading}/>
//             </div>

//             <div className="mb-4">
//               <label htmlFor="password" className="form-label">Password</label>
//               <div className="input-group">
//                 <input type={showPassword ? "text" : "password"} id="password" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Password" value={password} onChange={handleInputChange(setPassword)} disabled={loading}/>
//                 <button type="button" className="btn btn-outline-secondary password-toggle-btn" onClick={toggleShowPassword} disabled={loading} title={showPassword ? "Hide password" : "Show password"} style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}>
//                   <i className={`bx ${showPassword ? "bx-hide" : "bx-show"} fs-5`}></i>
//                 </button>
//               </div>
//             </div>

//             <button type="submit" className={`btn btn-primary w-100 mb-3 login-button ${error ? "shake" : ""}`} disabled={loading || !username.trim() || !password.trim()}>
//               {loading ? (<><i className="bx bx-loader-alt bx-spin me-2"></i>Logging In...</>) : ("Login")}
//             </button>
//           </form>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Login;

//*  2nd version

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import "../styles/Login.css";
// import backgroundVideo from "../assets/video.mp4";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!username.trim() || !password.trim()) {
//       setError("Please enter both username and password");
//       setLoading(false);
//       return;
//     }

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       const { access_token, user, first_login } = response.data;

//       if (access_token) {
//         localStorage.setItem("accessToken", access_token);
//         localStorage.setItem("userData", JSON.stringify(user));

//         if (onLogin) onLogin(user.username);

//         // --- CORRECTED NAVIGATION LOGIC ---
//         // Priority 1: Check for first login
//         if (first_login) {
//           toast.info("This is your first login. Please reset your password.", { autoClose: 5000 });
//           navigate('/reset-password');
//           return; // IMPORTANT: Stop further execution
//         }

//         // Priority 2: Check for OEM role
//         const isOem = user.roles.some(role => role.name === 'oem');
//         if (isOem) {
//           navigate('/vehicle-registration');
//         }
//         // Priority 3: Default navigation
//         else {
//           navigate('/monitoring');
//         }
//       }
//     } catch (err) {
//       setError(err.response?.data?.detail || "Invalid Login Credentials.");
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword(s => !s);

//   return (
//     <>
//       <ToastContainer position="top-right" />
//       {pageLoading && (
//         <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//           <div className="loader-circle mb-3">
//             <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//           </div>
//           <h5 className="text-white fw-semibold text-center">
//             WEST BENGAL CIVIL SUPPLIES PORTAL...
//           </h5>
//         </div>
//       )}

//       <div className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`} style={{ display: pageLoading ? "none" : "block" }}>
//         <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img src="/assets/images/logo.webp" alt="Logo" width={75} height={75} className="me-2" onError={(e) => (e.target.style.display = "none")}/>
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Welcome Back</h5>
//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">Username</label>
//               <input type="text" id="username" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Username" value={username} onChange={handleInputChange(setUsername)} autoFocus disabled={loading}/>
//             </div>

//             <div className="mb-4">
//               <label htmlFor="password" className="form-label">Password</label>
//               <div className="input-group">
//                 <input type={showPassword ? "text" : "password"} id="password" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Password" value={password} onChange={handleInputChange(setPassword)} disabled={loading}/>
//                 <button type="button" className="btn btn-outline-secondary password-toggle-btn" onClick={toggleShowPassword} disabled={loading} title={showPassword ? "Hide password" : "Show password"} style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}>
//                   <i className={`bx ${showPassword ? "bx-hide" : "bx-show"} fs-5`}></i>
//                 </button>
//               </div>
//             </div>

//             <button type="submit" className={`btn btn-primary w-100 mb-3 login-button ${error ? "shake" : ""}`} disabled={loading || !username.trim() || !password.trim()}>
//               {loading ? (<><i className="bx bx-loader-alt bx-spin me-2"></i>Logging In...</>) : ("Login")}
//             </button>
//           </form>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Login;

//*--------------------

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import "../styles/Login.css";
// import backgroundVideo from "../assets/video.mp4";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!username.trim() || !password.trim()) {
//       setError("Please enter both username and password");
//       setLoading(false);
//       return;
//     }

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       // Ensure we have data before proceeding
//       if (!response.data || !response.data.access_token) {
//         throw new Error("Invalid response from server.");
//       }

//       const { access_token, user, first_login } = response.data;

//       // 1. Store credentials and update parent state FIRST
//       localStorage.setItem("accessToken", access_token);
//       localStorage.setItem("userData", JSON.stringify(user));
//       if (onLogin) onLogin(user); // Pass the whole user object

//       // 2. Perform navigation logic AFTER state is set
//       // Use a small timeout to allow the parent component to re-render before we navigate
//       setTimeout(() => {
//         // Priority 1: Check for first login
//         if (first_login) {
//           toast.info("This is your first login. Please reset your password.", { autoClose: 5000 });
//           navigate('/reset-password');
//           return;
//         }

//         // Priority 2: Check for OEM role
//         const isOem = user.roles?.some(role => role.name === 'oem');
//         if (isOem) {
//           navigate('/vehicle-registration');
//         }
//         // Priority 3: Default navigation
//         else {
//           navigate('/monitoring');
//         }
//       }, 100); // A small delay is often enough to prevent the race condition

//     } catch (err) {
//       setError(err.response?.data?.detail || "Invalid Login Credentials.");
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword(s => !s);

//   return (
//     <>
//       <ToastContainer position="top-right" />
//         {pageLoading && (
//         <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//           <div className="loader-circle mb-3">
//             <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//           </div>
//           <h5 className="text-white fw-semibold text-center">
//             WEST BENGAL CIVIL SUPPLIES PORTAL...
//           </h5>
//         </div>
//       )}
//       <div className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`} style={{ display: pageLoading ? "none" : "block" }}>
//        <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img src="/assets/images/logo.webp" alt="Logo" width={75} height={75} className="me-2" onError={(e) => (e.target.style.display = "none")}/>
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Welcome Back</h5>
//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">Username</label>
//               <input type="text" id="username" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Username" value={username} onChange={handleInputChange(setUsername)} autoFocus disabled={loading}/>
//             </div>

//             <div className="mb-4">
//               <label htmlFor="password" className="form-label">Password</label>
//               <div className="input-group">
//                 <input type={showPassword ? "text" : "password"} id="password" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Password" value={password} onChange={handleInputChange(setPassword)} disabled={loading}/>
//                 <button type="button" className="btn btn-outline-secondary password-toggle-btn" onClick={toggleShowPassword} disabled={loading} title={showPassword ? "Hide password" : "Show password"} style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}>
//                   <i className={`bx ${showPassword ? "bx-hide" : "bx-show"} fs-5`}></i>
//                 </button>
//               </div>
//             </div>

//             <button type="submit" className={`btn btn-primary w-100 mb-3 login-button ${error ? "shake" : ""}`} disabled={loading || !username.trim() || !password.trim()}>
//               {loading ? (<><i className="bx bx-loader-alt bx-spin me-2"></i>Logging In...</>) : ("Login")}
//             </button>
//           </form>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Login;

//*--------------

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../Apicalling/api";
import "../styles/Login.css";
// import backgroundVideo from "../assets/images/truck-login.png";
// import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import logo from "../assets/images/wb-logo.png";
const Login = ({ onLogin }) => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // If a user who is already logged in visits /login, redirect them away.
        if (localStorage.getItem("accessToken")) {
            navigate("/monitoring");
        }
        const timer = setTimeout(() => setPageLoading(false), 1500);
        return () => clearTimeout(timer);
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        if (!username.trim() || !password.trim()) {
            setError("Please enter both username and password");
            setLoading(false);
            return;
        }

        try {
            const formData = new URLSearchParams();
            formData.append("username", username.trim());
            formData.append("password", password);

            const response = await api.post("auth/login", formData, {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
            });

            const { user, first_login } = response.data;
            console.log("valuesstart");
            console.log(user.api_token);
            console.log("valuesend");
            const apiTokenValue = user.api_token;
            if (apiTokenValue) {
                localStorage.setItem("accessToken", apiTokenValue);
                localStorage.setItem("userData", JSON.stringify(user));

                // Signal to App.jsx that auth state has changed
                if (onLogin) onLogin();

                // Priority 1: Check for first login
                if (first_login) {
                    // toast.info("This is your first login. Please reset your password.", {
                    //   autoClose: 5000,
                    // });
                    // Delay navigation to let toast render and user interact
                    setTimeout(() => {
                        navigate("/reset-password");
                    }, 500); // Adjust delay as needed (e.g., 300-1000ms)

                    return;
                }

                // Priority 2: Check for OEM role
                const isOem = user.roles.some((role) => role.name === "oem");
                if (isOem) {
                    navigate("/vehicles");
                }
                // Priority 3: Default navigation
                else {
                    navigate("/vehicles");
                }
            }
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                    "Server Busy , Please try again later."
            );
            console.error("Login error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (setter) => (e) => {
        setter(e.target.value);
        if (error) setError("");
    };

    const toggleShowPassword = () => setShowPassword((s) => !s);
    return (
        <>
            {pageLoading && (
                <div className="page-loader d-flex flex-column align-items-center justify-content-center">
                    <div
                        className="bg-white p-2 border-rounded  mb-3"
                        style={{ borderRadius: "10px" }}
                    >
                        <img
                            src={logo}
                            alt="Loading..."
                            style={{ height: "100px" }}
                        />
                    </div>
                    <h5 className="text-white fw-semibold text-center">
                        WEST BENGAL CIVIL SUPPLIES PORTAL...
                    </h5>
                    <div className="loader-circle mt-3">
                        <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
                    </div>
                </div>
            )}
            <div
                className={`login-container ${
                    pageLoading ? "fade-out" : "fade-in"
                }`}
                style={{ display: pageLoading ? "none" : "block" }}
            >
                <div className="login-overlay d-flex justify-content-center align-items-center">
                    <form
                        onSubmit={handleSubmit}
                        className="login-form p-4 rounded"
                    >
                        <div className="d-flex align-items-center justify-content-center mb-4">
                            <img
                                src="/assets/images/logo.webp"
                                alt="Logo"
                                width={75}
                                height={75}
                                className="me-2"
                                onError={(e) =>
                                    (e.target.style.display = "none")
                                }
                            />
                        </div>

                        <h3 className="mb-2 text-center fw-bold text-success">
                            Welcome to{" "}
                            <span style={{ color: "orange" }}>VLTS</span>
                        </h3>
                        <h5 className="mb-4 text-center fw-semibold">Login</h5>
                        {error && (
                            <div className="login-error-text mb-3">{error}</div>
                        )}

                        <div className="mb-3">
                            <label htmlFor="username" className="form-label">
                                Username
                            </label>
                            <input
                                type="text"
                                id="username"
                                className={`form-control ${
                                    error ? "is-invalid" : ""
                                }`}
                                placeholder="Enter Username"
                                value={username}
                                onChange={handleInputChange(setUsername)}
                                autoFocus
                                disabled={loading}
                            />
                        </div>

                        <div className="mb-4">
                            <label htmlFor="password" className="form-label">
                                Password
                            </label>
                            <div className="input-group">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    className={`form-control ${
                                        error ? "is-invalid" : ""
                                    }`}
                                    placeholder="Enter Password"
                                    value={password}
                                    onChange={handleInputChange(setPassword)}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary password-toggle-btn"
                                    onClick={toggleShowPassword}
                                    disabled={loading}
                                    title={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    style={{
                                        borderTopLeftRadius: 0,
                                        borderBottomLeftRadius: 0,
                                    }}
                                >
                                    <i
                                        className={`bx ${
                                            showPassword ? "bx-hide" : "bx-show"
                                        } fs-5`}
                                    ></i>
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className={`btn btn-primary w-100 mb-3 login-button ${
                                error ? "shake" : ""
                            }`}
                            disabled={
                                loading || !username.trim() || !password.trim()
                            }
                        >
                            {loading ? (
                                <>
                                    <i className="bx bx-loader-alt bx-spin me-2"></i>
                                    Logging In...
                                </>
                            ) : (
                                "Login"
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
};

export default Login;
