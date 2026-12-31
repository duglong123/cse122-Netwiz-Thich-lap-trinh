import { createPageLogic, ownedClasses, percent, submissions } from '../../lecturerData.logic.js';

export function createLogic({ store }) {
  let selectedId;
  return createPageLogic(store, (state) => {
    const classes = ownedClasses(state);
    const room = classes.find(({ id }) => id === selectedId) ?? classes[0];
    const course = state.courses.find(({ id }) => id === room?.courseId);
    const students = room?.students ?? [];
    const studentIds = new Set(students.map(({ id }) => id));
    const graded = submissions(state).filter((item) =>
      item.classroomId === room?.id && item.status !== 'pending' && Number.isFinite(item.score) && item.maxScore > 0);
    const counts = new Map();
    for (const record of state.wrongAnswers) {
      const studentId = record.studentId ?? state.demoStudent?.id;
      if (record.courseId !== course?.id || (record.classroomId && record.classroomId !== room?.id) || !studentIds.has(studentId)) continue;
      const question = state.questions.find(({ id }) => id === record.questionId);
      const topic = question?.knowledgeObjective ?? record.chapterId;
      counts.set(topic, (counts.get(topic) ?? 0) + (record.attempts ?? 1));
    }
    for (const student of students) {
      for (const topic of student.difficultTopics ?? []) counts.set(topic, (counts.get(topic) ?? 0) + 1);
    }
    return {
      classes, room, size: students.length,
      hasData: Boolean(graded.length || counts.size || students.some((student) =>
        student.progressPercent || student.completedChapterIds?.length || student.completedChapters ||
        student.defeatedBossChapterIds?.length || student.bossesDefeated || student.accuracyRate)),
      averageScore: graded.length
        ? percent(graded.reduce((sum, item) => sum + item.score / item.maxScore, 0), graded.length)
        : null,
      chapters: (course?.chapters ?? []).map((chapter) => ({
        id: chapter.id,
        title: chapter.title,
        completion: percent(students.filter((student) =>
          student.completedChapterIds?.includes(chapter.id) ?? student.completedChapters >= chapter.order).length, students.length),
        boss: percent(students.filter((student) =>
          student.defeatedBossChapterIds?.includes(chapter.id) ?? student.bossesDefeated >= chapter.order).length, students.length),
      })),
      topics: [...counts].sort((a, b) => b[1] - a[1]),
    };
  }, (refresh) => ({
    select(id) {
      selectedId = id;
      refresh();
    },
  }));
}
