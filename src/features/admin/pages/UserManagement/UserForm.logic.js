import { userService } from '../../../../services/api/userService.js';

import { courseService } from '../../../../services/api/courseService.js';

export function roleRestriction(user, classrooms, courses) {
  if (!manageable(user) || user.disabled) return 'Tài khoản được bảo vệ hoặc đã bị vô hiệu hóa.';
  if (user.role === 'student' && classrooms.some(room => room.students.some(s => s.id === user.id)))
    return 'Sinh viên đang tham gia lớp học.';
  if (classrooms.some(room => room.lecturerId === user.id))
    return 'Giảng viên đang phụ trách lớp học.';
  if (courses.some(course => course.collaboratorIds.includes(user.id)))
    return 'Tài khoản đang phụ trách khóa học.';
  return '';
}

export async function checkRole(user) {
  const [rooms, courses] = await Promise.all([userService.getClassrooms(), courseService.getCourses()]);
  return roleRestriction(user, rooms, courses);
}

export function manageable(user) {
  return ['student', 'lecturer'].includes(user?.role);
}

export async function toggleAccount(user, actions) {
  const current = (await userService.getUsers()).find(row => row.id === user.id);
  if (!manageable(current) || current.role !== user.role || !!current.disabled !== !!user.disabled)
    return 'Tài khoản đã thay đổi hoặc được bảo vệ.';
  await userService.setUserDisabled(current.id, !current.disabled);
  await actions.load();
}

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

export async function saveUser(data, actions, role, id) {
  if (!['student', 'lecturer'].includes(role)) return 'Vai trò không hợp lệ.';
  const error = await checkUser(data, id);
  if (error) return error;
  if (id) {
    const current = (await userService.getUsers()).find(user => user.id === id);
    if (!current || !manageable(current) || current.disabled) return 'Tài khoản đã thay đổi. Vui lòng tải lại.';
    let title = current.title;
    if (current.role !== role) {
      const reason = await checkRole(current);
      if (reason) return reason;
      title = role === 'student' ? 'Sinh viên' : 'Giảng viên';
    }
    await userService.updateUser(id, { ...current, name: data.name, email: data.email, code: data.code, role, title });
  } else await userService.createUser({ ...data, role, title: role === 'student' ? 'Sinh viên' : 'Giảng viên', disabled: false });
  await actions.load();
}
