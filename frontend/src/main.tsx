import React from "react";
import ReactDOM from "react-dom/client";
//import { RouterProvider } from "react-router-dom";
//import router from "./router";
//import { AuthProvider } from "./context/AuthProvider";
import App from "./App";
import "./index.css";

// ✅ FORCE IMPORT SOCKET SERVICE
import { socketService } from "./services/socket.service";
console.log("🔌 Socket service imported:", socketService ? "YES" : "NO");

// ✅ TEST: Try to use it
if (socketService) {
  console.log("🔧 [MAIN] Socket service is available");
} else {
  console.log("❌ [MAIN] Socket service is NULL/UNDEFINED");
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/*<RouterProvider router={router} /> */}
    <App />
  </React.StrictMode>
);
