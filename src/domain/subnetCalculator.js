import { isValidIpv4 } from './topologyValidator.js';

/**
 * @typedef {Object} SubnetResult
 * @property {boolean} valid
 * @property {string} [error]
 * @property {string} [ip]
 * @property {number} [prefix]
 * @property {string} [mask]
 * @property {string} [wildcard]
 * @property {string} [network]
 * @property {string} [broadcast]
 * @property {string} [firstHost]
 * @property {string} [lastHost]
 * @property {number} [totalAddresses]
 * @property {number} [usableHosts]
 * @property {string} [ipClass]
 * @property {boolean} [isPrivate]
 * @property {string[]} [binaryIp]
 * @property {string[]} [binaryMask]
 * @property {string[]} [binaryNetwork]
 * @property {string[]} [steps]
 */

/**
 * @typedef {Object} ExerciseField
 * @property {string} key
 * @property {string} label
 * @property {string} placeholder
 */

/**
 * @typedef {Object} SubnetExercise
 * @property {string} id
 * @property {string} title
 * @property {'Cơ bản' | 'Trung cấp' | 'Nâng cao'} difficulty
 * @property {string} category
 * @property {string} prompt
 * @property {Record<string, string>} given
 * @property {ExerciseField[]} fields
 * @property {Record<string, string>} expected
 * @property {string[]} hints
 * @property {string[]} solutionSteps
 */

/**
 * Chuyển địa chỉ IPv4 dạng chuỗi sang số nguyên không dấu 32-bit.
 * @param {string} ip
 * @returns {number | null}
 */
export function ipToInt(ip) {
  if (!isValidIpv4(ip)) return null;
  const parts = ip.trim().split('.').map(Number);
  return (
    (((parts[0] << 24) >>> 0) +
      ((parts[1] << 16) >>> 0) +
      ((parts[2] << 8) >>> 0) +
      parts[3]) >>>
    0
  );
}

/**
 * Chuyển số nguyên không dấu 32-bit sang chuỗi IPv4.
 * @param {number} num
 * @returns {string}
 */
export function intToIp(num) {
  const n = num >>> 0;
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255,
  ].join('.');
}

/**
 * Chuyển địa chỉ IPv4 sang mảng 4 chuỗi nhị phân 8-bit.
 * @param {string} ip
 * @returns {string[] | null}
 */
export function ipToBinaryOctets(ip) {
  if (!isValidIpv4(ip)) return null;
  return ip
    .trim()
    .split('.')
    .map((octet) => Number(octet).toString(2).padStart(8, '0'));
}

/**
 * Xác định lớp địa chỉ IPv4 theo octet đầu tiên.
 * @param {number} firstOctet
 * @returns {string}
 */
function detectIpClass(firstOctet) {
  if (firstOctet <= 127) return 'A';
  if (firstOctet <= 191) return 'B';
  if (firstOctet <= 223) return 'C';
  if (firstOctet <= 239) return 'D (Multicast)';
  return 'E (Experimental)';
}

/**
 * Kiểm tra IPv4 có thuộc dải Private (RFC 1918) hay không.
 * @param {number} ipInt
 * @returns {boolean}
 */
function isPrivateIpv4Int(ipInt) {
  const o1 = (ipInt >>> 24) & 255;
  const o2 = (ipInt >>> 16) & 255;
  if (o1 === 10) return true;
  if (o1 === 172 && o2 >= 16 && o2 <= 31) return true;
  if (o1 === 192 && o2 === 168) return true;
  return false;
}

/**
 * Phân tích và tính toán đầy đủ thông số Subnet từ IPv4 và prefix CIDR.
 * @param {string} ip
 * @param {number | string} prefix
 * @returns {SubnetResult}
 */
