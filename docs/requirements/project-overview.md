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
| **Quản trị viên (Admin)** | Giám sát tổng quan nền tảng và kiểm duyệt nội dung (gửi cảnh báo, khóa/mở khóa học liệu) mà không can thiệp sửa trực tiếp kiến thức. |

---

## 3. Các module & Luồng hoạt động chính (`IMPLEMENTED` dưới dạng Frontend Demo)

[Danh mục MPA](../screen-list.md) liệt kê **28 trang** theo [bảng route](../../src/mpa/routes.js). Tám trang Guest và hai trang lỗi cho phép truy cập công khai.

1. **Khu vực Guest (8):**
   - `landing` (Landing Page giới thiệu nền tảng & lối vào nhanh mô phỏng / góp ý)
   - `discovery` (Tìm kiếm & lọc khóa học công khai)
   - `course-preview` (Xem thông tin khóa học, danh sách chương, giảng viên phụ trách)
   - `shared-note` (Xem ghi chú công khai qua đường dẫn `pages/guest/shared-note.html?noteId=note-pub-osi`)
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
   - `boss-battle` (Đấu trường Boss: dùng vật phẩm, giải thích sau mỗi câu, khi tái đấu ưu tiên đổi câu đúng cùng `knowledgeObjective` và giữ câu sai)
   - `notes` (3 tab: Chapter Notes, Global Notes, Wrong Answers kèm luyện tập khắc phục câu sai)
3. **Khu vực Lecturer (8):**
   - `lecturer-dashboard` (Tổng quan lớp học, cảnh báo Admin & 6 lối vào workspace chính)
   - `classrooms` (Tạo/sửa lớp học, sao chép mã tham gia, ghi danh bằng tên và mã sinh viên, xem tiến độ)
   - `teacher-grading` (Chấm bài sinh viên, điểm từ 0 tới `maxScore` (30 với bài mẫu), nhận xét, lưu `localStorage`)
   - `knowledge` (`LecturerKnowledgeManagement`: chọn chương, biên soạn và sắp xếp bài học, xem câu hỏi)
   - `teacher-topology-builder` (Xây tô pô mẫu & thư viện mẫu lưu `localStorage`)
   - `teacher-exercise-build` (Soạn và xem trước câu hỏi, quản lý trạng thái và cấu hình Boss)
   - `proposals` (`LecturerSharedProposals`: biểu quyết đồng thuận 100% kèm hộp thoại đối chiếu trước/sau)
   - `analytics` (Điểm trung bình, tỷ lệ hoàn thành chương, kết quả Boss, kiến thức sinh viên hay sai — ẩn ghi chú cá nhân SV)
4. **Khu vực Admin (2):**
   - `admin-dashboard` (Thống kê tài khoản, khóa, chương, bài học, cảnh báo, khóa bài và năm sự kiện gần nhất)
   - `moderation` (Đọc nội dung, cảnh báo, khóa và khôi phục bài học)
5. **Trang lỗi hệ thống (2):**
   - `403` (`ForbiddenPage` — chặn khi sai vai trò RBAC)
   - `404` (`NotFoundPage` — hiển thị khi bộ điều hướng nhận ID lạ)

---

## 4. Hiện trạng Triển khai vs Định hướng Tương lai

| Hạng mục | Trạng thái hiện tại | Chi tiết xác minh |
|---|---|---|
| **Ứng dụng tại gốc** | `IMPLEMENTED` | 28 trang HTML dùng CSS thuần, JavaScript ES Modules và Vite. [Kiến trúc](../architecture.md) |
| **Mock API (JSON Server + `db.json`)** | `IMPLEMENTED` | Phục vụ dữ liệu tập trung qua REST endpoints (`/courses`, `/questions`, `/notes`, `/classrooms`, `/proposals`, `/moderationLogs`, `/hero`, `/meta`, v.v.) qua `src/services/api/`. [Phạm vi ghi và dữ liệu cục bộ](../technical-knowledge/mock-api.md). |
| **Backend Server, PostgreSQL & Production Auth** | `PLANNED` (Ngoài phạm vi CSE122 hiện tại) | Không triển khai trong giai đoạn Frontend Prototype hiện tại. |
| **Kiểm thử tự động** | Một phần | Đã có test Node và script trình duyệt riêng. Xem [cách chạy và phụ thuộc](../quality/test-plan.md). |
