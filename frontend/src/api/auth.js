
import { mockUsersByRole } from "../data/mockUser";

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
