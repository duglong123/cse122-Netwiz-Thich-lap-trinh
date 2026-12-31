# Part 6 — Bàn giao Admin MPA

Đã kiểm tra trên feature/sv3-admin với nền dev 1869c87. Hai trang dùng bootPage và appStore.

## Chạy lại

- Chạy npm run dev và mở địa chỉ Vite. Chọn Admin trong đăng nhập demo.
- Mở /pages/admin/dashboard.html. Kiểm tra số tài khoản theo vai trò, số khóa, chương, bài, cảnh báo và khóa. Nhật ký hiển thị tối đa 5 sự kiện đầu theo thứ tự store.
- Bấm Kiểm duyệt nội dung để mở /pages/admin/moderation.html. Tìm theo chương hoặc bài, chuyển tab, mở chi tiết bằng Xem chi tiết rồi đóng bằng Esc.
- Cảnh báo và Khóa yêu cầu lý do sau khi bỏ khoảng trắng. Khôi phục cho phép bỏ trống lý do. Tải lại sau mỗi bước.
- Chạy node --test tests/core.test.js tests/guest-student.logic.test.js rồi node --test tests/browser/admin-mpa.test.mjs. Cần helper tests/browser/admin-mpa-server.mjs, Playwright và Chromium hoặc đặt NETWIZ_CHROME trỏ tới Chrome. Helper dùng bản sao db.json.
- Chạy npm run build và kiểm tra dist/pages/admin/.

## Kết quả

- 21 ca nền tảng và Guest/Student, 2 ca Admin đạt. Chrome dùng phiên demo đặt sẵn trong localStorage. Guest, Student và Lecturer đều chuyển sang 403 trên cả hai URL.
- Dashboard demo có 1 SV, 3 GV, 1 Admin, 3 khóa, 7 chương, 13 bài, 1 cảnh báo, 0 khóa. Kiểm tra liên kết, tìm kiếm, lọc, chi tiết chỉ đọc, loại ghi chú riêng tư và không tràn trang ở 390 px.
- Cảnh báo, khóa, khôi phục đều trả snapshot đúng qua POST /moderationLogs và giữ trạng thái qua tải lại cùng trình duyệt. Nội dung bài được giữ nguyên.
- Build có dashboard.html và moderation.html.

## Phụ thuộc tích hợp

Store ưu tiên phiên đã lưu. Khi ngoại tuyến, dữ liệu chỉ lưu trong trình duyệt, không tự gửi lại. Chưa kiểm tra đồng bộ giữa nhiều máy. Trạng thái warned được quy đổi sang flagged khi lọc. Quyền truy cập là kiểm tra giao diện demo.
Bản dev 1869c87 chưa có helper kiểm thử của nhánh Admin và chưa đọc lại snapshot từ nhật ký khi tạo phiên mới. PR đã kèm helper riêng. Cần cài Playwright bằng npm install --no-save --package-lock=false playwright và thống nhất với Part 1 về đồng bộ phiên mới.
