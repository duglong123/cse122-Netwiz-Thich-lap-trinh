import { createPageLogic, fail, ownedClasses, submissions } from '../../lecturerData.logic.js';

const outcomes = ['passed', 'revision_requested'];

export function createLogic({ store, query }) {
  let selectedId = query.submissionId;
  let classroomId = '';
  let status = '';

  function getViewModel(state) {
    const classes = ownedClasses(state);
    const items = submissions(state).flatMap((item) => {
      const room = classes.find(({ id }) => id === item.classroomId);
      if (!room || (classroomId && room.id !== classroomId) || (status && item.status !== status)) return [];
      const student = room.students.find(({ id }) => id === item.studentId);
      return [{ ...item, name: student?.name ?? item.studentId, classroom: room.name }];
    });
    return { classes, classroomId, status, items, selected: items.find(({ id }) => id === selectedId) ?? items[0] };
  }

  return createPageLogic(store, getViewModel, (refresh) => ({
    select(id) {
      selectedId = id;
      refresh();
    },
    filter(key, value) {
      if (key === 'classroom') classroomId = value;
      else status = value;
      refresh();
    },
    grade(id, values) {
      const item = getViewModel(store.state).selected;
      if (item?.id !== id || !outcomes.includes(values.status)) return false;
      const score = Number(values.score);
      const comment = values.comment.trim();
      if (!values.score.trim() || !Number.isFinite(score) || score < 0 || score > item.maxScore) {
        return fail(store, 'Điểm phải nằm trong khoảng 0–' + item.maxScore);
      }
      if (values.status === 'revision_requested' && !comment) return fail(store, 'Hãy nhập nhận xét hướng dẫn làm lại');
      store.updateState((state) => ({
        ...state,
        lecturerSubmissions: submissions(state).map((entry) =>
          entry.id === id ? { ...entry, score, comment, status: values.status } : entry),
      }));
      store.addToast({ type: 'success', title: 'Đã lưu kết quả chấm bài' });
      return true;
    },
  }));
}
