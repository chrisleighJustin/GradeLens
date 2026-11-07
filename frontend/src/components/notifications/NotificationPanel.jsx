import { useNotifications } from "../../context/NotificationContext";
import NotificationItem from "./NotificationItem";

export default function NotificationPanel() {
  const {
    notifications,
    markAllAsRead,
    unreadCount
  } = useNotifications();

  return (
    <div className="notification-panel">
      <div className="notification-panel-header">
        <h3>Notifications</h3>

        {unreadCount > 0 && (
          <button onClick={markAllAsRead}>
            Mark all as read
          </button>
        )}
      </div>

      <div className="notification-list">
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
            />
          ))
        ) : (
          <p className="notification-empty">
            No notifications yet.
          </p>
        )}
      </div>
    </div>
  );
}
