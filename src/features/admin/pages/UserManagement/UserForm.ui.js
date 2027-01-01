import { openEditor } from '../editor.ui.js';

import { saveUser } from './UserForm.logic.js';

export function openUserForm(actions, role = 'student') {
  const label = role === 'student' ? 'sinh viên' : 'giảng viên';
  openEditor({
    submit: data => saveUser(data, actions, role),
    title: 'Thêm ' + label,
    fields: [
      { name: 'name', label: 'Họ tên' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'code', label: 'Mã ' + label },
    ],
  });
}
