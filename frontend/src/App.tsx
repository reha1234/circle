// src/App.tsx - DIPERBAIKI
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import PrivateRoute from "./router/PrivateRoute";
import { useEffect } from "react";
import { useAuth } from "./hooks/useAuth";
import { socketService } from "./services/socket.service";

// Public Pages (tanpa layout)
import { LoginPages } from "./pages/LoginPages";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

// App Pages (dengan CircleLayout)
import FeedPages from "./pages/FeedPages";
import ProfilePages from "./pages/ProfilePages";
import Explore from "./pages/Explore";
import Messages from "./pages/Messages";
import Settings from "./pages/Settings";
import ThreadDetail from "./features/posts/ThreadDetail";
import ErrorBoundary from "./components/ErrorBoundary";

// Socket Initialization Component
function SocketInitializer() {
  const { user, token } = useAuth();

  useEffect(() => {
    if (token && user) {
      console.log("🔌 [App] Setting up WebSocket connection...", {
        user: user.username,
        hasToken: !!token,
      });

      try {
        socketService.connect(token);

        // Join global rooms
        setTimeout(() => {
          socketService.joinFeedRoom();
          console.log("🔌 [App] Joined feed room");
        }, 1000);
      } catch (error) {
        console.error("❌ [App] WebSocket connection failed:", error);
      }

      return () => {
        console.log("🔌 [App] Cleaning up WebSocket...");
        socketService.leaveFeedRoom();
        socketService.disconnect();
      };
    } else {
      console.log("🔌 [App] No user/token, disconnecting WebSocket...");
      socketService.disconnect();
    }
  }, [token, user]);

  return null;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Socket Initializer */}
        <SocketInitializer />

        <Routes>
          {/* PUBLIC ROUTES - Standalone design */}
          <Route path="/login" element={<LoginPages />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* APP ROUTES - Dengan CircleLayout */}
          <Route
            path="/feed"
            element={
              <PrivateRoute>
                <FeedPages />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <ErrorBoundary>
                  <ProfilePages />
                </ErrorBoundary>
              </PrivateRoute>
            }
          />
          <Route
            path="/:username"
            element={
              <PrivateRoute>
                <ErrorBoundary>
                  <ProfilePages />
                </ErrorBoundary>
              </PrivateRoute>
            }
          />
          <Route
            path="/explore"
            element={
              <PrivateRoute>
                <Explore />
              </PrivateRoute>
            }
          />
          <Route
            path="/messages"
            element={
              <PrivateRoute>
                <Messages />
              </PrivateRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <Settings />
              </PrivateRoute>
            }
          />
          <Route
            path="/thread/:threadId"
            element={
              <PrivateRoute>
                <ThreadDetail />
              </PrivateRoute>
            }
          />

          {/* DEFAULT REDIRECT */}
          <Route path="/" element={<Navigate to="/feed" replace />} />

          {/* 404 FALLBACK */}
          <Route
            path="*"
            element={
              <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center text-white">
                404 - Page Not Found
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
