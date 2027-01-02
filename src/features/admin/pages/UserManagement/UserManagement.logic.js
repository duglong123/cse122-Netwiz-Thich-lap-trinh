import { userService } from '../../../../services/api/userService.js';
import { createCatalog } from '../catalog.logic.js';

export const roles = { student: 'Sinh viên', lecturer: 'Giảng viên' };
const normalize = value => String(value ?? '').trim().toLowerCase()
  .normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').replace(/\s+/g, ' ');
export function matches(user, { query, role, status }) {
  if (status && Boolean(user.disabled) !== (status === 'disabled')) return false;
  if (role && user.role !== role) return false;
  return [user.name, user.email, user.code].some(value => normalize(value).includes(normalize(query)));
}
export function createLogic() {
  const loadUsers = async () => {
    const users = await userService.getUsers();
    return users.filter(user => Object.hasOwn(roles, user.role));
  };
  return createCatalog(loadUsers, matches, 10);
}
