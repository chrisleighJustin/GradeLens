import { mockUsersByRole } from "../data/mockUser";

// TEMPORARY fake API. Replace with real calls when the backend is ready.
// Email prefix picks the role: admin* -> ADMIN, teacher* -> TEACHER, anything else -> STUDENT.
export async function loginRequest(email, password) {
  await new Promise((r) => setTimeout(r, 400));
  if (!email || !password) throw new Error("Email and password are required");

  const role = email.startsWith("admin")
    ? "ADMIN"
    : email.startsWith("teacher")
    ? "TEACHER"
    : "STUDENT";

  return {
    token: "fake-token",
    user: { ...mockUsersByRole[role], email },
  };
}

export async function registerRequest(form) {
  await new Promise((r) => setTimeout(r, 400));
  return { message: "Registered", user: form };
}

// LATER, real version:
// import axios from "axios";
// const api = axios.create({ baseURL: "http://localhost:8080/api" });
// export const loginRequest = (email, password) =>
//   api.post("/auth/login", { email, password }).then((r) => r.data);