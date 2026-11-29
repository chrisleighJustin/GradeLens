import { api } from "./client";

export const fetchRubrics = () => api("/rubrics");

export const createRubric = (body) =>
  api("/rubrics", { method: "POST", body });