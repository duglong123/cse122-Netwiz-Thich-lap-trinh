# BẢNG KIỂM KÊ MÀN HÌNH (SCREEN LIST)
## Dự án BTL-23 – NetWiz – Hệ thống hỗ trợ giảng dạy và học tập môn Mạng máy tính

> **Trạng thái:** Đã hoàn tất chuyển đổi toàn bộ sang **Multi-Page Application (MPA) 30 trang** bằng HTML5, CSS3 và Vanilla JavaScript (`src/mpa/routes.js`). Không còn React/JSX hay `PageRouter.jsx`.

---

## 1. Quy tắc CRUD & Trạng thái UI bắt buộc

- **Quy tắc CRUD:** `C` = Tạo, `R` = Đọc, `U` = Sửa, `D` = Xóa (ưu tiên **Hủy / Lưu trữ / Vô hiệu hóa / Đóng** thay xóa cứng khi phù hợp).
- **Bao phủ trạng thái UI:** `Đang tải` (Loading), `Rỗng` (Empty), `Thành công` (Success), `Lỗi` (Error), `Vô hiệu hóa` (Disabled), `Đang chờ` (Pending), `Bị từ chối` (Rejected), `Hoàn thành` (Completed), `Đã hủy / Lưu trữ` (Cancelled / Archived).

---

## 2. Danh mục 30 trang MPA đã triển khai (`src/mpa/routes.js`)

### 2.1. Vai trò Khách (Guest) — 8 trang (`access: 'public'`)

| # | `routeId` | Đường dẫn HTML | Query params | Module (`src/features/guest/pages/`) |
|---|---|---|---|---|
| 1 | `landing` | `index.html` | — | `LandingPage/` |
| 2 | `discovery` | `pages/guest/discovery.html` | `q`, `level` | `CourseDiscovery/` |
| 3 | `course-preview` | `pages/guest/course-preview.html` | `courseId` | `CoursePreview/` |
| 4 | `packet-preview` | `pages/guest/packet-preview.html` | — | `PacketPreview/` |
| 5 | `shared-note` | `pages/guest/shared-note.html` | `noteId` | `SharedNoteView/` |
| 6 | `topic-feedback` | `pages/guest/topic-feedback.html` | — | `TopicFeedback/` |
| 7 | `login` | `pages/guest/login.html` | `redirect` | `LoginPage/` |
| 8 | `register` | `pages/guest/register.html` | — | `RegisterPage/` |

### 2.2. Vai trò Sinh viên (Student) — 8 trang (`access: 'student'`)

Cột query ghi tham số khai báo tại `routes.js`. [Logic trang học](../src/features/student/pages/LearningInterface/LearningInterface.logic.js) còn đọc `courseId` do trang xem trước truyền vào. Tham số này chưa được liệt kê trong bảng route.

| # | `routeId` | Đường dẫn HTML | Query params | Module (`src/features/student/pages/`) |
|---|---|---|---|---|
| 9 | `student-dashboard` | `pages/student/dashboard.html` | — | `StudentDashboard/` |
| 10 | `learning` | `pages/student/learning.html` | `chapterId`, `lessonId` | `LearningInterface/` |
| 11 | `topology-editor` | `pages/student/topology-editor.html` | — | `TopologyEditor/` |
| 12 | `packet-sim` | `pages/student/packet-sim.html` | — | `PacketSimulation/` |
| 13 | `network-calc` | `pages/student/network-calc.html` | — | `NetworkCalculation/` |
| 14 | `protocol-flashcards` | `pages/student/protocol-flashcards.html` | — | `ProtocolFlashcards/` |
| 15 | `boss-battle` | `pages/student/boss-battle.html` | `chapterId` | `BossBattle/` |
| 16 | `notes` | `pages/student/notes.html` | — | `NotesHub/` |

### 2.3. Vai trò Giảng viên (Lecturer) — 8 trang (`access: 'lecturer'`)

