import { courseService } from './courseService.js';
import { governanceService } from './governanceService.js';
import { noteService } from './noteService.js';
import { userService } from './userService.js';

export { apiClient, ApiError } from './apiClient.js';
export { API_BASE_URL, API_ENDPOINTS, API_TIMEOUT_MS } from './apiConfig.js';
export { courseService } from './courseService.js';
export { userService } from './userService.js';
export { noteService } from './noteService.js';
export { governanceService } from './governanceService.js';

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

  // New entries are appended by JSON Server. Seed entries already use display order.
  const savedLogs = moderationLogs.filter((entry) => entry.moderation);
  const seedLogs = moderationLogs.filter((entry) => !entry.moderation);
  const lessonKey = (courseId, chapterId, lessonId) => JSON.stringify([courseId, chapterId, lessonId]);
  const latestModeration = new Map(savedLogs.map((entry) => [
    lessonKey(entry.courseId, entry.chapterId, entry.lessonId), entry.moderation,
  ]));
  const coursesWithModeration = courses.map((course) => ({
    ...course,
    chapters: course.chapters.map((chapter) => ({
      ...chapter,
      lessons: chapter.lessons.map((lesson) => {
        const moderation = latestModeration.get(lessonKey(course.id, chapter.id, lesson.id));
        return moderation ? { ...lesson, moderation } : lesson;
      }),
    })),
  }));

  return {
    role: meta.role,
    currentUserId: meta.currentUserId,
    activeCourseId: meta.activeCourseId,
    activeChapterId: meta.activeChapterId,
    activeLessonId: meta.activeLessonId,
    hero,
    courses: coursesWithModeration,
    questions,
    inventoryCatalog,
    completedLessonIds: meta.completedLessonIds,
    completedMissionIds: meta.completedMissionIds,
    bossProgress: meta.bossProgress,
    wrongAnswers,
    notes,
    classrooms,
    proposals,
    moderationLogs: [...savedLogs.reverse(), ...seedLogs],
    studentHistory,
    demoAccounts: users,
    lecturers,
    demoStudent,
    demoAdmin,
  };
}
