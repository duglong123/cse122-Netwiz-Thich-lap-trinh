import * as geometry from '../../../../domain/topologyGraph.js';
import { lecturerPage, legacyList, ownClasses } from '../lecturer.logic.js';

const statuses = [
  { id: 'pending', label: 'Chờ chấm' },
  { id: 'passed', label: 'Đạt' },
  { id: 'revision_requested', label: 'Yêu cầu làm lại' },
];

const demoSubmissions = [
  { id: 'S24018', studentId: 'stu-01', name: 'Nguyễn Minh Anh', exercise: 'Chia subnet cho văn phòng NetWiz', answer: '192.168.10.0/26 · Host .1–.62 · Broadcast .63', status: 'pending' },
  {
    id: 'S24031', name: 'Lê Quốc Bảo', exercise: 'Thiết kế mạng phòng thực hành', answer: 'Mô hình sao với switch trung tâm.', status: 'passed', score: 26, comment: 'Bổ sung IP cho server.',
    topology: {
      nodes: [
        { id: 'switch', type: 'Switch', label: 'Switch', x: 96, y: 72 },
        { id: 'router', type: 'Router', label: 'Gateway', ip: '192.168.10.1', x: 264, y: 72 },
      ],
      links: [{ id: 'link', from: 'switch', to: 'router' }],
    },
  },
];

export function getSubmissions(state) {
  if (state.submissions) return state.submissions;
  if (!state.classrooms.some((item) => item.id === 'cls-1')) return [];
  return legacyList('netwiz_lecturer_grading_v1', demoSubmissions).map((item) => ({
    ...demoSubmissions.find((demo) => demo.id === item.id),
    classId: 'cls-1',
    ...item,
    status: { 'Chờ chấm': 'pending', 'Đạt': 'passed', 'Chưa đạt': 'revision_requested' }[item.status] ?? item.status,
  }));
}

export function createLogic({ store, query = {} }) {
  let id = query.submissionId;
  let classId = 'all';
  let status = 'all';
  const getViewModel = () => {
    const classes = ownClasses(store.state);
    const items = getSubmissions(store.state).filter((item) =>
      classes.some((cls) => cls.id === item.classId) &&
      (classId === 'all' || classId === item.classId) &&
      (status === 'all' || status === item.status));
    const selected = items.find((item) => item.id === id) ?? items[0];
    return {
      classId, status, classes, statuses, items, selected,
      board: selected?.topology && { ...selected.topology, geometry, devices: [], readOnly: true },
    };
  };

  const page = lecturerPage(store, getViewModel, {
    select(next) { id = next; page.refresh(); },
    filterClass(next) { classId = next; page.refresh(); },
    filterStatus(next) { status = next; page.refresh(); },
    grade(submissionId, { score, comment }, decision) {
      const item = getViewModel().items.find((submission) => submission.id === submissionId);
      if (!item) return 'Không tìm thấy bài nộp trong lớp phụ trách.';
      const maxScore = item.maxScore ?? 30;
      const points = Number(score);
      if (!String(score ?? '').trim() || !Number.isFinite(points) || points < 0 || points > maxScore) {
        return 'Nhập điểm từ 0 đến ' + maxScore + '.';
      }
      if (!['passed', 'revision_requested'].includes(decision)) return 'Chọn kết quả chấm.';
      const feedback = comment.trim();
      if (decision === 'revision_requested' && !feedback) return 'Nhập nhận xét hướng dẫn làm lại.';
      store.updateState((state) => ({
        ...state,
        submissions: getSubmissions(state).map((submission) => submission.id === item.id
          ? { ...submission, score: points, comment: feedback, status: decision }
          : submission),
      }));
      store.addToast({ type: 'success', title: 'Đã lưu kết quả chấm' });
    },
  });
  return page;
}
