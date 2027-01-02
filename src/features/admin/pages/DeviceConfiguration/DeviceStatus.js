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
