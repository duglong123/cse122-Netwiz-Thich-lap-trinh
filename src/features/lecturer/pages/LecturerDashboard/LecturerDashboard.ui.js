import { resolveRouteUrl } from '../../../../mpa/links.js';
import { h, div, heading, panel, badge, mountPage } from '../../lecturerWidgets.ui.js';

const areas = [
  ['classrooms', 'Quản lý lớp học'],
  ['teacher-grading', 'Chấm bài thực hành'],
  ['knowledge', 'Quản lý học liệu'],
  ['teacher-topology-builder', 'Xây dựng tô pô mẫu'],
  ['teacher-exercise-build', 'Ngân hàng bài tập'],
  ['analytics', 'Phân tích học tập'],
];
const link = (route, title, query) => h('a', { className: 'nw-link', href: resolveRouteUrl(route, query) }, title);

export function mountUI(root) {
  return mountPage(root, (vm) => div('ld-page', [
    heading('ld-header', vm.name ? 'Bảng điều khiển · ' + vm.name : 'Bảng điều khiển giảng viên'),
    div('ld-panels-grid', [
      ['Lớp đang phụ trách', vm.classCount],
      ['Học viên', vm.studentCount],
      ['Bài chờ chấm', vm.pending.length],
      ['Đề xuất chưa bỏ phiếu', vm.proposals.length],
    ].map(([label, count]) => panel(label, h('strong', { className: 'ld-stat-value' }, count), 'ld-stat-card'))),
    vm.warnings.length > 0 && panel('Cảnh báo kiểm duyệt', div('ld-list-stack', vm.warnings.map(({ title, moderation }) =>
      div('ld-alert-card', [
        badge(moderation.status === 'locked' ? 'Đã khóa' : 'Cảnh báo', 'red'),
        h('strong', {}, title),
        moderation.reason && h('p', {}, moderation.reason),
        moderation.warnings?.map(({ message }) => h('p', {}, message)),
      ])))),
    div('ld-panels-grid', [
      panel('Bài chờ chấm', vm.pending.length ? vm.pending.map((item) =>
        h('p', {}, link('teacher-grading', item.exercise, { submissionId: item.id }))) : 'Không có bài chờ chấm.'),
      panel('Đề xuất', [h('p', {}, vm.proposals.length + ' đề xuất cần bạn bỏ phiếu.'), link('proposals', 'Mở đề xuất')]),
    ]),
    div('ld-panels-grid', areas.map(([route, title]) => panel(title, link(route, 'Mở trang ' + title.toLowerCase())))),
  ]));
}
