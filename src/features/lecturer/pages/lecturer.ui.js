import { h } from '../../../utils/dom.js';
import { createModal } from '../../../components/ui/Modal/Modal.ui.js';

export { h };
export const div = (className, children) => h('div', { className }, children);
export const title = (text) => h('h1', { className: 'display-font' }, text);
export const badge = (text, tone = 'muted') => h('span', { className: 'nw-badge nw-badge-' + tone }, text);
export const button = (label, onClick, attrs = {}) =>
  h('button', { type: 'button', className: 'nw-btn nw-btn-outline nw-btn-sm', onClick, ...attrs }, label);
export const empty = (text) => h('p', { className: 'nw-panel-content' }, text);
export const panel = (label, content) =>
  h('section', { className: 'nw-panel' }, [
    div('nw-panel-header', h('h2', { className: 'nw-panel-title' }, label)),
    div('nw-panel-content lecturer-stack', content),
  ]);

export function select(options, value, attrs = {}) {
  const input = h('select', { className: 'nw-select', ...attrs },
    options.map(({ id, label }) => h('option', { value: id }, label)));
  input.value = value ?? '';
  return input;
}

let fieldSequence = 0;
export function field(label, control) {
  const id = 'lecturer-field-label-' + ++fieldSequence;
  control.setAttribute('aria-labelledby', id);
  return h('label', { className: 'nw-field' }, [h('span', { className: 'nw-label', id }, label), control]);
}

export const input = (name, value = '', attrs = {}) =>
  h('input', { className: 'nw-input', name, value, ...attrs });

export const textarea = (name, value = '', attrs = {}) =>
  h('textarea', { className: 'nw-textarea', name, rows: 3, ...attrs }, value);

export function form(fields, submit, label = 'Lưu') {
  const error = h('p', { role: 'alert', className: 'nw-field-error', hidden: true });
  return h('form', {
    className: 'lecturer-stack',
    onSubmit(event) {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(event.currentTarget));
      const message = submit(values, event.submitter?.value);
      error.textContent = message || '';
      error.hidden = !message;
    },
  }, [
    fields,
    error,
    typeof label === 'string' ? button(label, null, { type: 'submit' }) : label,
  ]);
}

export function modalHost(root) {
  const modal = createModal(root, { isOpen: false }, { onClose: () => close() });
  const close = () => modal.update({ isOpen: false });
  return {
    open(title, content, size = 'md') {
      modal.update({ isOpen: true, title, content, size });
    },
    close,
    destroy: modal.destroy,
  };
}

export function table(headers, rows) {
  return div('lecturer-table', h('table', {}, [
    h('thead', {}, h('tr', {}, headers.map((name) => h('th', { scope: 'col' }, name)))),
    h('tbody', {}, rows.map((row) => h('tr', {}, row.map((cell) => h('td', {}, cell))))),
  ]));
}
