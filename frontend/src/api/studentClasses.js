import { api } from "./client";

export const fetchStudentClasses = () => api("/student/classes");

export const joinClass = (joinCode) =>
  api("/student/classes/join", {
    method: "POST",
    body: { joinCode },
  });