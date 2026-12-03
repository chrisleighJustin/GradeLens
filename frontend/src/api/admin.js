import { api } from "./client";

export const fetchAdminOverview = () => api("/admin/overview");

export const fetchAdminUsers = () => api("/admin/users");

export const updateAdminUser = (userId, payload) =>
  api(`/admin/users/${userId}`, {
    method: "PATCH",
    body: payload,
  });

export const fetchAdminClasses = () => api("/admin/classes");

export const createAdminClass = (payload) =>
  api("/admin/classes", {
    method: "POST",
    body: payload,
  });

export const toggleAdminClassStatus = (classId) =>
  api(`/admin/classes/${classId}/status`, {
    method: "PATCH",
  });

export const enrollStudentInClass = (classId, studentId) =>
  api(`/admin/classes/${classId}/enroll/${studentId}`, {
    method: "POST",
  });

export const removeStudentFromClass = (classId, studentId) =>
  api(`/admin/classes/${classId}/enroll/${studentId}`, {
    method: "DELETE",
  });

export const fetchAdminReports = () => api("/admin/reports");

export const fetchAdminSettings = () => api("/admin/settings");

export const updateAdminSettings = (payload) =>
  api("/admin/settings", {
    method: "PUT",
    body: payload,
  });