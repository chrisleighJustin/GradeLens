import { api } from "./client";

export const fetchRubrics = () => api("/rubrics");

export const createRubric = (body) =>
  api("/rubrics", { method: "POST", body });

export const deleteRubric = (id) =>
  api(`/rubrics/${id}`, { method: "DELETE" });

export const updateRubric = (id, body) =>
  api(`/rubrics/${id}`, { method: "PUT", body });