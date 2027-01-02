# Phần 6 — Cụm màn hình Quản trị (Admin)

> **Đã hoàn tất chuyển đổi MPA.** Đây là kế hoạch lịch sử. Các ô bàn giao, lệnh chuyển đổi và ví dụ phản ánh giai đoạn triển khai. Tra [quy trình hiện hành](../workflow.md) và [kết quả bàn giao](../../PROJECT_PROGRESS.md).

> **Thuộc bộ kế hoạch:** [Kế hoạch tổng thể](./README.md)  
> **Người phụ trách:** ___ (bạn điền khi giao việc)  
> **Nhánh gợi ý:** `refactor/mpa-admin`  
> **Phạm vi sửa:** `pages/admin/` và `src/features/admin/pages/`.  
> **Đầu vào:** Hợp đồng MPA, store và component từ Phần 1–2. Xem [cách làm song song](./README.md#cách-làm-song-song).  
> **Bàn giao:** 2 màn hình Admin cùng mã HTML, CSS bố cục, logic, UI và entry. Một PR riêng cho Admin.

## 1. Màn hình cần triển khai

### 1.1. Bảng điều khiển Quản trị — `AdminDashboard`
- **Cần làm gì:** Tạo `pages/admin/dashboard.html` (`routeId: 'admin-dashboard'`) giám sát chỉ số vận hành toàn hệ thống và nhật ký kiểm duyệt.
- **Làm như thế nào:**
  - **Trong `AdminDashboard.logic.js`:** Thống kê tổng số tài khoản theo từng vai trò, tổng số khóa học/chương/bài học, số bài học đang ở trạng thái cảnh báo (`flagged`) hoặc bị khóa (`locked`), và trích xuất lịch sử các hành động kiểm duyệt gần nhất từ `store`. Không đọc hay đếm nội dung ghi chú `private` của học viên.
  - **Trong `AdminDashboard.ui.js`:** Render các thẻ chỉ số hệ thống, danh sách sự kiện kiểm duyệt gần đây và nút chuyển nhanh sang `pages/admin/moderation.html`.

### 1.2. Kiểm duyệt nội dung — `ContentModeration`
- **Cần làm gì:** Tạo `pages/admin/moderation.html` (`routeId: 'moderation'`) cho phép xem học liệu ở chế độ chỉ đọc và gắn cờ cảnh báo / khóa hiển thị / khôi phục.
- **Làm như thế nào:**
  - **Trong `ContentModeration.logic.js`:**
    - Quản lý tab lọc trạng thái kiểm duyệt (`all | normal | flagged | locked`) và ô tìm kiếm theo tên bài học/chương.
    - **Cài đặt 2 chốt chặn nghiệp vụ bắt buộc:**
      1. Không cung cấp bất kỳ action nào sửa đổi tiêu đề, nội dung bài giảng hay đáp án bài tập của Giảng viên (Admin chỉ đọc nội dung và cập nhật trường `moderation: { status, reason, updatedAt }`).
      2. Loại bỏ hoàn toàn mọi ghi chú có trạng thái `private` của Sinh viên ngay tại bước đọc dữ liệu từ `store`, đảm bảo không bao giờ xuất hiện trong `viewModel`.
    - Kiểm tra bắt buộc phải nhập lý do kiểm duyệt rõ ràng trước khi chuyển bài học sang trạng thái `flagged` hoặc `locked`.
  - **Trong `ContentModeration.ui.js`:** Sử dụng `createTabs(...)` cho bộ lọc trạng thái, `createModal(...)` để mở khung đọc chi tiết nội dung bài học (chỉ hiển thị văn bản tĩnh, không có ô input chỉnh sửa học liệu), và `createConfirmDialog(...)` kèm ô nhập lý do khi thực hiện gắn cờ hoặc khóa bài.

## 2. Kiểm chứng và bàn giao

- [ ] Đăng nhập vai trò Admin bằng dữ liệu demo và mở trực tiếp hai URL. Thử truy cập bằng vai trò khác và kiểm tra chuyển đến trang `403`.
- [ ] Kiểm tra Dashboard thống kê đúng và điều hướng sang Kiểm duyệt.
- [ ] Thử gắn cờ, khóa và khôi phục học liệu. Kiểm tra yêu cầu nhập lý do khi gắn cờ hoặc khóa và tải lại để xác nhận trạng thái đã lưu.
- [ ] Kiểm tra chi tiết học liệu ở chế độ chỉ đọc và xác nhận ghi chú `private` vắng mặt cả trong view model lẫn giao diện.
- [ ] Chạy `npm run build`, kiểm tra hai HTML trong `dist/pages/admin/` và ghi kết quả vào PR cùng các phụ thuộc còn mở, nếu có.
