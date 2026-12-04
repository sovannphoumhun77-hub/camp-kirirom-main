import { apiRequest } from "./apiClient";

export const paymentService = {
  getPayments: () => apiRequest("/payments"),
  createPayment: (payload) =>
    apiRequest("/payments", { method: "POST", body: JSON.stringify(payload) }),
};
