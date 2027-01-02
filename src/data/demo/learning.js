/** @type {import('../../types/game.js').WrongAnswerRecord[]} */
export const INITIAL_WRONG_ANSWERS = [
  {
    id: 'wa-1',
    questionId: 'q-c3-2a',
    courseId: 'course-cn-101',
    chapterId: 'ch-3',
    selectedIndex: 0,
    attempts: 1,
    status: 'needs_review',
    lastAttemptAt: '2026-11-26 19:45',
  },
  {
    id: 'wa-2',
    questionId: 'q-c3-4b',
    courseId: 'course-cn-101',
    chapterId: 'ch-3',
    selectedIndex: 0,
    attempts: 1,
    status: 'needs_review',
    lastAttemptAt: '2026-11-26 19:47',
  },
  {
    id: 'wa-3',
    questionId: 'q-c2-2a',
    courseId: 'course-cn-101',
    chapterId: 'ch-2',
    selectedIndex: 2,
    attempts: 2,
    status: 'resolved',
    lastAttemptAt: '2026-11-25 21:10',
  },
];

/** @type {import('../../types/note.js').Note[]} */
export const INITIAL_NOTES = [
  {
    id: 'note-pub-osi',
    scope: 'chapter',
    courseId: 'course-cn-101',
    chapterId: 'ch-3',
    title: 'Tóm tắt nhanh 7 tầng OSI & PDU dễ nhớ',
    content:
      'Mẹo nhớ từ Tầng 7 → Tầng 1: All People Seem To Need Data Processing.\n\n- Tầng 7-5: Data (Ứng dụng, mã hóa TLS ở Presentation, phiên Session).\n- Tầng 4 (Transport): Segment (TCP) / Datagram (UDP) — định danh bằng Port.\n- Tầng 3 (Network): Packet — định tuyến theo IP qua Router.\n- Tầng 2 (Data Link): Frame — chuyển mạch theo MAC qua Switch.\n- Tầng 1 (Physical): Bit — tín hiệu điện/quang/vô tuyến.\n\nLưu ý hay nhầm khi đánh Boss OSI Leviathan: IP không đổi qua Router (nếu không NAT), nhưng MAC nguồn/đích đổi theo từng hop!',
    tags: ['OSI Model', 'PDU', 'Ôn thi'],
    visibility: 'public',
    updatedAt: '2026-11-26 20:15',
    authorId: 'stu-01',
    authorName: 'Nguyễn Minh Anh',
  },
  {
    id: 'note-priv-ch3',
    scope: 'chapter',
    courseId: 'course-cn-101',
    chapterId: 'ch-3',
    title: 'Ghi chú cá nhân: Phân biệt Collision Domain vs Broadcast Domain',
    content:
      'Cần nhớ lại lỗi mình hay sai:\n- Hub: 1 Collision Domain lớn, 1 Broadcast Domain.\n- Switch: Mỗi cổng là 1 Collision Domain riêng, tất cả vẫn chung 1 Broadcast Domain (trừ khi chia VLAN).\n- Router: Mỗi cổng là 1 Broadcast Domain riêng.',
    tags: ['Switch', 'Router'],
    visibility: 'private',
    updatedAt: '2026-11-26 20:30',
    authorId: 'stu-01',
    authorName: 'Nguyễn Minh Anh',
  },
  {
    id: 'note-priv-ch1',
    scope: 'chapter',
    courseId: 'course-cn-101',
    chapterId: 'ch-1',
    title: 'Công thức tính độ trễ Chương 1',
    content:
      'd_nodal = d_proc + d_queue + d_trans + d_prop\n- d_trans = L / R (đổi KB sang bit nhớ nhân 8 × 1000 hoặc 8 × 1024 theo đề)\n- d_prop = d / s (thường s ≈ 2×10^8 m/s trong cáp quang).',
    tags: ['Delay', 'Công thức'],
    visibility: 'private',
    updatedAt: '2026-11-24 18:00',
    authorId: 'stu-01',
    authorName: 'Nguyễn Minh Anh',
  },
  {
    id: 'note-global-pub',
    scope: 'global',
    title: 'Bảng tổng hợp Port chuẩn & Giao thức hay gặp',
    content:
      'Danh sách Port cần thuộc lòng cho toàn môn Computer Networking:\n- 20/21: FTP (TCP)\n- 22: SSH (TCP)\n- 25: SMTP (TCP)\n- 53: DNS (UDP/TCP)\n- 67/68: DHCP (UDP)\n- 80: HTTP (TCP)\n- 443: HTTPS (TCP + TLS)\n- 3389: RDP (TCP)',
    tags: ['Global', 'Ports', 'Cheat Sheet'],
    visibility: 'public',
    updatedAt: '2026-11-25 14:20',
    authorId: 'stu-01',
    authorName: 'Nguyễn Minh Anh',
  },
  {
    id: 'note-global-priv',
    scope: 'global',
    title: 'Kế hoạch ôn tập trước trận Boss Chương 4 & 5',
    content:
      'Mục tiêu cuối tuần:\n1. Luyện 10 bài chia Subnetting /24 -> /30 bằng tay.\n2. Xem lại phần Stateful Firewall vs IDS/IPS.\n3. Giữ Firewall Shield Patch dùng ở hiệp cuối.',
    tags: ['Kế hoạch', 'Cá nhân'],
    visibility: 'private',
    updatedAt: '2026-11-26 22:05',
    authorId: 'stu-01',
    authorName: 'Nguyễn Minh Anh',
  },
];

/** @type {import('../../types/governance.js').LearningHistoryItem[]} */
export const INITIAL_STUDENT_HISTORY = [
  {
    id: 'sh-1',
    action: 'Thử thách Boss OSI Leviathan',
    detail: 'Đạt 50% (2 câu đúng, 2 câu cần ôn lại ở Wrong Answers)',
    timestamp: '26/11 19:47',
  },
  {
    id: 'sh-2',
    action: 'Hoàn thành Bài 3.2',
    detail: 'Tầng 2 Data Link vs Tầng 3 Network: MAC & IP',
    timestamp: '26/11 19:20',
  },
  {
    id: 'sh-3',
    action: 'Công khai ghi chú Chương 3',
    detail: 'Tóm tắt nhanh 7 tầng OSI & PDU dễ nhớ',
    timestamp: '26/11 20:15',
  },
  {
    id: 'sh-4',
    action: 'Đánh bại Boss Mesh Weaver (Chương 2)',
    detail: 'Nhận +120 XP và mở khóa Chương 3: OSI Model',
    timestamp: '25/11 21:12',
  },
];
