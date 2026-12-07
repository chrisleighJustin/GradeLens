import { api } from "./client";

export const loginRequest = (email, password) =>
  api("/auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });

export const registerRequest = (form) =>
  api("/auth/register", { method: "POST", body: form, auth: false });

export const forgotPasswordRequest = (email) =>
  api("/auth/forgot-password", {
    method: "POST",
    body: { email },
    auth: false,
  });

export const resetPasswordRequest = (body) =>
  api("/auth/reset-password", {
    method: "POST",
    body,
    auth: false,
  });

export const fetchMe = () => api("/users/me");

export const updateMe = (body) => api("/users/me", { method: "PUT", body });

export const changePasswordRequest = (body) =>
  api("/users/me/password", { method: "PUT", body });