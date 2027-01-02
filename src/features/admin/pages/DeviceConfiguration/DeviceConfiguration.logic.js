import { deviceService } from '../../../../services/api/deviceService.js';
import { createCatalog } from '../catalog.logic.js';

export const types = { PC: 'PC', Switch: 'Switch', Router: 'Router', Hub: 'Hub' };
export function matchesDevice(device, { type, status, query = '' }) {
  if (status && Boolean(device.disabled) !== (status === 'disabled')) return false;
  const term = query.trim().toLowerCase();
  if (![device.name, device.ip].some(text => (text || '').toLowerCase().includes(term))) return false;
  return !type || device.type === type;
}

export function createLogic() {
  const catalog = createCatalog(deviceService.getDevices, matchesDevice, 10);
  return {
    actions: {
      ...catalog.actions,
      topologies: createCatalog(deviceService.getTopologies, (row, { query = '' }) =>
        row.name.toLowerCase().includes(query.trim().toLowerCase())),
      protocols: createCatalog(deviceService.getProtocols, (row, { query = '' }) =>
        [row.name, row.port, row.protocol].some(value =>
          String(value).toLowerCase().includes(query.trim().toLowerCase()))),
    },
    subscribe(render) {
      let failed = false;
      const retry = () => { if (failed) catalog.actions.load(); };
      window.addEventListener('online', retry);
      const stop = catalog.subscribe(vm => { failed = !!vm.error; render(vm); });
      return () => { window.removeEventListener('online', retry); stop(); };
    },
  };
}
