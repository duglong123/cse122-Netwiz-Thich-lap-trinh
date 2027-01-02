/** @type {import('../../types/user.js').UserAccount} */
export const DEMO_STUDENT = {
  id: 'stu-01',
  name: 'Nguyễn Minh Anh',
  email: 'minhanh.sv@netwiz.edu.vn',
  role: 'student',
  title: 'Sinh viên K22 – Hệ thống Thông tin',
  code: '22520041',
};

/** @type {import('../../types/user.js').UserAccount[]} */
export const DEMO_LECTURERS = [
  {
    id: 'lec-01',
    name: 'TS. Nguyễn Minh Quân',
    email: 'quan.nm@netwiz.edu.vn',
    role: 'lecturer',
    title: 'Trưởng bộ môn Mạng máy tính',
    code: 'GV-0102',
  },
  {
    id: 'lec-02',
    name: 'ThS. Trần Thu Hà',
    email: 'ha.tt@netwiz.edu.vn',
    role: 'lecturer',
    title: 'Giảng viên Hạ tầng & Bảo mật',
    code: 'GV-0118',
  },
  {
    id: 'lec-03',
    name: 'ThS. Lê Hoàng Nam',
    email: 'nam.lh@netwiz.edu.vn',
    role: 'lecturer',
    title: 'Giảng viên Giao thức & Định tuyến',
    code: 'GV-0124',
  },
];

/** @type {import('../../types/user.js').UserAccount} */
export const DEMO_ADMIN = {
  id: 'adm-01',
  name: 'Phạm Quốc Bảo',
  email: 'admin.qa@netwiz.edu.vn',
  role: 'admin',
  title: 'Quản trị viên Hệ thống & Kiểm duyệt',
  code: 'ADM-001',
};
