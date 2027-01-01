import { deviceService } from '../../../../services/api/deviceService.js';
import { createCatalog } from '../catalog.logic.js';

export const matchesDevice = () => true;
export function createLogic() {
  const catalog = createCatalog(deviceService.getDevices, matchesDevice);
  return {
    ...catalog,
    subscribe(render) {
      let failed = false;
      const retry = () => { if (failed) catalog.actions.load(); };
      window.addEventListener('online', retry);
      const stop = catalog.subscribe(vm => { failed = !!vm.error; render(vm); });
      return () => { window.removeEventListener('online', retry); stop(); };
    },
  };
}
