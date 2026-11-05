import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Layout route that only lets the listed roles through.
//   <Route element={<RoleRoute allow={[ROLES.TEACHER]} />}> ...pages... </Route>
// NOTE: this is UI-level only. The Spring Boot API must enforce the same rules.
export default function RoleRoute({ allow }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!allow.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return <Outlet />;
}
