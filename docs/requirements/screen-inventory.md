# Danh mục Màn hình (Screen Inventory)

## 1. Toàn bộ 30 màn hình đã tích hợp trong SPA (`PageRouter`)

Toàn bộ **30 màn hình** (`RoutePage`) được định tuyến và kiểm soát quyền truy cập tại [`src/app/router/PageRouter.jsx`](../../src/app/router/PageRouter.jsx) *(bao gồm 8 Guest, 8 Student, 8 Lecturer, 4 Admin và 2 trang lỗi hệ thống 403/404)*:

| Nhóm vai trò | Route ID | Tên màn hình | File triển khai |
|---|---|---|---|
| **Guest** | `landing` | Trang chủ giới thiệu & Bản đồ 5 chương | [`src/features/guest/pages/LandingPage/LandingPage.jsx`](../../src/features/guest/pages/LandingPage/LandingPage.jsx) |
| **Guest** | `discovery` | Khám phá, tìm kiếm & lọc khóa học | [`src/features/guest/pages/CourseDiscovery/CourseDiscovery.jsx`](../../src/features/guest/pages/CourseDiscovery/CourseDiscovery.jsx) |
| **Guest** | `course-preview` | Xem trước khóa học & Giảng viên | [`src/features/guest/pages/CoursePreview/CoursePreview.jsx`](../../src/features/guest/pages/CoursePreview/CoursePreview.jsx) |
| **Guest / Shared** | `shared-note` | Xem ghi chú công khai (`#/shared-note/:noteId`) | [`src/features/guest/pages/SharedNoteView/SharedNoteView.jsx`](../../src/features/guest/pages/SharedNoteView/SharedNoteView.jsx) |
| **Guest** | `packet-preview` | Xem mô phỏng gói tin mẫu | [`src/features/guest/pages/PacketPreview/PacketPreview.jsx`](../../src/features/guest/pages/PacketPreview/PacketPreview.jsx) |
| **Guest** | `topic-feedback` | Góp ý & đề xuất chủ đề mạng | [`src/features/guest/pages/TopicFeedback/TopicFeedback.jsx`](../../src/features/guest/pages/TopicFeedback/TopicFeedback.jsx) |
| **Guest** | `login` | Đăng nhập | [`src/features/guest/pages/LoginPage/LoginPage.jsx`](../../src/features/guest/pages/LoginPage/LoginPage.jsx) |
| **Guest** | `register` | Đăng ký tài khoản | [`src/features/guest/pages/RegisterPage/RegisterPage.jsx`](../../src/features/guest/pages/RegisterPage/RegisterPage.jsx) |
| **Student** | `student-dashboard` | Bảng điều khiển học tập, 4 Lab & Hero `Aegis-01` | [`src/features/student/pages/StudentDashboard/StudentDashboard.jsx`](../../src/features/student/pages/StudentDashboard/StudentDashboard.jsx) |
| **Student** | `learning` | Học bài, Network Lab, Nhiệm vụ & Ghi chú song song | [`src/features/student/pages/LearningInterface/LearningInterface.jsx`](../../src/features/student/pages/LearningInterface/LearningInterface.jsx) |
| **Student** | `boss-battle` | Đấu trường Boss cuối chương | [`src/features/student/pages/BossBattle/BossBattle.jsx`](../../src/features/student/pages/BossBattle/BossBattle.jsx) |
| **Student** | `notes` | Sổ tay 3 khu vực (`Chapter`, `Global`, `Wrong Answers`) | [`src/features/student/pages/NotesHub/NotesHub.jsx`](../../src/features/student/pages/NotesHub/NotesHub.jsx) |
| **Student** | `topology-editor` | Topology Editor (Vẽ & kiểm tra sơ đồ mạng) | [`src/features/student/pages/TopologyEditor/TopologyEditor.jsx`](../../src/features/student/pages/TopologyEditor/TopologyEditor.jsx) |
| **Student** | `packet-sim` | Packet Simulation (Mô phỏng luồng gói tin) | [`src/features/student/pages/PacketSimulation/PacketSimulation.jsx`](../../src/features/student/pages/PacketSimulation/PacketSimulation.jsx) |
| **Student** | `network-calc` | Tính toán Subnet & bài tập CIDR | [`src/features/student/pages/NetworkCalculation/NetworkCalculation.jsx`](../../src/features/student/pages/NetworkCalculation/NetworkCalculation.jsx) |
| **Student** | `protocol-flashcards` | Thẻ giao thức & Đố nhanh | [`src/features/student/pages/ProtocolFlashcards/ProtocolFlashcards.jsx`](../../src/features/student/pages/ProtocolFlashcards/ProtocolFlashcards.jsx) |
| **Lecturer** | `lecturer-dashboard` | Tổng quan giảng dạy, cảnh báo & 6 workspace chính | [`src/features/lecturer/pages/LecturerDashboard/LecturerDashboard.jsx`](../../src/features/lecturer/pages/LecturerDashboard/LecturerDashboard.jsx) |
| **Lecturer** | `classrooms` | Quản lý lớp học & Mã tham gia | [`src/features/lecturer/pages/ClassroomManagement/ClassroomManagement.jsx`](../../src/features/lecturer/pages/ClassroomManagement/ClassroomManagement.jsx) |
| **Lecturer** | `teacher-grading` | Chấm bài sinh viên & trả nhận xét | [`src/features/lecturer/pages/LecturerGrading/LecturerGrading.jsx`](../../src/features/lecturer/pages/LecturerGrading/LecturerGrading.jsx) |
| **Lecturer** | `knowledge` | Quản lý kiến thức (kéo thả), Ngân hàng đề & Boss | [`src/features/lecturer/pages/LecturerKnowledgeManagement/LecturerKnowledgeManagement.jsx`](../../src/features/lecturer/pages/LecturerKnowledgeManagement/LecturerKnowledgeManagement.jsx) |
| **Lecturer** | `teacher-topology-builder` | Xây tô pô mẫu & thư viện mẫu lưu cục bộ | [`src/features/lecturer/pages/LecturerTopologyBuilder/LecturerTopologyBuilder.jsx`](../../src/features/lecturer/pages/LecturerTopologyBuilder/LecturerTopologyBuilder.jsx) |
| **Lecturer** | `teacher-exercise-build` | Xây bài tập & xem trước bằng Modal | [`src/features/lecturer/pages/LecturerExerciseBuild/LecturerExerciseBuild.jsx`](../../src/features/lecturer/pages/LecturerExerciseBuild/LecturerExerciseBuild.jsx) |
| **Lecturer** | `proposals` | Đồng thuận khóa học chung (100% + đối chiếu) | [`src/features/lecturer/pages/LecturerSharedProposals/LecturerSharedProposals.jsx`](../../src/features/lecturer/pages/LecturerSharedProposals/LecturerSharedProposals.jsx) |
| **Lecturer** | `analytics` | Thống kê học tập (ẩn ghi chú riêng tư SV) | [`src/features/lecturer/pages/LearningAnalytics/LearningAnalytics.jsx`](../../src/features/lecturer/pages/LearningAnalytics/LearningAnalytics.jsx) |
| **Admin** | `admin-dashboard` | Tổng quan giám sát hệ thống | [`src/features/admin/pages/AdminDashboard/AdminDashboard.jsx`](../../src/features/admin/pages/AdminDashboard/AdminDashboard.jsx) |
| **Admin** | `moderation` | Kiểm duyệt nội dung chỉ đọc & Nhật ký xử lý | [`src/features/admin/pages/ContentModeration/ContentModeration.jsx`](../../src/features/admin/pages/ContentModeration/ContentModeration.jsx) |
| **Admin** | `admin-user-management` | Tài khoản và phân quyền | [UserManagement.jsx](../../src/features/admin/pages/UserManagement/UserManagement.jsx) |
| **Admin** | `admin-device-config` | Thiết bị và chương trình | [DeviceConfiguration.jsx](../../src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.jsx) |
| **Error** | `403` | Không có quyền truy cập (403 Forbidden) | [`src/app/router/ForbiddenPage/ForbiddenPage.jsx`](../../src/app/router/ForbiddenPage/ForbiddenPage.jsx) |
| **Error** | `404` | Không tìm thấy trang (404 Not Found) | [`src/app/router/NotFoundPage/NotFoundPage.jsx`](../../src/app/router/NotFoundPage/NotFoundPage.jsx) |

> Ghi chú: Hai màn hình Lecturer thế hệ cũ (`KnowledgeManagement` và `SharedProposals`) đã được thay thế trên route `knowledge` và `proposals` bằng [`LecturerKnowledgeManagement.jsx`](../../src/features/lecturer/pages/LecturerKnowledgeManagement/LecturerKnowledgeManagement.jsx) và [`LecturerSharedProposals.jsx`](../../src/features/lecturer/pages/LecturerSharedProposals/LecturerSharedProposals.jsx).

## 2. Môi trường xem trước độc lập (`Design/page-preview/`)

[`Design/page-preview/PagePreview/PagePreview.jsx`](../../Design/page-preview/PagePreview/PagePreview.jsx) vẫn được duy trì để review nhanh từng trang độc lập (kèm `DraftPage` tại [`Design/page-preview/draft/DraftPage/DraftPage.jsx`](../../Design/page-preview/draft/DraftPage/DraftPage.jsx)), chuyển đổi theme Sáng/Tối, Calm Mode và viewport Desktop / Tablet / Mobile mà không ảnh hưởng bundle production.
