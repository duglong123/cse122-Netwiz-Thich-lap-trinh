import { badge, button, choices, div, empty, field, form, h, heading, input, mountPage, panel, select, textarea } from '../../lecturerWidgets.ui.js';

const types = { quiz: 'Trắc nghiệm', ip_port: 'Tính IP / cổng', boss: 'Bộ đề Boss' };
const statuses = { active: 'Đang mở', disabled: 'Vô hiệu hóa', archived: 'Lưu trữ' };

export function mountUI(root, actions) {
  return mountPage(root, (vm, { open, close }) => {
    function edit(item) {
      open(item ? 'Sửa câu hỏi' : 'Thêm câu hỏi', form('leb-form', [
        field('Loại bài', select('type', choices(types), item?.type ?? 'quiz')),
        field('Chủ đề', input('knowledgeObjective', item?.knowledgeObjective, { required: true })),
        field('Câu hỏi', textarea('prompt', item?.prompt, { required: true })),
        field('Phương án (mỗi phương án một dòng)', textarea('options', item?.options.join('\n'), { rows: 5, required: true })),
        field('Số thứ tự đáp án đúng', input('correctOption', item ? item.correctIndex + 1 : 1, { type: 'number', min: 1, required: true })),
        field('Lời giải', textarea('explanation', item?.explanation, { required: true })),
      ], (values) => {
        if (actions.save(vm.chapter.id, item?.id, values)) close();
      }));
    }

    function preview(item) {
      const feedback = h('p', { role: 'status' });
      open('Xem trước câu hỏi', div('leb-preview', [
        h('h3', {}, item.prompt),
        ...item.options.map((option, index) => button(option, () => {
          feedback.textContent = (index === item.correctIndex ? 'Chính xác. ' : 'Chưa đúng. ') + item.explanation;
        })),
        feedback,
      ]));
    }

    function editBoss() {
      const boss = vm.boss;
      open('Cấu hình Boss chương', form('leb-form', [
        field('Tên Boss', input('name', boss.name, { required: true })),
        field('HP', input('maxHp', boss.maxHp, { type: 'number', min: 1, required: true })),
        field('Sức tấn công', input('attackPower', boss.attackPower, { type: 'number', min: 1, required: true })),
        field('Đặc điểm', textarea('trait', boss.trait)),
      ], (values) => {
        if (actions.saveBoss(vm.chapter.id, values)) close();
      }));
    }

    return div('leb-page', [
      heading('leb-header', 'Ngân hàng đề', button('Thêm câu hỏi', () => edit(), { disabled: !vm.chapter })),
      div('leb-filters', [
        field('Chương', select('chapter', vm.chapters, vm.chapter?.id, { onChange: (event) => actions.filter('chapter', event.target.value) })),
        field('Loại bài', select('type', choices({ '': 'Tất cả', ...types }), vm.type, { onChange: (event) => actions.filter('type', event.target.value) })),
        field('Trạng thái', select('status', choices({ '': 'Tất cả', ...statuses }), vm.status, { onChange: (event) => actions.filter('status', event.target.value) })),
        vm.boss && button('Cấu hình Boss chương', editBoss),
      ]),
      vm.items.length ? vm.items.map((item) => panel(item.prompt, [
        badge(types[item.type ?? 'quiz']),
        badge(statuses[item.status ?? 'active']),
        div('leb-actions', [
          button('Xem trước', () => preview(item)),
          button('Sửa', () => edit(item)),
          item.status === 'active' || !item.status
            ? button('Vô hiệu hóa', () => actions.setStatus(item.id, 'disabled'))
            : button('Kích hoạt', () => actions.setStatus(item.id, 'active')),
          item.status !== 'archived' && button('Lưu trữ', () => actions.setStatus(item.id, 'archived')),
        ]),
      ])) : empty('Không có câu hỏi phù hợp.'),
    ]);
  });
}
