# BẢNG KIỂM KÊ MÀN HÌNH (SCREEN LIST)
## Dự án BTL-23 – NetWiz – Hệ thống hỗ trợ giảng dạy và học tập môn Mạng máy tính

> **Nguyên tắc phạm vi bắt buộc:** *"3 giao diện/vai trò" là ngưỡng tối thiểu chống làm ít, KHÔNG phải mục tiêu.* Nhóm phải xây dựng **toàn bộ màn hình cần thiết** để nghiệp vụ chạy trọn vẹn từ đầu đến cuối (**ĐỘ ĐẦY ĐỦ CỦA NGHIỆP VỤ > SỐ LƯỢNG GIAO DIỆN**).

---

## 1. Quy tắc CRUD & Trạng thái UI bắt buộc

- **Quy tắc CRUD:** `C` = Tạo, `R` = Đọc, `U` = Sửa, `D` = Xóa (với dữ liệu nghiệp vụ thay Xóa cứng bằng **Hủy / Lưu trữ / Vô hiệu hóa / Đóng** khi phù hợp).
- **Bao phủ trạng thái bắt buộc trên mỗi màn hình:** `Đang tải` (Loading), `Rỗng` (Empty), `Thành công` (Success), `Lỗi` (Error), `Vô hiệu hóa` (Disabled), `Đang chờ` (Pending), `Bị từ chối` (Rejected), `Hoàn thành` (Completed), `Đã hủy / Lưu trữ` (Cancelled / Archived) khi phù hợp nghiệp vụ.

---

## 2. Bảng kiểm kê 16 màn hình nền tảng theo đề bài `BTL-23`

Bảng dưới đây đối chiếu chuẩn màn hình theo `NetWiz.md` với phân công thành viên ([`docs/team-assignment.md`](./team-assignment.md)) và mức độ triển khai thực tế trong nguyên mẫu React SPA (`src/features/`).

### 2.1. Vai trò Khách (Guest) — 3 màn hình cơ bản

| # | Tệp đề xuất (`BTL-23`) | Tên màn hình | CRUD / Trạng thái | Chức năng chính | Phụ trách | Video OBS | Ánh xạ SPA hiện tại & Trạng thái |
|---|---|---|---|---|---|---|---|
| 1 | `index.html` | Trang chủ | `R` | Giới thiệu NetWiz, khóa Mạng máy tính, các module tô pô/gói tin/giao thức | SV1 – Nông Tiến Dũng | `SV1-01-index.mp4` | `LandingPage.jsx` (`IMPLEMENTED`) |
| 2 | `visitor-packet-preview.html` | Xem mô phỏng mẫu | `R` | Xem minh họa gói tin qua các lớp TCP/IP & khóa học công khai | SV1 – Nông Tiến Dũng | `SV1-02-visitor-packet-preview.mp4` | `PacketPreview.jsx`, `CourseDiscovery.jsx`, `CoursePreview.jsx` (`IMPLEMENTED`) |
| 3 | `visitor-topic-feedback.html` | Góp ý chủ đề | `C/R` | Đề xuất chủ đề giao thức/tô pô cần bổ sung, xem ghi chú chia sẻ | SV1 – Nông Tiến Dũng | `SV1-03-visitor-topic-feedback.mp4` | `TopicFeedback.jsx`, `SharedNoteView.jsx` (`IMPLEMENTED` — góp ý lưu `localStorage`) |

### 2.2. Vai trò Sinh viên (Student) — 5 màn hình sát môn Mạng máy tính

| # | Tệp đề xuất (`BTL-23`) | Tên màn hình | CRUD / Trạng thái | Chức năng chính | Phụ trách | Video OBS | Ánh xạ SPA hiện tại & Trạng thái |
|---|---|---|---|---|---|---|---|
| 4 | `student-dashboard.html` | Bảng điều khiển SV | `R` | Tiến độ học tập, điểm các module tô pô / gói tin / tính toán, nhiệm vụ | SV1 – Nông Tiến Dũng | `SV1-04-student-dashboard.mp4` | `StudentDashboard.jsx` (`IMPLEMENTED`) |
| 5 | `student-topology-editor.html` | Topology Editor | `C/R/U` — Lưu / Lưu nháp | Vẽ sơ đồ tô pô SVG/Canvas, kéo–thả thiết bị, nối dây, kiểm tra kết nối | SV1 – Nông Tiến Dũng | `SV1-05-student-topology-editor.mp4` | `TopologyEditor.jsx` + `TopologyBoard.jsx` (`IMPLEMENTED` — lưu `localStorage`) |
| 6 | `student-packet-sim.html` | Packet Flow Simulation | `C/R` | Mô phỏng gói tin di chuyển qua các lớp OSI/TCP/IP, điều khiển tiến/lùi | SV1 – Nông Tiến Dũng | `SV1-06-student-packet-sim.mp4` | `PacketSimulation.jsx` + `LearningInterface.jsx` / `NetworkInspector.jsx` (`IMPLEMENTED`) |
| 7 | `student-network-calculation.html` | Bài tập tính toán | `C/R/U` — Nộp | Giải bài subnet, IP, cổng có bảng tính & đáp án giải thích từng bước | SV1 – Nông Tiến Dũng *(SV2 hỗ trợ dữ liệu/đáp án)* | `SV1-07-student-network-calculation.mp4` | `NetworkCalculation.jsx` + `subnetCalculator.js` + `BossBattle.jsx` / `NotesHub.jsx` (`IMPLEMENTED` — lưu `localStorage`) |
| 8 | `student-protocol-flashcards.html` | Thẻ giao thức | `R` | Flashcard số cổng/giao thức (HTTP 80, HTTPS 443, FTP 21, DNS 53...), đố nhanh | SV1 – Nông Tiến Dũng | `SV1-08-student-protocol-flashcards.mp4` | `ProtocolFlashcards.jsx` + `protocolDeck.js` (`IMPLEMENTED`) |

