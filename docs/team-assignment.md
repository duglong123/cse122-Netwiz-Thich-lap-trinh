# BẢNG PHÂN CÔNG CÔNG VIỆC (TEAM ASSIGNMENT)
## Dự án BTL-23 – NetWiz – Hệ thống hỗ trợ giảng dạy và học tập môn Mạng máy tính

---

## 1. Thành viên nhóm (3 sinh viên)

| STT | Họ và tên | Vai trò chính | Trách nhiệm chéo bắt buộc |
|---|---|---|---|
| 1 | **Nông Tiến Dũng** | **Khách (Guest) & Sinh viên (Student)** | Topology Editor & Packet Flow Simulation (JS/DOM), một phần giao diện dùng chung, Responsive. |
| 2 | **Nguyễn Phương Đông** | **Giảng viên (Lecturer)** | Xây tô pô mẫu, tạo bài tập, chấm điểm, JavaScript / dữ liệu / Mock API (`db.json`, `src/services/api/`), Review Pull Request. |
| 3 | **Khuất Quang Huy** | **Quản trị viên (Admin) & Tích hợp hệ thống** | Hỗ trợ vẽ tô pô SVG/Canvas, Design System / điều hướng / bố cục dùng chung, bao phủ trạng thái UI, nhất quán toàn dự án, QA & phát hành. |

> **Ghi chú đối chiếu với `NetWiz.md`:** Trong `NetWiz.md`, bảng mẫu mục 7 phân tạm `student-network-calculation` và `student-dashboard` cho Nguyễn Phương Đông và `teacher-dashboard` cho Khuất Quang Huy, trong khi **Mục 15** phân rõ theo vai trò (**Nông Tiến Dũng** = Khách + Sinh viên, **Nguyễn Phương Đông** = Giảng viên, **Khuất Quang Huy** = Quản trị viên + Tích hợp). Nhóm thống nhất áp dụng phân vai trọn vẹn theo **Mục 15** để mỗi thành viên làm chủ xuyên suốt hành trình vai trò của mình, đồng thời giữ phối hợp chéo ở phần dữ liệu bài tập (Nguyễn Phương Đông hỗ trợ Nông Tiến Dũng) và tích hợp dashboard/SVG (Khuất Quang Huy hỗ trợ toàn nhóm).

---

## 2. Phân công theo 28 trang hiện hành

Bảng áp dụng phân vai ở mục 1, gồm hai trang lỗi dùng chung thuộc phần tích hợp của SV3. Các tên video là gợi ý để đối chiếu từng trang được duyệt, chưa xác nhận đã quay hoặc nộp. Nếu đã có minh chứng, giữ tên gốc và gắn liên kết vào thẻ công việc tương ứng. Tra [quyền và tham số](./screen-list.md) và [luồng cần trình bày](./requirements/user-flows.md).

