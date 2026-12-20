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

## 2. Phân công màn hình & công việc chi tiết

### 2.1. Nông Tiến Dũng (Guest & Student)

| # | Màn hình (`BTL-23`) | Module SPA tương ứng (`src/`) | CRUD | Nội dung & Trách nhiệm chính | Nhánh Git gợi ý | Video OBS |
|---|---|---|---|---|---|---|
| 1 | `index.html` – Trang chủ | `LandingPage.jsx` | `R` | Giới thiệu NetWiz, bản đồ 5 chương, điểm nhấn môn Mạng máy tính | `feature/sv1-guest-landing` | `SV1-01-index.mp4` |
| 2 | `visitor-packet-preview.html` | `PacketPreview.jsx`, `CourseDiscovery.jsx`, `CoursePreview.jsx` | `R` | Khám phá khóa học công khai, xem mô phỏng gói tin mẫu | `feature/sv1-visitor-preview` | `SV1-02-visitor-packet-preview.mp4` |
| 3 | `visitor-topic-feedback.html` | `TopicFeedback.jsx`, `SharedNoteView.jsx` | `C/R` | Đọc ghi chú công khai, gửi góp ý chủ đề cần bổ sung | `feature/sv1-visitor-feedback` | `SV1-03-visitor-topic-feedback.mp4` |
| 4 | `student-dashboard.html` | `StudentDashboard.jsx` | `R` | Tiến độ học tập, 4 phòng Lab, Hero `Aegis-01`, câu sai & túi đồ | `feature/sv1-student-dashboard` | `SV1-04-student-dashboard.mp4` |
| 5 | `student-topology-editor.html` | `TopologyEditor.jsx` + `TopologyBoard.jsx` | `C/R/U` | Kéo–thả thiết bị (PC, Switch, Router, Hub), nối dây SVG/Canvas, kiểm tra lỗi IP/kết nối | `feature/sv1-topology-editor` | `SV1-05-student-topology-editor.mp4` |
| 6 | `student-packet-sim.html` | `PacketSimulation.jsx`, `LearningInterface.jsx`, `NetworkInspector.jsx` | `C/R` | Diễn hoạt luồng gói tin qua các lớp OSI/TCP/IP, điều khiển tiến/lùi | `feature/sv1-packet-sim` | `SV1-06-student-packet-sim.mp4` |
| 7 | `student-network-calculation.html` | `NetworkCalculation.jsx`, `BossBattle.jsx`, `NotesHub.jsx` | `C/R/U` | Luyện tính subnet, IP, cổng, đối chiếu đáp án giải thích từng bước | `feature/sv1-network-calc` | `SV1-07-student-network-calculation.mp4` |
| 8 | `student-protocol-flashcards.html` | `ProtocolFlashcards.jsx` + `protocolDeck.js` | `R` | Flashcard số cổng/giao thức và trắc nghiệm nhanh | `feature/sv1-flashcards` | `SV1-08-student-protocol-flashcards.mp4` |

### 2.2. Nguyễn Phương Đông (Lecturer & Mock API)

| # | Màn hình (`BTL-23`) | Module SPA tương ứng (`src/`) | CRUD | Nội dung & Trách nhiệm chính | Nhánh Git gợi ý | Video OBS |
|---|---|---|---|---|---|---|
| 1 | `teacher-dashboard.html` | `LecturerDashboard.jsx` | `R` | Tổng quan lớp học, 6 workspace, cảnh báo Admin, đề xuất chờ duyệt | `feature/sv2-teacher-dashboard` | `SV2-01-teacher-dashboard.mp4` |
| 2 | `teacher-topology-builder.html` | `LecturerTopologyBuilder.jsx` | `C/R/U` | Xây dựng sơ đồ tô pô mẫu chuẩn để gắn vào bài giảng/bài tập | `feature/sv2-topology-builder` | `SV2-02-teacher-topology-builder.mp4` |
| 3 | `teacher-exercise-build.html` | `LecturerExerciseBuild.jsx`, `LecturerKnowledgeManagement.jsx`, `LecturerSharedProposals.jsx` | `C/R/U/D` | Soạn khóa học, chương, bài học (kéo thả), bài tập, ngân hàng đề, Boss & đồng thuận 100% | `feature/sv2-exercise-build` | `SV2-03-teacher-exercise-build.mp4` |
| 4 | `teacher-grading.html` | `LecturerGrading.jsx`, `ClassroomManagement.jsx` | `R/U` | Xem bài nộp sinh viên, chấm điểm, cập nhật trạng thái Đạt/Chưa đạt & phản hồi | `feature/sv2-teacher-grading` | `SV2-04-teacher-grading.mp4` |
| 5 | `teacher-class-analysis.html` | `LearningAnalytics.jsx` | `R` | Thống kê tỷ lệ đúng, hoàn thành chương, chủ đề sinh viên hay sai | `feature/sv2-class-analysis` | `SV2-05-teacher-class-analysis.mp4` |

**Trách nhiệm kỹ thuật chéo của Nguyễn Phương Đông:** Chuẩn hóa cấu trúc [`db.json`](../db.json), tầng [`src/services/api/`](../src/services/api/index.js), dữ liệu bài tập/câu hỏi và Review Pull Request cho các thành viên.

### 2.3. Khuất Quang Huy (Admin & System Integration)

