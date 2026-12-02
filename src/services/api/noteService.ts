import { Note } from '../../types';
import { apiClient } from './apiClient';
import { API_ENDPOINTS } from './apiConfig';

export const noteService = {
  getNotes: () => apiClient.get<Note[]>(API_ENDPOINTS.notes),
  createNote: (note: Note) => apiClient.post<Note>(API_ENDPOINTS.notes, note),
  updateNote: (noteId: string, patch: Partial<Note>) =>
    apiClient.patch<Note>(`${API_ENDPOINTS.notes}/${noteId}`, patch),
  deleteNote: (noteId: string) => apiClient.delete(`${API_ENDPOINTS.notes}/${noteId}`),
};
