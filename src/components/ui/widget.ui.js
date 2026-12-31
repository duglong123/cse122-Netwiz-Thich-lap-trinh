import { h, clearAndMount } from '../../utils/dom.js';

export const box = (name, children, attrs = {}) =>
  h('div', { className: 'nw-' + name, ...attrs }, children);
export const button = (label, onClick, className = 'btn nw-btn-secondary nw-btn-sm', attrs = {}) =>
  h('button', { type: 'button', className: 'nw-' + className, onClick, ...attrs }, label);

export function adapter(root, initial, render, cleanup) {
  function update(props) {
    const focused = root.contains(document.activeElement) && document.activeElement.dataset.focus;
    clearAndMount(root, render(props));
    if (focused)
      Array.from(root.querySelectorAll('[data-focus]'))
        .find((el) => el.dataset.focus === focused)
        ?.focus();
  }
  update(initial);
  return {
    update,
    destroy() {
      cleanup?.();
      root.replaceChildren();
    },
  };
}
