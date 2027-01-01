import { userService } from '../../../../services/api/userService.js';

export function validateUser({ name, email, code }) {
  if (!name?.trim()) return 'Vui lòng nhập họ tên.';
  if (!email?.trim()) return 'Vui lòng nhập email.';
  if (!code?.trim()) return 'Vui lòng nhập mã tài khoản.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Email không hợp lệ.';
  if (!/^[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*$/.test(code.trim())) return 'Mã chỉ gồm chữ, số và dấu nối hoặc gạch dưới giữa các nhóm.';
  return '';
}

export async function checkUser(data, id) {
  const error = validateUser(data);
  if (error) return error;
  const users = await userService.getUsers();
  const duplicate = key => users.some(user => user.id !== id &&
    user[key]?.trim().toLowerCase() === data[key].trim().toLowerCase());
  if (duplicate('email')) return 'Email đã được sử dụng.';
  if (duplicate('code')) return 'Mã tài khoản đã được sử dụng.';
  return '';
}

export async function saveUser(data, actions, role) {
  if (!['student', 'lecturer'].includes(role)) return 'Vai trò không hợp lệ.';
  const error = await checkUser(data);
  if (error) return error;
  await userService.createUser({ ...data, role, title: role === 'student' ? 'Sinh viên' : 'Giảng viên', disabled: false });
  await actions.load();
}
