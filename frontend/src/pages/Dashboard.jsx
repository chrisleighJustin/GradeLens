import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">G</span>
          GradeLens
        </div>
        <button className="btn btn-outline" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <div className="dash-body">
        <div className="dash-card">
          <h2>Welcome, {user.name}</h2>
          <span className="role-badge">{user.role}</span>
        </div>
      </div>
    </>
  );
}