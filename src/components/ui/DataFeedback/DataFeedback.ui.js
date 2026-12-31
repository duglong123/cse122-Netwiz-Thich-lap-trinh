import { h } from '../../../utils/dom.js';
import { button, box } from '../widget.ui.js';
import { createIcon } from '../icons.ui.js';
const states = {
  loading: ['Loader', 'blue', 'Đang tải'],
  empty: ['Inbox', 'muted', 'Chưa có dữ liệu'],
  success: ['Check', 'green', 'Thành công'],
  error: ['CircleAlert', 'red', 'Đã xảy ra lỗi'],
  disabled: ['Ban', 'muted', 'Đã tắt'],
  pending: ['Clock', 'yellow', 'Đang chờ'],
  rejected: ['CircleX', 'red', 'Đã từ chối'],
  completed: ['CircleCheck', 'green', 'Đã hoàn thành'],
  archived: ['Archive', 'purple', 'Đã lưu trữ'],
};
export function renderFeedbackState({ status, title, message, actionLabel, onAction }) {
  const [icon, tone, label] = states[status] ?? states.empty;
  return box(
    'feedback-empty',
    [
      h('span', { className: 'nw-badge nw-badge-' + tone }, [createIcon(icon), label]),
      title && h('h3', { className: 'nw-feedback-empty-title' }, title),
      message && h('p', { className: 'nw-feedback-empty-desc' }, message),
      actionLabel &&
        button(actionLabel, onAction, undefined, {
          disabled: status === 'disabled' || status === 'loading',
        }),
    ],
    { role: status === 'error' ? 'alert' : 'status' },
  );
}
