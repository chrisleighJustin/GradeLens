import { api } from "./client";

export const fetchStudentGrades = () => api("/student/grades");