| STT | Phụ trách | Trang HTML theo route | Thư mục mã nguồn | Video gợi ý |
|---|---|---|---|---|
| 1 | SV1 | [`landing`](../index.html) | [LandingPage](../src/features/guest/pages/LandingPage/) | `SV1-01-landing.mp4` |
| 2 | SV1 | [`discovery`](../pages/guest/discovery.html) | [CourseDiscovery](../src/features/guest/pages/CourseDiscovery/) | `SV1-02-discovery.mp4` |
| 3 | SV1 | [`course-preview`](../pages/guest/course-preview.html) | [CoursePreview](../src/features/guest/pages/CoursePreview/) | `SV1-03-course-preview.mp4` |
| 4 | SV1 | [`packet-preview`](../pages/guest/packet-preview.html) | [PacketPreview](../src/features/guest/pages/PacketPreview/) | `SV1-04-packet-preview.mp4` |
| 5 | SV1 | [`shared-note`](../pages/guest/shared-note.html) | [SharedNoteView](../src/features/guest/pages/SharedNoteView/) | `SV1-05-shared-note.mp4` |
| 6 | SV1 | [`topic-feedback`](../pages/guest/topic-feedback.html) | [TopicFeedback](../src/features/guest/pages/TopicFeedback/) | `SV1-06-topic-feedback.mp4` |
| 7 | SV1 | [`login`](../pages/guest/login.html) | [LoginPage](../src/features/guest/pages/LoginPage/) | `SV1-07-login.mp4` |
| 8 | SV1 | [`register`](../pages/guest/register.html) | [RegisterPage](../src/features/guest/pages/RegisterPage/) | `SV1-08-register.mp4` |
| 9 | SV1 | [`student-dashboard`](../pages/student/dashboard.html) | [StudentDashboard](../src/features/student/pages/StudentDashboard/) | `SV1-09-student-dashboard.mp4` |
| 10 | SV1 | [`learning`](../pages/student/learning.html) | [LearningInterface](../src/features/student/pages/LearningInterface/) | `SV1-10-learning.mp4` |
| 11 | SV1 | [`topology-editor`](../pages/student/topology-editor.html) | [TopologyEditor](../src/features/student/pages/TopologyEditor/) | `SV1-11-topology-editor.mp4` |
| 12 | SV1 | [`packet-sim`](../pages/student/packet-sim.html) | [PacketSimulation](../src/features/student/pages/PacketSimulation/) | `SV1-12-packet-sim.mp4` |
| 13 | SV1 | [`network-calc`](../pages/student/network-calc.html) | [NetworkCalculation](../src/features/student/pages/NetworkCalculation/) | `SV1-13-network-calc.mp4` |
| 14 | SV1 | [`protocol-flashcards`](../pages/student/protocol-flashcards.html) | [ProtocolFlashcards](../src/features/student/pages/ProtocolFlashcards/) | `SV1-14-protocol-flashcards.mp4` |
| 15 | SV1 | [`boss-battle`](../pages/student/boss-battle.html) | [BossBattle](../src/features/student/pages/BossBattle/) | `SV1-15-boss-battle.mp4` |
| 16 | SV1 | [`notes`](../pages/student/notes.html) | [NotesHub](../src/features/student/pages/NotesHub/) | `SV1-16-notes.mp4` |
| 17 | SV2 | [`lecturer-dashboard`](../pages/lecturer/dashboard.html) | [LecturerDashboard](../src/features/lecturer/pages/LecturerDashboard/) | `SV2-01-lecturer-dashboard.mp4` |
| 18 | SV2 | [`classrooms`](../pages/lecturer/classrooms.html) | [ClassroomManagement](../src/features/lecturer/pages/ClassroomManagement/) | `SV2-02-classrooms.mp4` |
| 19 | SV2 | [`teacher-grading`](../pages/lecturer/grading.html) | [LecturerGrading](../src/features/lecturer/pages/LecturerGrading/) | `SV2-03-teacher-grading.mp4` |
| 20 | SV2 | [`knowledge`](../pages/lecturer/knowledge.html) | [LecturerKnowledgeManagement](../src/features/lecturer/pages/LecturerKnowledgeManagement/) | `SV2-04-knowledge.mp4` |
| 21 | SV2 | [`teacher-topology-builder`](../pages/lecturer/topology-builder.html) | [LecturerTopologyBuilder](../src/features/lecturer/pages/LecturerTopologyBuilder/) | `SV2-05-teacher-topology-builder.mp4` |
| 22 | SV2 | [`teacher-exercise-build`](../pages/lecturer/exercise-build.html) | [LecturerExerciseBuild](../src/features/lecturer/pages/LecturerExerciseBuild/) | `SV2-06-teacher-exercise-build.mp4` |
| 23 | SV2 | [`proposals`](../pages/lecturer/proposals.html) | [LecturerSharedProposals](../src/features/lecturer/pages/LecturerSharedProposals/) | `SV2-07-proposals.mp4` |
| 24 | SV2 | [`analytics`](../pages/lecturer/analytics.html) | [LearningAnalytics](../src/features/lecturer/pages/LearningAnalytics/) | `SV2-08-analytics.mp4` |
| 25 | SV3 | [`admin-dashboard`](../pages/admin/dashboard.html) | [AdminDashboard](../src/features/admin/pages/AdminDashboard/) | `SV3-01-admin-dashboard.mp4` |
| 26 | SV3 | [`moderation`](../pages/admin/moderation.html) | [ContentModeration](../src/features/admin/pages/ContentModeration/) | `SV3-02-moderation.mp4` |
| 27 | SV3 | [`403`](../pages/shared/403.html) | [ForbiddenPage](../src/features/shared/pages/ForbiddenPage/) | `SV3-03-403.mp4` |
| 28 | SV3 | [`404`](../pages/shared/404.html) | [NotFoundPage](../src/features/shared/pages/NotFoundPage/) | `SV3-04-404.mp4` |

SV1 phụ trách các luồng học, Lab, ghi chú và trải nghiệm khách. SV2 phụ trách học liệu, chấm bài, lớp học, [Mock API](./technical-knowledge/mock-api.md) và review PR. SV3 phụ trách kiểm duyệt, shell, phân quyền, hai trang lỗi, QA và tích hợp. Quản lý tài khoản và cấu hình thiết bị thuộc đề xuất ban đầu, đã ra khỏi danh mục MPA.

---

## 3. Trách nhiệm chéo & Lát cắt dọc (Vertical Slice)

### 3.1. Ba trục trách nhiệm chung của cả nhóm

