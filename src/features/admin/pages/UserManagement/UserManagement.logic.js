import { userService } from '../../../../services/api/userService.js';
import { createCatalog } from '../catalog.logic.js';

export const roles = { student: 'Sinh viên', lecturer: 'Giảng viên', admin: 'Quản trị viên' };
const normalize = value => String(value ?? '').trim().toLowerCase();
export function matches(user, { query }) {
  return [user.name, user.email, user.code].some(value => normalize(value).includes(normalize(query)));
}
export function createLogic() {
  return createCatalog(userService.getUsers, matches);
}
