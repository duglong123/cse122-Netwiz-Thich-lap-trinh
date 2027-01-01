import { mountCatalog } from '../catalog.ui.js';

export function mountUI(root, actions) {
  return mountCatalog(root, actions, {
    title: 'Cấu hình thiết bị mẫu',
    columns: ['Tên mẫu', 'Loại', 'IPv4 mặc định'],
    cells: device => [device.name, device.type, device.ip || '—'],
  });
}
