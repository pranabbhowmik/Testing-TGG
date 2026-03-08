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
// -----------------------------11 feb 2026-----------------------------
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
//   const [loginType, setLoginType] = useState("rice"); // Default to Rice Mill/CMR Agency
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);

//   // OTP related states
//   const [showOtpModal, setShowOtpModal] = useState(false);
//   const [loginToken, setLoginToken] = useState("");
//   const [transactionId, setTransactionId] = useState("");
//   const [otp, setOtp] = useState(["", "", "", ""]);
//   const [otpLoading, setOtpLoading] = useState(false);

//   const navigate = useNavigate();

//   useEffect(() => {
//     // If a user who is already logged in visits /login, redirect them away.
//     if (localStorage.getItem("accessToken")) {
//       navigate("/monitoring");
//     }
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, [navigate]);

//   const handleTypeChange = (e) => {
//     const newType = e.target.value;
//     setLoginType(newType);
//     setError("");
//   };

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

//       let endpoint;

//       // Determine endpoint based on login type
//       if (loginType === "oem") {
//         // OEM/Sub-OEM uses the old flow (direct login)
//         endpoint = "auth/login";
//       } else {
//         // Rice Mill/CMR Agency and Others use new OTP flow
//         endpoint = "auth/login_new";
//       }

//       const response = await api.post(endpoint, formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       // Handle OEM direct login (old flow)
//       if (loginType === "oem") {
//         const { user, first_login } = response.data;
//         const apiTokenValue = user.api_token;

//         if (apiTokenValue) {
//           localStorage.setItem("accessToken", apiTokenValue);
//           localStorage.setItem("userData", JSON.stringify(user));

//           if (onLogin) onLogin();

//           if (first_login) {
//             setTimeout(() => {
//               navigate("/reset-password");
//             }, 500);
//             return;
//           }

