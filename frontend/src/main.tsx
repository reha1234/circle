import React from "react";
import ReactDOM from "react-dom/client";
//import { RouterProvider } from "react-router-dom";
//import router from "./router";
//import { AuthProvider } from "./context/AuthProvider";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/*<RouterProvider router={router} /> */}
    <App />
  </React.StrictMode>
);
