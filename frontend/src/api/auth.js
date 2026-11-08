// Mock API requests until Spring Boot backend endpoints are connected
export async function loginRequest(email, password) {
  if (!email || !password) {
    throw new Error("Please enter both email and password.");
  }

  let role = "STUDENT";
  if (email.includes("teacher") || email.includes("prof")) {
    role = "TEACHER";
  } else if (email.includes("admin")) {
    role = "ADMIN";
  }

  return {
    token: "mock-jwt-token-12345",
    user: {
      id: 1,
      name: email.split("@")[0],
      email: email,
      role: role,
    },
  };
}

export async function registerRequest(formData) {
  if (!formData.email || !formData.password) {
    throw new Error("Please fill out all required fields.");
  }

  return {
    message: "Registration successful.",
  };
}
