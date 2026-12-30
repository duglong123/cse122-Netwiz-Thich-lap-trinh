# Cấu hình thiết bị mẫu

Admin xem, tạo và sửa mẫu PC, Switch, Router, Hub. JSON Server phục vụ danh mục qua `/devices`. Một mẫu gồm ID ổn định, tên, loại và IPv4 mặc định. IPv4 có thể để trống, ví dụ với Switch hoặc Hub. Trang này quản lý mẫu; dùng mẫu trong trình tô pô và cấu hình chương trình học là các đầu việc tích hợp riêng.

## Bản phác desktop và mobile

```text
Desktop
Cấu hình thiết bị mẫu                          [Thêm thiết bị]
[Tìm theo tên                     ] [Tất cả loại ▼]
Tên mẫu               Loại               IPv4 mặc định     [Sửa]

Mobile
Cấu hình thiết bị mẫu
[Thêm thiết bị]
[Tìm theo tên]
[Tất cả loại ▼]
Tên mẫu · Loại · IPv4 mặc định
[Sửa]

Hộp thoại thêm hoặc sửa
Tên mẫu [                       ]
Loại    [PC / Switch / Router / Hub ▼]
IPv4 mặc định [                  ]
[Hủy] [Lưu]
```

Mở [bản xem trước tương tác](http://localhost:5173/Design/page-preview/index.html?page=admin-device-config) khi Vite và Mock API đang chạy, rồi chọn vai Admin.

## Luồng nghiệm thu

1. Admin mở danh mục, đối chiếu tên, loại và IPv4 với Mock API. Danh mục có thông báo khi tải, rỗng hoặc lỗi.
2. Tìm theo tên và lọc theo loại. Xóa từ khóa và trả loại về mặc định để xem đủ danh mục.
3. Thêm một mẫu hợp lệ, tải lại và tìm thấy mẫu vừa tạo.
4. Sửa một thông số, tải lại và đối chiếu mẫu vẫn có cùng ID. Tên trống hoặc IPv4 sai định dạng phải được báo trước khi lưu.
5. Nếu lưu thất bại, hộp thoại giữ dữ liệu đã nhập để thử lại. Thử thao tác bằng bàn phím và ở chiều rộng 390 px.
6. Xem trang trong Page Preview trước khi nối vào ứng dụng chính. Khi route chính đã có, Admin mở được trang và Sinh viên hoặc Giảng viên mở trực tiếp sẽ thấy 403.
