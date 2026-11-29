import { api } from "./client";

export const fetchNotifications = () => api("/notifications");

export const fetchUnreadCount = () => api("/notifications/unread-count");

export const markNotificationRead = (id) =>
  api(`/notifications/${id}/read`, { method: "PUT" });

export const markAllNotificationsRead = () =>
  api("/notifications/read-all", { method: "PUT" });

// TEMPORARY: for testing only
export const sendTestNotification = () =>
  api("/notifications/test", { method: "POST" });
