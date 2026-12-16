import { courseService } from './courseService';
import { governanceService } from './governanceService';
import { noteService } from './noteService';
import { userService } from './userService';

export { apiClient, ApiError } from './apiClient';
export { API_BASE_URL, API_ENDPOINTS, API_TIMEOUT_MS } from './apiConfig';
export { courseService } from './courseService';
export { userService } from './userService';
export { noteService } from './noteService';
export { governanceService } from './governanceService';

/**
 * @returns {Promise<import('../../types/governance.js').PersistedDemoState>}
 */
export async function fetchBootstrapData() {
  const [
    users,
    hero,
    courses,
    questions,
    inventoryCatalog,
    notes,
    classrooms,
    proposals,
    moderationLogs,
    wrongAnswers,
    studentHistory,
    meta,
  ] = await Promise.all([
    userService.getUsers(),
    userService.getHero(),
    courseService.getCourses(),
    courseService.getQuestions(),
    userService.getInventoryCatalog(),
    noteService.getNotes(),
    userService.getClassrooms(),
    governanceService.getProposals(),
    governanceService.getModerationLogs(),
    userService.getWrongAnswers(),
    userService.getStudentHistory(),
    userService.getMeta(),
  ]);

  const demoStudent = users.find((u) => u.role === 'student') ?? users[0];
  const lecturers = users.filter((u) => u.role === 'lecturer');
  const demoAdmin = users.find((u) => u.role === 'admin') ?? users[users.length - 1];

  return {
    role: meta.role,
    currentUserId: meta.currentUserId,
    activeCourseId: meta.activeCourseId,
    activeChapterId: meta.activeChapterId,
    activeLessonId: meta.activeLessonId,
    hero,
    courses,
    questions,
    inventoryCatalog,
    completedLessonIds: meta.completedLessonIds,
    completedMissionIds: meta.completedMissionIds,
    bossProgress: meta.bossProgress,
    wrongAnswers,
    notes,
    classrooms,
    proposals,
    moderationLogs,
    studentHistory,
    lecturers,
    demoStudent,
    demoAdmin,
  };
}
