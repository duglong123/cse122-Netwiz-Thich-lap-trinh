import { lecturerPage, ownCourses } from '../lecturer.logic.js';

const tabs = [{ id: 'bank', label: 'Ngân hàng câu hỏi' }, { id: 'boss', label: 'Cấu hình Boss' }];
const kinds = [{ id: 'quiz', label: 'Trắc nghiệm' }, { id: 'network_calc', label: 'Tính IP / cổng' }];
const statuses = [{ id: 'active', label: 'Đang dùng' }, { id: 'disabled', label: 'Vô hiệu hóa' }, { id: 'archived', label: 'Lưu trữ' }];
const forChapter = (q, course, chapter) => q.courseId === course?.id && q.chapterId === chapter?.id;

export function createLogic({ store }) {
  let courseId;
  let chapterId;
  let tab = 'bank';
  let type = 'all';
  let status = 'all';
  const getViewModel = () => {
    const courses = ownCourses(store.state);
    const course = courses.find((item) => item.id === courseId) ?? courses[0];
    const chapter = course?.chapters.find((item) => item.id === chapterId) ?? course?.chapters[0];
    const questions = store.state.questions.filter((item) => forChapter(item, course, chapter))
      .map((item) => ({
        ...item, type: item.type ?? 'quiz', status: item.status ?? 'active',
        preview: item.options.map((label, index) => ({
          label,
          feedback: (index === item.correctIndex ? 'Chính xác. ' : 'Chưa đúng. ') + item.explanation,
        })),
      }));
    return {
      courses, course, chapter, tabs, tab, kinds, statuses, type, status,
      questions: questions.filter((item) => (type === 'all' || item.type === type) && (status === 'all' || item.status === status)),
      activeCount: questions.filter((item) => item.status === 'active').length,
    };
  };

  function currentTarget(target) {
    const course = ownCourses(store.state).find((item) => item.id === target.courseId);
    return course?.chapters.some((item) => item.id === target.chapterId);
  }

  const page = lecturerPage(store, getViewModel, {
    selectCourse(id) { courseId = id; chapterId = undefined; page.refresh(); },
    selectChapter(id) { chapterId = id; page.refresh(); },
    setTab(id) { tab = id; page.refresh(); },
    setType(id) { type = id; page.refresh(); },
    setStatus(id) { status = id; page.refresh(); },
    save(target, id, fields) {
      if (!currentTarget(target)) return 'Chương không còn khả dụng.';
      const previous = store.state.questions.find((item) => item.id === id && item.courseId === target.courseId && item.chapterId === target.chapterId);
      if (id && !previous) return 'Câu hỏi không còn khả dụng.';
      const prompt = fields.prompt.trim();
      const explanation = fields.explanation.trim();
      const knowledgeObjective = fields.objective.trim();
      const options = fields.options.split('\n').map((value) => value.trim());
      const correctIndex = Number(fields.correctIndex) - 1;
      if (!prompt || !knowledgeObjective || !explanation) return 'Nhập câu hỏi, mục tiêu kiến thức và lời giải.';
      if (options.length < 2 || options.some((value) => !value) || new Set(options).size !== options.length) return 'Nhập ít nhất hai phương án khác nhau. Mỗi dòng là một phương án.';
      if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) return 'Chọn số thứ tự của một phương án hợp lệ.';
      if (!kinds.some((item) => item.id === fields.type)) return 'Chọn loại bài.';
      store.upsertQuestion({
        ...previous, ...target, prompt, knowledgeObjective, explanation,
        options, correctIndex, type: fields.type, status: previous?.status ?? 'active',
      });
    },
    setQuestionStatus(id, next) {
      const { questions } = getViewModel();
      const stored = store.state.questions.find((item) => item.id === id);
      if (stored && questions.some((item) => item.id === id) && statuses.some((item) => item.id === next)) {
        store.upsertQuestion({ ...stored, status: next });
      }
    },
    saveBoss(target, fields) {
      if (!currentTarget(target)) return 'Chương không còn khả dụng.';
      const maxHp = Number(fields.maxHp);
      const attackPower = Number(fields.attackPower);
      const questionCount = fields.questionCount.trim() ? Number(fields.questionCount) : null;
      const name = fields.name.trim();
      if (!name || ![maxHp, attackPower].every((value) => Number.isSafeInteger(value) && value > 0)) return 'Nhập tên Boss, HP và lực đánh là số nguyên dương.';
      if (questionCount != null && (!Number.isSafeInteger(questionCount) || questionCount < 1)) return 'Số câu cần là số nguyên dương.';
      store.updateBossConfig(target.courseId, target.chapterId, { name, maxHp, attackPower, questionCount, trait: fields.trait.trim() });
      return '';
    },
  });
  return page;
}
