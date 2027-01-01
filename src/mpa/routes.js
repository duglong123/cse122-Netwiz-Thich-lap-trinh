const routes = [
  ['landing', 'index.html', 'public', 'Trang chủ', []],
  ['discovery', 'pages/guest/discovery.html', 'public', 'Khám phá', ['q', 'level']],
  ['course-preview', 'pages/guest/course-preview.html', 'public', 'Chi tiết khóa học', ['courseId']],
  ['packet-preview', 'pages/guest/packet-preview.html', 'public', 'Xem thử gói tin', []],
  ['shared-note', 'pages/guest/shared-note.html', 'public', 'Ghi chú chia sẻ', ['noteId']],
  ['topic-feedback', 'pages/guest/topic-feedback.html', 'public', 'Góp ý', []],
  ['login', 'pages/guest/login.html', 'public', 'Đăng nhập', ['redirect']],
  ['register', 'pages/guest/register.html', 'public', 'Đăng ký', []],
  ['student-dashboard', 'pages/student/dashboard.html', 'student', 'Sinh viên', []],
  ['learning', 'pages/student/learning.html', 'student', 'Học bài', ['chapterId', 'lessonId']],
  ['topology-editor', 'pages/student/topology-editor.html', 'student', 'Sơ đồ mạng', []],
  ['packet-sim', 'pages/student/packet-sim.html', 'student', 'Mô phỏng gói tin', []],
  ['network-calc', 'pages/student/network-calc.html', 'student', 'Tính toán mạng', []],
  ['protocol-flashcards', 'pages/student/protocol-flashcards.html', 'student', 'Thẻ giao thức', []],
  ['boss-battle', 'pages/student/boss-battle.html', 'student', 'Đấu Boss', ['chapterId']],
  ['notes', 'pages/student/notes.html', 'student', 'Sổ tay', []],
  ['lecturer-dashboard', 'pages/lecturer/dashboard.html', 'lecturer', 'Giảng viên', []],
  ['classrooms', 'pages/lecturer/classrooms.html', 'lecturer', 'Lớp học', []],
  ['teacher-grading', 'pages/lecturer/grading.html', 'lecturer', 'Chấm bài', ['submissionId']],
  ['knowledge', 'pages/lecturer/knowledge.html', 'lecturer', 'Học liệu', []],
  ['teacher-topology-builder', 'pages/lecturer/topology-builder.html', 'lecturer', 'Thiết kế mạng', []],
  ['teacher-exercise-build', 'pages/lecturer/exercise-build.html', 'lecturer', 'Tạo bài tập', []],
  ['proposals', 'pages/lecturer/proposals.html', 'lecturer', 'Đề xuất', []],
  ['analytics', 'pages/lecturer/analytics.html', 'lecturer', 'Phân tích', []],
  ['admin-dashboard', 'pages/admin/dashboard.html', 'admin', 'Quản trị', []],
  ['moderation', 'pages/admin/moderation.html', 'admin', 'Kiểm duyệt', []],
  ['admin-user-management', 'pages/admin/user-management.html', 'admin', 'Người dùng', []],
  ['admin-device-config', 'pages/admin/device-config.html', 'admin', 'Thiết bị mẫu', []],
  ['403', 'pages/shared/403.html', 'public', 'Từ chối truy cập', ['from']],
  ['404', 'pages/shared/404.html', 'public', 'Không tìm thấy trang', []],
];

export const ROUTE_TABLE = Object.fromEntries(
  routes.map(([id, path, access, title, query]) => [id, { id, path, access, title, query }]),
);

export function defaultRouteForRole(role) {
  return ['student', 'lecturer', 'admin'].includes(role) ? role + '-dashboard' : 'landing';
}
