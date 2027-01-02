import { button } from '../../../../components/ui/widget.ui.js';
import { openEditor } from '../editor.ui.js';
import { deleteDisabledDevice, setDeviceDisabled } from './DeviceStatus.js';
import { openDeviceForm } from './DeviceForm.ui.js';
import { types } from './DeviceConfiguration.logic.js';
import { mountCatalog, selectField, searchField } from '../catalog.ui.js';

import { h } from '../../../../utils/dom.js';

function deviceActions(device, actions) {
  const label = device.disabled ? 'Kích hoạt lại' : 'Vô hiệu hóa';
  return h('div', { className: 'catalog-actions' }, [
    button('Sửa', () => openDeviceForm(actions, device)),
    device.disabled === true && button('Xóa vĩnh viễn', () => openEditor({
      title: 'Xóa vĩnh viễn thiết bị',
      description: 'Xóa mẫu ' + device.name + ' khỏi danh mục. Thao tác này không thể hoàn tác.',
      fields: [{ name: 'confirmation', label: 'Nhập đúng tên thiết bị để xác nhận' }],
      confirm: 'Xóa vĩnh viễn',
      submit: ({ confirmation }) => deleteDisabledDevice(device, confirmation, actions),
    }), 'btn nw-btn-danger nw-btn-sm'),
    button(label, () => openEditor({
      title: label + ' thiết bị',
      description: label + ' mẫu ' + device.name + '?',
      fields: [],
      confirm: 'Xác nhận',
      submit: () => setDeviceDisabled(device, !device.disabled, actions),
    })),
  ]);
}

export function mountUI(root, actions) {
  return mountCatalog(root, actions, {
    title: 'Cấu hình thiết bị mẫu',
    buttons: [button('Thêm thiết bị', () => openDeviceForm(actions), 'btn nw-btn-primary nw-btn-md')],
    empty: 'Chưa có thiết bị mẫu. Hãy thêm thiết bị đầu tiên.',
    failure: 'Không tải được danh mục thiết bị. Kiểm tra Mock API /devices rồi thử lại.',
    filters: [searchField(actions, 'Tìm tên hoặc IPv4'),
      selectField(actions, 'type', 'Loại thiết bị', types),
      selectField(actions, 'status', 'Trạng thái thiết bị', { active: 'Đang hoạt động', disabled: 'Đã vô hiệu hóa' })],
    summarize: rows => Object.keys(types).map(type =>
      type + ' ' + rows.filter(row => row.type === type).length).join(' · '),
    columns: ['Tên mẫu', 'Loại', 'IPv4 mặc định', 'Trạng thái', 'Thao tác'],
    cells: device => [device.name, device.type, device.ip || '—',
      device.disabled ? 'Đã vô hiệu hóa' : 'Đang hoạt động', deviceActions(device, actions)],
  });
}
