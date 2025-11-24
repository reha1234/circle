import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import PrivateRoute from "./router/PrivateRoute";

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

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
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
                <ProfilePages />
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
          <Route path="/thread/:threadId" element={<ThreadDetail />} />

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
