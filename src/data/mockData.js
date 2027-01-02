import { DEMO_STUDENT, DEMO_LECTURERS, DEMO_ADMIN } from './demo/accounts.js';
import { INITIAL_COURSES } from './demo/courses.js';
import { INITIAL_QUESTIONS } from './demo/questions.js';
import { INITIAL_CLASSROOMS } from './demo/classrooms.js';
import { INITIAL_INVENTORY_CATALOG, INITIAL_HERO, INITIAL_BOSS_PROGRESS } from './demo/gamification.js';
import { INITIAL_WRONG_ANSWERS, INITIAL_NOTES, INITIAL_STUDENT_HISTORY } from './demo/learning.js';
import { INITIAL_PROPOSALS, INITIAL_MODERATION_LOGS } from './demo/governance.js';

export {
  DEMO_STUDENT,
  DEMO_LECTURERS,
  DEMO_ADMIN,
  INITIAL_COURSES,
  INITIAL_QUESTIONS,
  INITIAL_CLASSROOMS,
  INITIAL_INVENTORY_CATALOG,
  INITIAL_HERO,
  INITIAL_BOSS_PROGRESS,
  INITIAL_WRONG_ANSWERS,
  INITIAL_NOTES,
  INITIAL_STUDENT_HISTORY,
  INITIAL_PROPOSALS,
  INITIAL_MODERATION_LOGS,
};

/** @returns {import('../types/governance.js').PersistedDemoState} */
export function createInitialDemoState() {
  return {
    role: 'guest',
    currentUserId: DEMO_STUDENT.id,
    activeCourseId: 'course-cn-101',
    activeChapterId: 'ch-3',
    activeLessonId: 'les-3-1',
    hero: INITIAL_HERO,
    courses: INITIAL_COURSES,
    questions: INITIAL_QUESTIONS,
    inventoryCatalog: INITIAL_INVENTORY_CATALOG,
    completedLessonIds: ['les-1-1', 'les-1-2', 'les-2-1', 'les-2-2', 'les-3-1', 'les-3-2'],
    completedMissionIds: ['mis-1', 'mis-2'],
    bossProgress: INITIAL_BOSS_PROGRESS,
    wrongAnswers: INITIAL_WRONG_ANSWERS,
    notes: INITIAL_NOTES,
    classrooms: INITIAL_CLASSROOMS,
    proposals: INITIAL_PROPOSALS,
    moderationLogs: INITIAL_MODERATION_LOGS,
    studentHistory: INITIAL_STUDENT_HISTORY,
    lecturers: DEMO_LECTURERS,
    demoStudent: DEMO_STUDENT,
    demoAdmin: DEMO_ADMIN,
  };
}
