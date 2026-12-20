# Tổng quan Sản phẩm (Product Overview)

## 1. NetWiz là gì? (`CONFIRMED`)

**NetWiz (Project: Superhero)** là nền tảng hỗ trợ giảng dạy và học tập môn **Mạng máy tính (Computer Networking)**, kết hợp hệ thống quản lý học liệu, lớp học và kiến thức theo chương với **Gamification**.

- **Chủ đề cốt lõi:** Người học vào vai một anh hùng (`Aegis-01`) thực hiện nhiệm vụ bảo vệ thế giới mạng thông qua việc học kiến thức, giải quyết thử thách giữa chương và chiến đấu với các Boss đại diện cho từng chương học.
- **Nguyên tắc sư phạm:** Đây là nền tảng giáo dục, **không phải trò chơi thuần túy**. Game hóa đóng vai trò hỗ trợ động lực học tập; mọi trận đánh Boss đều gắn với mục tiêu kiến thức và bắt buộc có lời giải thích đáp án.

---

## 2. Mục tiêu sản phẩm & Đối tượng sử dụng (`CONFIRMED`)

| Đối tượng | Mục tiêu sử dụng chính |
|---|---|
| **Khách (Guest)** | Tìm hiểu nền tảng, khám phá các khóa học công khai, xem cấu trúc chương, mô phỏng gói tin mẫu (`PacketPreview`), gửi góp ý chủ đề (`TopicFeedback`), đọc ghi chú công khai và đăng nhập/đăng ký (`LoginPage` / `RegisterPage`). |
| **Sinh viên (Student)** | Theo dõi tiến độ học tập, học bài theo chương, thực hành 4 phòng Lab (`TopologyEditor`, `PacketSimulation`, `NetworkCalculation`, `ProtocolFlashcards`), làm nhiệm vụ tương tác nhận vật phẩm, chiến đấu với Boss, ôn lại câu hỏi sai và quản lý ghi chú cá nhân. |
| **Giảng viên (Lecturer)** | Tạo và quản lý lớp học, chấm bài (`LecturerGrading`), biên soạn cấu trúc khóa học/bài học có kéo thả (`LecturerKnowledgeManagement`), dựng tô pô mẫu (`LecturerTopologyBuilder`), xây bài tập (`LecturerExerciseBuild`), biểu quyết đồng thuận kèm đối chiếu (`LecturerSharedProposals`) và theo dõi thống kê học tập. |
| **Quản trị viên (Admin)** | Giám sát tổng quan nền tảng và kiểm duyệt nội dung (gửi cảnh báo, nhắc nhở, khóa/mở khóa học liệu) mà không can thiệp sửa trực tiếp kiến thức. |

---

## 3. Các module & Luồng hoạt động chính (`IMPLEMENTED` dưới dạng Frontend Demo)

Dựa trên đặc tả [`docs/Usage/Prompts/Prompt UI.md`](../Usage/Prompts/Prompt%20UI.md) và mã nguồn tại [`src/`](../../src/app/App.jsx), nền tảng gồm 4 khu vực vai trò + 2 trang lỗi hệ thống tương ứng **28 màn hình** (`RoutePage` tại [`PageRouter.jsx`](../../src/app/router/PageRouter.jsx)):

1. **Khu vực Guest (8):**
   - `landing` (Landing Page giới thiệu nền tảng & lối vào nhanh mô phỏng / góp ý)
   - `discovery` (Tìm kiếm & lọc khóa học công khai)
   - `course-preview` (Xem thông tin khóa học, danh sách chương, giảng viên phụ trách)
   - `shared-note` (Xem ghi chú công khai qua đường dẫn `#/shared-note/:noteId`)
   - `packet-preview` (Xem mô phỏng luồng gói tin mẫu cho Khách)
   - `topic-feedback` (Góp ý & đề xuất chủ đề mạng máy tính, lưu `localStorage`)
   - `login` / `register` (Trang đăng nhập và đăng ký tài khoản riêng thay `LoginModal`)
