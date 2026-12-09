import { useEffect, useState } from "react";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  sendTestNotification,
} from "../../api/notifications";
import "./Notifications.css";

const TYPE_LABEL = {
  NEW_ASSIGNMENT: "New assignment",
  DEADLINE_REMINDER: "Deadline",
  GRADE_RELEASED: "Grade released",
  SYSTEM: "System",
};

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchNotifications()
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const unread = items.filter((n) => !n.readAt).length;

  async function handleOpen(n) {
    if (n.readAt) return;
    try {
      const updated = await markNotificationRead(n.id);
      setItems((prev) => prev.map((x) => (x.id === n.id ? updated : x)));
      window.dispatchEvent(new Event("notifications:changed"));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReadAll() {
    try {
      await markAllNotificationsRead();
      setItems(await fetchNotifications());
      window.dispatchEvent(new Event("notifications:changed"));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleTest() {
    try {
      const created = await sendTestNotification();
      setItems((prev) => [created, ...prev]);
      window.dispatchEvent(new Event("notifications:changed"));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle="New assignments, upcoming deadlines, and released grades"
        action={
          <button
            type="button"
            className="nt-btn"
            onClick={handleReadAll}
            disabled={unread === 0}
          >
            Mark all as read
          </button>
        }
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}

      <Panel title={unread > 0 ? `${unread} unread` : "All caught up"}>
        {loading ? (
          <p className="dl-sub">Loading…</p>
        ) : items.length === 0 ? (
          <p className="dl-sub">You have no notifications yet.</p>
        ) : (
          <ul className="nt-list">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  className={`nt-item ${n.readAt ? "" : "is-unread"}`}
                  onClick={() => handleOpen(n)}
                >
                  <div className="nt-top">
                    <strong>{n.title}</strong>
                    <span className="dl-pill">
                      {TYPE_LABEL[n.type] ?? n.type}
                    </span>
                  </div>
                  <p className="nt-message">{n.message}</p>
                  <span className="dl-sub">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* TEMPORARY: only shows in dev (npm run dev), never in a production build */}
      {import.meta.env.DEV && (
        <button type="button" className="nt-btn nt-test" onClick={handleTest}>
          Send myself a test notification
        </button>
      )}
    </>
  );
}