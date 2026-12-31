import { createTopologyBoard } from '../../../../components/ui/TopologyBoard/TopologyBoard.ui.js';
import { badge, button, choices, div, empty, field, form, h, heading, input, mountPage, panel, select, textarea } from '../../lecturerWidgets.ui.js';

const statuses = { pending: 'Chờ chấm', passed: 'Đạt', revision_requested: 'Yêu cầu làm lại' };

export function mountUI(root, actions, geometry) {
  return mountPage(root, (vm, { use }) => {
    const item = vm.selected;
    const board = item?.topology && div('lgd-topology');
    if (board) use(createTopologyBoard(board, { ...item.topology, geometry, devices: [], issues: [], readOnly: true }));

    return div('lgd-page', [
      heading('lgd-header', 'Chấm bài thực hành'),
      div('lgd-layout', [
        panel('Bài nộp', [
          field('Lớp học', select('classroom', [{ id: '', label: 'Tất cả lớp' }, ...vm.classes.map((room) => ({ id: room.id, label: room.name }))], vm.classroomId, {
            onChange: (event) => actions.filter('classroom', event.target.value),
          })),
          field('Trạng thái', select('status', choices({ '': 'Tất cả trạng thái', ...statuses }), vm.status, {
            onChange: (event) => actions.filter('status', event.target.value),
          })),
          vm.items.length ? div('lgd-inbox', vm.items.map((entry) =>
            button(entry.name + ' · ' + statuses[entry.status], () => actions.select(entry.id), {
              className: 'lgd-row' + (entry.id === item?.id ? ' is-active' : ''),
              'aria-pressed': entry.id === item?.id,
            })))
            : empty('Không có bài nộp phù hợp.'),
        ]),
        item && panel(item.exercise, [
          h('p', {}, item.name + ' · ' + item.classroom),
          badge(statuses[item.status]),
          h('p', { className: 'lgd-answer' }, item.answer),
          board,
          form('lgd-grade', [
            field('Điểm / ' + item.maxScore, input('score', item.score ?? '', { type: 'number', min: 0, max: item.maxScore, step: 'any', required: true })),
            field('Kết quả', select('status', choices({ passed: statuses.passed, revision_requested: statuses.revision_requested }), item.status === 'pending' ? 'passed' : item.status)),
            field('Nhận xét', textarea('comment', item.comment)),
          ], (values) => actions.grade(item.id, values), 'Lưu kết quả'),
        ]),
      ]),
    ]);
  });
}
