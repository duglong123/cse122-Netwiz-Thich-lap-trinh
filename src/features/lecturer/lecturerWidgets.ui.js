import { h, clearAndMount } from '../../utils/dom.js';
import { createModal } from '../../components/ui/Modal/Modal.ui.js';
import { hydrateIcons } from '../../components/ui/icons.ui.js';

export { h };
export const div = (className, children) => h('div', { className }, children);
export const button = (label, onClick, attrs = {}) =>
  h('button', { type: 'button', className: 'nw-btn nw-btn-outline nw-btn-sm', onClick, ...attrs }, label);
export const heading = (className, title, actions) =>
  h('header', { className }, [h('h1', {}, title), actions]);
export const panel = (title, content, className = '') => h('section', { className: 'nw-panel ' + className }, [
  h('header', { className: 'nw-panel-header' }, h('h2', { className: 'nw-panel-title' }, title)),
  div('nw-panel-content', content),
]);
export const empty = (message) => h('p', { role: 'status' }, message);
export const badge = (text, tone = 'muted') => h('span', { className: 'nw-badge nw-badge-' + tone }, text);
export const progress = (value, label) => div('nw-progress', h('div', {
  className: 'nw-progress-track',
  role: 'progressbar',
  'aria-label': label,
  'aria-valuenow': value,
  'aria-valuemin': 0,
  'aria-valuemax': 100,
}, h('div', { className: 'nw-progress-fill', '--progress-pct': value + '%' })));

export const field = (label, control) => h('label', { className: 'nw-field' }, [
  h('span', { className: 'nw-label' }, label),
  control,
]);
export const input = (name, value = '', attrs = {}) =>
  h('input', { className: 'nw-input', name, value, ...attrs });
export const textarea = (name, value = '', attrs = {}) =>
  h('textarea', { className: 'nw-textarea', name, ...attrs }, value);
export const select = (name, items, value, attrs = {}) =>
  h('select', { name, className: 'nw-select', ...attrs }, items.map(({ id, label }) =>
    h('option', { value: id, selected: id === value }, label)));
export const choices = (labels) => Object.entries(labels).map(([id, label]) => ({ id, label }));

export const form = (className, fields, onSubmit, label = 'Lưu') => h('form', {
  className,
  onSubmit(event) {
    event.preventDefault();
    onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
  },
}, [...fields, h('button', { type: 'submit', className: 'nw-btn nw-btn-primary' }, label)]);

export function mountPage(root, render) {
  const modal = createModal(root, {}, { onClose: () => modal.destroy() });
  let widgets = [];
  const open = (title, content) => modal.update({ isOpen: true, title, content });
  const close = () => modal.destroy();
  const use = (widget) => widgets.push(widget);
  const clean = () => {
    widgets.forEach((widget) => widget.destroy());
    widgets = [];
  };
  return {
    update(viewModel) {
      clean();
      clearAndMount(root, render(viewModel, { open, close, use }));
      hydrateIcons(root);
    },
    destroy() {
      close();
      clean();
      root.replaceChildren();
    },
  };
}
