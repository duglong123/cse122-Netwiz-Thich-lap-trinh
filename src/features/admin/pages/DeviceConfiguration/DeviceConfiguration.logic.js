import { deviceService } from '../../../../services/api/deviceService.js';
import { createCatalog } from '../catalog.logic.js';

export const types = { PC: 'PC', Switch: 'Switch', Router: 'Router', Hub: 'Hub' };
export function matchesDevice(device, { type }) {
  return !type || device.type === type;
}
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
