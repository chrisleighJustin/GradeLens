import { api } from "./client";

export const fetchTeacherSubmissions = () =>
  api("/teacher/grading/submissions");

export const submitGrade = (submissionId, payload) =>
  api(`/teacher/grading/submissions/${submissionId}`, {
    method: "POST",
    body: payload,
  });