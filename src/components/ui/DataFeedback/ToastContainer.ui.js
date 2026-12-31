import { h, clearAndMount } from '../../../utils/dom.js';
import { button, box } from '../widget.ui.js';
export function mountToastContainer(root, { getToasts, onDismiss, subscribeToasts }) {
  const list = box('feedback-toast-container', [], { 'aria-live': 'polite' });
  clearAndMount(root, list);
  const render = () =>
    clearAndMount(
      list,
      getToasts().map((t) =>
        box('feedback-toast nw-feedback-toast-' + (t.type ?? 'info'), [
          box('feedback-toast-body', [
            h('strong', { className: 'nw-feedback-toast-title' }, t.title),
            t.message && h('p', { className: 'nw-feedback-toast-msg' }, t.message),
          ]),
          button('×', () => onDismiss(t.id), 'feedback-toast-close', { 'aria-label': 'Đóng thông báo' }),
        ]),
      ),
    );
  render();
  const stop = subscribeToasts(render);
  return {
    destroy() {
      stop();
      list.remove();
    },
  };
}
