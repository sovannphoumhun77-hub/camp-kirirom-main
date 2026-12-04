import { apiRequest } from "./apiClient";

export const mediaService = {
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest("/media/upload/avatar", { method: "POST", body: formData });
  },
  uploadRoomPhoto: (roomId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest(`/media/upload/room/${roomId}`, { method: "POST", body: formData });
  },
};
