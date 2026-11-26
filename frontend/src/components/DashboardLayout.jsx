import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import Sidebar from "./Sidebar";
import Icon from "./common/Icon";
import "./DashboardLayout.css";
import { displayName } from "../utils/user";

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="dash-shell">
      <header className="dash-topbar">
        <div className="dash-brand">
          <span className="dash-mark" />
          GradeLens
        </div>

        <div className="dash-user">
          <span className="dash-user-name">{displayName(user)}</span>
          <span className="dash-role">{user?.role}</span>
          <button type="button" className="dash-logout" onClick={handleLogout}>
            <Icon name="logout" size={16} />
            Log out
          </button>
        </div>
      </header>

      <Sidebar />

      <main className="dash-main">
        <div className="dash-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
