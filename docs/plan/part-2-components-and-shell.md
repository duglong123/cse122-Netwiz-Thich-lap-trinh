# Phần 2 — Hệ Thống 3 Nhóm Component, Khung `AcademyShell` & Màn Hình Hệ Thống (`403`/`404`)

> **Đã hoàn tất chuyển đổi MPA.** Đây là kế hoạch lịch sử. Các ô bàn giao, lệnh chuyển đổi và ví dụ phản ánh giai đoạn triển khai. Tra [quy trình hiện hành](../workflow.md) và [kết quả bàn giao](../../PROJECT_PROGRESS.md).

> **Thuộc bộ kế hoạch:** [`docs/plan/README.md`](./README.md)  
> **Người phụ trách:** Bạn, cùng với Part của role bạn nhận.  
> **Nhánh gợi ý:** `refactor/mpa-components`  
> **Phạm vi sửa:** `src/components/`, `src/features/student/components/`, CSS component và các import tương ứng trong `src/styles/index.css`, `pages/shared/`, `src/features/shared/pages/` và điểm nối shell/toast trong `src/mpa/bootPage.js` sau khi Phần 1 bàn giao.  
> **Đầu vào:** Hợp đồng nền tảng [Phần 1](./part-1-foundation-and-core.md) để bắt đầu, bản nền đã merge để kiểm thử tích hợp.  
> **Đầu ra bàn giao:** `src/styles/components.css` (Nhóm 1), `icons.ui.js` + `DataFeedback` + `AcademyShell` tách đôi Logic/UI (Nhóm 2), 9 widget tương tác theo Cách 3A bọc qua Hợp đồng Adapter (Nhóm 3), cùng 2 trang chạy hoàn chỉnh `pages/shared/403.html` và `pages/shared/404.html`.

---

## 1. Tổng Quan: Cần Làm Gì Trong Phần 2?

1. Chuyển CSS Modules của toàn bộ component sang CSS phẳng có tiền tố `.nw-*` tuân thủ bảng 12 màu phẳng từ `src/styles/tokens.css`. Phần 7 dọn file React/CSS Modules cũ sau khi các Part đã merge.
2. Xây dựng các thành phần dùng chung Nhóm 2 (`icons.ui.js`, `DataFeedback.ui.js`, `ToastContainer.ui.js`, và cặp `AcademyShell.logic.js` + `AcademyShell.ui.js`) rồi kết nối chính thức vào `src/mpa/bootPage.js`.
3. Xây dựng 9 widget tương tác Nhóm 3 theo **Cách 3A (Factory Function)** tuân thủ chặt chẽ 2 ràng buộc: **chỉ xử lý sự kiện kiểu GUI (0 logic thuần)** và **xuất qua Hợp đồng Adapter đồng nhất** để dễ thay đổi cách cài đặt trong tương lai.
4. Dựng 2 trang `.html` đầu tiên (`403.html` và `404.html`) kèm khuôn mẫu `<head>` chuẩn để kiểm thử toàn bộ luồng Multi-Page.
5. Bàn giao sớm cho người làm từng role khuôn HTML, danh sách class CSS và hợp đồng widget. Ghi rõ đường dẫn import, tên factory, props, callback và payload mà trang tích hợp sử dụng. Việc rút các hàm domain dùng chung thực hiện ở Phần 1 theo hợp đồng đã thống nhất.

---

## 2. Hướng Dẫn Thực Hiện Chi Tiết (Làm Như Thế Nào?)

### Hạng mục 2.1: Xây dựng Nhóm 1 — Stateless CSS Primitives (`src/styles/components.css`)

