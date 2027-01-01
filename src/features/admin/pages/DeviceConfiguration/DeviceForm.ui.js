import { openEditor } from '../editor.ui.js';
import { saveDevice } from './DeviceForm.logic.js';
import { types } from './DeviceConfiguration.logic.js';

export function openDeviceForm(actions, device = {}) {
  openEditor({
    title: device.id ? 'Sửa thiết bị' : 'Thêm thiết bị',
    submit: data => saveDevice(data, actions, device.id),
    fields: [
      { name: 'name', value: device.name, label: 'Tên mẫu' },
      { name: 'type', label: 'Loại thiết bị', options: types, value: device.type ?? 'PC' },
      { name: 'ip', value: device.ip, label: 'IPv4 mặc định (tùy chọn)' },
    ],
  });
}
