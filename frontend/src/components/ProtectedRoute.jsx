import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Requires a logged-in user. Works both wrapping children and as a layout route.
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children ?? <Outlet />;
}