- **Cần làm gì:** Biến 6 component thuần trình bày (`Button`, `Badge`, `Panel`, `ProgressBar`, `FormControls`, `TextLink`) thành hệ thống class CSS dùng trực tiếp trên thẻ HTML mà không cần file `.js`.
- **Làm như thế nào:**
  1. Đọc quy tắc style từ 6 file `*.module.css` tương ứng trong `src/components/ui/`.
  2. Đổi tên class cục bộ (ví dụ `.btn`, `.primary`, `.sm`) thành class có tiền tố `.nw-*` để không bao giờ đụng tên với CSS trang:
     - **Button:** `.nw-btn`, `.nw-btn-primary`, `.nw-btn-secondary`, `.nw-btn-outline`, `.nw-btn-ghost`, `.nw-btn-danger`, `.nw-btn-sm`, `.nw-btn-md`, `.nw-btn-lg`, `.is-loading`.
     - **Badge:** `.nw-badge`, `.nw-badge-muted`, `.nw-badge-yellow`, `.nw-badge-blue`, `.nw-badge-green`, `.nw-badge-red`, `.nw-badge-purple`.
     - **Panel:** `.nw-panel`, `.nw-panel-header`, `.nw-panel-title`, `.nw-panel-content`, `.nw-eyebrow`.
     - **ProgressBar:** `.nw-progress`, `.nw-progress-track`, `.nw-progress-fill` (đặt `width: var(--progress-pct, 0%)`), `.nw-hero-hp`, `.nw-boss-hp`.
     - **FormControls:** `.nw-field`, `.nw-label`, `.nw-input`, `.nw-select`, `.nw-textarea`, `.nw-field-error`, `.is-invalid`.
     - **TextLink:** `.nw-link`, `.nw-link-external`.
  3. Kiểm tra quy tắc Design System: đảm bảo không có bất kỳ thuộc tính `margin` ngoài nào trên gốc component, không dùng `rgba()` hay `color-mix()`, chỉ dùng biến từ `tokens.css`.
  4. Thêm `@import './components.css';` vào cuối `src/styles/index.css` để mọi trang nạp `index.css` đều có sẵn toàn bộ Nhóm 1.

---

### Hạng mục 2.2: Xây dựng Nhóm 2 — Khung Giao Diện Chung & Phản Hồi Trạng Thái

#### 1) Bộ Icon SVG Thuần (`src/components/ui/icons.ui.js`)
- **Cần làm gì:** Thay thế 42 chỗ import `lucide-react` bằng bộ tạo thẻ `<svg>` thuần không phụ thuộc React.
- **Làm như thế nào:**
  - Tổng hợp danh sách tên icon dự án đang dùng vào một object `ICON_PATHS` (mỗi khóa chứa mảng các phần tử đường nét SVG chuẩn 24x24, `stroke="currentColor"`, `stroke-width="2"`, `fill="none"`).
  - Viết `createIcon(name, { size = 16, className = '' } = {})` dùng `document.createElementNS('http://www.w3.org/2000/svg', ...)` trả về `SVGElement` có `aria-hidden="true"`.
  - Viết `hydrateIcons(root = document)` quét tất cả thẻ `[data-icon]` chưa có `<svg>` bên trong và gắn `createIcon(el.dataset.icon, { size: Number(el.dataset.iconSize) || 16 })` — giúp các thẻ viết tĩnh trong file `.html` hiển thị icon tự động.

#### 2) 9 Trạng thái Phản hồi & Toast (`src/components/ui/DataFeedback/`)
- **Cần làm gì:** Đáp ứng yêu cầu bao phủ 9 trạng thái UI bắt buộc (`loading`, `empty`, `success`, `error`, `disabled`, `pending`, `rejected`, `completed`, `archived`) và hệ thống thông báo nổi.
- **Làm như thế nào:**
  - Phẳng hóa `DataFeedback.module.css` → `DataFeedback.css` (import vào `components.css`).
  - Trong `DataFeedback.ui.js`: viết hàm `renderFeedbackState({ status, title, message, actionLabel, onAction })` trả về `HTMLElement` hiển thị đúng icon, sắc độ badge và nút hành động (nếu có).
  - Trong `ToastContainer.ui.js`: viết `mountToastContainer(rootEl, { getToasts, onDismiss, subscribeToasts })` lắng nghe sự kiện `change:toasts` để thêm/gỡ thẻ thông báo mà không ảnh hưởng phần còn lại của trang.

