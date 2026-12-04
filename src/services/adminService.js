import { apiRequest } from "./apiClient";

export const adminService = {
  getUsers: () => apiRequest("/admin/users"),
  toggleUserActive: (userId) =>
    apiRequest(`/admin/users/${userId}/toggle`, { method: "PATCH" }),
  updateUserRole: (userId, role) =>
    apiRequest(`/admin/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
  getStaff: () => apiRequest("/admin/staff"),
  createStaff: (payload) =>
    apiRequest("/admin/staff", { method: "POST", body: JSON.stringify(payload) }),
  deleteUser: (userId) =>
    apiRequest(`/admin/users/${userId}`, { method: "DELETE" }),
};
