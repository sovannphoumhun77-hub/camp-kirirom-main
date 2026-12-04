import { apiRequest } from "./apiClient";

export const reservationService = {
  getReservations: () => apiRequest("/reservations"),
  createReservation: (payload) =>
    apiRequest("/reservations", { method: "POST", body: JSON.stringify(payload) }),
  createWalkInReservation: (payload) =>
    apiRequest("/reservations/walk-in", { method: "POST", body: JSON.stringify(payload) }),
  updateStatus: (reservationId, status) =>
    apiRequest(`/reservations/${reservationId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
