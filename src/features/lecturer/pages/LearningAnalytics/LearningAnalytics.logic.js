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
    const topics = new Map();
    function getTopic(record) {
      const topic = state.questions.find(({ id }) => id === record.questionId)?.knowledgeObjective ?? record.chapterId;
      if (!topics.has(topic)) topics.set(topic, { topic, attempts: 0, wrong: 0, recordedErrors: 0 });
      return topics.get(topic);
    }
    for (const record of Object.values(state.questionAttempts ?? {})) {
      if (record.courseId !== course?.id || !studentIds.has(record.studentId)) continue;
      const topic = getTopic(record);
      topic.attempts += record.attempts;
      topic.wrong += record.wrong;
    }
    for (const record of state.wrongAnswers) {
      const studentId = record.studentId ?? state.demoStudent?.id;
      if (record.courseId !== course?.id || (record.classroomId && record.classroomId !== room?.id) || !studentIds.has(studentId)) continue;
      getTopic(record).recordedErrors += record.attempts ?? 1;
    }
    return {
      classes, room, size: students.length,
      hasData: Boolean(graded.length || topics.size || students.some((student) =>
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
      topics: [...topics.values()].filter((item) => item.wrong || item.recordedErrors)
        .map((item) => ({ ...item, rate: item.attempts ? percent(item.wrong, item.attempts) : null }))
        .sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1) || b.recordedErrors - a.recordedErrors),
    };
  }, (refresh) => ({
    select(id) {
      selectedId = id;
      refresh();
    },
  }));
}
