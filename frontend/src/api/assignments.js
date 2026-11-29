import { api } from "./client";

export const fetchAssignments = () => api("/assignments");

export const createAssignment = (body) =>
  api("/assignments", { method: "POST", body });

export const updateAssignment = (id, body) =>
  api(`/assignments/${id}`, { method: "PUT", body });

export const deleteAssignment = (id) =>
  api(`/assignments/${id}`, { method: "DELETE" });