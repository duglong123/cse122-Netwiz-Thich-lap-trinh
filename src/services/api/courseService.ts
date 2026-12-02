import { Course, Question } from '../../types';
import { apiClient } from './apiClient';
import { API_ENDPOINTS } from './apiConfig';

export const courseService = {
  getCourses: () => apiClient.get<Course[]>(API_ENDPOINTS.courses),
  createCourse: (course: Course) => apiClient.post<Course>(API_ENDPOINTS.courses, course),
  updateCourse: (courseId: string, course: Course) =>
    apiClient.put<Course>(`${API_ENDPOINTS.courses}/${courseId}`, course),

  getQuestions: () => apiClient.get<Question[]>(API_ENDPOINTS.questions),
  createQuestion: (question: Question) =>
    apiClient.post<Question>(API_ENDPOINTS.questions, question),
  updateQuestion: (questionId: string, question: Question) =>
    apiClient.put<Question>(`${API_ENDPOINTS.questions}/${questionId}`, question),
  deleteQuestion: (questionId: string) =>
    apiClient.delete(`${API_ENDPOINTS.questions}/${questionId}`),
};
