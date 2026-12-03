import { api, apiDownload } from "./client";

// every assignment, with the student's own submission attached (or null)
export const fetchStudentAssignments = () => api("/student/assignments");

// formData holds: answerText, file (optional), removeFile
export const submitWork = (assignmentId, formData) =>
  api(`/student/assignments/${assignmentId}/submission`, {
    method: "POST",
    body: formData,
  });

export const downloadSubmissionFile = (submissionId, fileName) =>
  apiDownload(`/submissions/${submissionId}/file`, fileName);