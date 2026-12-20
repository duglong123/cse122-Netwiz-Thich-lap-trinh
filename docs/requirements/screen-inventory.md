# Danh mục Màn hình (Screen Inventory)

Toàn bộ 15 màn hình (`RoutePage`) đã triển khai trong [`src/app/router/PageRouter.jsx`](../../src/app/router/PageRouter.jsx). Page Preview còn có ba bản nháp Design riêng cho các nghiệp vụ giảng viên cần demo; chúng chưa phải route SPA:

| Nhóm | Preview ID | Tên màn hình | File Design |
|---|---|---|---|
| Lecturer · Design draft | `teacher-topology-builder` | Xây tô pô mẫu | [`Design/page-preview/draft/LecturerTopologyBuilder/`](../../Design/page-preview/draft/LecturerTopologyBuilder/LecturerTopologyBuilder.jsx) |
| Lecturer · Design draft | `teacher-exercise-build` | Xây bài tập | [`Design/page-preview/draft/LecturerExerciseBuild/`](../../Design/page-preview/draft/LecturerExerciseBuild/LecturerExerciseBuild.jsx) |
| Lecturer · Design draft | `teacher-grading` | Chấm bài | [`Design/page-preview/draft/LecturerGrading/`](../../Design/page-preview/draft/LecturerGrading/LecturerGrading.jsx) |

| Nhóm vai trò | Route ID | Tên màn hình | File triển khai |
|---|---|---|---|
| **Guest** | `landing` | Trang chủ giới thiệu & Bản đồ 5 chương | [`src/features/guest/pages/LandingPage/LandingPage.jsx`](../../src/features/guest/pages/LandingPage/LandingPage.jsx) |
| **Guest** | `discovery` | Khám phá, tìm kiếm & lọc khóa học | [`src/features/guest/pages/CourseDiscovery/CourseDiscovery.jsx`](../../src/features/guest/pages/CourseDiscovery/CourseDiscovery.jsx) |
| **Guest** | `course-preview` | Xem trước khóa học & Giảng viên | [`src/features/guest/pages/CoursePreview/CoursePreview.jsx`](../../src/features/guest/pages/CoursePreview/CoursePreview.jsx) |
| **Guest / Shared** | `shared-note` | Xem ghi chú công khai (`#/shared-note/:noteId`) | [`src/features/guest/pages/SharedNoteView/SharedNoteView.jsx`](../../src/features/guest/pages/SharedNoteView/SharedNoteView.jsx) |
| **Student** | `student-dashboard` | Bảng điều khiển học tập & Hero `Aegis-01` | [`src/features/student/pages/StudentDashboard/StudentDashboard.jsx`](../../src/features/student/pages/StudentDashboard/StudentDashboard.jsx) |
| **Student** | `learning` | Học bài, Network Lab, Nhiệm vụ & Ghi chú song song | [`src/features/student/pages/LearningInterface/LearningInterface.jsx`](../../src/features/student/pages/LearningInterface/LearningInterface.jsx) |
| **Student** | `boss-battle` | Đấu trường Boss cuối chương | [`src/features/student/pages/BossBattle/BossBattle.jsx`](../../src/features/student/pages/BossBattle/BossBattle.jsx) |
| **Student** | `notes` | Sổ tay 3 khu vực (`Chapter`, `Global`, `Wrong Answers`) | [`src/features/student/pages/NotesHub/NotesHub.jsx`](../../src/features/student/pages/NotesHub/NotesHub.jsx) |
| **Lecturer** | `lecturer-dashboard` | Tổng quan giảng dạy & Cảnh báo | [`src/features/lecturer/pages/LecturerDashboard/LecturerDashboard.jsx`](../../src/features/lecturer/pages/LecturerDashboard/LecturerDashboard.jsx) |
| **Lecturer** | `classrooms` | Quản lý lớp học & Mã tham gia | [`src/features/lecturer/pages/ClassroomManagement/ClassroomManagement.jsx`](../../src/features/lecturer/pages/ClassroomManagement/ClassroomManagement.jsx) |
| **Lecturer** | `knowledge` | Quản lý kiến thức, Ngân hàng đề & Boss | [`src/features/lecturer/pages/KnowledgeManagement/KnowledgeManagement.jsx`](../../src/features/lecturer/pages/KnowledgeManagement/KnowledgeManagement.jsx) |
| **Lecturer** | `proposals` | Biểu quyết đồng thuận khóa học chung (100%) | [`src/features/lecturer/pages/SharedProposals/SharedProposals.jsx`](../../src/features/lecturer/pages/SharedProposals/SharedProposals.jsx) |
| **Lecturer** | `analytics` | Thống kê học tập (ẩn ghi chú riêng tư SV) | [`src/features/lecturer/pages/LearningAnalytics/LearningAnalytics.jsx`](../../src/features/lecturer/pages/LearningAnalytics/LearningAnalytics.jsx) |
| **Admin** | `admin-dashboard` | Tổng quan giám sát hệ thống | [`src/features/admin/pages/AdminDashboard/AdminDashboard.jsx`](../../src/features/admin/pages/AdminDashboard/AdminDashboard.jsx) |
| **Admin** | `moderation` | Kiểm duyệt nội dung chỉ đọc & Nhật ký xử lý | [`src/features/admin/pages/ContentModeration/ContentModeration.jsx`](../../src/features/admin/pages/ContentModeration/ContentModeration.jsx) |

**Modal toàn cục:** [`src/features/guest/components/LoginModal/LoginModal.jsx`](../../src/features/guest/components/LoginModal/LoginModal.jsx) (đăng nhập nhanh 4 vai trò hoặc đăng ký tài khoản sinh viên demo).
