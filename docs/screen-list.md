# BẢNG PHÂN CÔNG CÔNG VIỆC
## Dự án NetWiz – Hệ thống hỗ trợ giảng dạy và học tập môn Mạng máy tính

### 1. Thành viên nhóm

| STT | Họ và tên | Mã SV | Vai trò |
|---|---|---|---|
| 1 | Nông Tiến Dũng | SV1 | Guest & Student |
| 2 | Nguyễn Phương Đông | SV2 | Lecturer |
| 3 | Khuất Quang Huy | SV3 | Admin & Integration |

---

### 2. Phân công công việc chính

#### SV1 – Nông Tiến Dũng

**Phụ trách: Guest và Student**

| STT | Công việc | Nội dung |
|---|---|---|
| 1 | Guest – Trang chủ | Giới thiệu NetWiz và khóa học |
| 2 | Guest – Packet Preview | Xem mô phỏng luồng gói tin mẫu |
| 3 | Guest – Topic Feedback | Gửi góp ý chủ đề |
| 4 | Student Dashboard | Hiển thị thông tin và tiến độ học tập |
| 5 | Topology Editor | Kéo thả thiết bị, nối dây và tạo sơ đồ mạng |
| 6 | Packet Flow Simulation | Mô phỏng quá trình truyền gói tin qua các lớp |
| 7 | Network Calculation | Giao diện luyện tính subnet, IP và cổng |
| 8 | Protocol Flashcards | Flashcard và trắc nghiệm giao thức |

**Trách nhiệm phối hợp:**
- Phát triển Topology Editor và Packet Flow Simulation.
- Hỗ trợ xây dựng giao diện dùng chung.
- Phối hợp kiểm tra Responsive.
- Phối hợp tích hợp dữ liệu và JavaScript.

#### SV2 – Nguyễn Phương Đông

**Phụ trách: Lecturer**

| STT | Công việc | Nội dung |
|---|---|---|
| 1 | Lecturer Dashboard | Tổng quan lớp học và hoạt động |
| 2 | Topology Builder | Xây dựng sơ đồ tô pô mẫu |
| 3 | Exercise Builder | Tạo và quản lý bài tập |
| 4 | Grading | Chấm bài, cập nhật điểm và phản hồi |
| 5 | Class Analysis | Phân tích năng lực và kết quả sinh viên |

**Trách nhiệm phối hợp:**
- Xây dựng tô pô mẫu.
- Phát triển chức năng tạo bài tập và chấm điểm.
- Phối hợp xử lý JavaScript và dữ liệu Mock API.
- Review Pull Request của các thành viên.
- Đảm bảo dữ liệu bài tập và bài nộp thống nhất.

#### SV3 – Khuất Quang Huy

**Phụ trách: Admin và tích hợp hệ thống**

| STT | Công việc | Nội dung |
|---|---|---|
| 1 | Admin Dashboard | Quản trị tổng quan hệ thống |
| 2 | User Management | Quản lý tài khoản và phân quyền |
| 3 | Device Configuration | Quản lý thiết bị mạng mẫu và cấu hình |
| 4 | System Integration | Tích hợp các module của toàn dự án |
| 5 | Navigation | Điều hướng giữa các vai trò và màn hình |
| 6 | Dashboard Integration | Đảm bảo Dashboard hoạt động thống nhất |
| 7 | Quality Assurance | Kiểm tra tính nhất quán và chất lượng |
| 8 | Release Management | Chuẩn bị và kiểm tra bản phát hành |

**Trách nhiệm phối hợp:**
- Hỗ trợ SVG/Canvas cho Topology Editor.
- Đảm bảo các trạng thái giao diện được bao phủ.
- Kiểm tra tính nhất quán giữa các module.
- Phối hợp Responsive, tích hợp và phát hành.

---

### 3. Trách nhiệm chung của cả nhóm

| STT | Công việc | Yêu cầu |
|---|---|---|
| 1 | UI/UX | Tuân thủ Design System và thiết kế đã thống nhất |
| 2 | HTML | Sử dụng HTML ngữ nghĩa |
| 3 | CSS | Xây dựng giao diện và Responsive |
| 4 | JavaScript | Xử lý sự kiện, DOM, Validation và CRUD |
| 5 | Mock API | Phối hợp sử dụng dữ liệu và API thống nhất |
| 6 | Git/GitHub | Tạo branch, commit, push và Pull Request |
| 7 | Testing | Kiểm tra chức năng và sửa lỗi |
| 8 | Documentation | Cập nhật README và tài liệu liên quan |
| 9 | OBS | Quay video giải thích từng giao diện phụ trách |
| 10 | Presentation | Hiểu và có khả năng làm lại phần việc của mình |

### 4. Quy trình làm việc

1. Nhận nhiệm vụ và xác định phạm vi.
2. Thiết kế Mockup trên Figma/Canva.
3. Tạo branch riêng.
4. Triển khai HTML/JSX, CSS và JavaScript/TypeScript.
5. Kết nối Mock API và dữ liệu.
6. Kiểm tra Responsive và chức năng.
7. Commit và Push lên GitHub.
8. Tạo Pull Request.
9. Review và chỉnh sửa.
10. Merge vào nhánh `dev`.
11. Kiểm thử tích hợp.
12. Hoàn thiện video OBS và tài liệu.

### 5. Yêu cầu nghiệm thu cá nhân

Mỗi thành viên phải:
- Hoàn thành các màn hình được giao.
- Đảm bảo giao diện có thể tương tác.
- Giải thích được HTML, CSS và JavaScript/TypeScript của phần mình.
- Hiểu cách dữ liệu hoạt động.
- Thực hiện được một thay đổi nhỏ trực tiếp khi được yêu cầu.
- Có video OBS minh chứng.
- Có lịch sử commit và Pull Request tương ứng.

### 6. Nguyên tắc phối hợp

- Mỗi công việc có một người chịu trách nhiệm chính.
- Không tự ý chỉnh sửa module của thành viên khác khi chưa trao đổi.
- Những component và dữ liệu dùng chung phải được thống nhất trước.
- Thay đổi ảnh hưởng đến nhiều module cần được thông báo.
- Các Pull Request cần được review trước khi merge.
- Ưu tiên xử lý lỗi tích hợp trước khi phát triển thêm tính năng mới.

**Mục tiêu:** Cả ba thành viên đều phải hiểu sản phẩm ở mức tổng thể, đồng thời chịu trách nhiệm và giải thích được phần việc cá nhân.