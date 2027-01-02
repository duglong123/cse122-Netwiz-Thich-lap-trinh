# Phần 1 — Hạ Tầng Multi-Page (MPA), Global Store Thuần Logic & Rút Tách Domain

> **Đã hoàn tất chuyển đổi MPA.** Đây là kế hoạch lịch sử. Các ô bàn giao, lệnh chuyển đổi và ví dụ phản ánh giai đoạn triển khai. Tra [quy trình hiện hành](../workflow.md) và [kết quả bàn giao](../../PROJECT_PROGRESS.md).

> **Thuộc bộ kế hoạch:** [`docs/plan/README.md`](./README.md)  
> **Người phụ trách:** ___  
> **Nhánh gợi ý:** `refactor/mpa-core`  
> **Phạm vi sửa:** `vite.config.js`, `src/mpa/`, `src/store/`, `src/utils/dom.js`, module domain dùng chung và import ES Modules của các file JS nền.  
> **Đầu vào cần có:** Mã nguồn hiện tại của dự án trên một nhánh Git làm việc mới (ví dụ `refactor/mpa-vanilla`).  
> **Đầu ra bàn giao:** Bộ khung điều phối đa trang `src/mpa/*`, `vite.config.js` hỗ trợ build multi-page, `src/utils/dom.js`, 4 module domain thuần mới trong `src/domain/`, và `src/store/appStore.js` (0 DOM).

---

## 1. Tổng Quan: Cần Làm Gì Trong Phần 1?

1. Chuẩn hóa 20 file `.js` sẵn có trong `src/{services,domain,constants,types,data,utils}` để chạy độc lập theo chuẩn ES Modules gốc của trình duyệt.
2. Tách toàn bộ thuật toán thuần đang bị viết lẫn bên trong các component React cũ sang 4 file mới trong `src/domain/`.
3. Tạo bộ hàm tiện ích tạo DOM an toàn chống XSS (`src/utils/dom.js`) dành riêng cho tầng UI.
4. Chuyển `src/store/AppContext.jsx` (1.085 dòng) sang `src/store/appStore.js` kế thừa `EventTarget` và tách hẳn việc chạm DOM (`data-theme`, `data-calm`) sang một file `.ui.js` riêng.
5. Xây dựng bộ khung điều phối trang Multi-Page (`routes.js`, `guard.logic.js`, `links.js`, `themeSync.ui.js`, `bootPage.js`) và cấu hình `vite.config.js` tự động quét mọi trang `.html`.
6. Bàn giao sớm danh mục route và query, chữ ký `bootPage`, API store, dữ liệu demo theo role và chữ ký các hàm domain. Các Part 2–6 dùng những hợp đồng này để phát triển song song.

---

## 2. Hướng Dẫn Thực Hiện Chi Tiết (Làm Như Thế Nào?)

### Hạng mục 1.1: Chuẩn hóa đuôi `.js` cho 20 file JS sẵn có

- **Cần làm gì:** Đảm bảo mọi câu lệnh `import` tương đối giữa các file trong `src/services/api/`, `src/domain/`, `src/constants/`, `src/types/`, `src/data/`, `src/utils/` đều ghi rõ phần mở rộng `.js`.
- **Làm như thế nào:**
  1. Quét toàn bộ câu lệnh `import ... from './...'` hoặc `'../...'` trong 20 file `.js` hiện có.
  2. Nếu đường dẫn trỏ tới thư mục (ví dụ `from '../services/api'`), đổi thành đường dẫn file tường minh `from '../services/api/index.js'`.
  3. Nếu đường dẫn thiếu đuôi (ví dụ `from './apiClient'`), thêm `.js` thành `from './apiClient.js'`.
  4. Chạy thử `node src/domain/subnetCalculator.js` và `node src/domain/topologyValidator.js` để xác nhận Node.js nạp module không báo `ERR_MODULE_NOT_FOUND`.

---

### Hạng mục 1.2: Rút 4 module Logic Thuần ra `src/domain/` (0 DOM, 0 CSS)

#### 1) Tạo `src/domain/listReorder.js` *(rút từ `SortableList.jsx`)*
- **Cần làm gì:** Tách thuật toán đổi thứ tự mảng ra khỏi code kéo–thả giao diện.
- **Làm như thế nào:**
  - Chuyển nguyên hàm `reorderItems(items, fromIndex, toIndex, strategy = 'insert')` từ `SortableList.jsx` sang file này.
  - Kiểm tra biên: trả về `[]` nếu `items` không phải mảng; trả về nguyên tham chiếu `items` nếu `fromIndex` hoặc `toIndex` ngoài khoảng `[0, items.length - 1]` hoặc bằng nhau.
  - Sao chép mảng `const next = [...items]`: nếu `strategy === 'swap'` thì đổi chỗ 2 phần tử `next[fromIndex]` và `next[toIndex]`; nếu `'insert'` thì `splice(fromIndex, 1)` rồi `splice(toIndex, 0, moved)`.