//           const isOem = user.roles.some((role) => role.name === "oem");
//           if (isOem) {
//             navigate("/vehicles");
//           } else {
//             navigate("/vehicles");
//           }
//         }
//       } else {
//         // Handle Rice Mill/CMR Agency and Others (OTP flow)
//         if (response.data.status === "success") {
//           setLoginToken(response.data.data.loginToken);
//           setTransactionId(response.data.data.transactionId);
//           setShowOtpModal(true);
//           toast.success(
//             "OTP sent successfully to your registered mobile number",
//             {
//               autoClose: 3000,
//             },
//           );
//         }
//       }
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//           err.response?.data?.message ||
//           "Server Busy, Please try again later.",
//       );
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleOtpChange = (index, value) => {
//     // Only allow numbers
//     if (value && !/^\d$/.test(value)) return;

//     const newOtp = [...otp];
//     newOtp[index] = value;
//     setOtp(newOtp);

//     // Auto-focus next input
//     if (value && index < 3) {
//       document.getElementById(`otp-${index + 1}`)?.focus();
//     }
//   };

//   const handleOtpKeyDown = (index, e) => {
//     // Handle backspace
//     if (e.key === "Backspace" && !otp[index] && index > 0) {
//       document.getElementById(`otp-${index - 1}`)?.focus();
//     }
//   };

//   const handleOtpPaste = (e) => {
//     e.preventDefault();
//     const pastedData = e.clipboardData.getData("text").slice(0, 4);

//     if (/^\d+$/.test(pastedData)) {
//       const newOtp = pastedData.split("").concat(Array(4).fill("")).slice(0, 4);
//       setOtp(newOtp);

//       // Focus the last filled input or the first empty one
//       const nextIndex = Math.min(pastedData.length, 3);
//       document.getElementById(`otp-${nextIndex}`)?.focus();
//     }
//   };

//   const handleVerifyOtp = async () => {
//     const otpValue = otp.join("");

//     if (otpValue.length !== 4) {
//       toast.error("Please enter complete OTP");
//       return;
//     }

//     setOtpLoading(true);
//     setError("");

//     try {
//       const response = await api.post("auth/verify_otp", {
//         otp: otpValue,
//         loginToken: loginToken,
//         transactionId: transactionId,
//       });

//       if (response.data.status === "success") {
//         const { user, first_login, access_token } = response.data;
//         const apiTokenValue = user.api_token;

//         if (apiTokenValue) {
//           localStorage.setItem("accessToken", apiTokenValue);
//           localStorage.setItem("userData", JSON.stringify(user));

//           if (onLogin) onLogin();

//           toast.success("Login successful!", { autoClose: 2000 });

//           setTimeout(() => {
//             if (first_login) {
//               navigate("/reset-password");
//             } else {
//               navigate("/vehicles");
//             }
//           }, 500);
//         }
//       }
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//           err.response?.data?.message ||
//           "Invalid OTP. Please try again.",
//       );
//       toast.error("Invalid OTP. Please try again.");
//       console.error("OTP verification error:", err);
//     } finally {
//       setOtpLoading(false);
//     }
//   };

//   const handleResendOtp = async () => {
//     setOtp(["", "", "", ""]);
//     setError("");
//     setOtpLoading(true);

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login_new", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       if (response.data.status === "success") {
//         setLoginToken(response.data.data.loginToken);
//         setTransactionId(response.data.data.transactionId);
//         toast.success("OTP resent successfully", { autoClose: 3000 });
//       }
//     } catch (err) {
//       toast.error("Failed to resend OTP. Please try again.");
//       console.error("Resend OTP error:", err);
//     } finally {
//       setOtpLoading(false);
//     }
//   };

//   const handleCloseOtpModal = () => {
//     setShowOtpModal(false);
//     setOtp(["", "", "", ""]);
//     setLoginToken("");
//     setTransactionId("");
//     setError("");
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword((s) => !s);

//   const isButtonDisabled = loading || !username.trim() || !password.trim();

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
//       <div
//         className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`}
//         style={{ display: pageLoading ? "none" : "block" }}
//       >
//         <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img
//                 src="/assets/images/logo1.png"
//                 alt="Logo"
//                 width={75}
//                 height={75}
//                 className="me-2"
//                 onError={(e) => (e.target.style.display = "none")}
//               />
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Login</h5>
//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="loginType" className="form-label">
//                 Login As
//               </label>
//               <select
//                 id="loginType"
//                 className="form-select"
//                 value={loginType}
//                 onChange={handleTypeChange}
//                 disabled={loading}
//               >
//                 <option value="rice">Rice Mill/CMR Agency</option>
//                 <option value="oem">OEM/Sub-OEM</option>
//                 <option value="others">Others</option>
//               </select>
//             </div>

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">
//                 Username
//               </label>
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
//               <label htmlFor="password" className="form-label">
//                 Password
//               </label>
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
//                   <i
//                     className={`bx ${
//                       showPassword ? "bx-hide" : "bx-show"
//                     } fs-5`}
//                   ></i>
//                 </button>
//               </div>
//             </div>

//             <button
//               type="submit"
//               className={`btn btn-primary w-100 mb-3 login-button ${
//                 error ? "shake" : ""
//               }`}
//               disabled={isButtonDisabled}
//             >
//               {loading ? (
//                 <>
//                   <i className="bx bx-loader-alt bx-spin me-2"></i>Logging In...
//                 </>
//               ) : (
//                 "Login"
//               )}
//             </button>
//           </form>
//         </div>
//       </div>

//       {/* OTP Modal */}
//       {showOtpModal && (
//         <div
//           className="modal d-block"
//           style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
//           onClick={(e) => {
//             if (e.target.className.includes("modal")) {
//               handleCloseOtpModal();
//             }
//           }}
//         >
//           <div className="modal-dialog modal-dialog-centered">
//             <div className="modal-content">
//               <div className="modal-header">
//                 <h5 className="modal-title">Enter OTP</h5>
//                 <button
//                   type="button"
//                   className="btn-close"
//                   onClick={handleCloseOtpModal}
//                   disabled={otpLoading}
//                 ></button>
//               </div>
//               <div className="modal-body">
//                 <p className="text-center mb-4">
//                   Please enter the 4-digit OTP sent to your registered mobile
//                   number
//                 </p>

//                 {error && (
//                   <div className="alert alert-danger" role="alert">
//                     {error}
//                   </div>
//                 )}

//                 <div className="d-flex justify-content-center gap-3 mb-4">
//                   {otp.map((digit, index) => (
//                     <input
//                       key={index}
//                       id={`otp-${index}`}
//                       type="text"
//                       maxLength="1"
//                       className="form-control text-center"
//                       style={{
//                         width: "60px",
//                         height: "60px",
//                         fontSize: "24px",
//                         fontWeight: "bold",
//                       }}
//                       value={digit}
//                       onChange={(e) => handleOtpChange(index, e.target.value)}
//                       onKeyDown={(e) => handleOtpKeyDown(index, e)}
//                       onPaste={index === 0 ? handleOtpPaste : undefined}
//                       disabled={otpLoading}
//                       autoFocus={index === 0}
//                     />
//                   ))}
//                 </div>

//                 <div className="d-flex justify-content-between align-items-center">
//                   <button
//                     type="button"
//                     className="btn btn-link text-decoration-none"
//                     onClick={handleResendOtp}
//                     disabled={otpLoading}
//                   >
//                     Resend OTP
//                   </button>
//                 </div>
//               </div>
//               <div className="modal-footer">
//                 <button
//                   type="button"
//                   className="btn btn-secondary"
//                   onClick={handleCloseOtpModal}
//                   disabled={otpLoading}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   className="btn btn-primary"
//                   onClick={handleVerifyOtp}
//                   disabled={otpLoading || otp.join("").length !== 4}
//                 >
//                   {otpLoading ? (
//                     <>
//                       <i className="bx bx-loader-alt bx-spin me-2"></i>
//                       Verifying...
//                     </>
//                   ) : (
//                     "Verify OTP"
//                   )}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default Login;
// --------------------------------------11feb 2026-----------------------------
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../Apicalling/api";
import "../styles/Login.css";
import backgroundVideo from "../assets/video.mp4";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  hasAccessToPage,
  getDefaultRoute,
  getUserRoleLevels,
  ROLE_LEVELS,
} from "../utils/roleConfig";

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginType, setLoginType] = useState("rice"); // Default to Rice Mill/CMR Agency
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // OTP related states
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [loginToken, setLoginToken] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [otpLoading, setOtpLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("accessToken")) {
      navigate("/monitoring");
    }
    const timer = setTimeout(() => setPageLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [navigate]);

  const handleTypeChange = (e) => {
    const newType = e.target.value;
    setLoginType(newType);
    setError("");
  };

  /**
   * Helper function to determine if user can access reset password
   * and where to redirect after login
   */
  // Login.jsx

  const getPostLoginRedirect = (user, first_login) => {
    const userRoles = user?.roles || [];
    const roleLevels = getUserRoleLevels(userRoles); // import this too

    // Only OEM users should be redirected to reset-password on first login
    const isOem = roleLevels.includes(ROLE_LEVELS.OEM);

    if (first_login && isOem) {
      return "/reset-password";
    }

    // Admin, DMO, and everyone else → go to their default route
    return `/${getDefaultRoute(userRoles)}`;
  };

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

      let endpoint = loginType === "oem" ? "auth/login" : "auth/login_new";

      const response = await api.post(endpoint, formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      const data = response.data;

      if (loginType === "oem") {
        // OEM path – assuming it returns user directly on success
        const { user, first_login } = data;
        const apiTokenValue = user?.api_token;

        if (apiTokenValue) {
          localStorage.setItem("accessToken", apiTokenValue);
          localStorage.setItem("userData", JSON.stringify(user));

          if (onLogin) onLogin();

          toast.success("Login successful!", { autoClose: 2000 });

          // Determine redirect based on role and first_login
          const redirectPath = getPostLoginRedirect(user, first_login);

          setTimeout(() => {
            navigate(redirectPath);
          }, 500);
          return;
        } else {
          // No token → treat as failure
          throw new Error(
            data.message || "Invalid credentials or server error",
          );
        }
      } else {
        // login_new path (OTP flow)
        if (data.status === "success") {
          setLoginToken(data.data?.loginToken);
          setTransactionId(data.data?.transactionId);
          setShowOtpModal(true);
          toast.success(
            "OTP sent successfully to your registered mobile number",
            { autoClose: 3000 },
          );
        } else {
          // Handle backend "error" status
          const errorMsg =
            data.message ||
            data.detail ||
            "WB authentication failed. Please try again.";

          setError(errorMsg);
          toast.error(errorMsg);
        }
      }
    } catch (err) {
      // Network errors, 4xx/5xx, timeouts, etc.
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.response?.data?.error ||
        err.message ||
        "Server Busy, Please try again later.";

      setError(errorMsg);
      toast.error(errorMsg);
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 3) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 4);
    if (/^\d+$/.test(pastedData)) {
      const newOtp = pastedData.split("").concat(Array(4).fill("")).slice(0, 4);
      setOtp(newOtp);
      const nextIndex = Math.min(pastedData.length, 3);
      document.getElementById(`otp-${nextIndex}`)?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const otpValue = otp.join("");
    if (otpValue.length !== 4) {
      toast.error("Please enter complete OTP");
      return;
    }

    setOtpLoading(true);
    setError("");

    try {
      const response = await api.post("auth/verify_otp", {
        otp: otpValue,
        loginToken: loginToken,
        transactionId: transactionId,
      });

      const { status, message, user, first_login, access_token } =
        response.data;

      if (status === "success") {
        const apiTokenValue = user?.api_token;

        if (apiTokenValue) {
          localStorage.setItem("accessToken", apiTokenValue);
          localStorage.setItem("userData", JSON.stringify(user));

          if (onLogin) onLogin();

          toast.success("Login successful!", { autoClose: 2000 });

          // ✅ FIX: Use role-based redirect instead of assuming /reset-password or /vehicles
          const redirectPath = getPostLoginRedirect(user, first_login);

          setTimeout(() => {
            navigate(redirectPath);
          }, 500);
        }
      } else {
        // Handle verification failure
        const errorMsg = message || "Verification failed. Please try again.";
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err) {
      // Network / 5xx / timeout / etc.
      const errorMsg =
        err.response?.data?.message ||
        err.response?.message ||
        err.message ||
        "Something went wrong. Please check your connection.";

      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtp(["", "", "", ""]);
    setError("");
    setOtpLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append("username", username.trim());
      formData.append("password", password);

      const response = await api.post("auth/login_new", formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      if (response.data.status === "success") {
        setLoginToken(response.data.data.loginToken);
        setTransactionId(response.data.data.transactionId);
        toast.success("OTP resent successfully", { autoClose: 3000 });
      }
    } catch (err) {
      toast.error("Failed to resend OTP. Please try again.");
      console.error("Resend OTP error:", err);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleCloseOtpModal = () => {
    setShowOtpModal(false);
    setOtp(["", "", "", ""]);
    setLoginToken("");
    setTransactionId("");
    setError("");
  };

  const handleInputChange = (setter) => (e) => {
    setter(e.target.value);
    if (error) setError("");
  };

  const toggleShowPassword = () => setShowPassword((s) => !s);

  const isButtonDisabled = loading || !username.trim() || !password.trim();

  return (
    <>
      <ToastContainer position="top-right" />
      {pageLoading && (
        <div className="page-loader d-flex flex-column align-items-center justify-content-center">
          <div className="loader-circle mb-3">
            <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
          </div>
          <h5 className="text-white fw-semibold text-center">
            WEST BENGAL CIVIL SUPPLIES PORTAL...
          </h5>
        </div>
      )}
      <div
        className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`}
        style={{ display: pageLoading ? "none" : "block" }}
      >
        <video autoPlay loop muted className="bg-video">
          <source src={backgroundVideo} type="video/mp4" />
        </video>

        <div className="login-overlay d-flex justify-content-center align-items-center">
          <form onSubmit={handleSubmit} className="login-form p-4 rounded">
            <div className="d-flex align-items-center justify-content-center mb-4">
              <img
                src="/assets/images/logo1.png"
                alt="Logo"
                width={75}
                height={75}
                className="me-2"
                onError={(e) => (e.target.style.display = "none")}
              />
            </div>

            <h5 className="mb-4 text-center fw-semibold">Login</h5>
            {error && <div className="login-error-text mb-3">{error}</div>}

            <div className="mb-3">
              <label htmlFor="loginType" className="form-label">
                Login As
              </label>
              <select
                id="loginType"
                className="form-select"
                value={loginType}
                onChange={handleTypeChange}
                disabled={loading}
              >
                <option value="rice">Rice Mill/CMR Agency</option>
                <option value="oem">OEM/Sub-OEM</option>
                <option value="others">Others Official</option>
              </select>
            </div>

            <div className="mb-3">
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                type="text"
                id="username"
                className={`form-control ${error ? "is-invalid" : ""}`}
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
                  className={`form-control ${error ? "is-invalid" : ""}`}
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
                  title={showPassword ? "Hide password" : "Show password"}
                  style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
                >
                  <i
                    className={`bx ${showPassword ? "bx-hide" : "bx-show"} fs-5`}
                  ></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={`btn btn-primary w-100 mb-3 login-button ${error ? "shake" : ""}`}
              disabled={isButtonDisabled}
            >
              {loading ? (
                <>
                  <i className="bx bx-loader-alt bx-spin me-2"></i>Logging In...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>
        </div>
      </div>

      {/* OTP Modal */}
      {showOtpModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div
              className="modal-content rounded shadow border-0"
              style={{
                borderRadius: "16px",
                maxWidth: "420px",
                margin: "auto",
                width: "90%",
              }}
            >
              <div className="modal-header border-0 pb-0 pt-4 d-flex flex-column align-items-center">
                <img
                  src="/assets/images/logo1.png"
                  alt="West Bengal Civil Supplies Logo"
                  width={80}
                  height={80}
                  className="mb-3"
                  onError={(e) => (e.target.style.display = "none")}
                />
                <h5 className="modal-title fw-bold text-dark">Enter OTP</h5>
              </div>

              <div className="modal-body px-4 px-md-5 pb-4 text-center">
                <p className="text-muted small mb-4">
                  Enter the 4-digit code sent to your registered mobile number
                </p>

                {error && (
                  <div className="alert alert-danger py-2 mb-4">{error}</div>
                )}

                <div className="d-flex justify-content-center gap-2 gap-md-3 mb-4">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      maxLength={1}
                      className="form-control text-center fw-bold border-primary shadow-sm"
                      style={{
                        width: "55px",
                        height: "55px",
                        fontSize: "22px",
                        borderRadius: "10px",
                        minWidth: "50px",
                      }}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={index === 0 ? handleOtpPaste : undefined}
                      disabled={otpLoading}
                      autoFocus={index === 0}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  className="btn btn-link text-primary text-decoration-none small fw-medium mb-3"
                  onClick={handleResendOtp}
                  disabled={otpLoading}
                >
                  Resend OTP
                </button>
              </div>

              <div className="modal-footer border-0 px-4 px-md-5 pb-5 pt-0 d-flex justify-content-between gap-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary px-4 flex-grow-1 flex-md-grow-0"
                  onClick={handleCloseOtpModal}
                  disabled={otpLoading}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-success px-4 px-md-5 fw-semibold flex-grow-1 flex-md-grow-0"
                  onClick={handleVerifyOtp}
                  disabled={otpLoading || otp.join("").length !== 4}
                >
                  {otpLoading ? (
                    <>
                      <i className="bx bx-loader-alt bx-spin me-2"></i>
                      Verifying...
                    </>
                  ) : (
                    "Verify OTP"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
