import { openEditor } from '../editor.ui.js';

import { saveUser } from './UserForm.logic.js';

export function openUserForm(actions) {
  openEditor({
    submit: data => saveUser(data, actions),
    title: 'Thêm sinh viên',
    fields: [
      { name: 'name', label: 'Họ tên' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'code', label: 'Mã sinh viên' },
    ],
  });
}