#### 2) Tạo `src/domain/fileIntake.js` *(rút từ `FileDropzone.jsx`)*
- **Cần làm gì:** Đưa toàn bộ việc kiểm tra định dạng, kích thước, lọc trùng tệp và tính dung lượng ra khỏi component giao diện.
- **Làm như thế nào:**
  - Chuyển các hàm `formatFileSize(bytes)`, `normalizeRelativePath(file)`, `extractFolder(relPath)`, `getFileKey(file, relPath)`, `toFileItem(file)` sang file này.
  - Thay hàm `pickFileIcon(item)` (vốn đang trả về component React Lucide) bằng hàm thuần `classifyFileType(item)` trả về chuỗi định danh `'image' | 'archive' | 'code' | 'document' | 'generic'`.
  - Viết hàm tổng hợp `processIncomingFiles({ currentItems, rawFiles, accept, multiple, maxSize, maxFiles })`:
    - Kiểm tra MIME type / đuôi tệp theo `accept` và dung lượng theo `maxSize`, gom các tệp vi phạm vào mảng `rejections` kèm thông điệp tiếng Việt.
    - Lọc bỏ tệp trùng khóa `getFileKey` với `currentItems`, cắt theo giới hạn `maxFiles` (nếu `maxFiles > 0`), và tính `stats = { fileCount, folderCount, totalBytes }`.

#### 3) Tạo `src/domain/topologyGraph.js` *(rút từ `TopologyBoard.jsx`)*
- **Cần làm gì:** Gom toàn bộ phép toán tọa độ khung nhìn (world/screen) và các phép sửa đổi đồ thị `{ nodes, links }` về một module thuần bất biến.
- **Làm như thế nào:**
  - Định nghĩa các hằng số kích thước chuẩn: `NODE_W = 120`, `NODE_H = 72`, `GRID_STEP = 24`, `MIN_ZOOM = 0.4`, `MAX_ZOOM = 2.0`.
  - Viết nhóm hàm toán học khung nhìn (nhận `rect = { left, top, width, height }` dưới dạng object số thuần, không nhận `HTMLElement`):
    - `clamp(val, min, max)` và `snapToGrid(val)`.
    - `screenToWorld({ clientX, clientY, rect, view })` → `{ x, y }`.
    - `zoomAtPoint({ view, nextZoomRaw, rect, clientX, clientY })` → `{ x, y, zoom }`.
    - `computeFitView({ nodes, rect, padding = 40 })` → `{ x, y, zoom }`.
  - Viết nhóm hàm biến đổi đồ thị (luôn trả về `{ nodes: nextNodes, links: nextLinks }` mới):
    - `addNode(graph, { id, type, label, ip, x, y })` (tự `snapToGrid` tọa độ).
    - `moveNode(graph, { nodeId, x, y, snap = true })`.
    - `patchNode(graph, { nodeId, patch })`.
    - `addLink(graph, { id, fromId, toId })` (bỏ qua nếu `fromId === toId` hoặc đã tồn tại cặp nối `from↔to` theo bất kỳ chiều nào).
    - `removeNode(graph, nodeId)` (lọc bỏ cả các `link` có `from === nodeId || to === nodeId`).
    - `removeLink(graph, linkId)`.

#### 4) Tạo `src/domain/packetFlow.js` *(rút từ `NetworkInspector.jsx` & `PacketSimulation.jsx`)*
- **Cần làm gì:** Chuẩn hóa bộ điều khiển bước gói tin dùng chung cho cả `PacketPreview`, `LearningInterface` và `PacketSimulation`.
- **Làm như thế nào:**
  - Viết các hàm chuyển bước thuần: `getStepAt(steps, index)`, `stepForward(steps, index, { loop = false })`, `stepBackward(steps, index)`.
  - Viết hàm `extractLayerInspectData(step, selectedLayerId)` trả về dữ liệu tiêu đề PDU, trường header (Source/Dest IP, Port, MAC, TTL, Flag) và giải thích tương ứng dưới dạng object dữ liệu thuần.

---

### Hạng mục 1.3: Tạo tiện ích DOM chống XSS (`src/utils/dom.js`)

