import { h, clearAndMount } from '../../../utils/dom.js';
import { button, box } from '../widget.ui.js';
const stack = [];
let originalOverflow;
export function createModal(containerEl, initial, events = {}) {
  let backdrop, previous;
  const close = () => events.onClose?.();
  function key(e) {
    if (stack.at(-1) !== backdrop || !backdrop) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
    if (e.key === 'Tab') {
      const focusable = backdrop.querySelectorAll(
        'button:not(:disabled),input:not(:disabled),a[href],select,textarea,[tabindex="0"]',
      );
      const first = focusable[0],
        last = focusable[focusable.length - 1];
      if (document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    }
  }
  function destroy() {
    if (!backdrop) return;
    document.removeEventListener('keydown', key, true);
    stack.splice(stack.indexOf(backdrop), 1);
    backdrop.remove();
    backdrop = null;
    if (!stack.length) document.body.style.overflow = originalOverflow;
    previous?.focus();
  }
  function update(p) {
    if (!p.isOpen) return destroy();
    if (!backdrop) {
      previous = document.activeElement;
      if (!stack.length) originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      backdrop = box('modal-backdrop', [], {
        onClick: (e) => {
          if (e.target === backdrop) close();
        },
      });
      document.body.append(backdrop);
      stack.push(backdrop);
      document.addEventListener('keydown', key, true);
    }
    const x = button('×', close, 'modal-close-btn', { 'aria-label': 'Đóng' });
    clearAndMount(
      backdrop,
      box(
        'modal-dialog nw-modal-' + (p.size ?? 'md'),
        [
          box('modal-header', [h('h2', { className: 'nw-modal-title' }, p.title), x]),
          box('modal-body', p.content ?? p.message),
          p.confirmLabel
            ? box('modal-footer', [
                button(p.cancelLabel ?? 'Hủy', close),
                button(p.confirmLabel, () => events.onConfirm?.(), 'btn nw-btn-danger nw-btn-md', {
                  disabled: p.disabled,
                }),
              ])
            : p.footer,
        ],
        { role: 'dialog', 'aria-modal': true, 'aria-label': p.title },
      ),
    );
    x.focus();
  }
  update(initial);
  return { update, destroy };
}

export function createConfirmDialog(root, initial, events = {}) {
  const modal = createModal(root, {}, events);
  const update = (p) => modal.update({ confirmLabel: 'Xác nhận', ...p });
  update(initial);
  return { update, destroy: modal.destroy };
}
