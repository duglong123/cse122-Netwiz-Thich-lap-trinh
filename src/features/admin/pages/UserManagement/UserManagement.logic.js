import { userService } from '../../../../services/api/userService.js';
import { createCatalog } from '../catalog.logic.js';

export const roles = { student: 'Sinh viên', lecturer: 'Giảng viên', admin: 'Quản trị viên' };
const normalize = value => String(value ?? '').trim().toLowerCase()
  .normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').replace(/\s+/g, ' ');
export function matches(user, { query, role, status }) {
  if (status && Boolean(user.disabled) !== (status === 'disabled')) return false;
  if (role && user.role !== role) return false;
  return [user.name, user.email, user.code].some(value => normalize(value).includes(normalize(query)));
}
export function createLogic() {
  return createCatalog(userService.getUsers, matches, 10);
}