#### 3) Khung `AcademyShell` tách đôi Logic và UI (`src/components/layout/AcademyShell/`)
- **Cần làm gì:** Hiển thị thanh điều hướng thích ứng 4 vai trò, tiến độ hạ Boss, huy hiệu thông báo, nút chuyển đổi vai trò Demo, Dark/Light Theme, Calm Mode và khôi phục dữ liệu trên cả 28 trang.
- **Làm như thế nào:**
  1. Phẳng hóa `AcademyShell.module.css` → `AcademyShell.css`.
  2. Viết **`AcademyShell.logic.js` *(0 DOM)*:**
     - Khai báo `ROLE_META` và cấu trúc cây điều hướng `NAV_BY_ROLE` cho `guest`, `student`, `lecturer`, `admin`.
     - Xuất hàm `computeShellViewModel({ state, apiStatus, theme, calmMode, activeRouteId })`:
       - Tính `headerPct` (số chương đã hạ Boss / tổng chương).
       - Tính số lượng badge nhắc việc: `pendingProposalsCount` (cho Lecturer), `needsReviewWrongCount` (cho Student), `flaggedLessonsCount` (cho Admin/Lecturer).
       - Tính mảng mục menu kèm cờ `isActive` (khớp trực tiếp `routeId` hoặc khớp mục con trong nhóm `Thực hành`) và URL tương đối đã giải qua callback `resolveUrl(routeId)`.
  3. Viết **`AcademyShell.ui.js` *(Chỉ DOM & Sự kiện GUI)*:**
     - Xuất hàm `mountAcademyShell({ headerEl, footerEl }, initialVm, guiActions)`:
       - Vẽ thanh thương hiệu NetWiz, menu desktop (kèm dropdown con cho nhóm có `children`), drawer mobile, cụm nút trạng thái API, popover Cài đặt hiển thị (Dark/Light, Calm Mode), bộ chọn vai trò/giảng viên Demo và nút Khôi phục dữ liệu (mở `createConfirmDialog` của Nhóm 3).
       - Chỉ giữ 3 biến trạng thái GUI nội bộ: `isMobileDrawerOpen`, `isDisplayMenuOpen`, `isRoleMenuOpen`; gắn listener đóng popover khi click ra ngoài hoặc nhấn phím `Escape`.
       - Xuất `{ update(nextVm), destroy() }` để `bootPage.js` cập nhật ngay khi `appStore` phát sự kiện.

---

### Hạng mục 2.3: Xây dựng Nhóm 3 — 9 Interactive Widgets (Cách 3A + Hợp Đồng Adapter)

