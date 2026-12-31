import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';
import { resolveRouteUrl } from '../../../../mpa/links.js';
import { h, div, heading, panel, button, field, input, textarea, progress, empty, choices, mountPage } from '../../lecturerWidgets.ui.js';

const tabs = choices({ pending: 'Chờ biểu quyết', approved: 'Đã duyệt', rejected: 'Đã từ chối' });

export function mountUI(root, actions) {
  return mountPage(root, (vm, { use }) => {
    const tabRoot = div('sp-tabs');
    use(createTabs(tabRoot, { items: tabs, activeId: vm.tab }, { onTabSelect: actions.setTab }));
    return div('sp-page', [
      heading('sp-header', 'Đề xuất chỉnh sửa học liệu', h('a', {
        className: 'nw-link', href: resolveRouteUrl('knowledge'),
      }, 'Tạo đề xuất từ bài học')),
      tabRoot,
      field('Tìm đề xuất', input('keyword', vm.keyword, { type: 'search', onChange: (event) => actions.search(event.target.value) })),
      vm.items.length ? div('sp-proposals-list', vm.items.map((item) => {
        const comment = textarea('comment', '', { disabled: !item.canVote, placeholder: 'Bắt buộc nếu từ chối' });
        return panel(item.lessonTitle, div('sp-panel-body', [
          h('p', {}, item.summary),
          h('p', {}, item.approved + '/' + item.ids.length + ' giảng viên đồng ý'),
          progress(item.percent, 'Tiến độ biểu quyết'),
          div('sp-diff-grid', [
            div('sp-diff-box sp-diff-box--before', [h('strong', {}, 'Trước'), h('pre', { style: { 'white-space': 'pre-wrap' } }, item.beforeContent)]),
            div('sp-diff-box sp-diff-box--after', [h('strong', {}, 'Sau'), h('pre', { style: { 'white-space': 'pre-wrap' } }, item.afterContent)]),
          ]),
          h('ul', {}, item.voters.map(({ name, vote }) => h('li', {}, [
            name + ' · ' + (vote?.decision === 'approved' ? 'Đồng ý' : vote?.decision === 'rejected' ? 'Từ chối' : 'Chưa bỏ phiếu'),
            vote?.comment && ' (' + vote.comment + ')',
          ]))),
          div('sp-vote-form', [
            field('Nhận xét', comment),
            button('Đồng ý', () => actions.castVote(item.id, 'approve', comment.value), { disabled: !item.canVote }),
            button('Từ chối', () => actions.castVote(item.id, 'reject', comment.value), { disabled: !item.canVote }),
          ]),
        ]));
      })) : empty('Không có đề xuất phù hợp.'),
    ]);
  });
}
