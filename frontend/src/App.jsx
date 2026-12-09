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
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import Rubrics from "./pages/teacher/Rubrics";
import Assignments from "./pages/teacher/Assignments";
import StudentDashboard from "./pages/student/StudentDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Profile from "./pages/profile/Profile";
import MyGrades from "./pages/student/MyGrades";
import Feedback from "./pages/student/Feedback";
import StudentClasses from "./pages/student/Classes";
import Grading from "./pages/teacher/Grading";
import Students from "./pages/teacher/Students";
import TeacherClasses from "./pages/teacher/Classes";
import AdminUsers from "./pages/admin/Users";
import AdminClasses from "./pages/admin/Classes";
import AdminReports from "./pages/admin/Reports";
import AdminSettings from "./pages/admin/Settings";
import GradeExport from "./pages/teacher/GradeExport";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Teacher Routes */}
          <Route element={<RoleRoute allow={["TEACHER"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
              <Route path="/teacher/rubrics" element={<Rubrics />} />
              <Route path="/teacher/assignments" element={<Assignments />} />
              <Route path="/teacher/grading" element={<Grading />} />
              <Route path="/teacher/students" element={<Students />} />
              <Route path="/teacher/exports" element={<GradeExport />} />
              <Route path="/teacher/classes" element={<TeacherClasses />} />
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
          <Route path="/student/grades" element={<MyGrades />} />
          <Route path="/student/feedback" element={<Feedback />} />
          <Route path="/student/notifications" element={<Notifications />} />
          <Route path="/student/classes" element={<StudentClasses />} />
          </Route>
        </Route>

          {/* Admin Routes */}
          <Route element={<RoleRoute allow={["ADMIN"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/classes" element={<AdminClasses />} />
              <Route path="/admin/reports" element={<AdminReports />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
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
