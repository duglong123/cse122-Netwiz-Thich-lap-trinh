import { chapterOptions, createPageLogic, fail } from '../../lecturerData.logic.js';

const types = ['quiz', 'ip_port', 'boss'];
const statuses = ['active', 'disabled', 'archived'];

export function createLogic({ store }) {
  let chapterKey;
  let type = '';
  let status = '';

  function getViewModel(state) {
    const chapters = chapterOptions(state);
    const chapter = chapters.find(({ id }) => id === chapterKey) ?? chapters[0];
    const owned = state.questions.filter((question) =>
      question.courseId === chapter?.courseId && question.chapterId === chapter?.chapterId);
    const boss = state.courses.find(({ id }) => id === chapter?.courseId)?.chapters
      .find(({ id }) => id === chapter?.chapterId)?.boss;
    const items = owned.filter((item) =>
      (!type || (item.type ?? 'quiz') === type) && (!status || (item.status ?? 'active') === status));
    return { chapters, chapter, owned, items, boss, type, status };
  }

  return createPageLogic(store, getViewModel, (refresh) => ({
    filter(key, value) {
      if (key === 'chapter') chapterKey = value;
      if (key === 'type') type = value;
      if (key === 'status') status = value;
      refresh();
    },
    save(chapterId, id, values) {
      const { chapter, owned } = getViewModel(store.state);
      const previous = owned.find((item) => item.id === id);
      if (!chapter || chapter.id !== chapterId || (id && !previous)) return false;
      const prompt = values.prompt.trim();
      const explanation = values.explanation.trim();
      const knowledgeObjective = values.knowledgeObjective.trim();
      const options = values.options.split('\n').map((line) => line.trim());
      const correctIndex = Number(values.correctOption) - 1;
      if (!prompt || !explanation || !knowledgeObjective || options.length < 2 || options.some((option) => !option) ||
          !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length || !types.includes(values.type)) {
        return fail(store, 'Kiểm tra nội dung, chủ đề, các phương án, số thứ tự đáp án và lời giải');
      }
      store.upsertQuestion({
        ...previous, id, courseId: chapter.courseId, chapterId: chapter.chapterId,
        prompt, knowledgeObjective, options, correctIndex, explanation, type: values.type,
        difficulty: previous?.difficulty ?? 'basic', status: previous?.status ?? 'active',
      });
      return true;
    },
    setStatus(id, next) {
      const item = getViewModel(store.state).owned.find((question) => question.id === id);
      if (item && statuses.includes(next)) store.upsertQuestion({ ...item, status: next });
    },
    saveBoss(chapterId, values) {
      const { chapter, boss } = getViewModel(store.state);
      if (chapter?.id !== chapterId || !boss) return false;
      const name = values.name.trim();
      const trait = values.trait.trim();
      const maxHp = Number(values.maxHp);
      const attackPower = Number(values.attackPower);
      if (!name || !Number.isInteger(maxHp) || maxHp < 1 || !Number.isInteger(attackPower) || attackPower < 1) {
        return fail(store, 'Hãy nhập tên Boss, HP và sức tấn công hợp lệ');
      }
      store.updateBossConfig(chapter.courseId, chapter.chapterId, { name, maxHp, attackPower, trait });
      return true;
    },
  }));
}
