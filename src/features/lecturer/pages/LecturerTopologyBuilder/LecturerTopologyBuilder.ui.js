import { createTopologyBoard } from '../../../../components/ui/TopologyBoard/TopologyBoard.ui.js';
import { badge, button, div, empty, field, form, heading, input, mountPage, panel, select, textarea } from '../../lecturerWidgets.ui.js';

export function mountUI(root, actions, geometry) {
  const host = div('ltb-page');
  const boardHost = div('ltb-board');
  root.replaceChildren(host);
  let board;
  const events = {
    onRequestAddNode: actions.addNode,
    onRequestMoveNode: actions.moveNode,
    onRequestConnect: actions.connect,
    onSelectEntity: actions.select,
    onRequestPatchNode: actions.patch,
    onRequestDelete: actions.remove,
    onRequestValidate: actions.validate,
    onRequestReset: actions.reset,
  };
  const page = mountPage(host, (vm, { open, close }) => {
    const active = vm.active;
    function editMetadata(status) {
      open(status === 'published' ? 'Xuất bản mẫu tô pô' : 'Lưu bản nháp', form('ltb-form', [
        field('Tên mẫu', input('title', active?.title, { required: true })),
        field('Chương', select('chapter', vm.chapters, active && active.courseId + '/' + active.chapterId)),
        field('Mô tả và yêu cầu', textarea('description', active?.description)),
        field('Gợi ý', textarea('hint', active?.hint)),
        field('Tiêu chí chấm', textarea('criteria', active?.criteria)),
      ], (values) => {
        if (actions.save(values, status)) close();
      }));
    }
    return [
      heading('ltb-header', 'Xây dựng tô pô mẫu', badge(vm.dirty ? 'Có thay đổi chưa lưu' : active?.title ?? 'Mẫu mới')),
      div('ltb-layout', [
        panel('Sơ đồ mạng', boardHost),
        panel('Mẫu tô pô', [
          button('Tạo mẫu mới', () => actions.open()),
          vm.templates.length ? vm.templates.map((item) => div('ltb-saved', [
            button(item.title, () => actions.open(item.id)),
            badge(item.status === 'published' ? 'Đã xuất bản' : 'Bản nháp'),
          ])) : empty('Chưa có mẫu đã lưu.'),
          button('Lưu bản nháp', () => editMetadata('draft'), { disabled: !vm.chapters.length }),
          button('Xuất bản', () => editMetadata('published'), { disabled: !vm.chapters.length }),
        ]),
      ]),
    ];
  });
  return {
    update(vm) {
      page.update(vm);
      const props = { ...vm.board, geometry };
      if (board) board.update(props);
      else board = createTopologyBoard(boardHost, props, events);
    },
    destroy() {
      board?.destroy();
      page.destroy();
      root.replaceChildren();
    },
  };
}
