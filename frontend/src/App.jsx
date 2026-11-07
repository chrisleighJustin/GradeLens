
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import TeacherDashboard from "./pages/dashboards/TeacherDashboard";
import StudentDashboard from "./pages/dashboards/StudentDashboard";
import ComingSoon from "./pages/shared/ComingSoon";
import Unauthorized from "./pages/shared/Unauthorized";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import NotificationPanel from "./components/notifications/NotificationPanel";
import { ROLES } from "./config/roles";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route element={<RoleRoute allow={[ROLES.ADMIN]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/*" element={<ComingSoon />} />
        </Route>

        <Route element={<RoleRoute allow={[ROLES.TEACHER]} />}>
          <Route path="/teacher" element={<TeacherDashboard />} />
          <Route path="/teacher/*" element={<ComingSoon />} />
        </Route>

        <Route element={<RoleRoute allow={[ROLES.STUDENT]} />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route
            path="/student/notifications"
            element={<NotificationPanel />}
          />
          <Route path="/student/*" element={<ComingSoon />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
