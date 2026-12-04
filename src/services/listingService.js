import { apiRequest } from "./apiClient";

export const listingService = {
  getListings: (type) =>
    apiRequest(type ? `/listings?type=${encodeURIComponent(type)}` : "/listings"),
  createListing: (payload) =>
    apiRequest("/listings", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateListing: (listingId, payload) =>
    apiRequest(`/listings/${listingId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  uploadPhoto: (listingId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest(`/listings/${listingId}/photo`, {
      method: "POST",
      body: formData,
    });
  },
  uploadPhotos: (listingId, files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));
    return apiRequest(`/listings/${listingId}/photos`, {
      method: "POST",
      body: formData,
    });
  },
  deleteListing: (listingId) =>
    apiRequest(`/listings/${listingId}`, {
      method: "DELETE",
    }),
};
