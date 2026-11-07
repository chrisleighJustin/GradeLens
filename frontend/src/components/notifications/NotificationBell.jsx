import { useState } from "react";
import { useNotifications } from "../../context/NotificationContext";
import NotificationPanel from "./NotificationPanel";

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const { unreadCount } = useNotifications();

  return (
    <div className="notification-container">
      <button
        className="notification-bell"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Toggle notifications"
      >
        <span>🔔</span>

        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && <NotificationPanel />}
    </div>
  );
}
