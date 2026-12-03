import { api } from "./client";

export const fetchTeacherStudents = () => api("/teacher/students");