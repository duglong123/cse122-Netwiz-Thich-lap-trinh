import { openEditor } from '../editor.ui.js';

import { saveUser } from './UserForm.logic.js';

export function openUserForm(actions, role = 'student', account = {}) {
  const label = role === 'student' ? 'sinh viên' : 'giảng viên';
  openEditor({
    submit: data => saveUser(data, actions, role, account.id),
    title: (account.id ? 'Sửa ' : 'Thêm ') + label,
    fields: [
      { name: 'name', value: account.name, label: 'Họ tên' },
      { name: 'email', value: account.email, label: 'Email', type: 'email' },
      { name: 'code', value: account.code, label: 'Mã ' + label },
    ],
  });
}
