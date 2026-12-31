import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';
import { createSortableList } from '../../../../components/ui/SortableList/SortableList.ui.js';
import { resolveRouteUrl } from '../../../../mpa/links.js';
import { h, div, heading, panel, button, badge, field, input, textarea, select, empty, mountPage } from '../../lecturerWidgets.ui.js';

const tabs = [
  { id: 'lessons', label: 'Bài học và tài liệu' },
  { id: 'questions', label: 'Câu hỏi' },
];

export function mountUI(root, actions) {
  return mountPage(root, (vm, { open, close, use }) => {
    if (!vm.selected) return div('km-page', [heading('km-header', 'Quản lý học liệu'), empty('Chưa có chương phụ trách.')]);
    const tabRoot = div('km-tab-stack');
    use(createTabs(tabRoot, { items: tabs, activeId: vm.tab }, { onTabSelect: actions.selectTab }));
    function edit(lesson) {
      const proposing = vm.shared && lesson?.status === 'published';
      const fields = [
        field('Tiêu đề', input('title', lesson?.title, { required: true, readOnly: proposing })),
        field('Thời lượng (phút)', input('durationMinutes', lesson?.durationMinutes ?? 15, { type: 'number', min: 1, required: true, readOnly: proposing })),
        field('Tóm tắt', textarea('summary', lesson?.summary, { readOnly: proposing })),
        field('Nội dung bài học', textarea('content', lesson?.content, { required: true, rows: 9 })),
        field('Ý chính (mỗi dòng một ý)', textarea('keyTakeaways', lesson?.keyTakeaways?.join('\n'), { readOnly: proposing })),
        proposing && field('Lý do đề xuất', input('proposalSummary')),
      ];
      open(proposing ? 'Đề xuất sửa bài học' : lesson ? 'Sửa bài học' : 'Thêm bài học', h('form', {
        className: 'cm-form',
        onSubmit(event) {
          event.preventDefault();
          const values = Object.fromEntries(new FormData(event.currentTarget));
          if (actions.saveLesson(vm.selected.id, lesson?.id, values, event.submitter?.value ?? 'published')) close();
        },
      }, [...fields, div('km-lesson-actions', [
        !proposing && h('button', { type: 'submit', value: 'draft', className: 'nw-btn nw-btn-outline' }, 'Lưu nháp'),
        h('button', { type: 'submit', value: 'published', className: 'nw-btn nw-btn-primary' }, proposing ? 'Gửi đề xuất' : 'Công bố'),
      ])]));
    }
    const list = div('km-lessons-list');
    if (vm.tab === 'lessons' && vm.lessons.length) {
      use(createSortableList(list, {
        items: vm.lessons,
        layout: 'vertical',
        showFallbackControls: true,
        renderItemContent(lesson) {
          const editable = lesson.status !== 'archived' && lesson.moderation?.status !== 'locked';
          return div('km-lesson-item', [
            div('km-lesson-info', [
              h('strong', { className: 'km-lesson-title' }, lesson.title),
              h('p', {}, lesson.summary),
              badge(({ draft: 'Bản nháp', published: 'Đã công bố', archived: 'Đã lưu trữ' })[lesson.status] ?? lesson.status),
              lesson.moderation?.status === 'locked' && badge('Bị khóa', 'red'),
            ]),
            div('km-lesson-actions', [
              button('Xem', () => open(lesson.title, h('pre', { style: { 'white-space': 'pre-wrap' } }, lesson.content))),
              editable && button(vm.shared && lesson.status === 'published' ? 'Đề xuất sửa' : 'Sửa', () => edit(lesson)),
              editable && button('Lưu trữ', () => open('Lưu trữ bài học', [
                h('p', {}, lesson.title),
                button('Xác nhận lưu trữ', () => { if (actions.archive(vm.selected.id, lesson.id) !== false) close(); }),
              ])),
            ]),
          ]);
        },
      }, { onRequestMove: actions.moveLesson }));
    }
    return div('km-page', [
      heading('km-header', 'Quản lý học liệu', field('Chương', select('chapter', vm.chapters, vm.selected.id, {
        onChange: (event) => actions.selectChapter(event.target.value),
      }))),
      tabRoot,
      vm.tab === 'lessons' ? panel(vm.selected.label, [
        button('Thêm bài học', () => edit()),
        vm.lessons.length ? list : empty('Chưa có bài học.'),
      ]) : panel('Câu hỏi trong chương', [
        h('a', { className: 'nw-link', href: resolveRouteUrl('teacher-exercise-build') }, 'Mở ngân hàng câu hỏi'),
        vm.questions.length ? h('ul', {}, vm.questions.map((item) => h('li', {}, item.prompt))) : empty('Chưa có câu hỏi.'),
      ]),
    ]);
  });
}
