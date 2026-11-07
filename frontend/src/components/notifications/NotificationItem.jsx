import { useNotifications } from "../../context/NotificationContext";

export default function NotificationItem({ notification }) {
  const { markAsRead } = useNotifications();

  const handleClick = () => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`notification-item ${
        notification.read ? "read" : "unread"
      }`}
    >
      <div className="notification-item-header">
        <strong>{notification.title}</strong>
        {!notification.read && (
          <span className="notification-dot"></span>
        )}
      </div>

      <p>{notification.message}</p>

      <small>{notification.type}</small>
    </div>
  );
}
