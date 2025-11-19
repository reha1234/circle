import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import PrivateRoute from "./router/PrivateRoute";

import FeedPage from "./pages/FeedPages";
import Login from "./pages/LoginPages";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* PROTECTED ROUTES */}
          <Route
            path="/feed"
            element={
              <PrivateRoute>
                <FeedPage />
              </PrivateRoute>
            }
          />

          {/* HAPUS ROUTE FOLLOWINGFEED UNTUK SEMENTARA */}
          {/* <Route
            path="/following"
            element={
              <PrivateRoute>
                <FollowingFeed />
              </PrivateRoute>
            }
          /> */}

          {/* DEFAULT REDIRECT */}
          <Route path="/" element={<Navigate to="/feed" replace />} />

          {/* 404 FALLBACK */}
          <Route path="*" element={<div>404 - Page Not Found</div>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
