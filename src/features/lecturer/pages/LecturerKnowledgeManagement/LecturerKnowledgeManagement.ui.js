import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';
import { createSortableList } from '../../../../components/ui/SortableList/SortableList.ui.js';
import { resolveRouteUrl } from '../../../../mpa/links.js';
import { badge, button, div, empty, field, form, h, input, modalHost, panel, select, textarea, title } from '../lecturer.ui.js';

const statusLabels = { published: 'Đã công bố', draft: 'Bản nháp', archived: 'Lưu trữ' };

export function mountUI(root, actions) {
  const modal = modalHost(root);
  const tabsRoot = div('', []);
  const listRoot = div('', []);
  const tabs = createTabs(tabsRoot, { items: [] }, { onTabSelect: actions.setTab });
  const list = createSortableList(listRoot, { items: [] }, { onRequestMove: actions.moveLesson });

  function edit(vm, lesson) {
    const target = { courseId: vm.course.id, chapterId: vm.chapter.id, lessonId: lesson?.id };
    modal.open(lesson ? 'Soạn lại bài học' : 'Thêm bài học', form([
      field('Tiêu đề', input('title', lesson?.title, { required: true })),
      field('Thời lượng (phút)', input('durationMinutes', lesson?.durationMinutes ?? 15, { type: 'number', min: 1, required: true })),
      field('Tóm tắt', textarea('summary', lesson?.summary)),
      field('Nội dung', textarea('content', lesson?.content, { required: true, rows: 7 })),
      field('Ý chính (mỗi dòng một ý)', textarea('takeaways', lesson?.keyTakeaways?.join('\n'))),
      lesson?.sharedPublished && field('Lý do đề xuất', textarea('reason')),
    ], (values, status) => {
      const error = actions.save(target, values, status);
      if (!error) modal.close();
      return error;
    }, div('lecturer-row', [
      !lesson?.sharedPublished && button('Lưu nháp', null, { type: 'submit', value: 'draft' }),
      button(lesson?.sharedPublished ? 'Gửi đề xuất' : 'Công bố', null, { type: 'submit', value: 'published' }),
    ])), 'lg');
  }

  return {
    update(vm) {
      const focusedMove = listRoot.contains(root.ownerDocument.activeElement)
        ? root.ownerDocument.activeElement.getAttribute('aria-label') : null;
      const previousRow = focusedMove && root.ownerDocument.activeElement.closest('.nw-sortable-item');
      const previousIndex = previousRow ? [...previousRow.parentElement.children].indexOf(previousRow) : -1;
      root.replaceChildren(div('lecturer-page', [
        title('Quản lý học liệu'),
        vm.course ? [
          div('lecturer-row', [
            field('Học phần', select(vm.courses.map((item) => ({ id: item.id, label: item.title })), vm.course.id,
              { onChange: (event) => actions.selectCourse(event.target.value) })),
            field('Chương', select(vm.course.chapters.map((item) => ({ id: item.id, label: item.title })), vm.chapter?.id,
              { onChange: (event) => actions.selectChapter(event.target.value) })),
          ]),
          vm.chapter ? [tabsRoot, vm.tab === 'lessons' ? panel(vm.chapter.title, [
            button('Thêm bài học', () => edit(vm)),
            h('p', {}, 'Kéo tay nắm để chèn bài. Giữ Shift khi bắt đầu kéo để đổi chỗ.'),
            vm.lessons.length ? listRoot : empty('Chương này chưa có bài học.'),
          ]) : panel('Câu hỏi theo chương', [
            h('a', { href: resolveRouteUrl('teacher-exercise-build') }, 'Mở ngân hàng đề'),
            vm.questions.length ? h('ul', {}, vm.questions.map((item) => h('li', {}, item.prompt)))
              : empty('Chương này chưa có câu hỏi.'),
          ])] : empty('Học phần chưa có chương.'),
        ] : empty('Bạn chưa phụ trách học phần nào.'),
      ]));
      tabs.update({ items: vm.tabs, activeId: vm.tab });
      list.update({
        items: vm.lessons, showIndex: true,
        renderItemContent: (lesson) => div('lecturer-stack', [
          div('lecturer-row', [
            h('strong', {}, lesson.title), badge(statusLabels[lesson.status] ?? lesson.status),
            lesson.locked && badge('Đã khóa', 'red'),
            button('Soạn bài', () => edit(vm, lesson), { disabled: lesson.locked }),
            lesson.status !== 'archived' && button('Lưu trữ', () => actions.archive(lesson.id), { disabled: lesson.locked }),
          ]),
          h('details', {}, [h('summary', {}, 'Nội dung và ý chính'), h('p', {}, lesson.summary),
            h('pre', {}, lesson.content), h('ul', {}, lesson.keyTakeaways?.map((item) => h('li', {}, item)))]),
        ]),
      });
      if (previousIndex >= 0 && ['Lên', 'Xuống'].includes(focusedMove)) {
        const row = listRoot.querySelectorAll('.nw-sortable-item')[previousIndex + (focusedMove === 'Lên' ? -1 : 1)];
        const next = row?.querySelector('[aria-label="' + focusedMove + '"]:not(:disabled)') ??
          row?.querySelector('.nw-sortable-move-btn:not(:disabled)');
        next?.focus();
      }
    },
    destroy() { list.destroy(); tabs.destroy(); modal.destroy(); },
  };
}
