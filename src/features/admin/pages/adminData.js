import { courseService } from '../../../services/api/courseService.js';
import { governanceService } from '../../../services/api/governanceService.js';

const lessonKey = (courseId, chapterId, lessonId) => JSON.stringify([courseId, chapterId, lessonId]);

export async function loadAdminLearningData() {
  const [courses, logs] = await Promise.all([
    courseService.getCourses(),
    governanceService.getModerationLogs(),
  ]);
  // JSON Server appends new decisions. Seed logs are already in display order.
  const decisions = logs.filter(log => log.moderation);
  const courseStates = new Map(decisions.filter(log => log.scope === 'course')
    .map(log => [log.courseId, log.moderation]));
  const latest = new Map(decisions.map(log => [
    lessonKey(log.courseId, log.chapterId, log.lessonId), log.moderation,
  ]));
  return {
    courses: courses.map(course => ({
      ...course,
      moderation: courseStates.get(course.id) ?? course.moderation,
      chapters: course.chapters.map(chapter => ({
        ...chapter,
        lessons: chapter.lessons.map(lesson => {
          const moderation = latest.get(lessonKey(course.id, chapter.id, lesson.id));
          return moderation ? { ...lesson, moderation } : lesson;
        }),
      })),
    })),
    moderationLogs: [...decisions.reverse(), ...logs.filter(log => !log.moderation)],
  };
}
