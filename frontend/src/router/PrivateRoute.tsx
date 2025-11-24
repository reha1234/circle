import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router-dom";

interface PrivateRouteProps {
  children: React.ReactNode;
}

const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    // Redirect ke login jika tidak authenticated, kirim state
    return <Navigate to="/login?redirected=true" replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