| # | Màn hình (`BTL-23`) | Module SPA tương ứng (`src/`) | CRUD | Nội dung & Trách nhiệm chính | Nhánh Git gợi ý | Video OBS |
|---|---|---|---|---|---|---|
| 1 | `admin-dashboard.html` | `AdminDashboard.jsx` | `R` | Giám sát tổng quan người dùng, khóa học, lớp học, cảnh báo & nhật ký | `feature/sv3-admin-dashboard` | `SV3-01-admin-dashboard.mp4` |
| 2 | `admin-user-management.html` | `ContentModeration.jsx` (+ CRUD user) | `C/R/U/D` | Quản lý tài khoản SV/GV, phân quyền, kiểm duyệt chỉ đọc & khóa/mở khóa học liệu | `feature/sv3-admin-users` | `SV3-02-admin-user-management.mp4` |
| 3 | `admin-device-config.html` | *(Planned)* | `C/R/U` | Cấu hình bộ thiết bị chuẩn (PC, Switch, Router, Hub) & danh mục chương trình | `feature/sv3-device-config` | `SV3-03-admin-device-config.mp4` |
| 4 | Tích hợp & Điều hướng | `App.jsx`, `PageRouter.jsx`, `ForbiddenPage.jsx`, `NotFoundPage.jsx`, `AcademyShell.jsx`, `ui/*` | — | Hợp nhất layout, điều hướng nhóm 4 vai trò, RBAC `403`/`404`, Light/Dark + Calm Mode & QA | `feature/sv3-integration-qa` | *(Tích hợp cùng các video Admin)* |

---

## 3. Trách nhiệm chéo & Lát cắt dọc (Vertical Slice)

### 3.1. Ba trục trách nhiệm chung của cả nhóm

1. **Hệ thống thiết kế / Điều hướng / Khả năng tiếp cận:** Tuân thủ Cyber Academy Design System, semantic HTML/JSX, keyboard navigation và tương phản Light/Dark.
2. **JavaScript / Dữ liệu / Tương tác:** Xử lý sự kiện, DOM/SVG/Canvas, validation biểu mẫu, CRUD qua Mock API (`db.json` + `localStorage` fallback).
3. **Responsive / Tích hợp / Phát hành / Đảm bảo chất lượng:** Kiểm tra đa kích thước màn hình, bao phủ 9 trạng thái UI, kiểm thử trước khi merge.

### 3.2. Lát cắt dọc bắt buộc cho từng thành viên

Mỗi sinh viên phải tự hoàn thành ít nhất một luồng end-to-end theo chuỗi:

```text
Mockup Figma/Canva → HTML/JSX → CSS/Responsive → JavaScript/TypeScript → Mock API/Data → Nhánh Git → Commit → Pull Request → Video OBS giảng giải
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
- **Nhóm task chuẩn (`TASK-01`..`TASK-08`):** `TASK-01` Mockup Figma/Canva; `TASK-02` HTML/JSX theo vai trò; `TASK-03` Responsive CSS; `TASK-04` JS Topology + Packet Sim; `TASK-05` Mock API (`db.json`); `TASK-06` *(tùy chọn)* AI frontend; `TASK-07` Kiểm thử đa trình duyệt; `TASK-08` Video OBS + README.

---

## 5. Chuẩn Video OBS minh chứng & Nghiệm thu cá nhân

### 5.1. Yêu cầu Video OBS (Mục 18)

**Mỗi màn hình thực tế đã duyệt = 1 video OBS giảng giải.** Quy tắc đặt tên:
`SV1-01-screen-name.mp4`, `SV2-01-screen-name.mp4`, `SV3-01-screen-name.mp4`.

Mỗi video bắt buộc có đủ 7 bước:
1. Hiển thị khuôn mặt + giọng sinh viên tự giải thích.
2. Mở mockup Figma/Canva và giải thích lý do thiết kế.
3. Mở đúng tệp HTML/TSX/CSS/JS phụ trách.
4. Giải thích layout, logic nghiệp vụ và ý nghĩa từng thành phần UI.
5. **Thực hiện một thay đổi nhỏ tại chỗ** (thêm filter, đổi style, thêm field + validation) và chạy lại chứng minh.
6. Commit thay đổi lên GitHub (nêu rõ task / nhánh / commit).
7. **Làm lại một thao tác trực tiếp** theo yêu cầu (kéo thêm thiết bị vào tô pô, chạy lại mô phỏng gói tin).

### 5.2. Khai báo công cụ AI ([`docs/Usage/ai-usage-report.md`](./Usage/ai-usage-report.md))

Theo mục 21 của `NetWiz.md`, trước khi nộp bài cả nhóm cần hoàn thiện báo cáo sử dụng AI tại [`docs/Usage/ai-usage-report.md`](./Usage/ai-usage-report.md) ghi rõ công cụ, prompt chính, phần AI sinh, phần tự chỉnh sửa, cách kiểm chứng và ranh giới mock vs thật.

### 5.3. Nguyên tắc phối hợp & Nghiệm thu cá nhân

- Mỗi công việc có một người chịu trách nhiệm chính; không tự ý sửa module của thành viên khác khi chưa trao đổi.
- Mọi thay đổi ở component dùng chung (`src/components/ui/`) hoặc `db.json` phải thống nhất trước khi merge.
- Ưu tiên xử lý lỗi tích hợp trước khi thêm tính năng mới.
- **Nghiệm thu cá nhân:** Mỗi thành viên phải giải thích được mã nguồn của mình, hiểu luồng dữ liệu, có lịch sử commit/PR/video OBS rõ ràng và tự thực hiện được chỉnh sửa nhanh 5–10 phút khi bảo vệ.
