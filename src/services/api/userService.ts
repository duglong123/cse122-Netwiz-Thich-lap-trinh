import {
  BossProgress,
  Classroom,
  HeroProfile,
  InventoryItem,
  LearningHistoryItem,
  Role,
  UserAccount,
  WrongAnswerRecord,
} from '../../types';
import { apiClient } from './apiClient';
import { API_ENDPOINTS } from './apiConfig';

export interface MetaStatePayload {
  role: Role;
  currentUserId: string;
  activeCourseId: string;
  activeChapterId: string;
  activeLessonId: string;
  completedLessonIds: string[];
  completedMissionIds: string[];
  bossProgress: Record<string, BossProgress>;
}

export const userService = {
  getUsers: () => apiClient.get<UserAccount[]>(API_ENDPOINTS.users),
  updateUser: (userId: string, user: UserAccount) =>
    apiClient.put<UserAccount>(`${API_ENDPOINTS.users}/${userId}`, user),

  getHero: () => apiClient.get<HeroProfile>(API_ENDPOINTS.hero),
  updateHero: (hero: HeroProfile) => apiClient.put<HeroProfile>(API_ENDPOINTS.hero, hero),

  getInventoryCatalog: () => apiClient.get<InventoryItem[]>(API_ENDPOINTS.inventoryCatalog),

  getClassrooms: () => apiClient.get<Classroom[]>(API_ENDPOINTS.classrooms),
  createClassroom: (classroom: Classroom) =>
    apiClient.post<Classroom>(API_ENDPOINTS.classrooms, classroom),
  updateClassroom: (classroomId: string, classroom: Classroom) =>
    apiClient.put<Classroom>(`${API_ENDPOINTS.classrooms}/${classroomId}`, classroom),

  getWrongAnswers: () => apiClient.get<WrongAnswerRecord[]>(API_ENDPOINTS.wrongAnswers),
  createWrongAnswer: (record: WrongAnswerRecord) =>
    apiClient.post<WrongAnswerRecord>(API_ENDPOINTS.wrongAnswers, record),
  updateWrongAnswer: (recordId: string, record: WrongAnswerRecord) =>
    apiClient.put<WrongAnswerRecord>(`${API_ENDPOINTS.wrongAnswers}/${recordId}`, record),

  getStudentHistory: () => apiClient.get<LearningHistoryItem[]>(API_ENDPOINTS.studentHistory),
  appendStudentHistory: (item: LearningHistoryItem) =>
    apiClient.post<LearningHistoryItem>(API_ENDPOINTS.studentHistory, item),

  getMeta: () => apiClient.get<MetaStatePayload>(API_ENDPOINTS.meta),
  updateMeta: (meta: Partial<MetaStatePayload>) =>
    apiClient.patch<MetaStatePayload>(API_ENDPOINTS.meta, meta),
};
