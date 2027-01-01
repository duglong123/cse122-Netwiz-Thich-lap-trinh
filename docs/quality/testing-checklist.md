# Checklist Kiểm thử (Testing Checklist)

> Chỉ đánh dấu `[x]` khi thực sự đã chạy kiểm tra sau lần chỉnh sửa gần nhất.

## A. Build, Quy tắc tĩnh & Tài nguyên
- [ ] Quét tĩnh: `0` `#hex` ngoài `tokens.css`, `0` `color-mix(`, `0` cú pháp TS, `0` Tailwind, `0` import chéo feature.
- [ ] `npm.cmd run build` tạo thư mục `dist/` sạch sẽ không lỗi.
- [ ] Tải trực tiếp ảnh tĩnh trong `public/images/` (`hero-sentinel.jpg`, `boss-1.jpg`..`boss-5.jpg`) trả về HTTP `200`.

## B. Mock API (JSON Server)
- [ ] `npm.cmd run mock-api` chạy thành công trên `http://localhost:3000`.
- [ ] `GET /courses`, `GET /notes`, `GET /hero`, `GET /meta` trả về đúng JSON.
- [ ] `POST`, `PATCH`, `PUT`, `DELETE` trên `/notes` cập nhật đúng vào `db.json` và khôi phục sạch sau test.
- [ ] Khi tắt JSON Server, ứng dụng chuyển về trạng thái `API: Offline (Local)` ở footer mà không crash.

## C. Hồi quy 30 màn hình, RBAC & Workbench
- [ ] **Guest (8):** `LandingPage`, `CourseDiscovery`, `CoursePreview`, `PacketPreview`, `TopicFeedback` (validation + lưu `localStorage`), `SharedNoteView` (từ chối ghi chú `private`), `LoginPage`, `RegisterPage`.
- [ ] **Student (8):** `StudentDashboard` (4 thẻ Phòng thực hành), `LearningInterface` + Network Lab, `TopologyEditor`, `PacketSimulation`, `NetworkCalculation`, `ProtocolFlashcards`, `BossBattle` (giải thích, thua 0 HP, Rematch đổi câu đúng cùng `knowledgeObjective` và giữ câu sai), `NotesHub`.
- [ ] **Lecturer (8):** `LecturerDashboard` (6 workspace), `ClassroomManagement`, `LecturerGrading` (điểm `0..30`, bắt buộc nhận xét khi `Chưa đạt`), `LecturerKnowledgeManagement` (kéo thả `SortableList`, sửa bài `published` tạo `ChangeProposal`), `LecturerTopologyBuilder`, `LecturerExerciseBuild` (xem trước bằng `Modal`), `LecturerSharedProposals` (đối chiếu + 100% đồng thuận), `LearningAnalytics` (ẩn ghi chú SV).
- [ ] **Admin (4):** `UserManagement`, `DeviceConfiguration`, `AdminDashboard`, `ContentModeration` (chỉ đọc, cảnh báo/nhắc nhở, khóa/mở khóa bảo toàn `versionHistory`).
- [ ] **RBAC & Lỗi (`403`/`404`):** Sai vai trò hiện `ForbiddenPage`, route lạ hiện `NotFoundPage`, mở trực tiếp đường dẫn HTML theo vai trò.
- [ ] **Theme, Calm Mode & Responsive:** Nút icon gộp trên header chuyển mượt Tối ↔ Sáng và Hiệu ứng ↔ Dịu mắt; không tràn ngang ở `1440px`, `1024px`, `768px`, `390px`.
- [ ] **Workbenches:** `ComponentLab` (2 nhóm thu gọn, mới nhất lên đầu, 13 `ui/` + 2 `student/components/`) và `PagePreview` (mở được các trang & `?page=403`/`?page=404`).

## D. Nghiệm thu luồng kiểm duyệt Admin

Dùng Chrome, Vite và JSON Server chạy với bản sao `admin-users-practice.local`. Chọn một bài học công khai mà Sinh viên mở được và thuộc khóa của Giảng viên dùng để kiểm tra. Ghi tên bài và số phiên bản trong **Xem (chỉ đọc)** trước khi thao tác.

| Ca | Thao tác và kết quả mong đợi | Kết quả |
|---|---|---|
| Cảnh báo | Admin gửi cảnh báo có nội dung nhận diện được. **Lịch sử xử lý** có mục `WARNING` đúng bài, sau đó Giảng viên phụ trách thấy cùng nội dung ở **Cảnh báo từ Admin**. | Đạt |
| Nhắc nhở | Admin chọn **Nhắc nhở** trong hộp thoại cảnh báo và gửi lý do. Nhật ký ghi `REMINDER` đúng bài và đúng lý do. Giảng viên thấy nội dung ở Dashboard. | Đạt |
| Khóa và tải lại | Admin khóa bài với lý do, chờ yêu cầu lưu thành công rồi tải lại. Bài vẫn **Đã khóa** và lịch sử có mục `LOCK` với lý do tương ứng. | Đạt khi kiểm tra commit `7fe7751` |
| Sinh viên mở bài bị khóa | Chuyển sang Sinh viên, mở đúng bài vừa khóa từ mục **Học bài**. Trang báo bài đã khóa cùng lý do. | Đạt |
| Mở khóa và tải lại | Admin mở khóa, chờ yêu cầu lưu thành công rồi tải lại. Bài hết khóa và có mục `UNLOCK` trong lịch sử. | Đạt khi kiểm tra commit `7fe7751` |
| Nội dung và lịch sử phiên bản | So sánh **Xem (chỉ đọc)** trước và sau khi kiểm duyệt. Đối chiếu nội dung, số phiên bản và các mục lịch sử. | Đạt |
| Sinh viên mở trang Admin | Khi ở vai Sinh viên, mở trực tiếp `/#/moderation`. Ứng dụng hiển thị trang 403. | Đạt |
| Không có kết quả tìm kiếm | Gõ từ khóa không khớp. Thấy thông báo **Không tìm thấy học liệu**. Bấm **Xóa bộ lọc** để hiện lại danh sách. | Đạt khi kiểm tra commit `f1769f5` |

## Bổ sung Admin MPA (#124–137)

Các dấu đã kiểm tra dưới đây chỉ áp dụng cho đợt thử trên nhánh feature/sv3-admin-mpa.

- [x] Dashboard phản ánh số khóa sau khi tạo. Kiểm tra lại trong phiên đã lưu.
- [x] Giảng viên thấy khóa được giao ở Tạo lớp. Khi đổi tên, giữ nguyên chương cục bộ (kiểm thử logic).
- [x] Chặn đổi vai khi tài khoản bị khóa, được bảo vệ hoặc đang có liên kết lớp, khóa.
- [x] Không có giảng viên khả dụng vẫn chọn vai an toàn. Đổi vai hoặc vô hiệu hóa làm hết hiệu lực phiên cũ khi đồng bộ (mô phỏng hai store).
- [x] Thử 100, 500, 1.000 dòng mỗi danh mục với Chrome, tìm dòng cuối, trở về trang đầu, chuyển trang độc lập.
- [x] Tạo khóa ở 390 × 680, Tab từ mã đến tên, đối chiếu số khóa và kiểm tra Sinh viên nhận 403.
- [ ] Nghiệm thu trực quan sáng, tối, dịu mắt và phóng to trên thiết bị thật.
- [ ] Kiểm tra thu hồi phiên giữa hai trình duyệt độc lập với API đang chạy.
