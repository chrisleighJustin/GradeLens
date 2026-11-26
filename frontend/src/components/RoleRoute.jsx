import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { homePathFor } from "../utils/roles";

export default function RoleRoute({ allow = [] }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  const allowed = allow.map((r) => r.toUpperCase());
  if (!allowed.includes(user.role?.toUpperCase())) {
    // wrong role: send them to their own dashboard instead of a dead page
    return <Navigate to={homePathFor(user.role) ?? "/login"} replace />;
  }
  return <Outlet />;
}
