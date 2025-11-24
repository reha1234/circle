import { createBrowserRouter } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import { LoginPages } from "../pages/LoginPages";
import Register from "../pages/Register";
import FeedPages from "../pages/FeedPages";
import Home from "../pages/Home";
import ProfilePages from "../pages/ProfilePages";
import Messages from "../pages/Messages";
import Explore from "../pages/Explore";
import Settings from "../pages/Settings";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";

const router = createBrowserRouter([
  // Public routes (tidak perlu login)
  {
    path: "/login",
    element: <LoginPages />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/reset-password",
    element: <ResetPassword />,
  },

  // Protected routes (perlu login)
  {
    path: "/",
    element: (
      <PrivateRoute>
        <Home />
      </PrivateRoute>
    ),
  },
  {
    path: "/feed",
    element: (
      <PrivateRoute>
        <FeedPages />
      </PrivateRoute>
    ),
  },
  {
    path: "/home",
    element: (
      <PrivateRoute>
        <Home />
      </PrivateRoute>
    ),
  },
  {
    path: "/profile",
    element: (
      <PrivateRoute>
        <ProfilePages />
      </PrivateRoute>
    ),
  },
  {
    path: "/messages",
    element: (
      <PrivateRoute>
        <Messages />
      </PrivateRoute>
    ),
  },
  {
    path: "/explore",
    element: (
      <PrivateRoute>
        <Explore />
      </PrivateRoute>
    ),
  },
  {
    path: "/settings",
    element: (
      <PrivateRoute>
        <Settings />
      </PrivateRoute>
    ),
  },

  // Fallback route (404)
  {
    path: "*",
    element: (
      <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center text-white">
        Page Not Found
      </div>
    ),
  },
]);

export default router;
