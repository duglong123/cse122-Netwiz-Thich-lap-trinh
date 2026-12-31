import { createTopologyBoard } from '../../../../components/ui/TopologyBoard/TopologyBoard.ui.js';
import { badge, button, div, empty, field, form, h, input, panel, select, textarea, title } from '../lecturer.ui.js';

export function mountUI(root, actions) {
  let board;
  return {
    update(vm) {
      board?.destroy();
      board = null;
      const { selected, statuses } = vm;
      const statusLabel = (id) => statuses.find((status) => status.id === id)?.label ?? id;
      const boardRoot = div('', []);
      root.replaceChildren(div('lecturer-page lg-page', [
        title('Chấm bài thực hành'),
        div('lecturer-split', [
          panel('Bài nộp', [
            field('Lớp', select([{ id: 'all', label: 'Tất cả lớp' }, ...vm.classes.map((cls) => ({ id: cls.id, label: cls.name }))],
              vm.classId, { onChange: (event) => actions.filterClass(event.target.value) })),
            field('Trạng thái', select([{ id: 'all', label: 'Tất cả trạng thái' }, ...statuses],
              vm.status, { onChange: (event) => actions.filterStatus(event.target.value) })),
            vm.items.length ? vm.items.map((item) => div('lecturer-row', [
              button(item.name, () => actions.select(item.id), { 'aria-pressed': selected?.id === item.id }),
              badge(statusLabel(item.status)),
            ])) : empty('Không có bài nộp phù hợp.'),
          ]),
          selected && panel(selected.exercise, [
            h('p', {}, [selected.name, selected.submitted && ' · ' + selected.submitted]),
            h('pre', {}, selected.answer),
            vm.board && boardRoot,
            form([
              field('Điểm / ' + (selected.maxScore ?? 30), input('score', selected.score, { type: 'number', min: 0, max: selected.maxScore ?? 30, step: 'any', required: true })),
              field('Nhận xét', textarea('comment', selected.comment)),
            ], (values, decision) => actions.grade(selected.id, values, decision), div('lecturer-row', [
              button('Đạt', null, { type: 'submit', value: 'passed' }),
              button('Yêu cầu làm lại', null, { type: 'submit', value: 'revision_requested' }),
            ])),
          ]),
        ]),
      ]));
      if (vm.board) board = createTopologyBoard(boardRoot, vm.board);
    },
    destroy() { board?.destroy(); },
  };
}
