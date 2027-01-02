import { deviceService } from '../../../../services/api/deviceService.js';

export const transports = { TCP: 'TCP', UDP: 'UDP', 'UDP/TCP': 'UDP/TCP' };

export async function saveProtocol(data, original, actions) {
  const name = data.name.trim().toUpperCase();
  const port = Number(data.port);
  const protocol = data.protocol;
  if (!name) return 'Hãy nhập tên giao thức.';
  if (!/^\d+$/.test(data.port) || port < 1 || port > 65535)
    return 'Cổng phải là số nguyên từ 1 đến 65535.';
  if (!Object.hasOwn(transports, protocol)) return 'Hãy chọn giao thức vận chuyển.';

  const rows = await deviceService.getProtocols();
  if (original && !isCurrent(rows, original)) return refreshConflict(actions);
  if (rows.some(row => row.id !== original?.id && row.name.trim().toUpperCase() === name))
    return 'Tên giao thức đã tồn tại.';

  const payload = { name, port, protocol };
  if (original) await deviceService.updateProtocol(original.id, payload);
  else await deviceService.createProtocol(payload);
  await actions.load();
}

export async function deleteProtocol(row, confirmation, actions) {
  if (confirmation !== row.name.trim()) return 'Tên xác nhận chưa đúng.';
  if (!isCurrent(await deviceService.getProtocols(), row)) return refreshConflict(actions);
  await deviceService.deleteProtocol(row.id);
  await actions.load();
}

function isCurrent(rows, original) {
  return rows.some(row => ['id', 'name', 'port', 'protocol'].every(key => row[key] === original[key]));
}

async function refreshConflict(actions) {
  await actions.load();
  return 'Giao thức đã thay đổi hoặc bị xóa. Hãy đóng hộp thoại và kiểm tra lại.';
}
