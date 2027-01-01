import { openEditor } from '../editor.ui.js';
import { types } from './DeviceConfiguration.logic.js';

export function openDeviceForm(actions) {
  openEditor({
    title: 'Thêm thiết bị',
    fields: [
      { name: 'name', label: 'Tên mẫu' },
      { name: 'type', label: 'Loại thiết bị', options: types, value: 'PC' },
      { name: 'ip', label: 'IPv4 mặc định (tùy chọn)' },
    ],
  });
}
