# Phần 7 — Tích hợp, gỡ React và nghiệm thu phát hành

> **Đã hoàn tất chuyển đổi MPA.** Đây là kế hoạch lịch sử. Các ô bàn giao, lệnh chuyển đổi và ví dụ phản ánh giai đoạn triển khai. Tra [quy trình hiện hành](../workflow.md) và [kết quả bàn giao](../../PROJECT_PROGRESS.md).

> **Thuộc bộ kế hoạch:** [Kế hoạch tổng thể](./README.md)  
> **Người phụ trách:** ___ (bạn điền khi giao việc)  
> **Nhánh gợi ý:** `refactor/mpa-cutover`  
> **Đầu vào:** Đã merge và kiểm thử Phần 1–6 trên nhánh tích hợp MPA.  
> **Bàn giao:** PR tích hợp riêng, bản build 28 trang MPA, kết quả kiểm định kiến trúc và tài liệu cập nhật.

## Hạng mục 7.1 Kiểm tra trước khi chuyển đổi

1. Đối chiếu 28 route với [bảng ánh xạ](./README.md#5-danh-mục-ánh-xạ-28-trang-html-tham-số-url--widget-sử-dụng) và kiểm tra tất cả entry HTML.
2. Chạy thử các luồng liên vai trò trên cùng nhánh tích hợp, gồm đăng nhập và chuyển đến dashboard, truy cập sai quyền → 403, chia sẻ ghi chú từ Student → Guest, và học liệu đã kiểm duyệt từ Admin → Lecturer/Student.
3. Xác nhận entry MPA và stylesheet mới đã hoạt động. Kiểm tra cả import gián tiếp trước khi xóa từng nhóm file cũ. Giữ các thư mục chứa mã MPA, chỉ xóa thư mục cũ nếu chúng không còn chứa file cần dùng.

## Hạng mục 7.2 Gỡ React, JSX và CSS Modules cũ

- **Cần làm gì:** Dọn sạch toàn bộ tàn dư của React, JSX, CSS Modules và các thư viện phụ thuộc React khỏi mã nguồn và cấu hình build.
- **Làm như thế nào:**
  1. **Xóa các file `.jsx` cũ:**
     - Cụm khởi chạy & router SPA cũ: `src/app/main.jsx`, `src/app/App.jsx`, `src/app/router/PageRouter.jsx`, `src/app/router/ForbiddenPage/ForbiddenPage.jsx`, `src/app/router/NotFoundPage/NotFoundPage.jsx` (thư mục `src/app/` có thể xóa gọn nếu không còn file nào khác).
     - Store cũ: `src/store/AppContext.jsx`.
     - Layout và UI component `.jsx`: `src/components/layout/AcademyShell/AcademyShell.jsx` và toàn bộ `src/components/ui/*/*.jsx`.
     - Các file `.jsx` cũ trong `src/features/{guest,student,lecturer,admin}/` — bao gồm xóa luôn cả thư mục của 2 trang cũ bị trùng không sử dụng là `src/features/lecturer/pages/KnowledgeManagement/` và `src/features/lecturer/pages/SharedProposals/`.
  2. **Xóa các file `*.module.css` cũ:** Xóa toàn bộ các file có đuôi `.module.css` trong `src/` sau khi xác nhận chúng đã được thay thế và MPA không còn import các file này.
  3. **Gỡ toàn bộ package React khỏi `package.json`:**
     Chạy lệnh gỡ cài đặt để cập nhật đồng bộ cả `package.json` lẫn `package-lock.json`:
     ```powershell
     npm uninstall react react-dom @vitejs/plugin-react lucide-react @dnd-kit/react react-dropzone motion
     ```
     Kiểm tra lại `package.json`: mục `dependencies` trống hoàn toàn (hoặc không còn gói nào), mục `devDependencies` chỉ còn đúng `vite` và `json-server`.
  4. **Chốt `index.html` và `vite.config.js`:**
     Xác nhận `index.html` từ Phần 3 đã được merge và trỏ đến entry MPA.
     Xóa dòng `import react from '@vitejs/plugin-react'` và `plugins: [react()]`, chỉ giữ lại cấu hình `base: './'` và `build.rollupOptions.input` tự động quét `index.html` + `pages/**/*.html`.

---

## Hạng mục 7.3 Chạy bộ kiểm định kiến trúc

- **Cần làm gì:** Chứng minh bằng lệnh kiểm tra tự động rằng toàn bộ mã nguồn sau khi viết lại tuân thủ 100% các quy tắc thiết kế đã đề ra.
- **Làm như thế nào:** Chạy lần lượt 5 lệnh PowerShell dưới đây tại thư mục gốc dự án — **tất cả 5 lệnh đều phải trả về kết quả rỗng (0 vi phạm)**:

```powershell
# Kiểm định 1: Không còn bất kỳ file .jsx hoặc .module.css nào trong src/
Get-ChildItem -Path src -Recurse -Include *.jsx, *.module.css

# Kiểm định 2: Không còn bất kỳ câu lệnh import React hay thư viện cũ nào trong toàn bộ src/
Select-String -Path (Get-ChildItem -Path src -Recurse -Filter *.js).FullName -Pattern "from ['""](react|react-dom|lucide-react|@dnd-kit|react-dropzone|motion)"

# Kiểm định 3 (UI !== Logic): Không có file .logic.js, domain/*.js, store/*.js hay routes.js nào chạm vào DOM
Select-String -Path (Get-ChildItem -Path src -Recurse -Filter *.logic.js).FullName, (Get-ChildItem -Path src\domain, src\store -Recurse -Filter *.js).FullName, src\mpa\routes.js -Pattern "\b(document|HTMLElement|querySelector|querySelectorAll|getElementById|innerHTML|classList|createElement|createElementNS)\b"

# Kiểm định 4 (Component GUI-only): Không có component UI dùng chung và widget của Student nào import trực tiếp store, services/api hoặc domain
Select-String -Path (Get-ChildItem -Path src\components, src\features\student\components -Recurse -Filter *.ui.js).FullName -Pattern "(store/|services/api|domain/)"

# Kiểm định 5 (Hệ 12 màu phẳng): Không có rgba() hay color-mix() trong toàn bộ hệ thống CSS
Select-String -Path (Get-ChildItem -Path src -Recurse -Filter *.css).FullName -Pattern "(rgba\(|color-mix\()"
```

---

## Hạng mục 7.4 Kiểm thử bản đóng gói và cập nhật tài liệu dự án

1. **Kiểm thử đóng gói Multi-Page:**
   - Chạy `npm run build` → kiểm tra thư mục `dist/` sinh ra đủ `dist/index.html` và 27 file `.html` trong `dist/pages/{shared,guest,student,lecturer,admin}/`.
2. **Kiểm thử vận hành 2 chế độ:**
   - **Online cùng Mock API:** Bật `npm run mock-api` song song với `npm run preview`, kiểm tra thao tác lưu dữ liệu ở cả 4 vai trò ghi nhận đúng vào `db.json`.
   - **Offline tĩnh (mô phỏng GitHub Pages):** Tắt `mock-api`, giữ nguyên `npm run preview`, mở thử trang ở gốc (`index.html`) và trang nằm sâu 2 cấp (`pages/student/topology-editor.html`, `pages/lecturer/knowledge.html`, `pages/admin/moderation.html`) → xác nhận CSS, font, ảnh tĩnh trong `public/images/`, đường dẫn chuyển trang và fallback `localStorage` hoạt động không lỗi 404.
3. **Đồng bộ tài liệu & đồ thị dự án:**
   - Cập nhật `README.md`, `docs/architecture.md`, `docs/project-structure.md`, `docs/technical-knowledge/tech-stack.md`, `docs/screen-list.md` và `PROJECT_PROGRESS.md` theo kiến trúc Multi-Page HTML/CSS/Vanilla JS mới.
   - Nếu môi trường có cài `graphify`, chạy `graphify update .` để cập nhật lại đồ thị mã nguồn sau khi thay đổi cấu trúc file.