1. **Hệ thống thiết kế / Điều hướng / Khả năng tiếp cận:** Tuân thủ Cyber Academy Design System, semantic HTML, keyboard navigation và tương phản Light/Dark.
2. **JavaScript / Dữ liệu / Tương tác:** Xử lý sự kiện, DOM/SVG/Canvas, validation biểu mẫu, CRUD qua Mock API (`db.json` + `localStorage` fallback).
3. **Responsive / Tích hợp / Phát hành / Đảm bảo chất lượng:** Kiểm tra đa kích thước màn hình, bao phủ 9 trạng thái UI, kiểm thử trước khi merge.

### 3.2. Lát cắt dọc bắt buộc cho từng thành viên

Mỗi sinh viên phải tự hoàn thành ít nhất một luồng end-to-end theo chuỗi:

```text
Mockup Figma/Canva → HTML → CSS/Responsive → JavaScript → Mock API/Data → Nhánh Git → Commit → Pull Request → Video OBS giảng giải
```

---

## 4. Quy trình Git/GitHub & Bảng công việc (Trello/Jira/Notion)

### 4.1. Quy ước Git/GitHub (Mục 16)

- **Cấu trúc nhánh:** `main` (ổn định / phát hành) ← `dev` (tích hợp) ← `feature/<sv>-<ten-nhiem-vu>`.
- **Luồng thực hiện:** `Task → Branch → Code → Commit → Push → Pull Request → Review → Merge dev → Test → Merge main`.
- **Conventional Commits:** Dùng `feat:`, `fix:`, `style:`, `refactor:`, `docs:` (ví dụ: `feat: add topology editor canvas`, `fix: validate subnet mask input`). Không dùng tên commit chung chung như `update`, `done`, `final`.

### 4.2. Bảng công việc (Mục 17)

- **5 cột trạng thái:** `TỒN ĐỌNG` → `CẦN LÀM` → `ĐANG LÀM` → `CHỜ DUYỆT` → `HOÀN THÀNH`.
- **Thông tin mỗi thẻ task:** Mã task, tên tệp/màn hình, người phụ trách, deadline, tên nhánh, link PR/commit, link video OBS.
- **Nhóm task chuẩn (`TASK-01`..`TASK-08`):** `TASK-01` Mockup Figma/Canva; `TASK-02` HTML theo vai trò; `TASK-03` Responsive CSS; `TASK-04` JS Topology + Packet Sim; `TASK-05` Mock API (`db.json`); `TASK-06` *(tùy chọn)* AI frontend; `TASK-07` Kiểm thử đa trình duyệt; `TASK-08` Video OBS + README.

---

## 5. Chuẩn Video OBS minh chứng & Nghiệm thu cá nhân

### 5.1. Yêu cầu Video OBS (Mục 18)

**Mỗi màn hình thực tế đã duyệt = 1 video OBS giảng giải.** Quy tắc đặt tên:
`SV1-01-screen-name.mp4`, `SV2-01-screen-name.mp4`, `SV3-01-screen-name.mp4`.

Mỗi video bắt buộc có đủ 7 bước:
1. Hiển thị khuôn mặt + giọng sinh viên tự giải thích.
2. Mở mockup Figma/Canva và giải thích lý do thiết kế.
3. Mở đúng tệp HTML/CSS/JS phụ trách.
4. Giải thích layout, logic nghiệp vụ và ý nghĩa từng thành phần UI.
5. **Thực hiện một thay đổi nhỏ tại chỗ** (thêm filter, đổi style, thêm field + validation) và chạy lại chứng minh.
6. Commit thay đổi lên GitHub (nêu rõ task / nhánh / commit).
7. **Làm lại một thao tác trực tiếp** theo yêu cầu (kéo thêm thiết bị vào tô pô, chạy lại mô phỏng gói tin).

### 5.2. Khai báo công cụ AI ([`docs/Usage/ai-usage-report.md`](./Usage/ai-usage-report.md))

Theo mục 21 của đề xuất gốc BTL-23, trước khi nộp bài cả nhóm cần hoàn thiện báo cáo sử dụng AI tại [`docs/Usage/ai-usage-report.md`](./Usage/ai-usage-report.md) ghi rõ công cụ, prompt chính, phần AI sinh, phần tự chỉnh sửa, cách kiểm chứng và ranh giới mock vs thật.

### 5.3. Nguyên tắc phối hợp & Nghiệm thu cá nhân

- Mỗi công việc có một người chịu trách nhiệm chính; không tự ý sửa module của thành viên khác khi chưa trao đổi.
- Mọi thay đổi ở component dùng chung (`src/components/ui/`) hoặc `db.json` phải thống nhất trước khi merge.
- Ưu tiên xử lý lỗi tích hợp trước khi thêm tính năng mới.
- **Nghiệm thu cá nhân:** Mỗi thành viên phải giải thích được mã nguồn của mình, hiểu luồng dữ liệu, có lịch sử commit/PR/video OBS rõ ràng và tự thực hiện được chỉnh sửa nhanh 5–10 phút khi bảo vệ.
