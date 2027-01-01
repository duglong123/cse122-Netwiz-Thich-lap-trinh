import { openEditor } from '../editor.ui.js';

export function openUserForm(actions) {
  openEditor({
    title: 'Thêm sinh viên',
    fields: [
      { name: 'name', label: 'Họ tên' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'code', label: 'Mã sinh viên' },
    ],
  });
}
