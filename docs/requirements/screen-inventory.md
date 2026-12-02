# Danh mục Màn hình (Screen Inventory)

Toàn bộ 15 màn hình (`RoutePage`) đã triển khai trong [`src/app/router/PageRouter.tsx`](../../src/app/router/PageRouter.tsx):

| Nhóm vai trò | Route ID | Tên màn hình | File triển khai |
|---|---|---|---|
| **Guest** | `landing` | Trang chủ giới thiệu & Bản đồ 5 chương | [`src/features/guest/pages/LandingPage.tsx`](../../src/features/guest/pages/LandingPage.tsx) |
| **Guest** | `discovery` | Khám phá, tìm kiếm & lọc khóa học | [`src/features/guest/pages/CourseDiscovery.tsx`](../../src/features/guest/pages/CourseDiscovery.tsx) |
| **Guest** | `course-preview` | Xem trước khóa học & Giảng viên | [`src/features/guest/pages/CoursePreview.tsx`](../../src/features/guest/pages/CoursePreview.tsx) |
| **Guest / Shared** | `shared-note` | Xem ghi chú công khai (`#/shared-note/:noteId`) | [`src/features/guest/pages/SharedNoteView.tsx`](../../src/features/guest/pages/SharedNoteView.tsx) |
| **Student** | `student-dashboard` | Bảng điều khiển học tập & Hero `Aegis-01` | [`src/features/student/pages/StudentDashboard.tsx`](../../src/features/student/pages/StudentDashboard.tsx) |
| **Student** | `learning` | Học bài, Network Lab, Nhiệm vụ & Ghi chú song song | [`src/features/student/pages/LearningInterface.tsx`](../../src/features/student/pages/LearningInterface.tsx) |
| **Student** | `boss-battle` | Đấu trường Boss cuối chương | [`src/features/student/pages/BossBattle.tsx`](../../src/features/student/pages/BossBattle.tsx) |
| **Student** | `notes` | Sổ tay 3 khu vực (`Chapter`, `Global`, `Wrong Answers`) | [`src/features/student/pages/NotesHub.tsx`](../../src/features/student/pages/NotesHub.tsx) |
| **Lecturer** | `lecturer-dashboard` | Tổng quan giảng dạy & Cảnh báo | [`src/features/lecturer/pages/LecturerDashboard.tsx`](../../src/features/lecturer/pages/LecturerDashboard.tsx) |
| **Lecturer** | `classrooms` | Quản lý lớp học & Mã tham gia | [`src/features/lecturer/pages/ClassroomManagement.tsx`](../../src/features/lecturer/pages/ClassroomManagement.tsx) |
| **Lecturer** | `knowledge` | Quản lý kiến thức, Ngân hàng đề & Boss | [`src/features/lecturer/pages/KnowledgeManagement.tsx`](../../src/features/lecturer/pages/KnowledgeManagement.tsx) |
| **Lecturer** | `proposals` | Biểu quyết đồng thuận khóa học chung (100%) | [`src/features/lecturer/pages/SharedProposals.tsx`](../../src/features/lecturer/pages/SharedProposals.tsx) |
| **Lecturer** | `analytics` | Thống kê học tập (ẩn ghi chú riêng tư SV) | [`src/features/lecturer/pages/LearningAnalytics.tsx`](../../src/features/lecturer/pages/LearningAnalytics.tsx) |
| **Admin** | `admin-dashboard` | Tổng quan giám sát hệ thống | [`src/features/admin/pages/AdminDashboard.tsx`](../../src/features/admin/pages/AdminDashboard.tsx) |
| **Admin** | `moderation` | Kiểm duyệt nội dung chỉ đọc & Nhật ký xử lý | [`src/features/admin/pages/ContentModeration.tsx`](../../src/features/admin/pages/ContentModeration.tsx) |

**Modal toàn cục:** [`src/features/guest/components/LoginModal.tsx`](../../src/features/guest/components/LoginModal.tsx) (đăng nhập nhanh 4 vai trò hoặc đăng ký tài khoản sinh viên demo).