### 2.3. Vai trò Giảng viên (Lecturer) — 5 màn hình sát môn Mạng máy tính

| # | Tệp đề xuất (`BTL-23`) | Tên màn hình | CRUD / Trạng thái | Chức năng chính | Phụ trách | Video OBS | Ánh xạ SPA hiện tại & Trạng thái |
|---|---|---|---|---|---|---|---|
| 9 | `teacher-dashboard.html` | Bảng điều khiển GV | `R` | Tổng quan lớp học, chương, cảnh báo, đề xuất chờ duyệt | SV2 – Nguyễn Phương Đông | `SV2-01-teacher-dashboard.mp4` | `LecturerDashboard.jsx` (`IMPLEMENTED`) |
| 10 | `teacher-topology-builder.html` | Xây tô pô mẫu | `C/R/U` | Dựng sơ đồ tô pô với thiết bị chuẩn cho học liệu mẫu | SV2 – Nguyễn Phương Đông | `SV2-02-teacher-topology-builder.mp4` | `LecturerTopologyBuilder.jsx` + `TopologyBoard.jsx` (`IMPLEMENTED` — lưu `localStorage`) |
| 11 | `teacher-exercise-build.html` | Xây bài tập | `C/R/U/D` — Vô hiệu hóa | Tạo bài giảng, bài tập chia IP/cổng, ngân hàng đề & cấu hình Boss | SV2 – Nguyễn Phương Đông | `SV2-03-teacher-exercise-build.mp4` | `LecturerExerciseBuild.jsx` + `LecturerKnowledgeManagement.jsx` + `LecturerSharedProposals.jsx` (`IMPLEMENTED`) |
| 12 | `teacher-grading.html` | Chấm bài | `R/U` — Đang chờ / Đạt / Chưa đạt | Xem bài nộp sinh viên, chấm điểm, nhận xét luồng gói tin/tô pô | SV2 – Nguyễn Phương Đông | `SV2-04-teacher-grading.mp4` | `LecturerGrading.jsx` + `ClassroomManagement.jsx` (`IMPLEMENTED` — chấm bài lưu `localStorage`) |
| 13 | `teacher-class-analysis.html` | Phân tích lớp | `R` | Báo cáo năng lực theo chương/tô pô/giao thức, tỷ lệ đúng & câu sai | SV2 – Nguyễn Phương Đông | `SV2-05-teacher-class-analysis.mp4` | `LearningAnalytics.jsx` (`IMPLEMENTED`) |

### 2.4. Vai trò Quản trị viên (Admin) — 3 màn hình

| # | Tệp đề xuất (`BTL-23`) | Tên màn hình | CRUD / Trạng thái | Chức năng chính | Phụ trách | Video OBS | Ánh xạ SPA hiện tại & Trạng thái |
|---|---|---|---|---|---|---|---|
| 14 | `admin-dashboard.html` | Bảng điều khiển Admin | `R` | Tổng quan hệ thống NetWiz, người dùng, khóa học, cảnh báo | SV3 – Khuất Quang Huy | `SV3-01-admin-dashboard.mp4` | `AdminDashboard.jsx` (`IMPLEMENTED`) |
| 15 | `admin-user-management.html` | Quản lý người dùng | `C/R/U/D` — Vô hiệu hóa | Quản lý tài khoản SV/GV, phân quyền & kiểm duyệt nội dung | SV3 – Khuất Quang Huy | `SV3-02-admin-user-management.mp4` | `ContentModeration.jsx` (`PARTIAL` — hiện kiểm duyệt học liệu chỉ đọc, chưa có CRUD user riêng) |
| 16 | `admin-device-config.html` | Cấu hình thiết bị mẫu | `C/R/U` | Cấu hình bộ thiết bị chuẩn (PC, Switch, Router, Hub) & chương trình học | SV3 – Khuất Quang Huy | `SV3-03-admin-device-config.mp4` | `DeviceConfiguration.jsx` (`PARTIAL` — đã xem, thêm và sửa mẫu qua Mock API; cấu hình chương trình học chờ tích hợp) |

