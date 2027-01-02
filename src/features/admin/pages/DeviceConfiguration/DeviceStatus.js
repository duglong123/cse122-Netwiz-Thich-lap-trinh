import { apiClient } from '../../../../services/api/apiClient.js';
import { API_ENDPOINTS } from '../../../../services/api/apiConfig.js';
import { deviceService } from '../../../../services/api/deviceService.js';

export async function setDeviceDisabled(device, disabled, actions) {
  const rows = await deviceService.getDevices();
  const current = rows.find(row => row.id === device.id);
  if (!current || current.name !== device.name || Boolean(current.disabled) !== Boolean(device.disabled)) {
    await actions.load();
    return 'Thiết bị đã thay đổi. Hãy mở lại hộp thoại.';
  }
  await deviceService.updateDevice(device.id, { disabled });
  await actions.load();
}

export async function deleteDisabledDevice(device, confirmation, actions) {
  if (confirmation !== device.name.trim()) return 'Tên xác nhận chưa đúng.';
  const rows = await deviceService.getDevices();
  const current = rows.find(row => row.id === device.id);
  if (!current) {
    await actions.load();
    return;
  }
  if (current.disabled !== true || current.name !== device.name) {
    await actions.load();
    return 'Chỉ xóa được mẫu đã vô hiệu hóa và chưa đổi tên.';
  }
  try {
    await apiClient.delete(API_ENDPOINTS.devices + '/' + encodeURIComponent(device.id));
  } catch (error) {
    if (error.status !== 404) throw error;
  }
  await actions.load();
}
