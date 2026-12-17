# NetWiz Page Preview (`Design/page-preview/`)

Môi trường xem trước và phát triển từng trang (page) độc lập bằng **Vite HMR**, có sẵn `AppProvider` (`useApp()`), không đụng vào `src/app/router/PageRouter.jsx` và không đi vào bundle khi `npm.cmd run build`.

## 1. Cách mở

Chạy Vite dev server tại thư mục gốc dự án:

```powershell
npm.cmd run dev
```

Sau đó mở trình duyệt tại:

- **Page Preview (mặc định mở `DraftPage`):** `http://localhost:5173/Design/page-preview/index.html`
- **Mở nhanh theo `?page=<id>`:** `http://localhost:5173/Design/page-preview/index.html?page=student-dashboard`

Thanh điều khiển phía trên hỗ trợ:
- Chọn trang nháp (`DraftPage`) hoặc bất kỳ trang nào trong 15 trang của 4 vai trò (`Guest`, `Student`, `Lecturer`, `Admin`).
- Đổi vai trò demo (`guest`, `student`, `lecturer`, `admin`).
- Bật/tắt bọc `<AcademyShell>` (Header + Footer thật của ứng dụng).
- Đổi giao diện Sáng/Tối, Calm Mode và khung kích thước `Desktop / Tablet (768px) / Mobile (390px)` (chế độ Tablet/Mobile chạy trong `<iframe>` viewport thật nên `@media` khớp với DevTools).

## 2. Phát triển trang mới

1. Nhân bản `Design/page-preview/draft/DraftPage/` thành `Design/page-preview/draft/<TenTrangMoi>/` (gồm `<TenTrangMoi>.jsx` và `<TenTrangMoi>.layout.css`).
2. Import và thêm 1 dòng vào mảng `PAGES` trong `Design/page-preview/PagePreview/PagePreview.jsx`.
3. Khi hoàn thiện, chuyển thư mục `<TenTrangMoi>/` sang `src/features/<role>/pages/<TenTrangMoi>/` (cập nhật lại đường dẫn import tương đối) và đăng ký vào `src/app/router/PageRouter.jsx`.