- **Cần làm gì:** Viết 9 widget có tương tác giao diện phức tạp sao cho **tầng `.ui.js` của các trang có thể dùng ngay mà không dính vào cấu trúc DOM nội bộ của widget** (đảm bảo khả năng thay thế Nhóm 3 trong tương lai), đồng thời **không chứa bất kỳ logic nghiệp vụ thuần nào**.
- **Làm như thế nào (Quy chuẩn chung cho cả 9 widget):**
  1. Phẳng hóa file `*.module.css` của từng widget sang `*.css` với tiền tố `.nw-<widget>-*`.
  2. Mỗi file `<WidgetName>.ui.js` chỉ export hàm khởi tạo đúng chữ ký Adapter:
     ```js
     export function create<WidgetName>(containerEl, initialProps, guiEvents = {}) {
       // 1. Khởi tạo trạng thái GUI thuần hình ảnh (isOpen, isDragging, viewTransform...)
       // 2. Dựng DOM bên trong containerEl và gắn DOM event listeners
       // 3. Khi có thao tác người dùng -> gọi guiEvents.onXxx(rawPayload)
       return {
         update(nextProps) { /* đối chiếu và cập nhật DOM theo props mới */ },
         destroy() { /* gỡ toàn bộ listener trên window/document/timer và xóa DOM phụ */ },
       };
     }
     ```
  3. Chi tiết cách cài đặt từng widget trong 9 widget:
     - **`Tabs/Tabs.ui.js` (`createTabs`):** Vẽ dãy nút `role="tab"`, xử lý phím `ArrowLeft`/`ArrowRight`/`Home`/`End` để chuyển focus giữa các tab trên bàn phím, khi click hoặc nhấn `Enter`/`Space` thì gọi `guiEvents.onTabSelect(tabId)`.
     - **`Dropdown/Dropdown.ui.js` (`createDropdown`):** Quản lý biến GUI `isOpen`, bật/tắt menu thả xuống, đóng khi click ngoài vùng `containerEl` hoặc nhấn `Escape`, khi bấm chọn 1 dòng thì đóng menu và gọi `guiEvents.onSelect(itemId)`.
     - **`Modal/Modal.ui.js` (`createModal` & `createConfirmDialog`):** Tạo tấm phủ `.nw-modal-backdrop` gắn vào `document.body` (thay cho `createPortal` của React), khóa `overflow: hidden` trên `body` khi `props.isOpen === true`, bắt click nền ngoài và phím `Escape` để gọi `guiEvents.onClose()`, nút xác nhận gọi `guiEvents.onConfirm()`. Trong `destroy()` luôn gỡ tấm phủ khỏi `document.body`.
     - **`ImageFigure/ImageFigure.ui.js` (`createImageFigure`):** Hiển thị khung hình học thuật kèm trạng thái tải ảnh GUI (`loading`/`loaded`/`error`), nút thử tải lại và nút phóng to mở hộp xem ảnh toàn màn hình gắn vào `document.body` (đóng bằng `Escape` hoặc nút `X`).
     - **`SortableList/SortableList.ui.js` (`createSortableList`):**
       - Nhận `props = { items, layout, columns, strategy, showIndex, showFallbackControls, disabled, renderItemContent }`.
       - Gắn sự kiện kéo–thả HTML5 gốc: chỉ bật `rowEl.draggable = true` khi người dùng giữ chuột vào nút tay nắm `.nw-sortable-handle` (`pointerdown` → bật, `pointerup`/`dragend` → tắt) để không cản trở việc bôi đen chữ bên trong hàng.
       - Trong `dragstart`: lưu `dragFromIndex` và `lockedShift = Boolean(e.shiftKey)`. Trong `dragover`: `e.preventDefault()`, bật class `.is-drop-target` (hoặc `.is-swap-target` nếu `lockedShift || props.strategy === 'swap'`).
       - Trong `drop` (hoặc khi bấm nút mũi tên Lên/Xuống dự phòng): chỉ gọi `guiEvents.onRequestMove({ fromIndex, toIndex, shiftKey })` — **không tự đảo mảng trong widget**.
     - **`FileDropzone/FileDropzone.ui.js` (`createFileDropzone`):**
       - Dựng khung thả kèm 2 thẻ `<input type="file" hidden>` (1 thẻ chọn tệp thường, 1 thẻ gắn thuộc tính `webkitdirectory` để chọn cả thư mục khi `props.allowFolders === true`).
       - Quản lý biến GUI `dragDepth` qua `dragenter`/`dragleave`/`dragover` để bật class `.is-drag-active`; khi `drop`, `change` trên input hoặc `paste` tệp thì gom danh sách `File` thô và gọi `guiEvents.onFilesDropped(filesArray)`.
       - Hiển thị danh sách `props.items`, hộp lỗi `props.rejections` và thống kê `props.stats` do tầng logic truyền xuống.
     - **`TopologyBoard/TopologyBoard.ui.js` (`createTopologyBoard`):**
       - Giữ nguyên kỹ thuật vẽ **HTML `<div>` cho thẻ thiết bị + `<svg>` cho lớp dây nối + CSS `transform: translate(x, y) scale(zoom)`** trên `.nw-topo-world`.
       - Quản lý trạng thái tương tác GUI cục bộ: công cụ đang chọn (`'select' | 'connect' | 'delete'`), khung nhìn `view = { x, y, zoom }`, trạng thái giữ `Space` để pan nền, tọa độ đầu dây đang kéo dở `pointerWorldPos` và `setPointerCapture` mượt khi kéo node.
       - Sử dụng các hàm chuyển đổi tọa độ hiển thị và phát toàn bộ hành động thay đổi dữ liệu ra `guiEvents`: `onRequestAddNode({ type, x, y })`, `onRequestMoveNode({ nodeId, x, y })`, `onRequestConnect({ fromId, toId })`, `onSelectEntity({ nodeId, linkId })`, `onRequestPatchNode({ nodeId, patch })`, `onRequestDelete({ nodeId, linkId })`, `onRequestValidate()`, `onRequestReset()`.
     - **`NetworkInspector/NetworkInspector.ui.js` (`createNetworkInspector`):**
       - Vẽ thanh điều khiển mô phỏng gói tin, sơ đồ trạm mạng và bảng giải mã các tầng PDU dựa trên `props` nhận vào; quản lý duy nhất `intervalId` khi `props.isPlaying === true` để định kỳ gọi `guiEvents.onTickNext()`, và dọn sạch `clearInterval(intervalId)` trong `destroy()`.
     - **`MissionPanel/MissionPanel.ui.js` (`createMissionPanel`):**
       - Vẽ danh sách nhiệm vụ chương, trạng thái hoàn thành và phần thưởng từ `props`, quản lý đóng/mở chi tiết từng thẻ nhiệm vụ trên GUI và phát `guiEvents.onSelectMission(id)`.

