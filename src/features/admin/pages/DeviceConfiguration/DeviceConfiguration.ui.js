import { mountCatalog } from '../catalog.ui.js';

export function mountUI(root, actions) {
  return mountCatalog(root, actions, {
    title: 'Cấu hình thiết bị mẫu',
    empty: 'Chưa có thiết bị mẫu. Hãy thêm thiết bị đầu tiên.',
    failure: 'Không tải được danh mục thiết bị. Kiểm tra Mock API /devices rồi thử lại.',
    columns: ['Tên mẫu', 'Loại', 'IPv4 mặc định'],
    cells: device => [device.name, device.type, device.ip || '—'],
  });
}
