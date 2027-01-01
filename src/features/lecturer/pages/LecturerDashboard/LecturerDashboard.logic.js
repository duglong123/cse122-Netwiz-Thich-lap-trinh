import { createPageLogic, ownedClasses, teachingCourses, submissions, proposalProgress } from '../../lecturerData.logic.js';

export function createLogic({ store }) {
  return createPageLogic(store, (state) => {
    const rooms = ownedClasses(state).filter((room) => room.status !== 'archived');
    const courses = teachingCourses(state);
    const pending = submissions(state).filter((item) =>
      item.status === 'pending' && rooms.some((room) => room.id === item.classroomId));
    const proposals = state.proposals.filter((item) => proposalProgress(
      item, courses.find((course) => course.id === item.courseId), state.currentUserId,
    ).canVote);
    const warnings = courses.flatMap((course) => course.chapters.flatMap((chapter) =>
      chapter.lessons.filter((lesson) => lesson.moderation?.status !== 'normal' && lesson.moderation)
        .map(({ id, title, moderation }) => ({ id, title, moderation })),
    ));
    return {
      name: state.lecturers.find((item) => item.id === state.currentUserId)?.name,
      classCount: rooms.length,
      studentCount: new Set(rooms.flatMap((room) => room.students.map((student) => student.id))).size,
      pending,
      proposals,
      warnings,
    };
  }, () => ({}));
}