---

### Hạng mục 2.4: Dựng Khuôn HTML Chuẩn & 2 Trang Hệ Thống (`403.html`, `404.html`)

- **Cần làm gì:** Thiết lập cấu trúc file `.html` mẫu cho toàn dự án và hoàn thiện 2 trang báo lỗi điều hướng/phân quyền.
- **Làm như thế nào:**
  1. Tạo `pages/shared/403.html` và `pages/shared/404.html` với `data-root="../.."` trên thẻ `<html>`, đoạn script inline 10 dòng trên `<head>` nạp `netwiz_v3_theme` và `netwiz_v3_calm_mode` chống chớp màu, link tới `../../src/styles/index.css` + file `.layout.css` riêng của trang, các vùng `#shell-header`, `<main id="page-root">`, `#shell-footer`, `#toast-root`, và thẻ `<script type="module">` trỏ tới file `.entry.js`.
  2. Viết `ForbiddenPage.logic.js` + `ForbiddenPage.ui.js` + `ForbiddenPage.entry.js` trong `src/features/shared/pages/ForbiddenPage/`. Đọc `?from=<routeId>` và `store.state.role` để hiển thị quyền hiện tại, trang vừa bị từ chối và nút quay về trang mặc định hoặc trang đăng nhập.
  3. Viết `NotFoundPage.logic.js` + `NotFoundPage.ui.js` + `NotFoundPage.entry.js` trong `src/features/shared/pages/NotFoundPage/`. Hiển thị trạng thái mất tín hiệu định tuyến (404) và nút quay về trang chủ.
  4. Sao chép CSS bố cục hiện có từ `src/app/router/` sang thư mục tương ứng của hai trang mới. HTML MPA tham chiếu CSS tại vị trí mới để Phần 7 có thể dọn router cũ.

---

## 3. Cách Kiểm Chứng Hoàn Thành Phần 2

1. Chạy `npm run dev`, mở trực tiếp `http://localhost:5173/pages/shared/403.html?from=admin-dashboard` và `http://localhost:5173/pages/shared/404.html`:
   - Kiểm tra `AcademyShell` render đủ menu, bấm đổi **Dark ↔ Light Theme** và **Calm Mode**, tải lại trang không bị chớp giao diện.
   - Bấm thử nút **Khôi phục dữ liệu** trên Header để xác nhận `createConfirmDialog` (Nhóm 3) và `ToastContainer` (Nhóm 2) hoạt động trọn vẹn.
2. Quét ranh giới Component GUI-only:
   ```powershell
   Select-String -Path (Get-ChildItem -Path src\components, src\features\student\components -Recurse -Filter *.ui.js).FullName -Pattern "(store/|services/api|domain/)"
   Select-String -Path src\components\layout\AcademyShell\AcademyShell.logic.js -Pattern "\b(document|HTMLElement|querySelector|innerHTML|classList)\b"
   ```
   *(Cả 2 lệnh phải trả về 0 kết quả).*
3. Chạy `npm run build` xác nhận `dist/pages/shared/403.html` và `dist/pages/shared/404.html` được đóng gói sạch lỗi.
