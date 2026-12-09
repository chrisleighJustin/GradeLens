import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { NAV_ITEMS, PROFILE_NAV_ITEM } from "../utils/navigation";
import { fetchUnreadCount } from "../api/notifications";
import Icon from "./common/Icon";

export default function Sidebar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const role = user?.role?.toUpperCase();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (role !== "STUDENT") return;

    let cancelled = false;
    function loadUnread() {
      fetchUnreadCount()
        .then((data) => {
          if (!cancelled) setUnreadCount(data?.count || 0);
        })
        .catch(() => {});
    }

    loadUnread();
    const timer = setInterval(loadUnread, 30000);
    window.addEventListener("notifications:changed", loadUnread);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("notifications:changed", loadUnread);
    };
  }, [role, pathname]);

  const items = [...(NAV_ITEMS[role] || []), PROFILE_NAV_ITEM];
  const visibleUnread = role === "STUDENT" ? unreadCount : 0;

  return (
    <aside className="sidebar">
      <nav className="nav-menu">
        {items.map((item) => {
          const showBadge =
            item.to === "/student/notifications" && visibleUnread > 0;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon-wrap">
                <Icon name={item.icon} size={18} />
                {showBadge && (
                  <span
                    className="nav-badge"
                    aria-label={`${visibleUnread} unread`}
                  >
                    {visibleUnread > 99 ? "99+" : visibleUnread}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}