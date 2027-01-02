# Bố cục theo kích thước màn hình

- [layout.css](../../src/styles/layout.css) đặt chiều rộng tối đa của `.container` là 1280px. Khoảng đệm ngang tăng ở 640px và 1024px. [AcademyShell.css](../../src/components/layout/AcademyShell/AcademyShell.css) có quy tắc riêng cho khung trang và điều hướng. Menu di động được ẩn từ 1024px.
- Các lưới `.grid-2` đến `.grid-5` bắt đầu bằng một cột, chuyển thành hai cột từ 640px. `.grid-5` có ba cột từ 768px. Từ 1024px, mỗi lưới dùng số cột theo tên.
- Với bảng rộng, cho cuộn ngang trong khung bảng. Kiểm tra thanh điều hướng, hộp thoại, văn bản dài và thao tác bàn phím ở 390, 768, 1024 và 1440px.

## Trang học

[LearningInterface.layout.css](../../src/features/student/pages/LearningInterface/LearningInterface.layout.css) dùng một cột ở màn hình hẹp. Từ 1024px, cột đọc co giãn bằng `minmax(0, 1fr)`.

| Chế độ | Mục lục | Ghi chú |
|---|---|---|
| Mặc định | 280px | Ẩn |
| Mở ghi chú | 260px | 320px |
| Tập trung | Ẩn | Ẩn |
| Tập trung và mở ghi chú | Ẩn | 340px |
