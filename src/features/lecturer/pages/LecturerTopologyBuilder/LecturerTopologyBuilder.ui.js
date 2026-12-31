import { createTopologyBoard } from '../../../../components/ui/TopologyBoard/TopologyBoard.ui.js';
import { badge, button, div, empty, field, form, input, panel, select, textarea, title } from '../lecturer.ui.js';

const statusNames = { draft: 'Nháp', published: 'Đã xuất bản', archived: 'Lưu trữ' };

export function mountUI(root, actions) {
  const sidebar = div('lecturer-stack', []);
  const editor = div('lecturer-stack', []);
  const metadata = div('', []);
  const boardRoot = div('', []);
  const stateRoot = div('lecturer-row', []);
  editor.append(metadata, stateRoot, boardRoot);
  root.replaceChildren(div('lecturer-page', [title('Thiết kế tô pô mẫu'), div('lecturer-split', [sidebar, editor])]));
  let board;
  let formKey;
  return {
    update(vm) {
      editor.style.display = vm.course ? '' : 'none';
      if (!vm.course) {
        board?.destroy();
        board = null;
        formKey = null;
        sidebar.replaceChildren(empty('Bạn chưa phụ trách học phần nào.'));
        return;
      }
      sidebar.replaceChildren(panel('Mẫu theo học phần', [
        field('Học phần', select(vm.courses.map((item) => ({ id: item.id, label: item.title })), vm.course.id,
          { onChange: (event) => actions.selectCourse(event.target.value) })),
        button('Tạo sơ đồ trống', () => actions.open()),
        vm.items.length ? vm.items.map((item) => button(item.title + ' · ' + statusNames[item.status],
          () => actions.open(item.id), { 'aria-pressed': vm.selected?.id === item.id }))
          : empty('Học phần chưa có tô pô mẫu.'),
      ]));
      const record = vm.selected;
      stateRoot.replaceChildren(
        badge(record ? statusNames[record.status] : 'Chưa lưu'),
        ...(record && record.status !== 'archived' ? [button('Lưu trữ mẫu', actions.archive)] : []),
      );
      const key = vm.course.id + ':' + vm.generation;
      if (key !== formKey) {
        formKey = key;
        const chapters = vm.course.chapters.map((chapter) => ({ id: chapter.id, label: chapter.title }));
        const legacyChapter = vm.course.chapters.find((chapter) => record?.chapter?.endsWith(chapter.title));
        metadata.replaceChildren(panel('Thông tin mẫu', form([
          field('Tiêu đề', input('title', record?.title, { required: true })),
          field('Chương', select(chapters, record?.chapterId ?? legacyChapter?.id ?? chapters[0]?.id, { name: 'chapterId', required: true })),
          field('Mô tả và yêu cầu', textarea('description', record?.description)),
          field('Gợi ý', textarea('hint', record?.hint)),
          field('Tiêu chí chấm', textarea('rubric', record?.rubric)),
        ], actions.save, div('lecturer-row', [
          button('Lưu nháp', null, { type: 'submit', value: 'draft', disabled: !chapters.length }),
          button('Xuất bản', null, { type: 'submit', value: 'published', disabled: !chapters.length }),
        ]))));
        board?.destroy();
        board = createTopologyBoard(boardRoot, vm.board, actions);
      } else {
        board.update(vm.board);
      }
    },
    destroy() { board?.destroy(); },
  };
}
