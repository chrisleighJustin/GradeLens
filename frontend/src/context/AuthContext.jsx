import { useEffect, useState } from "react";
import { AuthContext } from "./authContextObject";
import { loginRequest, registerRequest, fetchMe, updateMe } from "../api/auth";

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

function saveUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  // On page load, confirm the saved token is still valid and refresh the user.
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    fetchMe()
      .then((fresh) => {
        setUser(fresh);
        saveUser(fresh);
      })
      .catch(() => {}); // a 401 triggers "auth:expired" below
  }, []);

  // Token expired or rejected: clear everything and let the routes redirect.
  useEffect(() => {
    function onExpired() {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
    }
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  async function login(email, password) {
    const data = await loginRequest(email, password);
    localStorage.setItem("token", data.token);
    saveUser(data.user);
    setUser(data.user);
    return data.user;
  }

  function register(form) {
    return registerRequest(form);
  }

  function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  }

  async function updateProfile(values) {
    const updated = await updateMe(values);
    saveUser(updated);
    setUser(updated);
    return updated;
  }

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}
