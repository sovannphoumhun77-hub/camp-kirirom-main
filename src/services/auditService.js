import { apiRequest } from "./apiClient";

export const auditService = {
  getLogs: () => apiRequest("/audit"),
};
