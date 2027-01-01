import { deviceService } from '../../../../services/api/deviceService.js';
import { createCatalog } from '../catalog.logic.js';

export const matchesDevice = () => true;
export function createLogic() {
  return createCatalog(deviceService.getDevices, matchesDevice);
}
