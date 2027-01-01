import { button } from '../../../../components/ui/widget.ui.js';
import { openDeviceForm } from './DeviceForm.ui.js';
import { types } from './DeviceConfiguration.logic.js';
import { mountCatalog, selectField, searchField } from '../catalog.ui.js';

export function mountUI(root, actions) {
  return mountCatalog(root, actions, {
    title: 'Cấu hình thiết bị mẫu',
    buttons: [button('Thêm thiết bị', () => openDeviceForm(actions), 'btn nw-btn-primary nw-btn-md')],
    empty: 'Chưa có thiết bị mẫu. Hãy thêm thiết bị đầu tiên.',
    failure: 'Không tải được danh mục thiết bị. Kiểm tra Mock API /devices rồi thử lại.',
    filters: [searchField(actions, 'Tìm tên hoặc IPv4'),
      selectField(actions, 'type', 'Loại thiết bị', types)],
    summarize: rows => Object.keys(types).map(type =>
      type + ' ' + rows.filter(row => row.type === type).length).join(' · '),
    columns: ['Tên mẫu', 'Loại', 'IPv4 mặc định', 'Thao tác'],
    cells: device => [device.name, device.type, device.ip || '—',
      button('Sửa', () => openDeviceForm(actions, device))],
  });
}
