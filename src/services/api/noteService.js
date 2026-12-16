import { apiClient } from './apiClient';
import { API_ENDPOINTS } from './apiConfig';

export const noteService = {
  getNotes: () => apiClient.get(API_ENDPOINTS.notes),
  createNote: (note) => apiClient.post(API_ENDPOINTS.notes, note),
  updateNote: (noteId, patch) =>
    apiClient.patch(`${API_ENDPOINTS.notes}/${noteId}`, patch),
  deleteNote: (noteId) => apiClient.delete(`${API_ENDPOINTS.notes}/${noteId}`),
};
