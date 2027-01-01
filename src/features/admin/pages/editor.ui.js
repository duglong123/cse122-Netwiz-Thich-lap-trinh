import { h } from '../../../utils/dom.js';
import { createModal } from '../../../components/ui/Modal/Modal.ui.js';
import { button } from '../../../components/ui/widget.ui.js';

export function openEditor({ title, fields, submit, confirm = 'Lưu', description }) {
  const error = h('p', { role: 'alert', tabindex: -1, 'aria-live': 'assertive' });
  const controls = fields.map(({ name, label, options, hint, value = '', type = 'text' }) => {
    const control = options
      ? h('select', { name }, Object.entries(options).map(([key, text]) =>
          h('option', { value: key }, text)))
      : h('input', { name, type });
    control.value = value ?? '';
    control.setAttribute('aria-label', label);
    const hintId = 'editor-hint-' + name;
    if (hint) control.setAttribute('aria-describedby', hintId);
    return h('label', {}, [label, control, hint && h('small', { id: hintId }, hint)]);
  });
  let busy = false;
  const close = () => { if (!busy) modal.destroy(); };
  const save = h('button', { type: 'submit', className: 'nw-btn nw-btn-primary nw-btn-md' }, confirm);
  const content = h('form', { className: 'catalog-form', novalidate: true }, [
    description, controls, error, h('div', { className: 'catalog-actions' }, [
      button(submit ? 'Hủy' : 'Đóng chi tiết', close), submit && save,
    ]),
  ]);
  content.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !submit) return;
    const data = Object.fromEntries([...new FormData(content)].map(([key, value]) => [key, value.trim()]));
    busy = save.disabled = true;
    save.textContent = 'Đang xử lý…';
    for (const field of content.elements) field.disabled = true;
    error.textContent = '';
    try {
      const message = await submit(data);
      if (message) error.textContent = message;
      else modal.destroy();
    } catch {
      error.textContent = 'Không thể hoàn tất. Dữ liệu nhập vẫn được giữ. Kiểm tra kết nối và thử lại.';
      save.textContent = 'Thử lưu lại';
    } finally {
      if (save.textContent === 'Đang xử lý…') save.textContent = confirm;
      for (const field of content.elements) field.disabled = false;
      busy = save.disabled = false;
      if (error.textContent) error.focus();
    }
  });
  const modal = createModal(null, { isOpen: true, title, content }, { onClose: close });
  content.querySelector('input, select, button')?.focus();
}
