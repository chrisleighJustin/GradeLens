import { NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { NAV_ITEMS } from "../utils/navigation";
import Icon from "./common/Icon";

export default function Sidebar() {
  const { user } = useAuth();
  const items = NAV_ITEMS[user?.role?.toUpperCase()] || [];

  return (
    <aside className="sidebar">
      <nav className="nav-menu">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
