import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';
import { badge, button, div, empty, field, form, h, input, modalHost, panel, select, textarea, title } from '../lecturer.ui.js';

export function mountUI(root, actions) {
  const modal = modalHost(root);
  const tabsRoot = div('', []);
  const tabs = createTabs(tabsRoot, { items: [] }, { onTabSelect: actions.setTab });
  const list = div('lecturer-stack', []);
  const create = button('Tạo đề xuất', null);
  const search = input('search', '', { type: 'search', onInput: (event) => actions.search(event.target.value) });
  root.replaceChildren(div('lecturer-page', [
    title('Đề xuất học liệu chung'),
    div('lecturer-row', [field('Tìm đề xuất', search), create]),
    tabsRoot, list,
  ]));

  return {
    update(vm) {
      create.disabled = !vm.targets.length;
      create.onclick = () => {
        const content = textarea('content', vm.targets[0].lesson.content, { rows: 8, required: true });
        const picker = select(vm.targets.map(({ lesson, label }) => ({ id: lesson.id, label })),
          vm.targets[0].lesson.id, { name: 'lessonId', onChange: (event) => {
            content.value = vm.targets.find((item) => item.lesson.id === event.target.value).lesson.content;
          } });
        modal.open('Tạo đề xuất', form([
          field('Bài học', picker), field('Nội dung sau chỉnh sửa', content), field('Lý do đề xuất', textarea('reason')),
        ], (fields) => {
          const error = actions.propose(fields.lessonId, fields);
          if (!error) modal.close();
          return error;
        }, 'Gửi đề xuất'), 'lg');
      };
      tabs.update({ items: vm.tabs, activeId: vm.tab });
      list.replaceChildren(...(vm.items.length ? vm.items.map((item) => panel(item.lessonTitle, [
        h('p', {}, item.course), h('p', {}, item.summary),
        badge(item.approvedCount + '/' + item.totalLecturers + ' đồng ý', 'blue'),
        h('progress', { className: 'nw-progress', value: item.approvedCount, max: item.totalLecturers, 'aria-label': 'Tiến độ đồng thuận' }),
        h('ul', {}, item.voters.map(({ name, vote }) => h('li', {}, [
          name, ' · ', vote?.decision === 'approved' ? 'Đồng ý' : vote?.decision === 'rejected' ? 'Từ chối' : 'Chưa bỏ phiếu',
          vote?.comment && ' · ' + vote.comment,
        ]))),
        h('details', {}, [
          h('summary', {}, 'So sánh nội dung'),
          div('lecturer-grid', [panel('Trước', h('pre', {}, item.beforeContent)), panel('Sau', h('pre', {}, item.afterContent))]),
        ]),
        form([
          field('Nhận xét biểu quyết', textarea('comment', '', { disabled: !item.canVote })),
        ], (fields, decision) => actions.castVote(item.id, decision, fields.comment), div('lecturer-row', [
          button('Đồng ý', null, { value: 'approve', type: 'submit', disabled: !item.canVote }),
          button('Từ chối', null, { value: 'reject', type: 'submit', disabled: !item.canVote }),
        ])),
      ])) : [empty('Không có đề xuất phù hợp.')]));
    },
    destroy() { tabs.destroy(); modal.destroy(); },
  };
}
