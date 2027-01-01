import { isValidIpv4 } from '../../../../domain/topologyValidator.js';
import { types } from './DeviceConfiguration.logic.js';
import { deviceService } from '../../../../services/api/deviceService.js';

export function validateDevice({ name, type, ip }) {
  if (!name.trim()) return 'Vui lòng nhập tên mẫu.';
  if (!Object.hasOwn(types, type)) return 'Loại thiết bị không hợp lệ.';
  if (ip && !isValidIpv4(ip)) return 'IPv4 không hợp lệ. Ví dụ 192.168.1.10.';
  return '';
}

export async function checkDevice(data, id) {
  const error = validateDevice(data);
  if (error) return error;
  const devices = await deviceService.getDevices();
  if (devices.some(row => row.id !== id && row.name.trim().toLowerCase() === data.name.toLowerCase()))
    return 'Tên mẫu đã tồn tại.';
  return '';
}

export async function saveDevice(data, actions, id) {
  const error = await checkDevice(data, id);
  if (error) return error;
  const payload = { name: data.name, type: data.type, ip: data.ip || null };
  try {
    if (id) await deviceService.updateDevice(id, payload);
    else await deviceService.createDevice(payload);
  } catch (failure) {
    // A timeout may happen after a successful write. Verify before offering another POST.
    const rows = await deviceService.getDevices();
    if (!rows.some(row => (!id || row.id === id) && row.name === payload.name &&
      row.type === payload.type && row.ip === payload.ip)) throw failure;
  }
  await actions.load();
}