2. **Khu vực Student (8):**
   - `student-dashboard` (Tổng quan khóa học, tiến độ, 4 thẻ Phòng thực hành, lịch sử, câu sai, túi đồ Hero, lối tắt Global Notes)
   - `learning` (Giao diện học tập: danh sách chương/bài học, nội dung kiến thức, thanh tiến độ, nhiệm vụ tương tác, ghi chú nhanh & `NetworkInspector` 5 mô hình)
   - `topology-editor` (Vẽ & kiểm tra sơ đồ tô pô bằng `TopologyBoard`, lưu `localStorage`)
   - `packet-sim` (Mô phỏng luồng gói tin nâng cao, tạo kịch bản tùy chỉnh, lưu `localStorage`)
   - `network-calc` (Bài tập tính toán CIDR & máy tính Subnet trực quan 32-bit, lưu `localStorage`)
   - `protocol-flashcards` (Flashcard 18 giao thức/cổng & đố nhanh, lưu `localStorage`)
   - `boss-battle` (Đấu trường Boss: dùng vật phẩm, giải thích sau mỗi câu, tái đấu đổi câu đúng cùng `knowledgeObjective` và giữ câu sai)
   - `notes` (3 tab: Chapter Notes, Global Notes, Wrong Answers kèm luyện tập khắc phục câu sai)
3. **Khu vực Lecturer (8):**
   - `lecturer-dashboard` (Tổng quan lớp học, cảnh báo Admin & 6 lối vào workspace chính)
   - `classrooms` (Tạo/sửa lớp học, thêm sinh viên bằng `joinCode`, xem chi tiết tiến độ sinh viên)
   - `teacher-grading` (Chấm bài sinh viên, điểm `0..30`, nhận xét, lưu `localStorage`)
   - `knowledge` (`LecturerKnowledgeManagement`: kéo thả sắp xếp bài học, khóa học/chương, ngân hàng câu hỏi & Boss)
   - `teacher-topology-builder` (Xây tô pô mẫu & thư viện mẫu lưu `localStorage`)
   - `teacher-exercise-build` (Xây bài tập, validation, xem trước bằng `Modal`, lưu `localStorage`)
   - `proposals` (`LecturerSharedProposals`: biểu quyết đồng thuận 100% kèm hộp thoại đối chiếu trước/sau)
   - `analytics` (Tỷ lệ đúng, hoàn thành chương, kết quả Boss, kiến thức sinh viên hay sai — ẩn ghi chú cá nhân SV)
4. **Khu vực Admin (2):**
   - `admin-dashboard` (Tổng quan người dùng, khóa học, lớp học, nội dung bị cảnh báo, nhật ký gần đây)
   - `moderation` (Xem chỉ đọc nội dung & lịch sử phiên bản, gửi cảnh báo/nhắc nhở, khóa/mở khóa bài học, xem lịch sử xử lý)
5. **Trang lỗi hệ thống (2):**
   - `403` (`ForbiddenPage` — chặn khi sai vai trò RBAC)
   - `404` (`NotFoundPage` — hiển thị khi đường dẫn/route không tồn tại)

---

## 4. Hiện trạng Triển khai vs Định hướng Tương lai

| Hạng mục | Trạng thái hiện tại | Chi tiết xác minh |
|---|---|---|
| **Ứng dụng Frontend chính tại Root (`src/`) + `Design/Style/`** | `IMPLEMENTED` (CSE122 Prototype) | Chạy đầy đủ **28 màn hình** cho 4 vai trò + `403`/`404` bằng React + Pure JavaScript + Pure CSS / CSS Modules + Vite; kết nối Mock API (`db.json` + JSON Server) và fallback `localStorage`. |
| **Mock API (JSON Server + `db.json`)** | `IMPLEMENTED` | Phục vụ dữ liệu tập trung qua REST endpoints (`/courses`, `/questions`, `/notes`, `/classrooms`, `/proposals`, `/moderationLogs`, `/hero`, `/meta`, v.v.) qua `src/services/api/`. *(Dữ liệu tạo mới ở các trang BTL-23 mới hiện lưu tạm ở `localStorage`.)* |
| **Backend Server, PostgreSQL & Production Auth** | `PLANNED` (Ngoài phạm vi CSE122 hiện tại) | Không triển khai trong giai đoạn Frontend Prototype hiện tại. |
| **Kiểm thử tự động (Unit / E2E Tests)** | `PLANNED` (Not Implemented) | Chưa cấu hình Vitest/Jest/Playwright suite trong `package.json`; hiện kiểm chứng qua `npm.cmd run build`, audit tĩnh, kiểm tra CRUD JSON Server và kiểm thử trình duyệt headless theo phiên. |
