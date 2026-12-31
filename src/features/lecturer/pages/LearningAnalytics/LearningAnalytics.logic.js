import { getSubmissions } from '../LecturerGrading/LecturerGrading.logic.js';
import { average, lecturerPage, ownClasses } from '../lecturer.logic.js';

export function createLogic({ store }) {
  let selectedId;
  const getViewModel = () => {
    const { state } = store;
    const classes = ownClasses(state);
    const cls = classes.find((item) => item.id === selectedId) ?? classes[0];
    const students = cls?.students ?? [];
    const course = state.courses.find((item) => item.id === cls?.courseId);
    const submissions = getSubmissions(state).filter((item) => cls && item.classId === cls.id);
    const graded = submissions.filter((item) => item.status !== 'pending' && item.score != null && item.score !== '');
    const topics = new Map();
    const count = (topic, amount) => topics.set(topic, (topics.get(topic) ?? 0) + amount);
    students.forEach((student) => student.difficultTopics?.forEach((topic) => count(topic, 1)));
    const studentIds = new Set(students.map((student) => student.id));
    if (students.some((student) => student.studentCode === state.demoStudent?.code)) studentIds.add(state.demoStudent.id);
    state.wrongAnswers?.forEach((answer) => {
      const owner = answer.studentId ?? state.demoStudent?.id;
      if (answer.courseId !== course?.id || !studentIds.has(owner)) return;
      const question = state.questions.find((item) => item.id === answer.questionId);
      if (question) count(question.knowledgeObjective, answer.attempts || 1);
    });
    return {
      classes, classId: cls?.id, studentCount: students.length,
      accuracy: average(students.map((item) => item.accuracyRate ?? 0)),
      meanScore: graded.length ? average(graded.map((item) => 100 * Number(item.score) / (item.maxScore ?? 30))) : null,
      chapters: (course?.chapters ?? []).map((chapter) => ({
        title: chapter.title, color: 'var(--ch-' + chapter.order + ', var(--green))',
        completion: average(students.map((item) => item.completedChapters >= chapter.order ? 100 : 0)),
        boss: average(students.map((item) => item.bossesDefeated >= chapter.order ? 100 : 0)),
      })),
      topics: [...topics.entries()].sort((a, b) => b[1] - a[1]),
      hasResults: graded.length > 0 || topics.size > 0 || students.some((item) =>
        item.progressPercent > 0 || item.completedChapters > 0 || item.bossesDefeated > 0),
    };
  };
  const page = lecturerPage(store, getViewModel, {
    select(id) { selectedId = id; page.refresh(); },
  });
  return page;
}
