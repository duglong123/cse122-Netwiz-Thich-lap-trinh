import { mountCatalog, searchField, selectField } from '../catalog.ui.js';
import { button } from '../../../../components/ui/widget.ui.js';
import { openUserForm } from './UserForm.ui.js';
import { roles } from './UserManagement.logic.js';

import { h } from '../../../../utils/dom.js';
import { openEditor } from '../editor.ui.js';
import { manageable, toggleAccount } from './UserForm.logic.js';

function accountActions(user, actions) {
  if (!manageable(user)) return 'Được bảo vệ';
  const title = user.disabled ? 'Kích hoạt lại' : 'Vô hiệu hóa';
  return h('div', { className: 'catalog-actions' }, [
    !user.disabled && button('Sửa', () => openUserForm(actions, user.role, user)),
    button(title, () => openEditor({
      title, description: title + ' tài khoản ' + user.name + ' (' + user.email + ')?',
      fields: [], confirm: 'Xác nhận', submit: () => toggleAccount(user, actions),
    }), user.disabled ? 'btn nw-btn-primary nw-btn-sm' : 'btn nw-btn-danger nw-btn-sm'),
  ]);
}

export function mountUI(root, actions) {
  return mountCatalog(root, actions, {
    title: 'Quản lý người dùng',
    buttons: [button('Thêm sinh viên', () => openUserForm(actions), 'btn nw-btn-primary nw-btn-md'),
      button('Thêm giảng viên', () => openUserForm(actions, 'lecturer'), 'btn nw-btn-secondary nw-btn-md')],
    filters: [searchField(actions, 'Tìm họ tên, email hoặc mã'),
      selectField(actions, 'role', 'Vai trò', roles),
      selectField(actions, 'status', 'Trạng thái', { active: 'Đang hoạt động', disabled: 'Đã vô hiệu hóa' })],
    columns: ['Họ tên', 'Email', 'Vai trò', 'Mã', 'Trạng thái', 'Thao tác'],
    cells: user => [user.name, user.email, roles[user.role], user.code,
      user.disabled ? 'Đã vô hiệu hóa' : 'Đang hoạt động',
      accountActions(user, actions)],
  });
}