---

## 3. Đối chiếu 28 màn hình `RoutePage` đã triển khai trong SPA (`src/`)

Ngoài danh sách 16 màn hình theo mẫu HTML của đề tài `BTL-23`, ứng dụng React SPA tại [`src/app/router/PageRouter.jsx`](../src/app/router/PageRouter.jsx) hiện đang vận hành **28 màn hình** kèm kiểm soát quyền RBAC và đồng bộ hash (chi tiết đường dẫn file xem tại [`docs/requirements/screen-inventory.md`](./requirements/screen-inventory.md)):

- **Guest (8):** `landing`, `discovery`, `course-preview`, `shared-note`, `packet-preview`, `topic-feedback`, `login`, `register`
- **Student (8):** `student-dashboard`, `learning`, `topology-editor`, `packet-sim`, `network-calc`, `protocol-flashcards`, `boss-battle`, `notes`
- **Lecturer (8):** `lecturer-dashboard`, `classrooms`, `teacher-grading`, `knowledge`, `teacher-topology-builder`, `teacher-exercise-build`, `proposals`, `analytics`
- **Admin (2):** `admin-dashboard`, `moderation`
- **Error (2):** `403` (`ForbiddenPage`), `404` (`NotFoundPage`)

---

## 4. Màn hình dùng chung (Shared Screens)

Theo mục 7 của `NetWiz.md`, các màn hình dùng chung cần xem xét bao gồm:

| Tệp | Mục đích | Trạng thái hiện tại |
|---|---|---|
| `index.html` | Trang vào ứng dụng & landing | `IMPLEMENTED` ([`index.html`](../index.html) + `LandingPage.jsx`) |
| `login.html` | Đăng nhập tài khoản | `IMPLEMENTED` dạng page riêng thay Modal ([`LoginPage.jsx`](../src/features/guest/pages/LoginPage/LoginPage.jsx)) |
| `register.html` | Đăng ký tài khoản sinh viên | `IMPLEMENTED` dạng page riêng thay Modal ([`RegisterPage.jsx`](../src/features/guest/pages/RegisterPage/RegisterPage.jsx)) |
| `forgot-password.html` | Khôi phục mật khẩu | `PLANNED` |
| `profile.html` | Hồ sơ người dùng & Hero | `PARTIAL` (hiển thị thông tin trong Dashboard / Header) |
| `settings.html` | Cài đặt giao diện & hệ thống | `PARTIAL` (đã có chuyển Light/Dark + Calm Mode trên Header) |
| `notifications.html` | Thông báo / Cảnh báo | `PARTIAL` (hiển thị cảnh báo Admin ở `LecturerDashboard`) |
| `403.html` / `404.html` | Trang không đủ quyền / không tìm thấy | `IMPLEMENTED` ([`ForbiddenPage.jsx`](../src/app/router/ForbiddenPage/ForbiddenPage.jsx), [`NotFoundPage.jsx`](../src/app/router/NotFoundPage/NotFoundPage.jsx) kèm RBAC trong `PageRouter.jsx`) |

---

## 5. Định nghĩa hoàn thành mỗi màn hình (Definition of Done)

Mỗi màn hình được duyệt khi đáp ứng đầy đủ 11 tiêu chí:

- [ ] Bản mô phỏng Figma/Canva (bao gồm desktop, responsive và luồng Topology/Packet Sim)
- [ ] HTML / JSX ngữ nghĩa
- [ ] CSS hoàn chỉnh + Responsive
- [ ] Tương tác JavaScript / TypeScript có ý nghĩa (không dùng nút giả)
- [ ] Kiểm tra hợp lệ biểu mẫu (Form Validation)
- [ ] Dữ liệu Mock API (`db.json` / JSON Server) + fallback an toàn
- [ ] Bao phủ trạng thái rỗng, đang tải, lỗi khi hợp lý
- [ ] Khả năng tiếp cận cơ bản (keyboard navigation, contrast, nhãn rõ ràng)
- [ ] Pull Request đã review và merge vào nhánh `dev`
- [ ] Video OBS giảng giải + chứng minh khả năng "làm lại được" (kèm sửa nhanh 5–10 phút nếu giảng viên yêu cầu khi bảo vệ)
- [ ] Cập nhật `README.md` và bảng kiểm kê màn hình này
