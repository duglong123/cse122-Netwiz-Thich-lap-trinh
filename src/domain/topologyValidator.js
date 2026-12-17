/**
 * @typedef {Object} DeviceSpec
 * @property {string} type
 * @property {string} label
 * @property {boolean} needsIp
 * @property {string} colorVar
 * @property {string} defaultIpPrefix
 */

/** @type {Record<string, DeviceSpec>} */
export const DEVICE_CATALOG = {
  PC: {
    type: 'PC',
    label: 'PC',
    needsIp: true,
    colorVar: 'var(--ch-2)',
    defaultIpPrefix: '192.168.1.',
  },
  Switch: {
    type: 'Switch',
    label: 'Switch',
    needsIp: false,
    colorVar: 'var(--ch-3)',
    defaultIpPrefix: '',
  },
  Router: {
    type: 'Router',
    label: 'Router',
    needsIp: true,
    colorVar: 'var(--ch-1)',
    defaultIpPrefix: '192.168.1.',
  },
  Hub: {
    type: 'Hub',
    label: 'Hub',
    needsIp: false,
    colorVar: 'var(--ch-4)',
    defaultIpPrefix: '',
  },
  Server: {
    type: 'Server',
    label: 'Server',
    needsIp: true,
    colorVar: 'var(--ch-5)',
    defaultIpPrefix: '192.168.1.',
  },
};

const IPV4_REGEX = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

/**
 * Kiểm tra chuỗi có phải địa chỉ IPv4 hợp lệ (4 octet 0..255).
 * @param {string} ip
 * @returns {boolean}
 */
export function isValidIpv4(ip) {
  if (typeof ip !== 'string') return false;
  const trimmed = ip.trim();
  const match = IPV4_REGEX.exec(trimmed);
  if (!match) return false;
  for (let i = 1; i <= 4; i += 1) {
    const part = match[i];
    if (part.length > 1 && part.startsWith('0')) return false;
    const num = Number(part);
    if (!Number.isInteger(num) || num < 0 || num > 255) return false;
  }
  return true;
}

/**
 * Kiểm tra tính hợp lệ cơ bản của sơ đồ tô pô mạng.
 * @param {{ nodes?: Array<any>, links?: Array<any> }} topology
 * @returns {{ valid: boolean, issues: Array<{ id: string, severity: 'error' | 'warning', code: string, message: string, nodeIds: string[] }>, nodeErrors: Record<string, string[]> }}
 */
export function validateTopology({ nodes = [], links = [] } = {}) {
  const issues = [];
  const nodeErrors = {};

  const addNodeError = (nodeId, msg) => {
    if (!nodeErrors[nodeId]) nodeErrors[nodeId] = [];
    if (!nodeErrors[nodeId].includes(msg)) nodeErrors[nodeId].push(msg);
  };

  if (nodes.length === 0) {
    issues.push({
      id: 'empty-topology',
      severity: 'warning',
      code: 'empty',
      message: 'Sơ đồ chưa có thiết bị nào. Hãy thêm thiết bị để bắt đầu.',
      nodeIds: [],
    });
    return { valid: false, issues, nodeErrors };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const connectedIds = new Set();
  const seenPairs = new Set();

  links.forEach((link) => {
    if (link.from === link.to) {
      const msg = `Liên kết tự nối vào chính thiết bị (${nodeMap.get(link.from)?.label || link.from}).`;
      issues.push({
        id: `self-${link.id}`,
        severity: 'error',
        code: 'self_link',
        message: msg,
        nodeIds: [link.from],
      });
      addNodeError(link.from, msg);
      return;
    }

    if (!nodeMap.has(link.from) || !nodeMap.has(link.to)) return;

    connectedIds.add(link.from);
    connectedIds.add(link.to);

    const pairKey = [link.from, link.to].sort().join('::');
    if (seenPairs.has(pairKey)) {
      const a = nodeMap.get(link.from)?.label || link.from;
      const b = nodeMap.get(link.to)?.label || link.to;
      issues.push({
        id: `dup-link-${link.id}`,
        severity: 'warning',
        code: 'duplicate_link',
        message: `Đang có nhiều hơn 1 dây nối trùng giữa ${a} và ${b}.`,
        nodeIds: [link.from, link.to],
      });
    } else {
      seenPairs.add(pairKey);
    }
  });

  const ipOwners = new Map();

  nodes.forEach((node) => {
    if (!connectedIds.has(node.id)) {
      const msg = `${node.label || node.type} chưa được nối dây vào mạng.`;
      issues.push({
        id: `isolated-${node.id}`,
        severity: 'error',
        code: 'isolated',
        message: msg,
        nodeIds: [node.id],
      });
      addNodeError(node.id, msg);
    }

    const spec = DEVICE_CATALOG[node.type];
    const needsIp = spec ? spec.needsIp : false;
    const ip = typeof node.ip === 'string' ? node.ip.trim() : '';

    if (needsIp) {
      if (!ip) {
        const msg = `${node.label || node.type} chưa cấu hình địa chỉ IPv4.`;
        issues.push({
          id: `missing-ip-${node.id}`,
          severity: 'error',
          code: 'invalid_ip',
          message: msg,
          nodeIds: [node.id],
        });
        addNodeError(node.id, msg);
      } else if (!isValidIpv4(ip)) {
        const msg = `${node.label || node.type} có địa chỉ IPv4 không hợp lệ (${ip}).`;
        issues.push({
          id: `bad-ip-${node.id}`,
          severity: 'error',
          code: 'invalid_ip',
          message: msg,
          nodeIds: [node.id],
        });
        addNodeError(node.id, msg);
      } else {
        if (!ipOwners.has(ip)) ipOwners.set(ip, []);
        ipOwners.get(ip).push(node);
      }
    }
  });

  ipOwners.forEach((owners, ip) => {
    if (owners.length > 1) {
      const labels = owners.map((o) => o.label || o.id).join(', ');
      const msg = `Trùng địa chỉ IP ${ip} trên các thiết bị: ${labels}.`;
      issues.push({
        id: `dup-ip-${ip}`,
        severity: 'error',
        code: 'duplicate_ip',
        message: msg,
        nodeIds: owners.map((o) => o.id),
      });
      owners.forEach((o) => addNodeError(o.id, msg));
    }
  });

  const hasError = issues.some((i) => i.severity === 'error');
  return { valid: !hasError, issues, nodeErrors };
}
