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
  let busy = false;
  const close = () => { if (!busy) modal.destroy(); };
  const save = h('button', { type: 'submit', className: 'nw-btn nw-btn-primary nw-btn-md' }, confirm);
  const content = h('form', { className: 'catalog-form', novalidate: true }, [
    description, controls, error, h('div', { className: 'catalog-actions' }, [
      button('Hủy', close), save,
    ]),
  ]);
  content.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries([...new FormData(content)].map(([key, value]) => [key, value.trim()]));
    busy = save.disabled = true;
    error.textContent = '';
    try {
      const message = await submit(data);
      if (message) error.textContent = message;
      else modal.destroy();
    } catch {
      error.textContent = 'Không thể kết nối API.';
    } finally {
      busy = save.disabled = false;
    }
  });
  const modal = createModal(null, { isOpen: true, title, content }, { onClose: close });
}
