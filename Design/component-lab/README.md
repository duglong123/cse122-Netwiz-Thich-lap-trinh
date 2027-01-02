# Component Lab của bản React (lưu trữ)

Thư mục này lưu giao diện thử component trước đợt chuyển sang MPA. Các tệp JSX vẫn tham chiếu React và component cũ. Cấu hình hiện tại không cung cấp các phụ thuộc này và Vite không đóng gói Lab vào bản phát hành.

## Phát triển component hiện tại

1. Tra [kiến trúc component](../../docs/technical-knowledge/component-architecture.md) và [API widget](../../docs/plan/components-api.md). Dùng class trong `src/styles/components.css` cho thành phần tĩnh.
2. Đặt widget dùng chung tại `src/components/ui/<Tên>/` với `<Tên>.ui.js` và `<Tên>.css`. Hai widget dành cho bài học nằm trong `src/features/student/components/`.
3. Chạy `npm.cmd run dev` từ gốc. Mở trang MPA đang dùng widget, chẳng hạn `pages/student/learning.html` cho MissionPanel và NetworkInspector. Chọn vai trò Student trước khi mở.
4. Đối chiếu giao diện sáng, tối, Calm Mode, bàn phím và các kích thước trong [checklist](../../docs/quality/testing-checklist.md).
