import { apiRequest } from "./apiClient";

export const roomService = {
  getRooms: () => apiRequest("/rooms"),
  getRoomTypes: () => apiRequest("/rooms/types"),
  createRoom: (payload) =>
    apiRequest("/rooms", { method: "POST", body: JSON.stringify(payload) }),
  updateRoom: (roomId, payload) =>
    apiRequest(`/rooms/${roomId}`, { method: "PUT", body: JSON.stringify(payload) }),
  updateRoomStatus: (roomId, status) =>
    apiRequest(`/rooms/${roomId}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
