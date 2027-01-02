import { deviceService } from '../../../../services/api/deviceService.js';

function nodeId(text) {
  const id = Number(text);
  return /^\d+$/.test(text.trim()) && Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function saveTopology(data, actions, original) {
  const name = data.name.trim();
  if (!name) return 'Hãy nhập tên sơ đồ.';
  const nodes = data.nodes.split(',').map(nodeId);
  const ids = new Set(nodes);
  if (ids.has(null) || ids.size !== nodes.length)
    return 'Các nút phải là số nguyên dương khác nhau, cách nhau bằng dấu phẩy.';

  const links = [];
  const seen = new Set();
  for (const pair of data.links.trim() ? data.links.split(',') : []) {
    const ends = pair.split('-').map(nodeId);
    const [a, b] = ends;
    if (ends.length !== 2 || !ids.has(a) || !ids.has(b) || a === b)
      return 'Mỗi liên kết phải nối hai nút khác nhau trong danh sách, ví dụ 1-2.';
    const key = Math.min(a, b) + '-' + Math.max(a, b);
    if (seen.has(key)) return 'Liên kết bị trùng: ' + pair.trim();
    seen.add(key);
    links.push(ends);
  }

  const rows = await deviceService.getTopologies();
  if (original && !isCurrent(rows, original)) return refreshConflict(actions);
  if (rows.some(row => row.id !== original?.id && row.name.trim().toLowerCase() === name.toLowerCase()))
    return 'Tên sơ đồ đã tồn tại.';
  const payload = { name, nodes, links };
  if (original) await deviceService.updateTopology(original.id, payload);
  else await deviceService.createTopology(payload);
  await actions.load();
}

function isCurrent(rows, original) {
  return rows.some(row => row.id === original.id && row.name === original.name &&
    JSON.stringify(row.nodes) === JSON.stringify(original.nodes) &&
    JSON.stringify(row.links) === JSON.stringify(original.links));
}

async function refreshConflict(actions) {
  await actions.load();
  return 'Sơ đồ đã thay đổi hoặc bị xóa. Hãy đóng hộp thoại và kiểm tra lại.';
}

export async function deleteTopology(row, confirmation, actions) {
  if (confirmation !== row.name.trim()) return 'Tên xác nhận chưa đúng.';
  if (!isCurrent(await deviceService.getTopologies(), row)) return refreshConflict(actions);
  await deviceService.deleteTopology(row.id);
  await actions.load();
}
