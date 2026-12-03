import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import StudentAssignments from "./pages/student/Assignments";
import Notifications from "./pages/student/Notifications";
import { AuthProvider } from "./context/AuthContext";
import RoleRoute from "./components/RoleRoute";
import DashboardLayout from "./components/DashboardLayout";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import Rubrics from "./pages/teacher/Rubrics";
import Assignments from "./pages/teacher/Assignments";
import StudentDashboard from "./pages/student/StudentDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Profile from "./pages/profile/Profile";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Teacher Routes */}
          <Route element={<RoleRoute allow={["TEACHER"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
              <Route path="/teacher/rubrics" element={<Rubrics />} />
              <Route path="/teacher/assignments" element={<Assignments />} />
            </Route>
          </Route>

          {/* Student Routes */}
          <Route element={<RoleRoute allow={["STUDENT"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route
                path="/student/assignments"
                element={<StudentAssignments />}
              />
              <Route path="/student/notifications" element={<Notifications />} />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<RoleRoute allow={["ADMIN"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
            </Route>
          </Route>

          {/* Any signed-in user */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
