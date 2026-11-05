import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { NAV_ITEMS } from "../config/navigation";
import { ROLE_LABEL } from "../config/roles";
import Icon from "../components/Icon";
import "../styles/dashboard.css";

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const items = NAV_ITEMS[user.role] || [];
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="dl-app">
      <aside className={`dl-sidebar ${open ? "is-open" : ""}`}>
        <div className="dl-brand">
          <span className="dl-brand-mark">G</span>
          GradeLens
        </div>

        <div className="dl-role-tag">{ROLE_LABEL[user.role]} portal</div>

        <nav className="dl-nav" aria-label="Main">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `dl-nav-link ${isActive ? "is-active" : ""}`}
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="dl-user">
          <span className="dl-avatar">{initials}</span>
          <div className="dl-user-text">
            <strong>
              {user.firstName} {user.lastName}
            </strong>
            <span>{user.studentId || user.employeeId || user.email}</span>
          </div>
          <button className="dl-icon-btn" onClick={handleLogout} aria-label="Log out" title="Log out">
            <Icon name="logout" />
          </button>
        </div>
      </aside>

      {open && <div className="dl-scrim" onClick={() => setOpen(false)} />}

      <div className="dl-main">
        <header className="dl-topbar">
          <button
            className="dl-icon-btn dl-menu-btn"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
          >
            <Icon name="menu" />
          </button>
          <span className="dl-dept">{user.department}</span>
        </header>
        <main className="dl-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
