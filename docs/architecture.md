# Kiến trúc Dự án NetWiz (MPA Architecture)

> **Trạng thái:** `CURRENT / IMPLEMENTED` — Tài liệu này phản ánh kiến trúc **Multi-Page Application (MPA) 30 trang** bằng **100% HTML5, CSS3 và Vanilla JavaScript (ES Modules)** đang chạy sau khi hoàn tất chuyển đổi Phần 1–7 và gỡ bỏ hoàn toàn React/JSX/CSS Modules.

---

## 1. Mục đích

- Đơn giản, không phụ thuộc runtime framework (`package.json` chỉ khai báo `devDependencies`), tải nhanh và build độc lập 28 trang HTML tĩnh cho GitHub Pages.
- Tách bạch rõ tầng giao diện, tầng nghiệp vụ thuần và tầng dữ liệu để dễ kiểm thử trên Node.js thuần và dễ bảo trì theo từng vai trò.

---

## 2. Stack & Ngôn ngữ

- **HTML5** (30 entry file: `index.html` + 29 file trong `pages/`).
- **CSS3 thuần** (hệ 12 màu phẳng trong `src/styles/tokens.css`, không Tailwind CSS, không CSS Modules, không `rgba()`/`color-mix()`, không `#hex` cứng ngoài `tokens.css`).
- **Vanilla JavaScript (ES2022+ ES Modules + JSDoc `@typedef`)** — 0 React, 0 JSX, 0 Lucide React, 0 `@dnd-kit`, 0 `react-dropzone`, 0 `motion`.
- **Build & Mock API:** `vite: ^6.0.3` (cấu hình `base: './'`, quét tự động `index.html` + `pages/**/*.html`) và `json-server: ^1.0.0-beta.15`.

---

## 3. Bốn quy tắc kiến trúc bắt buộc

1. **Tách biệt tuyệt đối `UI !== Logic`:**
   - `<Page>.logic.js`, `src/domain/*.js`, `src/store/*.js`, `src/mpa/routes.js`: chỉ chứa state, validation, lọc/sắp xếp, gọi store/API và trả `viewModel`; **không** chạm DOM (chạy trực tiếp bằng Node.js).
   - `<Page>.ui.js`: chỉ tạo/cập nhật DOM qua `src/utils/dom.js`, gắn widget và chuyển sự kiện thô sang `actions`; **không** import `store/`, `services/api/` hay `domain/`.
   - `<Page>.entry.js`: điểm nối mỏng gọi `bootPage({ routeId, createLogic, mountUI })`.
2. **Component tương tác chỉ xử lý GUI:**
   - Widget chỉ giữ trạng thái hiển thị/tương tác vật lý (mở/đóng dropdown, pan/zoom, timer phát hoạt ảnh) và bắn callback thô (`onRequestMove`, `onRequestConnect`, `onFilesDropped`, ...). Logic cập nhật mảng/đồ thị/tệp nằm ở `src/domain/*` và `*.logic.js`.
3. **Hệ thống 3 nhóm component:**
   - **Nhóm 1 — Stateless CSS Primitives (0 file JS):** `Button`, `Badge`, `Panel`, `ProgressBar`, `TextLink`, `FormControls` định nghĩa qua class `.nw-*` trong `src/styles/components.css`.
   - **Nhóm 2 — Shared Layout & Feedback:** `AcademyShell` (`#shell-header`, `#shell-footer`), `ToastContainer` (`#toast-root`), `DataFeedback` và `icons.ui.js` (SVG nội tuyến).
   - **Nhóm 3 — 9 Interactive Factory Widgets:** `Tabs`, `Dropdown`, `Modal` (`ConfirmDialog`), `ImageFigure`, `SortableList`, `FileDropzone`, `TopologyBoard`, `NetworkInspector`, `MissionPanel` theo chữ ký chung `create<Widget>(containerEl, initialProps, guiEvents)` trả `{ update(nextProps), destroy() }`.
4. **Hệ thống thiết kế 12 màu phẳng:**
   - Dùng duy nhất biến CSS từ `src/styles/tokens.css`, hỗ trợ `[data-theme="dark"|"light"]` và `[data-calm="true"]`. Component chỉ quản lý `padding` bên trong, khoảng cách ngoài do Layout cha quyết định bằng `gap`.

---

## 4. Routing & Điều hướng MPA (`src/mpa/`)

- `routes.js`: định nghĩa duy nhất **30 route** (`id`, `path`, `access`, `title`, `query`).
- `guard.logic.js`: đánh giá phân quyền RBAC thuần (`public`, `student`, `lecturer`, `admin`) và quyết định chuyển hướng `403` / `404`.
- `links.js`: sinh URL tương đối chính xác từ trang gốc (`index.html`) và trang sâu 2 cấp (`pages/<role>/*.html`) kèm query string (`?courseId=...`, `?noteId=...`, `?chapterId=...`, `?lessonId=...`, `?from=...`).
- `bootPage.js`: đọc `data-root`, kiểm tra RBAC trước khi mount, đồng bộ theme/calm mode (`themeSync.ui.js`), gắn `AcademyShell` & `ToastContainer`, và nối 1 chiều `logic` → `ui`.

---

## 5. State, Mock API & Lưu trữ cục bộ

- **`src/store/appStore.js`**: store duy nhất kế thừa `EventTarget`, phát sự kiện `change:state`, `change:role`, `change:display`, `change:api`, `change:toasts`.
- **3 khóa `localStorage` được bảo toàn:** `netwiz_superhero_demo_v3_state`, `netwiz_v3_theme`, `netwiz_v3_calm_mode`.
- **Tầng API (`src/services/api/`):** `apiClient.js` + `apiConfig.js` + domain services (`courseService`, `userService`, `noteService`, `governanceService`) kết nối `json-server` (`db.json`). Khi `POST /notes` trả về `id` sinh tự động từ `json-server@1.0.0-beta.15`, `appStore.createNote` đồng bộ lại `id` vào state để các thao tác `PATCH`/`DELETE` kế tiếp khớp đúng bản ghi. Dữ liệu từ API chỉ khởi tạo phiên chưa lưu và chưa thay đổi trong lúc tải. Xem [phạm vi ghi dữ liệu](./technical-knowledge/mock-api.md) và [các khóa theo tính năng](./technical-knowledge/architecture.md).

---

## 6. Bảo mật demo & Phân quyền (RBAC)

- Mật khẩu tài khoản đăng ký mới được băm ở frontend bằng Web Crypto `SHA-256` khi có hỗ trợ, với hàm dự phòng cho môi trường demo (phục vụ mô phỏng học thuật, không thay thế xác thực Backend thật).
- **2 ràng buộc nghiệp vụ cốt lõi được bảo toàn:**
  1. **Admin** chỉ xem học liệu ở chế độ đọc (`moderation.html`), chỉ thực hiện cảnh báo/khóa/khôi phục kèm lý do & nhật ký kiểm duyệt.
  2. **Ghi chú riêng tư** phải được ẩn trên trang chia sẻ và giao diện Lecturer/Admin. Xem [giới hạn của bản demo](./requirements/business-requirements.md).
