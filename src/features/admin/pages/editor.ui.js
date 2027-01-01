import { h } from '../../../utils/dom.js';
import { createModal } from '../../../components/ui/Modal/Modal.ui.js';
import { button } from '../../../components/ui/widget.ui.js';

export function openEditor({ title, fields, submit, confirm = 'Lưu', description }) {
  const error = h('p', { role: 'alert' });
  const controls = fields.map(({ name, label, options, value = '', type = 'text' }) => {
    const control = options
      ? h('select', { name }, Object.entries(options).map(([key, text]) =>
          h('option', { value: key }, text)))
      : h('input', { name, type });
    control.value = value ?? '';
    return h('label', {}, [label, control]);
  });
  const close = () => modal.destroy();
  const content = h('form', { className: 'catalog-form', novalidate: true }, [
    description, controls, error, h('div', { className: 'catalog-actions' }, [
      button('Hủy', close),
    ]),
  ]);
  const modal = createModal(null, { isOpen: true, title, content }, { onClose: close });
}
