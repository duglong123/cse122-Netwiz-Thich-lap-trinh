# Quản lý người dùng Admin

## Mục tiêu

Admin thêm được tài khoản sinh viên. Sau khi tải lại trang, tài khoản vẫn xuất hiện trong danh sách.

## Bản phác giao diện

- Ô tìm theo họ tên hoặc email.
- Bộ lọc vai trò.
- Bảng hiển thị họ tên, email, vai trò và mã.
- Nút Thêm sinh viên mở form nhập họ tên, email và mã sinh viên.

## Quy tắc đổi vai trò

- Chỉ Quản trị viên thực hiện thao tác. Màn Quản lý người dùng chỉ cho đổi giữa Sinh viên (`student`) và Giảng viên (`lecturer`). Tài khoản Quản trị viên được bảo vệ và `admin` không xuất hiện trong danh sách vai trò đích.
- Chặn đổi Sinh viên thành Giảng viên nếu ID tài khoản xuất hiện trong danh sách `students` của một lớp. Hiển thị lý do tài khoản đang thuộc lớp.
- Chặn đổi Giảng viên thành Sinh viên nếu ID tài khoản là `lecturerId` của một lớp hoặc xuất hiện trong `collaboratorIds` của một khóa học. Hiển thị lý do tài khoản đang phụ trách lớp hoặc cộng tác khóa học.
- Với tài khoản đủ điều kiện, lưu vai trò mới trên cùng bản ghi. Giữ nguyên ID, họ tên, email và trạng thái hoạt động hiện tại.

## Ca nghiệm thu đổi vai trò

| Ca kiểm tra | Kết quả mong đợi |
|---|---|
| Đổi sinh viên thử chưa thuộc lớp thành Giảng viên rồi tải lại trang | Cùng ID, họ tên, email và trạng thái. Tài khoản xuất hiện khi lọc Giảng viên. |
| Đổi giảng viên thử chưa phụ trách lớp hoặc cộng tác khóa học thành Sinh viên rồi tải lại trang | Cùng ID, họ tên, email và trạng thái. Tài khoản xuất hiện khi lọc Sinh viên. |
| Thử đổi vai trò của sinh viên đang thuộc lớp | Hiển thị lý do bị chặn. Vai trò giữ nguyên sau khi tải lại. |
| Thử đổi vai trò của giảng viên phụ trách lớp hoặc cộng tác khóa học | Hiển thị đúng lý do bị chặn. Vai trò giữ nguyên sau khi tải lại. |
| Xem hàng Quản trị viên và các lựa chọn vai trò đích | Hàng Quản trị viên không có thao tác đổi vai trò. Danh sách vai trò đích chỉ có Sinh viên và Giảng viên. |
