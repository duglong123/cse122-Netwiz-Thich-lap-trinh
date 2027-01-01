import { h } from '../../../../utils/dom.js';
import { button } from '../../../../components/ui/widget.ui.js';

const labels = { warning: 'Cảnh báo', reminder: 'Nhắc nhở', lock: 'Khóa', unlock: 'Khôi phục' };

export function mountUI(root, actions) {
  return {
    update({ metrics, events }) {
      root.replaceChildren(
        h('div', { className: 'admin-heading' }, [
          h('h1', {}, 'Quản trị & giám sát'),
          h('div', { className: 'admin-header-actions' }, [
            button('Người dùng', actions.users),
            button('Thiết bị mẫu', actions.devices),
            button('Kiểm duyệt nội dung', actions.review, 'btn nw-btn-primary nw-btn-md'),
          ]),
        ]),
        h('dl', { className: 'admin-metrics' }, metrics.map(([label, value]) =>
          h('div', {}, [h('dt', {}, label), h('dd', {}, value)]))),
        h('h2', {}, 'Hoạt động gần đây'),
        events.length ? h('ol', { className: 'admin-events' }, events.map(event =>
          h('li', {}, [
            h('strong', {}, (labels[event.action] ?? event.action) + ' · ' + event.timestamp),
            h('p', {}, event.targetLabel), h('p', {}, event.reason),
          ]))) : h('p', {}, 'Chưa có hoạt động kiểm duyệt.'),
      );
    },
  };
}
