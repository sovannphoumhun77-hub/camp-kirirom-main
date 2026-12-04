import { apiRequest } from "./apiClient";

export const authService = {
  login: (email, password) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: email, password }),
    }),

  sendPin: (email) =>
    apiRequest("/auth/send-pin", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  register: ({ name, email, phone, password, pin }) => {
    const cleanBase = (name || "guest").trim().replace(/[^a-zA-Z0-9_]/g, "");
    const username = `${cleanBase || "guest"}_${Date.now().toString().slice(-4)}`;
    return apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        username,
        email,
        password,
        fullName: name,
        phone,
        idNumber: `CAMP-${Date.now()}`,
        pin,
      }),
    });
  },
};
