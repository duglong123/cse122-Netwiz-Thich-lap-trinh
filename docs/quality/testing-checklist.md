# Checklist Kiểm thử (Testing Checklist)

> Chỉ đánh dấu `[x]` khi thực sự đã chạy kiểm tra sau lần chỉnh sửa gần nhất.

## A. Build, Quy tắc tĩnh & Tài nguyên
- [ ] Kiểm tra CSS trong `src/` không dùng hex ngoài `tokens.css`, `rgba()` hay `color-mix()`. Rà ranh giới giữa logic và DOM, giữa UI và store/API/domain.
- [ ] Chạy hai tệp Node theo [kế hoạch kiểm thử](./test-plan.md) và ghi kết quả.
- [ ] `npm.cmd run build` tạo thư mục `dist/` có đủ trang gốc và 27 trang con.
- [ ] Tải trực tiếp ảnh tĩnh trong `public/images/` (`hero-sentinel.jpg`, `boss-1.jpg`..`boss-5.jpg`) trả về HTTP `200`.

## B. Mock API (JSON Server)
- [ ] `npm.cmd run mock-api` chạy thành công trên `http://localhost:3000`.
- [ ] `GET /courses`, `GET /notes`, `GET /hero`, `GET /meta` trả về đúng JSON.
- [ ] Dùng bản sao `db.json`. Tạo ghi chú bằng `POST /notes`, lấy ID trả về để sửa bằng PATCH và xóa bằng DELETE tại `/notes/<id>`.
- [ ] Khi tắt JSON Server, ứng dụng chuyển về trạng thái `Mock API · offline` ở footer mà không crash.

## C. Hồi quy 28 trang, quyền và giao diện

Tra [28 đường dẫn](../screen-list.md) và [luồng từng vai trò](../requirements/user-flows.md).

- [ ] Guest (8) — kiểm tra tìm kiếm, xem trước, góp ý, ghi chú công khai, đăng ký và đăng nhập với `redirect` hợp lệ và sai quyền.
- [ ] Student (8) — mở bốn Lab, đánh dấu bài, hoàn thành nhiệm vụ, tái đấu Boss khi có và thiếu câu tương đương. Kiểm tra giải thích, thua khi hết HP và luyện lại câu sai.
- [ ] Student → Guest — tạo ghi chú riêng, công khai, mở URL có `noteId` rồi chuyển lại riêng tư. Kiểm tra trường hợp ID không có và dữ liệu cũ có `isShared`.
- [ ] Lecturer (8) — tạo và sửa lớp, ghi danh, chấm bài trong giới hạn `maxScore`, bắt buộc nhận xét khi yêu cầu làm lại. Kiểm tra sắp xếp, câu hỏi, Boss, tô pô và thống kê không chứa ghi chú.
- [ ] Đồng thuận — sửa nội dung bài đã công bố trên khóa chung, kiểm tra phiếu mặc định, chặn phiếu trùng, yêu cầu lý do từ chối và chỉ áp dụng khi đủ phiếu. Đối chiếu giới hạn `BUG-004`.
- [ ] Admin (2) — thực hiện các ca ở mục D.
- [ ] Trang lỗi (2) — Student mở `pages/admin/moderation.html` phải tới `403.html?from=moderation`. Kiểm tra ID lạ trong điều hướng nội bộ dẫn đến trang 404.
- [ ] Kiểm tra theme sáng, tối, Calm Mode, giảm chuyển động, bàn phím và tràn ngang tại 390, 768, 1024, 1440px.

## D. Hồi quy kiểm duyệt Admin

Chọn một bài công khai mà sinh viên có thể học và giảng viên đang phụ trách. Dùng cùng origin khi đổi vai trò. Với dữ liệu máy chủ, đối chiếu riêng nhật ký trên bản sao Mock API.

- [ ] Kiểm tra số liệu Dashboard và năm sự kiện gần nhất. Xem chi tiết bài ở chế độ chỉ đọc, lọc theo trạng thái và tìm kiếm không có kết quả.
- [ ] Cảnh báo và khóa đều yêu cầu lý do. Kiểm tra cảnh báo bên giảng viên, sau đó khóa bài và kiểm tra trạng thái bên sinh viên.
- [ ] Tải lại trang để kiểm tra trạng thái cục bộ. Với API kết nối, đối chiếu bản ghi mới tại `/moderationLogs` và trạng thái khi khởi tạo phiên mới.
- [ ] Khôi phục bài, kiểm tra nhật ký và xác nhận nội dung cùng `versionHistory` không đổi trong dữ liệu.
- [ ] Xác nhận dữ liệu hiển thị Admin không chứa ghi chú riêng tư.

Kết quả cũ tại `7fe7751` và `f1769f5` thuộc giai đoạn SPA. Mốc nghiệm thu MPA có trong [nhật ký dự án](../../PROJECT_PROGRESS.md).