- **Cần làm gì:** Cung cấp bộ hàm dựng cây DOM nhanh, gọn và tự động chặn lỗ hổng XSS khi hiển thị dữ liệu động ở tầng `.ui.js`.
- **Làm như thế nào:**
  1. Viết `escapeHtml(value)` thay thế `& < > " '` bằng HTML entity tương ứng.
  2. Viết `h(tag, attrs = {}, children = [])`:
     - Tạo thẻ bằng `document.createElement(tag)` (hoặc `document.createElementNS('http://www.w3.org/2000/svg', tag)` cho hàm phụ `svgEl(tag, attrs, children)` phục vụ vẽ dây nối trong `TopologyBoard.ui.js`).
     - Gán `className`, `dataset`, biến CSS tùy chỉnh (`el.style.setProperty('--x', val)`), thuộc tính boolean (`disabled`, `hidden`, `checked`) và sự kiện `onClick` → `addEventListener('click', fn)`.
     - Mọi phần tử con kiểu chuỗi/số đều chèn qua `document.createTextNode(String(child))` — không bao giờ đi qua `innerHTML`.
  3. Viết `clearAndMount(container, content)` dùng `container.replaceChildren(...)` để thay thế nội dung gọn và tự hủy cây con cũ.

---

### Hạng mục 1.4: Xây dựng Global Store thuần Logic (`src/store/appStore.js`)

- **Cần làm gì:** Chuyển toàn bộ dữ liệu và hàm nghiệp vụ từ `src/store/AppContext.jsx` sang một đối tượng Singleton `appStore` kế thừa `EventTarget`, loại bỏ hoàn toàn cả React Hooks lẫn lệnh chạm DOM.
- **Làm như thế nào:**
  1. Giữ nguyên 3 hằng số khóa lưu trữ:
     - `STORAGE_KEY = 'netwiz_superhero_demo_v3_state'`
     - `THEME_KEY = 'netwiz_v3_theme'`
     - `CALM_KEY = 'netwiz_v3_calm_mode'`
  2. Tạo `class AppStore extends EventTarget`:
     - Khởi tạo các thuộc tính: `state`, `theme`, `calmMode`, `apiStatus` (`'idle' | 'loading' | 'connected' | 'offline'`), `apiError`, `toasts`.
     - Viết `emitChange(topic)`: phát cả sự kiện chi tiết `change:${topic}` (`change:state`, `change:role`, `change:display`, `change:api`, `change:toasts`) lẫn sự kiện tổng `change`.
     - Viết `subscribeEvent(eventName, callback)` trả về hàm `unsubscribe()`.
     - Viết `updateState(updater)`: tính state mới, ghi `localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state))`, nếu `prevRole !== nextRole` thì phát thêm `change:role`, sau đó phát `change:state`.
  3. Chuyển nguyên vẹn toàn bộ các phương thức nghiệp vụ từ `AppContext.jsx` vào lớp `AppStore`:
     - Thay `useCallback((...) => { ... }, [...])` thành method thông thường của class.
     - Thay `setState((prev) => ...)` thành `this.updateState((prev) => ...)`.
     - **Điểm tách DOM quan trọng:** Trong `toggleTheme()` và `toggleCalmMode()`, chỉ cập nhật `this.theme` / `this.calmMode`, lưu `localStorage`, gọi `this.addToast(...)` và phát `this.emitChange('display')` — **xóa** các dòng `document.documentElement.setAttribute(...)` khỏi Store.
  4. Bổ sung `reloadFromStorage()` để đọc lại `localStorage` và phát sự kiện cập nhật khi nhận tín hiệu thay đổi từ tab trình duyệt khác trong chế độ Multi-Page.

---

### Hạng mục 1.5: Xây dựng Bộ Khung Điều Phối Multi-Page (`src/mpa/`)

1. **`src/mpa/routes.js` *(Logic thuần)*:**
   - Tạo object `ROUTE_TABLE` ánh xạ đủ 28 `routeId` sang `{ id, path, access, title }` (theo đúng bảng mục 5 trong [`README.md`](./README.md)).
   - Xuất hàm `defaultRouteForRole(role)` (`student` → `'student-dashboard'`, `lecturer` → `'lecturer-dashboard'`, `admin` → `'admin-dashboard'`, mặc định `'landing'`).
2. **`src/mpa/guard.logic.js` *(Logic thuần)*:**
   - Viết hàm `evaluateRouteAccess({ routeId, currentRole })`: kiểm tra `ROUTE_TABLE[routeId]`, trả về `{ allowed: true, redirectTo: null }` nếu hợp lệ, `{ allowed: false, redirectTo: '404' }` nếu không tồn tại, hoặc `{ allowed: false, redirectTo: '403' }` nếu `access !== 'public' && access !== currentRole`.
