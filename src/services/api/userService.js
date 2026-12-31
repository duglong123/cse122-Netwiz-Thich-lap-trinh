import { apiClient } from './apiClient.js';
import { API_ENDPOINTS } from './apiConfig.js';

/**
 * @typedef {Object} MetaStatePayload
 * @property {import('../../types/user.js').Role} role
 * @property {string} currentUserId
 * @property {string} activeCourseId
 * @property {string} activeChapterId
 * @property {string} activeLessonId
 * @property {string[]} completedLessonIds
 * @property {string[]} completedMissionIds
 * @property {Object.<string, import('../../types/game.js').BossProgress>} bossProgress
 */

export const userService = {
  getUsers: () => apiClient.get(API_ENDPOINTS.users),
  createUser: (user) => apiClient.post(API_ENDPOINTS.users, user),
  updateUser: (userId, user) =>
    apiClient.put(`${API_ENDPOINTS.users}/${userId}`, user),
  setUserDisabled: (userId, disabled) =>
    apiClient.patch(`${API_ENDPOINTS.users}/${userId}`, { disabled }),

  getHero: () => apiClient.get(API_ENDPOINTS.hero),
  updateHero: (hero) => apiClient.put(API_ENDPOINTS.hero, hero),

  getInventoryCatalog: () => apiClient.get(API_ENDPOINTS.inventoryCatalog),

  getClassrooms: () => apiClient.get(API_ENDPOINTS.classrooms),
  createClassroom: (classroom) =>
    apiClient.post(API_ENDPOINTS.classrooms, classroom),
  updateClassroom: (classroomId, classroom) =>
    apiClient.put(`${API_ENDPOINTS.classrooms}/${classroomId}`, classroom),

  getWrongAnswers: () => apiClient.get(API_ENDPOINTS.wrongAnswers),
  createWrongAnswer: (record) =>
    apiClient.post(API_ENDPOINTS.wrongAnswers, record),
  updateWrongAnswer: (recordId, record) =>
    apiClient.put(`${API_ENDPOINTS.wrongAnswers}/${recordId}`, record),

  getStudentHistory: () => apiClient.get(API_ENDPOINTS.studentHistory),
  appendStudentHistory: (item) =>
    apiClient.post(API_ENDPOINTS.studentHistory, item),

  getMeta: () => apiClient.get(API_ENDPOINTS.meta),
  updateMeta: (meta) => apiClient.patch(API_ENDPOINTS.meta, meta),
};
