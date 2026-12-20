# Danh mục Màn hình (Screen Inventory)

## 1. Màn hình mới chỉ nối vào Page Preview (chưa tích hợp vào `PageRouter`)

Danh sách **13 màn hình** hiện đã có trong [`Design/page-preview/PagePreview/PagePreview.jsx`](../../Design/page-preview/PagePreview/PagePreview.jsx) để xem trước và review, chưa nối vào [`src/app/router/PageRouter.jsx`](../../src/app/router/PageRouter.jsx) *(không tính `DraftPage` là trang nháp mẫu của workbench)*:

| Nhóm | Preview ID | Tên màn hình | File triển khai |
|---|---|---|---|
| **Guest · Preview only** | `packet-preview` | Xem mô phỏng gói tin mẫu | [`src/features/guest/pages/PacketPreview/PacketPreview.jsx`](../../src/features/guest/pages/PacketPreview/PacketPreview.jsx) |
| **Guest · Preview only** | `topic-feedback` | Góp ý & đề xuất chủ đề | [`src/features/guest/pages/TopicFeedback/TopicFeedback.jsx`](../../src/features/guest/pages/TopicFeedback/TopicFeedback.jsx) |
| **Student · Preview only** | `topology-editor` | Topology Editor (Vẽ & kiểm tra sơ đồ mạng) | [`src/features/student/pages/TopologyEditor/TopologyEditor.jsx`](../../src/features/student/pages/TopologyEditor/TopologyEditor.jsx) |
| **Student · Preview only** | `packet-sim` | Packet Flow Simulation (Mô phỏng luồng gói tin) | [`src/features/student/pages/PacketSimulation/PacketSimulation.jsx`](../../src/features/student/pages/PacketSimulation/PacketSimulation.jsx) |
| **Student · Preview only** | `network-calc` | Bài tập tính toán & Máy tính Subnet | [`src/features/student/pages/NetworkCalculation/NetworkCalculation.jsx`](../../src/features/student/pages/NetworkCalculation/NetworkCalculation.jsx) |
| **Student · Preview only** | `protocol-flashcards` | Thẻ giao thức & Đố nhanh | [`src/features/student/pages/ProtocolFlashcards/ProtocolFlashcards.jsx`](../../src/features/student/pages/ProtocolFlashcards/ProtocolFlashcards.jsx) |
| **Lecturer · Preview only** | `teacher-topology-builder` | Xây tô pô mẫu | [`src/features/lecturer/pages/LecturerTopologyBuilder/LecturerTopologyBuilder.jsx`](../../src/features/lecturer/pages/LecturerTopologyBuilder/LecturerTopologyBuilder.jsx) |
| **Lecturer · Preview only** | `teacher-exercise-build` | Xây bài tập | [`src/features/lecturer/pages/LecturerExerciseBuild/LecturerExerciseBuild.jsx`](../../src/features/lecturer/pages/LecturerExerciseBuild/LecturerExerciseBuild.jsx) |
| **Lecturer · Preview only** | `teacher-grading` | Chấm bài | [`src/features/lecturer/pages/LecturerGrading/LecturerGrading.jsx`](../../src/features/lecturer/pages/LecturerGrading/LecturerGrading.jsx) |
| **Lecturer · Preview only** | `knowledge` | Quản lý kiến thức (bản mới có kéo thả) | [`src/features/lecturer/pages/LecturerKnowledgeManagement/LecturerKnowledgeManagement.jsx`](../../src/features/lecturer/pages/LecturerKnowledgeManagement/LecturerKnowledgeManagement.jsx) |
| **Lecturer · Preview only** | `proposals` | Đồng thuận khóa học chung (bản mới có đối chiếu) | [`src/features/lecturer/pages/LecturerSharedProposals/LecturerSharedProposals.jsx`](../../src/features/lecturer/pages/LecturerSharedProposals/LecturerSharedProposals.jsx) |
| **Shared / Nháp · Preview only** | `403` | Không có quyền truy cập (403 Forbidden) | [`Design/page-preview/draft/ForbiddenPage/ForbiddenPage.jsx`](../../Design/page-preview/draft/ForbiddenPage/ForbiddenPage.jsx) |
| **Shared / Nháp · Preview only** | `404` | Không tìm thấy trang (404 Not Found) | [`Design/page-preview/draft/NotFoundPage/NotFoundPage.jsx`](../../Design/page-preview/draft/NotFoundPage/NotFoundPage.jsx) |

## 2. 17 màn hình đã tích hợp trong SPA (`PageRouter`)

Toàn bộ 17 màn hình (`RoutePage`) đang vận hành trong [`src/app/router/PageRouter.jsx`](../../src/app/router/PageRouter.jsx):

| Nhóm vai trò | Route ID | Tên màn hình | File triển khai |
|---|---|---|---|
| **Guest** | `landing` | Trang chủ giới thiệu & Bản đồ 5 chương | [`src/features/guest/pages/LandingPage/LandingPage.jsx`](../../src/features/guest/pages/LandingPage/LandingPage.jsx) |
| **Guest** | `discovery` | Khám phá, tìm kiếm & lọc khóa học | [`src/features/guest/pages/CourseDiscovery/CourseDiscovery.jsx`](../../src/features/guest/pages/CourseDiscovery/CourseDiscovery.jsx) |
| **Guest** | `course-preview` | Xem trước khóa học & Giảng viên | [`src/features/guest/pages/CoursePreview/CoursePreview.jsx`](../../src/features/guest/pages/CoursePreview/CoursePreview.jsx) |
| **Guest / Shared** | `shared-note` | Xem ghi chú công khai (`#/shared-note/:noteId`) | [`src/features/guest/pages/SharedNoteView/SharedNoteView.jsx`](../../src/features/guest/pages/SharedNoteView/SharedNoteView.jsx) |
| **Guest** | `login` | Đăng nhập (trang riêng thay Modal) | [`src/features/guest/pages/LoginPage/LoginPage.jsx`](../../src/features/guest/pages/LoginPage/LoginPage.jsx) |
| **Guest** | `register` | Đăng ký tài khoản (trang riêng thay Modal) | [`src/features/guest/pages/RegisterPage/RegisterPage.jsx`](../../src/features/guest/pages/RegisterPage/RegisterPage.jsx) |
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