| # | `routeId` | Đường dẫn HTML | Query params | Module (`src/features/lecturer/pages/`) |
|---|---|---|---|---|
| 17 | `lecturer-dashboard` | `pages/lecturer/dashboard.html` | — | `LecturerDashboard/` |
| 18 | `classrooms` | `pages/lecturer/classrooms.html` | — | `ClassroomManagement/` |
| 19 | `teacher-grading` | `pages/lecturer/grading.html` | `submissionId` | `LecturerGrading/` |
| 20 | `knowledge` | `pages/lecturer/knowledge.html` | — | `LecturerKnowledgeManagement/` |
| 21 | `teacher-topology-builder` | `pages/lecturer/topology-builder.html` | — | `LecturerTopologyBuilder/` |
| 22 | `teacher-exercise-build` | `pages/lecturer/exercise-build.html` | — | `LecturerExerciseBuild/` |
| 23 | `proposals` | `pages/lecturer/proposals.html` | — | `LecturerSharedProposals/` |
| 24 | `analytics` | `pages/lecturer/analytics.html` | — | `LearningAnalytics/` |

### 2.4. Vai trò Quản trị viên (Admin) — 4 trang (`access: 'admin'`)

| # | `routeId` | Đường dẫn HTML | Query params | Module (`src/features/admin/pages/`) |
|---|---|---|---|---|
| 25 | `admin-dashboard` | `pages/admin/dashboard.html` | — | `AdminDashboard/` |
| 26 | `moderation` | `pages/admin/moderation.html` | — | `ContentModeration/` |
| 27 | `admin-user-management` | `pages/admin/user-management.html` | — | `UserManagement/` |
| 28 | `admin-device-config` | `pages/admin/device-config.html` | — | `DeviceConfiguration/` |

### 2.5. Trang lỗi dùng chung (Shared) — 2 trang (`access: 'public'`)

| # | `routeId` | Đường dẫn HTML | Query params | Module (`src/features/shared/pages/`) |
|---|---|---|---|---|
| 29 | `403` | `pages/shared/403.html` | `from` | `ForbiddenPage/` |
| 30 | `404` | `pages/shared/404.html` | — | `NotFoundPage/` |

---

## 3. Đối chiếu màn hình nền tảng `BTL-23`

- **Guest (3 nhóm gốc):** Trang chủ (`index.html`), Xem mô phỏng mẫu (`packet-preview.html`, `discovery.html`, `course-preview.html`), Góp ý chủ đề (`topic-feedback.html`, `shared-note.html`).
- **Student (5 nhóm gốc):** Dashboard (`dashboard.html`), Topology Editor (`topology-editor.html`), Packet Flow Simulation (`packet-sim.html`, `learning.html`), Bài tập tính toán (`network-calc.html`, `boss-battle.html`, `notes.html`), Thẻ giao thức (`protocol-flashcards.html`).
- **Lecturer (5 nhóm gốc):** Dashboard (`dashboard.html`), Xây tô pô mẫu (`topology-builder.html`), Xây bài tập (`exercise-build.html`, `knowledge.html`, `proposals.html`), Chấm bài (`grading.html`, `classrooms.html`), Phân tích lớp (`analytics.html`).
- **Admin:** Người dùng, Thiết bị mẫu và danh mục khóa học, Dashboard (`dashboard.html`), Kiểm duyệt học liệu chỉ đọc (`moderation.html`).
- **Auth & Lỗi:** `login.html`, `register.html`, `403.html`, `404.html`.

---

## 4. Định nghĩa hoàn thành mỗi màn hình (Definition of Done)

Các dấu tích kỹ thuật dưới đây ghi nhận [đợt bàn giao MPA ngày 01/01/2027](../PROJECT_PROGRESS.md). Dùng [checklist hồi quy](./quality/testing-checklist.md) cho từng thay đổi sau đó.

- [x] HTML ngữ nghĩa (không JSX), gắn CSS layout riêng
- [x] Tách rõ `<Page>.logic.js` (0 DOM), `<Page>.ui.js` (0 store/api/domain), `<Page>.entry.js`
- [x] CSS thuần dùng token 12 màu phẳng (`src/styles/tokens.css`, 0 `rgba()`, 0 `color-mix()`, 0 `#hex` cứng)
- [x] Tương tác thực, validation và RBAC guard (`src/mpa/guard.logic.js`)
- [x] Đã kiểm tra các luồng mẫu khi bật Mock API và khả năng tải 28 trang khi tắt API. [Một số thao tác chỉ lưu cục bộ](./technical-knowledge/mock-api.md)
- [ ] Video OBS giảng giải từng màn hình khi bảo vệ (theo phân công SV1–SV3)