export function calculateSubnet(ip, prefix) {
  if (!isValidIpv4(ip)) {
    return {
      valid: false,
      error: 'Địa chỉ IPv4 không hợp lệ (cần 4 octet từ 0 đến 255, không có số 0 đứng đầu).',
    };
  }

  const normalizedPrefixRaw =
    typeof prefix === 'string' ? prefix.replace(/^\//, '').trim() : prefix;
  if (
    normalizedPrefixRaw === '' ||
    normalizedPrefixRaw === null ||
    normalizedPrefixRaw === undefined
  ) {
    return {
      valid: false,
      error: 'Prefix CIDR phải là số nguyên từ 0 đến 32.',
    };
  }

  const cidr = Number(normalizedPrefixRaw);
  if (!Number.isInteger(cidr) || cidr < 0 || cidr > 32) {
    return {
      valid: false,
      error: 'Prefix CIDR phải là số nguyên từ 0 đến 32.',
    };
  }

  const cleanIp = ip.trim();
  const ipInt = ipToInt(cleanIp);
  const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;

  const mask = intToIp(maskInt);
  const wildcard = intToIp(wildcardInt);
  const network = intToIp(networkInt);
  const broadcast = intToIp(broadcastInt);
  const totalAddresses = Math.pow(2, 32 - cidr);

  let usableHosts = 0;
  let firstHost = network;
  let lastHost = broadcast;

  if (cidr === 32) {
    usableHosts = 1;
    firstHost = cleanIp;
    lastHost = cleanIp;
  } else if (cidr === 31) {
    // RFC 3021: point-to-point link uses both addresses without network/broadcast overhead
    usableHosts = 2;
    firstHost = network;
    lastHost = broadcast;
  } else {
    usableHosts = Math.max(0, totalAddresses - 2);
    firstHost = intToIp((networkInt + 1) >>> 0);
    lastHost = intToIp((broadcastInt - 1) >>> 0);
  }

  const firstOctet = (ipInt >>> 24) & 255;
  const ipClass = detectIpClass(firstOctet);
  const isPrivate = isPrivateIpv4Int(ipInt);
  const binaryIp = ipToBinaryOctets(cleanIp);
  const binaryMask = ipToBinaryOctets(mask);
  const binaryNetwork = ipToBinaryOctets(network);

  const hostBits = 32 - cidr;
  const steps = [
    `1. Prefix /${cidr} tương ứng ${cidr} bit mạng (bit 1) và ${hostBits} bit host (bit 0) → Subnet Mask: ${mask}.`,
    `2. Phép toán AND từng bit giữa IP (${cleanIp}) và Mask (${mask}) cho ra Network Address: ${network}.`,
    `3. Wildcard Mask = ${wildcard}. Cộng Wildcard vào Network cho ra Broadcast Address: ${broadcast}.`,
    cidr === 32
      ? `4. Với /32 (Host route), chỉ có duy nhất 1 địa chỉ sử dụng được: ${cleanIp}.`
      : cidr === 31
        ? `4. Theo chuẩn RFC 3021 cho liên kết điểm-điểm /31, cả 2 địa chỉ (${firstHost} và ${lastHost}) đều dùng cho host.`
        : `4. Số địa chỉ tổng = 2^${hostBits} = ${totalAddresses}. Trừ 2 địa chỉ (Network & Broadcast) còn ${usableHosts} host khả dụng (${firstHost} → ${lastHost}).`,
  ];

  return {
    valid: true,
    ip: cleanIp,
    prefix: cidr,
    mask,
    wildcard,
    network,
    broadcast,
    firstHost,
    lastHost,
    totalAddresses,
    usableHosts,
    ipClass,
    isPrivate,
    binaryIp,
    binaryMask,
    binaryNetwork,
    steps,
  };
}

/** @type {SubnetExercise[]} */
export const SUBNET_EXERCISES = [
  {
    id: 'ex-network-addr',
    title: 'Tìm địa chỉ mạng (Network Address)',
    difficulty: 'Cơ bản',
    category: 'Network Address',
    prompt:
      'Một máy trạm được cấu hình địa chỉ IP 192.168.10.45/26. Hãy xác định địa chỉ mạng (Network Address) của subnet chứa máy trạm này.',
    given: {
      IP: '192.168.10.45',
      CIDR: '/26',
    },
    fields: [
      {
        key: 'network',
        label: 'Địa chỉ mạng (Network Address)',
        placeholder: 'Ví dụ: 192.168.10.0',
      },
    ],
    expected: {
      network: '192.168.10.0',
    },
    hints: [
      'Prefix /26 có 26 bit mạng, tức Subnet Mask là 255.255.255.192. Bước nhảy (block size) ở octet thứ 4 là 256 - 192 = 64.',
      'Các subnet /26 bắt đầu ở octet 4 lần lượt là 0, 64, 128, 192. Số 45 nằm trong khoảng [0..63].',
    ],
    solutionSteps: [
      'CIDR /26 → Subnet Mask: 255.255.255.192 (octet 4 = 11000000₂).',
      'Block size ở octet 4 = 256 - 192 = 64.',
      '45 = 00101101₂. Thực hiện AND với 11000000₂ → 00000000₂ = 0.',
      'Vậy Network Address là 192.168.10.0.',
    ],
  },
  {
    id: 'ex-broadcast-addr',
    title: 'Tìm địa chỉ Broadcast',
    difficulty: 'Cơ bản',
    category: 'Broadcast Address',
    prompt:
      'Cho mạng nội bộ sử dụng dải 172.16.5.70/27. Hãy xác định địa chỉ Broadcast của subnet này.',
    given: {
      IP: '172.16.5.70',
      CIDR: '/27',
    },
    fields: [
      {
        key: 'broadcast',
        label: 'Địa chỉ Broadcast',
        placeholder: 'Ví dụ: 172.16.5.95',
      },
    ],
    expected: {
      broadcast: '172.16.5.95',
    },
    hints: [
      'Prefix /27 có Subnet Mask 255.255.255.224, nên bước nhảy ở octet thứ 4 là 256 - 224 = 32.',
      'Các dải mạng /27 là 0..31, 32..63, 64..95, 96..127. Số 70 thuộc dải nào?',
    ],
    solutionSteps: [
      'CIDR /27 → Mask: 255.255.255.224, block size = 32.',
      'Bội số của 32 gần 70 nhất không vượt quá 70 là 64 → Network = 172.16.5.64.',
      'Subnet kế tiếp bắt đầu tại .96, nên Broadcast của subnet này là .95.',
      'Kết quả: 172.16.5.95.',
    ],
  },
  {
    id: 'ex-usable-hosts',
    title: 'Tính số lượng Host khả dụng',
    difficulty: 'Cơ bản',
    category: 'Usable Host Count',
    prompt:
      'Một phòng máy cần cấp IP tĩnh từ một subnet /25. Hỏi có bao nhiêu địa chỉ IP tối đa có thể gán cho thiết bị (usable hosts)?',
    given: {
      CIDR: '/25',
    },
    fields: [
      {
        key: 'usableHosts',
        label: 'Số lượng host khả dụng',
        placeholder: 'Nhập một số nguyên',
      },
    ],
    expected: {
      usableHosts: '126',
    },
    hints: [
      'Số bit dành cho phần host là 32 - 25 = 7 bit.',
      'Công thức tính số host khả dụng (với prefix <= /30) là 2^(số bit host) - 2.',
    ],
    solutionSteps: [
      'Số bit host: 32 - 25 = 7 bit.',
      'Tổng số địa chỉ trong subnet: 2^7 = 128.',
      'Trừ 1 địa chỉ Network và 1 địa chỉ Broadcast: 128 - 2 = 126 host khả dụng.',
    ],
  },
  {
    id: 'ex-subnet-mask',
    title: 'Đổi CIDR sang Subnet Mask',
    difficulty: 'Trung cấp',
    category: 'Subnet Mask',
    prompt:
      'Một doanh nghiệp sử dụng dải mạng 10.20.0.0/21 cho chi nhánh mới. Hãy viết Subnet Mask và Wildcard Mask tương ứng ở dạng thập phân có dấu chấm.',
    given: {
      Network: '10.20.0.0/21',
    },
    fields: [
      {
        key: 'mask',
        label: 'Subnet Mask',
        placeholder: 'Ví dụ: 255.255.248.0',
      },
      {
        key: 'wildcard',
        label: 'Wildcard Mask',
        placeholder: 'Ví dụ: 0.0.7.255',
      },
    ],
    expected: {
      mask: '255.255.248.0',
      wildcard: '0.0.7.255',
    },
    hints: [
      '21 bit 1 = 8 + 8 + 5 + 0. Ở octet thứ 3 có 5 bit 1 liên tiếp (11111000₂).',
      '11111000₂ = 128 + 64 + 32 + 16 + 8 = 248. Wildcard Mask = 255.255.255.255 trừ Subnet Mask.',
    ],
    solutionSteps: [
      '21 bit mạng gồm 2 octet đầu đủ 8 bit (255.255), octet 3 có 5 bit mạng (11111000₂ = 248), octet 4 có 0 bit mạng (0).',
      'Subnet Mask = 255.255.248.0.',
      'Wildcard Mask = 255.255.255.255 - 255.255.248.0 = 0.0.7.255.',
    ],
  },
  {
    id: 'ex-first-last-host',
    title: 'Xác định First Host & Last Host',
    difficulty: 'Trung cấp',
    category: 'First/Last Usable Host',
    prompt:
      'Cho địa chỉ IP 192.168.50.130/28. Hãy tìm địa chỉ host khả dụng đầu tiên (First Host) và cuối cùng (Last Host) trong cùng subnet.',
    given: {
      IP: '192.168.50.130',
      CIDR: '/28',
    },
    fields: [
      {
        key: 'firstHost',
        label: 'First Usable Host',
        placeholder: 'Ví dụ: 192.168.50.129',
      },
      {
        key: 'lastHost',
        label: 'Last Usable Host',
        placeholder: 'Ví dụ: 192.168.50.142',
      },
    ],
    expected: {
      firstHost: '192.168.50.129',
      lastHost: '192.168.50.142',
    },
    hints: [
      'Với /28, Subnet Mask là 255.255.255.240 → block size = 16.',
      '130 nằm trong dải 128..143 (Network = .128, Broadcast = .143).',
    ],
    solutionSteps: [
      'CIDR /28 → block size = 256 - 240 = 16.',
      'Bội số của 16 gần 130 nhất là 128 → Network = 192.168.50.128, Broadcast = 192.168.50.143.',
      'First Host = Network + 1 = 192.168.50.129.',
      'Last Host = Broadcast - 1 = 192.168.50.142.',
    ],
  },
  {
    id: 'ex-same-subnet',
    title: 'Kiểm tra hai IP có cùng Subnet',
    difficulty: 'Trung cấp',
    category: 'Same-Subnet Check',
    prompt:
      'PC-A có IP 192.168.12.62/26 và PC-B có IP 192.168.12.65/26. Hai máy này có nằm trong cùng một subnet hay không? (Trả lời "Có" hoặc "Không", kèm địa chỉ mạng của PC-A).',
    given: {
      'PC-A': '192.168.12.62/26',
      'PC-B': '192.168.12.65/26',
    },
    fields: [
      {
        key: 'sameSubnet',
        label: 'Cùng subnet? (Có / Không)',
        placeholder: 'Có hoặc Không',
      },
      {
        key: 'networkA',
        label: 'Network Address của PC-A',
        placeholder: 'Ví dụ: 192.168.12.0',
      },
    ],
    expected: {
      sameSubnet: 'Không',
      networkA: '192.168.12.0',
    },
    hints: [
      'Với /26, block size là 64. Các ranh giới mạng là .0, .64, .128, .192.',
      '62 < 64 nhưng 65 >= 64, nên chúng nằm ở hai phía của ranh giới subnet.',
    ],
    solutionSteps: [
      'PC-A (.62) thuộc subnet 192.168.12.0/26 (dải .0 → .63).',
      'PC-B (.65) thuộc subnet 192.168.12.64/26 (dải .64 → .127).',
      'Vì Network Address khác nhau nên hai máy KHÔNG cùng subnet.',
    ],
  },
  {
    id: 'ex-p2p-link',
    title: 'Liên kết điểm-điểm Router (/30)',
    difficulty: 'Nâng cao',
    category: 'Point-to-Point Subnet',
    prompt:
      'Hai Router kết nối trực tiếp qua cổng Serial dùng subnet 10.0.0.8/30. Hãy xác định IP đầu tiên gán cho Router 1 và địa chỉ Broadcast của liên kết này.',
    given: {
      Link: '10.0.0.8/30',
    },
    fields: [
      {
        key: 'firstHost',
        label: 'IP khả dụng đầu tiên (Router 1)',
        placeholder: 'Ví dụ: 10.0.0.9',
      },
      {
        key: 'broadcast',
        label: 'Broadcast Address',
        placeholder: 'Ví dụ: 10.0.0.11',
      },
    ],
    expected: {
      firstHost: '10.0.0.9',
      broadcast: '10.0.0.11',
    },
    hints: [
      'CIDR /30 có 2 bit host → 2^2 = 4 địa chỉ mỗi subnet.',
      'Bắt đầu từ Network 10.0.0.8, 4 địa chỉ lần lượt là .8, .9, .10, .11.',
    ],
    solutionSteps: [
      'Network = 10.0.0.8.',
      'First Host = 10.0.0.9, Last Host = 10.0.0.10 (dành cho 2 đầu Router).',
      'Broadcast = 10.0.0.11.',
    ],
  },
  {
    id: 'ex-well-known-ports',
    title: 'Khớp cổng Well-Known Port & Giao thức',
    difficulty: 'Cơ bản',
    category: 'Well-Known Ports',
    prompt:
      'Trong cấu hình tường lửa, quản trị viên cần mở cổng mặc định cho HTTPS (truy cập web mã hóa) và SSH (quản trị từ xa an toàn). Hãy điền số cổng chuẩn của hai giao thức này.',
    given: {
      'Giao thức 1': 'HTTPS',
      'Giao thức 2': 'SSH',
    },
    fields: [
      {
        key: 'httpsPort',
        label: 'Cổng mặc định HTTPS',
        placeholder: 'Ví dụ: 443',
      },
      {
        key: 'sshPort',
        label: 'Cổng mặc định SSH',
        placeholder: 'Ví dụ: 22',
      },
    ],
    expected: {
      httpsPort: '443',
      sshPort: '22',
    },
    hints: [
      'HTTP dùng cổng 80, còn bản bảo mật HTTPS dùng cổng nằm trong dải 400–500.',
      'Telnet dùng cổng 23, còn SSH (Secure Shell) dùng cổng liền kề ngay trước nó.',
    ],
    solutionSteps: [
      'HTTPS chạy trên TCP cổng 443 (sử dụng TLS để mã hóa dữ liệu web).',
      'SSH chạy trên TCP cổng 22 (thay thế Telnet cổng 23 vì có mã hóa phiên làm việc).',
    ],
  },
];

/**
 * Chuẩn hóa chuỗi câu trả lời của người học để đối chiếu công bằng.
 * @param {string} val
 * @returns {string}
 */
function normalizeAnswer(val) {
  return String(val ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

/**
 * Chấm điểm bài nộp cho một bài tập Subnet.
 * @param {SubnetExercise} exercise
 * @param {Record<string, string>} answers
 * @returns {{ passed: boolean, fieldResults: Record<string, { valid: boolean, expected: string, actual: string }>, score: number }}
 */
export function evaluateExerciseSubmission(exercise, answers = {}) {
  const fieldResults = {};
  let correctCount = 0;

  exercise.fields.forEach((field) => {
    const expectedRaw = exercise.expected[field.key] ?? '';
    const actualRaw = String(answers[field.key] ?? '').trim();
    const isMatch = normalizeAnswer(actualRaw) === normalizeAnswer(expectedRaw);
    if (isMatch) correctCount += 1;
    fieldResults[field.key] = {
      valid: isMatch,
      expected: expectedRaw,
      actual: actualRaw,
    };
  });

  const total = exercise.fields.length || 1;
  const score = Math.round((correctCount / total) * 100);
  return {
    passed: correctCount === total,
    fieldResults,
    score,
  };
}
