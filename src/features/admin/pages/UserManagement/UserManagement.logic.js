import { userService } from '../../../../services/api/userService.js';
import { createCatalog } from '../catalog.logic.js';

export const roles = { student: 'Sinh viên', lecturer: 'Giảng viên', admin: 'Quản trị viên' };
export const matches = () => true;
export function createLogic() {
  return createCatalog(userService.getUsers, matches);
}
