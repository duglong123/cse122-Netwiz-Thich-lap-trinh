import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';
import { badge, button, div, empty, field, form, h, input, modalHost, panel, select, textarea, title } from '../lecturer.ui.js';

export function mountUI(root, actions) {
  const tabsRoot = div('', []);
  const modal = modalHost(root);
  const tabs = createTabs(tabsRoot, { items: [] }, { onTabSelect: actions.setTab });
  function edit(vm, question) {
    const target = { courseId: vm.course.id, chapterId: vm.chapter.id };
    modal.open(question ? 'Sửa câu hỏi' : 'Thêm câu hỏi', form([
      field('Loại bài', select(vm.kinds, question?.type ?? 'quiz', { name: 'type' })),
      field('Câu hỏi', textarea('prompt', question?.prompt, { required: true })),
      field('Mục tiêu kiến thức', input('objective', question?.knowledgeObjective, { required: true })),
      field('Phương án (mỗi dòng một đáp án)', textarea('options', question?.options.join('\n'), { required: true })),
      field('Số thứ tự đáp án đúng', input('correctIndex', (question?.correctIndex ?? 0) + 1, { type: 'number', min: 1, required: true })),
      field('Lời giải', textarea('explanation', question?.explanation, { required: true })),
    ], (values) => {
      const error = actions.save(target, question?.id, values);
      if (!error) modal.close();
      return error;
    }), 'lg');
  }

  function preview(question) {
    const feedback = h('p', { role: 'status' });
    modal.open('Xem trước câu hỏi', div('lecturer-stack', [
      h('p', {}, question.prompt),
      question.preview.map((option) => button(option.label, () => {
        feedback.textContent = option.feedback;
      })),
      feedback,
    ]));
  }

  return {
    update(vm) {
      const boss = vm.chapter?.boss;
      const target = { courseId: vm.course?.id, chapterId: vm.chapter?.id };
      root.replaceChildren(div('lecturer-page', [
        title('Ngân hàng đề'),
        vm.course ? [
          div('lecturer-row', [
            field('Học phần', select(vm.courses.map((item) => ({ id: item.id, label: item.title })), vm.course.id,
              { onChange: (event) => actions.selectCourse(event.target.value) })),
            field('Chương', select(vm.course.chapters.map((item) => ({ id: item.id, label: item.title })), vm.chapter?.id,
              { onChange: (event) => actions.selectChapter(event.target.value) })),
          ]),
          vm.chapter ? [tabsRoot, vm.tab === 'bank' ? panel('Câu hỏi của chương', [
            div('lecturer-row', [
              field('Loại bài', select([{ id: 'all', label: 'Tất cả' }, ...vm.kinds], vm.type, { onChange: (event) => actions.setType(event.target.value) })),
              field('Trạng thái', select([{ id: 'all', label: 'Tất cả' }, ...vm.statuses], vm.status, { onChange: (event) => actions.setStatus(event.target.value) })),
              button('Thêm câu hỏi', () => edit(vm)),
            ]),
            vm.questions.length ? vm.questions.map((question) => panel(question.prompt, div('lecturer-row', [
              badge(vm.kinds.find((item) => item.id === question.type)?.label ?? question.type),
              badge(vm.statuses.find((item) => item.id === question.status)?.label ?? question.status),
              button('Sửa', () => edit(vm, question)), button('Xem trước', () => preview(question)),
              question.status !== 'archived' && button('Lưu trữ', () => actions.setQuestionStatus(question.id, 'archived')),
              button(question.status === 'active' ? 'Vô hiệu hóa' : 'Kích hoạt',
                () => actions.setQuestionStatus(question.id, question.status === 'active' ? 'disabled' : 'active')),
            ]))) : empty('Không có câu hỏi phù hợp.'),
          ]) : panel('Đề Boss của chương', [
            h('p', {}, 'Câu hỏi đang dùng: ' + vm.activeCount),
            boss && form([
              field('Tên Boss', input('name', boss.name, { required: true })),
              field('HP tối đa', input('maxHp', boss.maxHp, { type: 'number', min: 1, required: true })),
              field('Lực đánh', input('attackPower', boss.attackPower, { type: 'number', min: 1, required: true })),
              field('Số câu mỗi lượt (để trống để dùng mặc định)', input('questionCount', boss.questionCount, { type: 'number', min: 1 })),
              field('Đặc tính', textarea('trait', boss.trait)),
            ], (fields) => actions.saveBoss(target, fields)),
          ])] : empty('Học phần chưa có chương.'),
        ] : empty('Bạn chưa phụ trách học phần nào.'),
      ]));
      tabs.update({ items: vm.tabs, activeId: vm.tab });
    },
    destroy() { tabs.destroy(); modal.destroy(); },
  };
}
