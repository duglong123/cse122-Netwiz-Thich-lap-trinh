import { getSubmissions } from '../LecturerGrading/LecturerGrading.logic.js';
import { lecturerId, lecturerPage, ownClasses, ownCourses } from '../lecturer.logic.js';

export function createLogic({ store }) {
  return lecturerPage(store, () => {
    const { state } = store;
    const id = lecturerId(state);
    const classes = ownClasses(state).filter((item) => item.status !== 'archived');
    const courses = ownCourses(state);
    const pending = getSubmissions(state).filter((item) => item.status === 'pending' &&
      classes.some((cls) => cls.id === item.classId));
    const awaitingVotes = state.proposals.filter((item) => item.status === 'pending' &&
      courses.some((course) => course.id === item.courseId) && !item.votes?.[id]);
    const warnings = courses.flatMap((course) => course.chapters.flatMap((chapter) =>
      chapter.lessons.filter((lesson) => lesson.moderation?.status && lesson.moderation.status !== 'normal')
        .map((lesson) => ({ course: course.title, title: lesson.title, moderation: lesson.moderation }))));
    return {
      name: state.lecturers.find((person) => person.id === id)?.name,
      metrics: [
        ['Lớp đang phụ trách', classes.length], ['Sinh viên', classes.reduce((sum, cls) => sum + cls.students.length, 0)],
        ['Bài chờ chấm', pending.length], ['Đề xuất chờ biểu quyết', awaitingVotes.length],
      ],
      pending, warnings,
    };
  }, {});
}
