# NetWiz Page Preview (`Design/page-preview/`)

Môi trường xem trước và phát triển từng trang (page) độc lập bằng **Vite HMR**, có sẵn `AppProvider` (`useApp()`), không đi vào bundle khi `npm.cmd run build`.

## 1. Cách mở

Chạy Vite dev server tại thư mục gốc dự án:

```powershell
npm.cmd run dev
```

Sau đó mở trình duyệt tại:

- **Page Preview (mặc định mở `DraftPage`):** `http://localhost:5173/Design/page-preview/index.html`
- **Mở nhanh theo `?page=<id>`:** `http://localhost:5173/Design/page-preview/index.html?page=student-dashboard`
- **Xem trang lỗi hệ thống:** `?page=403` hoặc `?page=404`

Thanh điều khiển phía trên hỗ trợ:
- Chọn các trang nháp mẫu (`DraftPage`) hoặc toàn bộ 28 màn hình đang hoạt động trong SPA (Guest, Student, Lecturer, Admin, 403/404).
- Đổi vai trò demo (`guest`, `student`, `lecturer`, `admin`).
- Bật/tắt bọc `<AcademyShell>` (Header + Footer thật của ứng dụng).
- Đổi giao diện Sáng/Tối, Calm Mode và khung kích thước `Desktop / Tablet (768px) / Mobile (390px)` (chế độ Tablet/Mobile chạy trong `<iframe>` viewport thật nên `@media` khớp với DevTools).

## 2. Trạng thái tích hợp vào `src/` và `PageRouter.jsx`

- Các trang Lecturer (`LecturerTopologyBuilder`, `LecturerExerciseBuild`, `LecturerGrading`, `LecturerKnowledgeManagement`, `LecturerSharedProposals`) đã nằm trong [`src/features/lecturer/pages/`](../../src/features/lecturer/pages/) và đã được đấu nối trực tiếp vào [`src/app/router/PageRouter.jsx`](../../src/app/router/PageRouter.jsx) (`teacher-topology-builder`, `teacher-exercise-build`, `teacher-grading`, `knowledge`, `proposals`).
- Hai trang lỗi hệ thống `403` và `404` đã được chuyển vào [`src/app/router/ForbiddenPage/ForbiddenPage.jsx`](../../src/app/router/ForbiddenPage/ForbiddenPage.jsx) và [`src/app/router/NotFoundPage/NotFoundPage.jsx`](../../src/app/router/NotFoundPage/NotFoundPage.jsx), dùng chung cho cả `PageRouter.jsx` và `PagePreview.jsx`.
- Toàn bộ 28 route hiện tại được liệt kê tại [`docs/requirements/screen-inventory.md`](../../docs/requirements/screen-inventory.md).

## 3. Phát triển trang mới

1. Nhân bản `Design/page-preview/draft/DraftPage/` thành `Design/page-preview/draft/<TenTrangMoi>/` (gồm `<TenTrangMoi>.jsx` và `<TenTrangMoi>.layout.css`).
2. Import và thêm 1 dòng vào mảng `PAGES` trong `Design/page-preview/PagePreview/PagePreview.jsx`.
3. Khi hoàn thiện, chuyển thư mục `<TenTrangMoi>/` sang `src/features/<role>/pages/<TenTrangMoi>/` (cập nhật lại đường dẫn import tương đối) và đăng ký vào `src/app/router/PageRouter.jsx`.
