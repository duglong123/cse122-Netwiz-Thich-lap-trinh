import { resolveRouteUrl } from '../../../../mpa/links.js';
import { badge, div, h, panel, title } from '../lecturer.ui.js';

const workspaces = [
  ['classrooms', 'Lớp học', 'Quản lý lớp và sinh viên'],
  ['teacher-grading', 'Chấm bài', 'Xem bài nộp và gửi phản hồi'],
  ['knowledge', 'Học liệu', 'Soạn bài và sắp xếp chương'],
  ['teacher-topology-builder', 'Tô pô mẫu', 'Thiết kế sơ đồ đáp án'],
  ['teacher-exercise-build', 'Ngân hàng đề', 'Soạn câu hỏi và cấu hình Boss'],
  ['analytics', 'Phân tích', 'Theo dõi tiến độ và điểm yếu'],
];
const link = (route, label, query) => h('a', { className: 'nw-link nw-link-tone-blue', href: resolveRouteUrl(route, query) }, label);

export function mountUI(root) {
  return {
    update(vm) {
      root.replaceChildren(div('lecturer-page ld-page', [
        title('Bảng điều khiển giảng viên'),
        vm.name && h('p', {}, vm.name),
        div('lecturer-grid', vm.metrics.map(([label, value]) => panel(label, div('lecturer-stat', value)))),
        vm.warnings.length > 0 && panel('Cảnh báo kiểm duyệt', vm.warnings.map(({ course, title: lesson, moderation }) =>
          div('ld-alert-card', [
            badge(moderation.status === 'locked' ? 'Đã khóa' : 'Cần xem lại', 'red'),
            h('strong', {}, lesson + ' · ' + course),
            moderation.reason && h('p', {}, moderation.reason),
            moderation.warnings?.map((warning) => h('p', {}, warning.reason ?? warning.message)),
          ]))),
        div('lecturer-grid', workspaces.map(([route, label, description]) =>
          panel(label, link(route, description)))),
        panel('Công việc cần xử lý', [
          link('proposals', 'Xem đề xuất học liệu chung'),
          vm.pending.map((item) => link('teacher-grading', item.name + ' · ' + item.exercise, { submissionId: item.id })),
        ]),
      ]));
    },
  };
}