3. **`src/mpa/links.js` *(Tính URL tương đối cho GitHub Pages)*:**
   - Đọc `const rootPrefix = document.documentElement.dataset.root || '.'`.
   - Viết `resolveRouteUrl(routeId, queryParams = {})` ghép `${rootPrefix}/${entry.path}` kèm `?key=val` từ `URLSearchParams` (nếu đang ở `index.html` và đích cũng là `index.html` thì trả `./index.html`).
   - Viết `navigateTo(routeId, queryParams = {})` gán `window.location.href = resolveRouteUrl(...)`.
4. **`src/mpa/themeSync.ui.js` *(Đồng bộ hiển thị lên DOM)*:**
   - Viết hàm `initThemeSync(store)`: đọc `store.theme` và `store.calmMode` gán lên `document.documentElement` (`data-theme`, `data-calm`), cập nhật `<meta name="theme-color">`, và đăng ký `store.subscribeEvent('change:display', applyToDom)`.
5. **`src/mpa/bootPage.js` *(Quy trình khởi chạy chuẩn cho mọi trang `.html`)*:**
   - Thực hiện tuần tự 6 bước khi một trang `.html` tải lên:
     1. Kiểm tra `evaluateRouteAccess({ routeId, currentRole: appStore.state?.role ?? 'guest' })`; nếu `!allowed` thì `window.location.replace(resolveRouteUrl(redirectTo, { from: routeId }))` và dừng.
     2. Gọi `initThemeSync(appStore)`.
     3. Để sẵn điểm nối shell/toast trong `bootPage.js`. Bàn giao điểm nối này cho Phần 2 để gắn `AcademyShell` và `ToastContainer` sau khi bản nền đã merge.
     4. Đọc query params: `const query = Object.fromEntries(new URLSearchParams(window.location.search))`.
     5. Khởi tạo `const logic = createLogic({ store: appStore, query, navigateTo })`, `const ui = mountUI(document.getElementById('page-root'), logic.actions)`, và nối `logic.subscribe((vm) => ui.update(vm))`.
     6. Lắng nghe `appStore.subscribeEvent('change:role', ...)` (nếu người dùng đổi vai trò hoặc đăng xuất ngay trên thanh Header khiến không còn quyền ở trang hiện tại → tự chuyển về `defaultRouteForRole(newRole)`), lắng nghe `window.addEventListener('storage', ...)` và gọi `appStore.syncFromApi()` chạy nền.

---

### Hạng mục 1.6: Cấu hình `vite.config.js` tự động gom các trang `.html`

- **Cần làm gì:** Cho phép Vite build cùng lúc `index.html` và tất cả các file `.html` trong thư mục `pages/` mà không phải sửa tay `vite.config.js` mỗi khi thêm trang mới.
- **Làm như thế nào:**
  - Dùng `node:fs` (`existsSync`, `readdirSync`) quét đệ quy thư mục `pages/` (nếu thư mục `pages/` đã tồn tại) để điền toàn bộ đường dẫn `.html` vào `build.rollupOptions.input`.
  - Giữ `base: './'` để đảm bảo đường dẫn tài sản tĩnh tương đối trên GitHub Pages.
  - Giữ `plugins: [react()]` trong giai đoạn chuyển tiếp đến khi Phần 7 gỡ React. Phần 3 phụ trách thay `index.html` trên nhánh MPA, nên lưu mốc commit SPA để các thành viên có thể đối chiếu hành vi cũ trong checkout riêng.

---

## 3. Cách Kiểm Chứng Hoàn Thành Phần 1

1. **Kiểm tra độc lập không cần trình duyệt (Node.js):**
   ```powershell
   node --input-type=module -e "import './src/domain/listReorder.js'; import './src/domain/fileIntake.js'; import './src/domain/topologyGraph.js'; import './src/domain/packetFlow.js'; import './src/mpa/guard.logic.js'; console.log('Pure modules OK');"
   ```
2. **Kiểm tra ranh giới `UI !== Logic`:**
   ```powershell
   Select-String -Path (Get-ChildItem -Path src\domain, src\store -Recurse -Filter *.js).FullName, src\mpa\routes.js, src\mpa\guard.logic.js -Pattern "\b(document|HTMLElement|querySelector|getElementById|innerHTML|classList)\b"
   ```
   *(Phải trả về rỗng — 0 dòng vi phạm).*
3. **Kiểm tra build:** Chạy `npm run build` hoàn tất với mã thoát `0`.
