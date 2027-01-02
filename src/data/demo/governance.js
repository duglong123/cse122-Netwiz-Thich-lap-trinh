/** @type {import('../../types/governance.js').ChangeProposal[]} */
export const INITIAL_PROPOSALS = [
  {
    id: 'prop-1',
    courseId: 'course-cn-101',
    chapterId: 'ch-4',
    lessonId: 'les-4-2',
    lessonTitle: 'IPv4 Subnetting, CIDR & Mặt nạ mạng',
    proposerId: 'lec-01',
    summary: 'Bổ sung ví dụ chia VLSM cho 3 phòng ban (60, 28, 12 hosts) theo nhắc nhở kiểm duyệt',
    beforeContent:
      'Ký hiệu CIDR (Classless Inter-Domain Routing) viết dạng IP/prefix, ví dụ 192.168.10.0/26.\n- Phần Network ID chiếm 26 bit đầu, còn lại 32 - 26 = 6 bit cho Host ID.\n- Tổng số địa chỉ trong subnet = 2⁶ = 64 địa chỉ.\n- Số địa chỉ Host khả dụng = 2⁶ - 2 = 62 (trừ 1 địa chỉ mạng đầu tiên .0 và 1 địa chỉ Broadcast cuối cùng .63).\n- Subnet Mask tương ứng với /26 là 255.255.255.192.\n\nLưu ý: Với liên kết điểm-điểm /30, ta có 2² - 2 = 2 địa chỉ Host khả dụng (vừa đủ cho 2 đầu Router).',
    afterContent:
      'Ký hiệu CIDR (Classless Inter-Domain Routing) viết dạng IP/prefix, ví dụ 192.168.10.0/26.\n- Phần Network ID chiếm 26 bit đầu, còn lại 32 - 26 = 6 bit cho Host ID.\n- Tổng số địa chỉ trong subnet = 2⁶ = 64 địa chỉ.\n- Số địa chỉ Host khả dụng = 2⁶ - 2 = 62 (trừ 1 địa chỉ mạng đầu tiên .0 và 1 địa chỉ Broadcast cuối cùng .63).\n- Subnet Mask tương ứng với /26 là 255.255.255.192.\n\nVí dụ chia VLSM chuẩn từ dải 192.168.10.0/24 cho 3 phòng ban:\n1. Phòng Kỹ thuật (60 hosts): dùng /26 (192.168.10.0/26, tối đa 62 hosts).\n2. Phòng Kinh doanh (28 hosts): dùng /27 (192.168.10.64/27, tối đa 30 hosts).\n3. Phòng Điều hành (12 hosts): dùng /28 (192.168.10.96/28, tối đa 14 hosts).\n\nLưu ý: Với liên kết điểm-điểm /30, ta có 2² - 2 = 2 địa chỉ Host khả dụng (vừa đủ cho 2 đầu Router).',
    createdAt: '2026-11-26 09:30',
    status: 'pending',
    votes: {
      'lec-01': {
        decision: 'approved',
        comment: 'Đã bổ sung ví dụ VLSM bám sát đề thi thực hành.',
        votedAt: '2026-11-26 09:30',
      },
      'lec-02': {
        decision: 'approved',
        comment: 'Ví dụ tính /26, /27, /28 chính xác, dễ hiểu cho sinh viên.',
        votedAt: '2026-11-26 11:45',
      },
    },
  },
  {
    id: 'prop-2',
    courseId: 'course-cn-101',
    chapterId: 'ch-3',
    lessonId: 'les-3-1',
    lessonTitle: 'Tổng quan 7 tầng OSI & Quá trình Encapsulation',
    proposerId: 'lec-02',
    summary: 'Chuẩn hóa sơ đồ thiết bị theo tầng (Hub tầng 1, Switch tầng 2, Router tầng 3)',
    beforeContent: 'Mô hình OSI gồm 7 tầng từ Physical đến Application.',
    afterContent:
      'Mô hình OSI (Open Systems Interconnection) chia truyền thông mạng thành 7 tầng độc lập...',
    createdAt: '2026-11-10 14:00',
    status: 'approved',
    votes: {
      'lec-01': { decision: 'approved', votedAt: '2026-11-10 14:20' },
      'lec-02': { decision: 'approved', votedAt: '2026-11-10 14:00' },
      'lec-03': { decision: 'approved', votedAt: '2026-11-10 15:00' },
    },
  },
];

/** @type {import('../../types/governance.js').ModerationLogEntry[]} */
export const INITIAL_MODERATION_LOGS = [
  {
    id: 'mod-log-1',
    action: 'warning',
    targetLabel: 'Computer Networking › Chương 4 › IPv4 Subnetting, CIDR & Mặt nạ mạng',
    courseId: 'course-cn-101',
    chapterId: 'ch-4',
    lessonId: 'les-4-2',
    reason: 'Cần bổ sung thêm ví dụ chia VLSM cho 3 phòng ban khác kích thước để sinh viên dễ đối chiếu trước khi thi.',
    actorName: 'Phạm Quốc Bảo (Admin)',
    timestamp: '2026-11-25 17:10',
  },
  {
    id: 'mod-log-2',
    action: 'reminder',
    targetLabel: 'Computer Networking › Chương 3 › Tầng 2 Data Link vs Tầng 3 Network: MAC & IP',
    courseId: 'course-cn-101',
    chapterId: 'ch-3',
    lessonId: 'les-3-2',
    reason: 'Kiểm tra lại định dạng hiển thị địa chỉ MAC thống nhất dùng dấu hai chấm (00:1A:2B...).',
    actorName: 'Phạm Quốc Bảo (Admin)',
    timestamp: '2026-11-22 10:05',
  },
];
