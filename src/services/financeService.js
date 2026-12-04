import { apiRequest } from "./apiClient";

export const financeService = {
  getExpenses: () => apiRequest("/admin/finance/expenses"),
  createExpense: (payload) =>
    apiRequest("/admin/finance/expenses", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteExpense: (expenseId) =>
    apiRequest(`/admin/finance/expenses/${expenseId}`, {
      method: "DELETE",
    }),
};
