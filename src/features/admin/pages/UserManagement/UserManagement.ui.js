import { mountCatalog } from '../catalog.ui.js';
import { roles } from './UserManagement.logic.js';

export function mountUI(root, actions) {
  return mountCatalog(root, actions, {
    title: 'Quản lý người dùng',
    columns: ['Họ tên', 'Email', 'Vai trò', 'Mã', 'Trạng thái'],
    cells: user => [user.name, user.email, roles[user.role], user.code,
      user.disabled ? 'Đã vô hiệu hóa' : 'Đang hoạt động'],
  });
}
