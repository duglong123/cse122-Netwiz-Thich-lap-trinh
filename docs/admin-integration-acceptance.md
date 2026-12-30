# Nghiệm thu Admin và tích hợp tô pô

## Chạy lại kiểm thử

Từ thư mục dự án trên Windows, chạy:

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run test:browser
npm.cmd run build
```

Mỗi bài kiểm thử tự chạy Vite và JSON Server trên cổng riêng, tạo một bản sao tạm của `db.json` rồi dọn sau khi hoàn thành. Dữ liệu thử nghiệm không đi vào `db.json` hoặc `admin-users-practice.local`.

## Các ca kiểm thử

- [x] Danh mục chương trình của Admin hiển thị mã, tên, cấp độ và số chương của khóa học.
- [x] Admin vào được **Người dùng** và **Thiết bị mẫu**. Khách, Sinh viên và Giảng viên mở URL trực tiếp nhận 403. URL lạ hiển thị 404.
- [x] Tạo, sửa, vô hiệu hóa và kích hoạt lại tài khoản sinh viên. Tải lại sau từng thay đổi để kiểm tra dữ liệu.
- [x] Thêm và sửa thiết bị qua Mock API. Tải lại thấy cùng ID và giá trị mới.
- [x] Trình tô pô lấy bản sao các giá trị khi thêm từ mẫu. Sửa mẫu ảnh hưởng đến nút mới, sơ đồ đã lưu vẫn giữ thông số cũ.
- [x] Danh mục thiết bị hiển thị lỗi khi mất kết nối hoặc thiếu `/devices`. Sau khi API sẵn sàng, nút **Thử lại** tải được danh sách.
- [x] Menu Admin điều hướng ở 390, 768 và 1024 px. Trên menu thu gọn, phím Escape đóng menu và trả con trỏ bàn phím về nút mở.
- [x] Đối chiếu cây hợp nhất với [nhánh dev](./admin-dev-integration.md), build và chạy lại bộ hồi quy.
- [ ] Nhóm review PR. Tại thời điểm ghi nhận checklist, chưa có góp ý.

## Kiểm tra thủ công nhanh

1. Chạy Mock API và Vite bằng hai terminal. Vào vai **Admin**, mở **Thiết bị mẫu**, xem danh mục chương trình và thêm một mẫu thử.
2. Chuyển sang **Sinh viên**, mở trình tô pô, chọn mẫu vừa tạo trong **Thêm từ thiết bị mẫu** rồi lưu nháp.
3. Sửa mẫu từ **Thiết bị mẫu**. Mở lại sơ đồ đã lưu để kiểm tra nút cũ và thêm một nút mới từ cùng mẫu để đối chiếu.
4. Với bản dữ liệu thực hành, mở `http://localhost:3000/devices` để xác nhận API đang đọc tệp có mục `devices`.

## Đối chiếu ba màn Admin với đề BTL-23

| Mục | Route SPA và mã nguồn | Bài kiểm tra |
| --- | --- | --- |
| 14 · admin-dashboard.html | #/admin-dashboard · [AdminDashboard.jsx](../src/features/admin/pages/AdminDashboard/AdminDashboard.jsx) | [Số tài khoản và lỗi API](../tests/browser/admin-dashboard.test.mjs) |
| 15 · admin-user-management.html | #/admin-user-management · [UserManagement.jsx](../src/features/admin/pages/UserManagement/UserManagement.jsx) | [Vòng đời tài khoản, đổi vai và kiểm tra quyền](../tests/browser/admin-accounts.test.mjs) |
| 16 · admin-device-config.html | #/admin-device-config · [DeviceConfiguration.jsx](../src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.jsx) | [Thiết bị](../tests/browser/admin-devices.test.mjs) và [tạo, sửa khóa học](../tests/browser/admin-curriculum.test.mjs) |

Màn bổ sung **Kiểm duyệt** nằm tại #/moderation. Khi chạy demo, chọn đúng tên tài khoản trong menu vai trò. Tài khoản thử cần chưa gắn với lớp hoặc khóa học để đổi vai. Sau khi đổi, thử mở cả trang được phép và trang của vai cũ.

Trong **Thiết bị mẫu**, cuộn tới **Danh mục chương trình học**, chọn **Tạo khóa học**, nhập mã duy nhất, tên và chọn Giảng viên. Khóa học mới chưa công khai. Chọn **Sửa khóa học** để cập nhật mô tả và cấp độ. Tải lại rồi đối chiếu với /courses.

### Minh chứng cần nhóm xác nhận trước khi nộp

- [ ] Giảng viên chấp nhận ánh xạ tên HTML trong đề sang route SPA.
- [ ] Gắn liên kết mockup desktop/mobile, thẻ công việc và video OBS cho từng màn đã duyệt.
- [ ] Bổ sung khai báo AI, liên kết PR, kết quả review và merge dev sau khi nhóm thực hiện.
