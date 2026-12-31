import { apiClient } from './apiClient.js';
import { API_ENDPOINTS } from './apiConfig.js';

export const courseService = {
  getCourses: () => apiClient.get(API_ENDPOINTS.courses),
  createCourse: (course) => apiClient.post(API_ENDPOINTS.courses, course),
  patchCourse: (id, details) => apiClient.patch(API_ENDPOINTS.courses + '/' + encodeURIComponent(id), details),
  updateCourse: (courseId, course) =>
    apiClient.put(`${API_ENDPOINTS.courses}/${courseId}`, course),

  getQuestions: () => apiClient.get(API_ENDPOINTS.questions),
  createQuestion: (question) => apiClient.post(API_ENDPOINTS.questions, question),
  updateQuestion: (questionId, question) =>
    apiClient.put(`${API_ENDPOINTS.questions}/${questionId}`, question),
  deleteQuestion: (questionId) =>
    apiClient.delete(`${API_ENDPOINTS.questions}/${questionId}`),
};
