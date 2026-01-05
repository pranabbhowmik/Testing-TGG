// // src/Apicalling/authService.js

// import api from "./api";
// import Swal from "sweetalert2";

// export const logout = async () => {
//   try {
//     // Optional: Call the backend logout endpoint.
//     // It's good practice, even if the main work is on the client.
//     await api.post("auth/logout");
//   } catch (err) {
//     console.warn("Logout API call failed, but proceeding with client-side logout:", err);
//   }

//   // Clear all session-related storage.
//   localStorage.removeItem("accessToken");
//   localStorage.removeItem("userData");
  
//   // A tiny delay to ensure localStorage has been cleared before the redirect begins.
//   // This is the key to preventing the race condition.
//   setTimeout(() => {
//     // Use a hard redirect to force a full application reload.
//     window.location.href = "/login";
//   }, 50); // 50ms is enough time for the browser to process storage changes.
// };

// export const logoutAndShowMessage = async () => {
//   const result = await Swal.fire({
//     title: "Logout Confirmation",
//     text: "Are you sure you want to logout?",
//     icon: "warning",
//     showCancelButton: true,
//     confirmButtonColor: "#d33",
//     cancelButtonColor: "#3085d6",
//     confirmButtonText: "Yes, Logout!",
//     cancelButtonText: "No, Stay",
//     reverseButtons: true,
//   });

//   if (result.isConfirmed) {
//     await Swal.fire({
//       title: "Logged Out!",
//       text: "You have been securely logged out.",
//       icon: "success",
//       timer: 1200,
//       showConfirmButton: false,
//     });
//     // Call the core logout function
//     await logout();
//   }
// };


//* ---- another way




// src/Apicalling/authService.js

import api from "./api";
import Swal from "sweetalert2";

/**
 * The core logout function. It clears all storage and performs a hard redirect.
 * The small timeout is crucial to prevent race conditions on page reload.
 */
export const logout = async () => {
  try {
    // Optional: Call the backend logout endpoint.
    await api.post("auth/logout");
  } catch (err) {
    console.warn("Logout API call failed, but proceeding with client-side logout:", err);
  }

  // Clear ALL session and local storage related to authentication.
  localStorage.removeItem("accessToken");
  localStorage.removeItem("userData");
  sessionStorage.removeItem("isAuthenticated");
  sessionStorage.removeItem("userName");
  
  // A tiny delay ensures storage commands complete before the redirect.
  setTimeout(() => {
    // A hard redirect forces a full app reload and clears all component state.
    window.location.href = "/login";
  }, 50); 
};

/**
 * A wrapper for the Header button that shows a confirmation dialog before logging out.
 */
export const logoutAndShowMessage = async () => {
  const result = await Swal.fire({
    title: "Logout Confirmation",
    text: "Are you sure you want to logout?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, Logout!",
    cancelButtonText: "No, Stay",
    reverseButtons: true,
  });

  if (result.isConfirmed) {
    await Swal.fire({
      title: "Logged Out!",
      text: "You have been securely logged out.",
      icon: "success",
      timer: 1200,
      showConfirmButton: false,
    });
    // Call the core logout function
    await logout();
  }
};