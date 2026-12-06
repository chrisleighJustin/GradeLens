import { api } from "./client";

export const fetchTeacherClasses = () => api("/teacher/classes");

export const createTeacherClass = (payload) =>
  api("/teacher/classes", {
    method: "POST",
    body: payload,
  });