# Kế Hoạch Tổng Thể Viết Lại Mã Nguồn NetWiz Sang Thuần HTML, CSS & JS (Multi-Page)

> **Trạng thái:** `COMPLETED` — Kế hoạch chuyển đổi đã hoàn tất trên `dev`. Các phân công và ví dụ bên dưới là bản lưu lịch sử. Tham khảo [tiến trình](../../PROJECT_PROGRESS.md), [quy trình hiện hành](../workflow.md), [API nền tảng](core-api.md) và [API component](components-api.md).
> **Phạm vi** — Viết lại giao diện và điều hướng của **NetWiz** từ React 18 + JSX sang HTML5, CSS3 và Vanilla JavaScript (ES Modules), theo kiến trúc Multi-Page Application (MPA) gồm 28 trang HTML.

---

## 1. Bảng phân việc theo Part

Điền người phụ trách cho từng Part. **Bạn phụ trách toàn bộ component ở Phần 2 và tự điền tên vào Part của role mình nhận.** Một người có thể nhận nhiều role nếu cần. Mỗi role có tài liệu, nhánh và PR riêng.

| Part | Người phụ trách | Phạm vi chính | Điều kiện nghiệm thu |
| :--- | :--- | :--- | :--- |
| [1 · Nền tảng MPA](./part-1-foundation-and-core.md) | ___ | `src/mpa/`, store, Vite, helper DOM và domain dùng chung | Build MPA, công bố hợp đồng dùng chung |
| [2 · Toàn bộ component](./part-2-components-and-shell.md) | **Bạn** | Ba nhóm component, CSS component, shell, widget trong Student và hai trang 403/404 | Chạy trên nền tảng Phần 1 |
| [3 · Guest](./part-3-guest-module.md) | ___ | 8 trang trong `index.html` và `pages/guest/`, mã trong `src/features/guest/pages/` | Phần 1–2 sẵn sàng |
| [4 · Student](./part-4-student-module.md) | ___ | 8 trang trong `pages/student/` và `src/features/student/pages/` | Phần 1–2 sẵn sàng |
| [5 · Lecturer](./part-5-lecturer-module.md) | ___ | 8 trang trong `pages/lecturer/` và `src/features/lecturer/pages/` | Phần 1–2 sẵn sàng |
| [6 · Admin](./part-6-admin-module.md) | ___ | 2 trang trong `pages/admin/` và `src/features/admin/pages/` | Phần 1–2 sẵn sàng |
| [7 · Tích hợp và phát hành](./part-7-integration-and-cutover.md) | ___ | Kiểm thử xuyên vai trò, dọn React/JSX, đóng gói và cập nhật tài liệu | Phần 1–6 đã merge và kiểm thử |

### Cách làm song song

1. **Chốt hợp đồng trước.** Người làm Phần 1 chia sẻ danh mục `routeId` và tham số URL, chữ ký `bootPage`, API và dữ liệu mẫu của `appStore`, các hàm domain dùng chung. Bạn chia sẻ khuôn HTML, class `.nw-*` và hợp đồng từng widget gồm đường dẫn import, props, sự kiện và payload.
2. **Bắt đầu từng role trên nhánh riêng.** Khi các hợp đồng đã rõ, Phần 3–6 có thể làm song song với nhau và với phần còn lại của Phần 1–2. Trong lúc chờ mã dùng chung, mỗi người có thể dựng HTML/CSS và kiểm tra logic trang với store hoặc view model mẫu. Nếu cần thử một luồng đi sang role khác chưa có trang, kiểm tra `routeId` và tham số đích, rồi ghi lại luồng để chạy ở Phần 7.
3. **Lấy mã dùng chung từ nhánh tích hợp MPA.** Có thể dùng `refactor/mpa-vanilla` làm nhánh tích hợp. Merge nền tảng và component khi đã kiểm chứng, sau đó cập nhật từng nhánh role từ nhánh tích hợp, chạy lại tiêu chí của Part và gửi PR riêng. Bốn PR role có thể nhập theo thứ tự bất kỳ khi đạt tiêu chí.
4. **Chuyển đổi ở PR Phần 7.** Chạy các luồng xuyên vai trò sau khi đủ bốn role rồi mới gỡ mã và dependency React cũ.

### Ranh giới sửa file và bàn giao

- **Người làm role** sửa HTML, CSS bố cục và bộ `*.logic.js` / `*.ui.js` / `*.entry.js` của trang thuộc role đó. Mỗi trang gọi adapter component từ UI của trang và gọi store hoặc domain từ logic của trang.
- **Bạn phụ trách component** trong `src/components/`, CSS component dùng chung và cả `src/features/student/components/` (`MissionPanel`, `NetworkInspector`). Phần 2 cũng phụ trách bản nối shell/toast tại điểm tích hợp do Phần 1 cung cấp.
- **Người làm nền tảng** phụ trách route, guard, store, helper DOM và các module domain dùng chung, kể cả logic thuần rút từ widget cũ. Nếu một role cần thêm route, action store, thay đổi dữ liệu dùng chung hoặc callback widget, ghi yêu cầu cụ thể cho người phụ trách Phần 1 hoặc Phần 2 để cập nhật tại nguồn.
- **Mỗi PR role** ghi danh sách trang, kết quả `npm run build`, luồng chính đã thử và các phụ thuộc còn mở. Kiểm tra từng trang bằng URL trực tiếp với dữ liệu demo và thử cả trường hợp sai quyền đối với trang có phân quyền.

---

## 2. Bốn Quy Tắc Kiến Trúc Bắt Buộc (Làm Như Thế Nào Để Đúng Chuẩn)

### Quy tắc 1: Tách biệt tuyệt đối UI và Logic — Không viết chung 1 file (`UI !== Logic`)

Mỗi chức năng/màn hình bắt buộc tách riêng phần giao diện và phần xử lý dữ liệu ra các file khác nhau:

- **Cách viết file Tầng UI (`*.ui.js`):**
  - **Nhiệm vụ:** Tạo/cập nhật cây DOM (qua `src/utils/dom.js`), bật/tắt class CSS, đọc giá trị thô từ sự kiện giao diện (`click`, `input`, `change`, `submit`, `keydown`, `pointer*`, `drag*`), truyền giá trị thô đó vào callback `actions.onXxx(...)`, và nhận đối tượng `viewModel` đã tính sẵn để vẽ lên màn hình (`update(viewModel)`).
  - **Cấm tuyệt đối:** Không `import` từ `src/store/`, `src/services/api/`, `src/domain/` hay `localStorage`; không viết thuật toán lọc/sắp xếp nghiệp vụ, không tính IP/điểm số/tiến độ, không tự kiểm tra quyền RBAC.
- **Cách viết file Tầng Logic (`*.logic.js`, `src/domain/*.js`, `src/store/*.js`):**
  - **Nhiệm vụ:** Giữ trạng thái dữ liệu, kiểm tra hợp lệ biểu mẫu/nghiệp vụ (validation), lọc/tìm kiếm/sắp xếp, gọi `src/domain/*`, `appStore`, `src/services/api/*` và kết xuất đối tượng `viewModel` thuần dữ liệu cho tầng UI.
  - **Cấm tuyệt đối:** Không dùng `document`, `HTMLElement`, `window` DOM event, `querySelector`, `getElementById`, `innerHTML`, `classList` hay tên class CSS `.nw-*`. Mọi file `.logic.js` phải chạy được trực tiếp trên môi trường Node.js thuần.
- **Cách viết file Kết nối mỏng (`*.entry.js` — tối đa ~20–30 dòng):**
  - Chỉ gọi `bootPage({ routeId, createLogic, mountUI })` để khởi tạo `logic`, gắn `ui` vào `#page-root` và nối luồng 1 chiều `logic.subscribe((vm) => ui.update(vm))`. Không đặt thuật toán hay mã dựng DOM chi tiết tại đây.

### Quy tắc 2: Component có sự kiện CHỈ xử lý sự kiện GUI, không chứa logic thuần

- **Làm gì:** Trong các component có tương tác, chỉ giữ lại trạng thái phục vụ hiển thị/vật lý trên màn hình: đang mở hay đóng menu (`isOpen`), tọa độ kéo/zoom khung nhìn (`view.x`, `view.y`, `view.zoom`, `isPanning`), trạng thái đang kéo chuột qua vùng thả (`isDragOver`), con trỏ tab, bộ đếm phát hoạt ảnh (`playTimerId`).
- **Làm thế nào:** Khi người dùng kết thúc một thao tác làm thay đổi dữ liệu (thả mục vừa kéo, nối xong 2 thiết bị, chọn tệp xong, bấm Kiểm tra), component chỉ gọi callback báo thao tác GUI kèm dữ liệu thô (ví dụ `guiEvents.onRequestMove({ fromIndex, toIndex, shiftKey })`). Tầng `.logic.js` của trang sẽ nhận sự kiện đó, gọi hàm thuần trong `src/domain/*.js` để tính mảng/đồ thị mới rồi truyền ngược dữ liệu mới xuống `widget.update(nextProps)`.

### Quy tắc 3: Hệ thống 3 Nhóm Component & Hợp đồng Adapter cho Nhóm 3

1. **Nhóm 1 — Stateless CSS Primitives (0 file JS):**
   - Gồm `Button`, `Badge`, `Panel`, `ProgressBar`, `TextLink`, `FormControls`.
   - **Cách làm:** Định nghĩa các class phẳng `.nw-*` trong `src/styles/components.css` và viết trực tiếp thẻ HTML chuẩn trong trang `.html` hoặc tạo qua `h('button', { className: 'nw-btn nw-btn-primary' }, 'Lưu')`.
2. **Nhóm 2 — Shared Layout & Feedback (Placeholder HTML + hàm `mount` dùng chung):**
   - Gồm `AcademyShell` (`#shell-header`, `#shell-footer`), `ToastContainer` (`#toast-root`), `DataFeedback` (9 trạng thái chuẩn BTL-23) và `icons.ui.js` (`[data-icon="..."]`).
   - **Cách làm:** Đặt các thẻ `<div id="shell-header"></div>` rỗng trong mọi file `.html`; hàm `bootPage()` tự động dựng giao diện khung chung mà không phải copy-paste HTML header vào 28 file.
3. **Nhóm 3 — Interactive GUI Widgets theo Cách 3A (Factory Function) + Hợp đồng Adapter cố định:**
   - Gồm 9 widget: `Tabs`, `Dropdown`, `Modal` (`ConfirmDialog`), `ImageFigure`, `SortableList`, `FileDropzone`, `TopologyBoard`, `NetworkInspector`, `MissionPanel`.
   - **Cách làm để dễ thay đổi trong tương lai:** Bọc toàn bộ 9 widget dưới cùng một chữ ký hàm khởi tạo:
     ```js
     const widget = create<WidgetName>(containerEl, initialViewProps, guiEvents);
     // Chỉ giao tiếp từ bên ngoài qua 2 phương thức:
     // widget.update(nextViewProps);
     // widget.destroy();
     ```
   - Code bên ngoài (`<PageName>.ui.js`) không bao giờ `querySelector` vào DOM nội bộ của widget. Nhờ vậy, nếu tương lai đổi Nhóm 3 sang Web Components (`customElements.define`) hoặc đổi `TopologyBoard` sang `<canvas>`, chỉ cần sửa bên trong file `<WidgetName>.ui.js`, toàn bộ 28 màn hình giữ nguyên.

### Quy tắc 4: Bảo toàn Hệ thống Thiết kế 12 Màu Phẳng & Tài sản Hiện có

- Chỉ dùng biến màu từ `src/styles/tokens.css` (**không mã màu hex cứng ngoài `tokens.css`, không `rgba()`, không `color-mix()`**), tự động tương thích `[data-theme="dark"|"light"]` và `[data-calm="true"]`.
- Component chỉ quản lý `padding` và hình dáng bên trong, không tự đặt `margin` ngoài (khoảng cách giữa các khối do Layout cha quyết định bằng `gap`).
- Giữ nguyên 3 khóa `localStorage` (`netwiz_superhero_demo_v3_state`, `netwiz_v3_theme`, `netwiz_v3_calm_mode`), `db.json` (`json-server`) và 20 file `.js` thuần sẵn có.

---

## 3. Khuôn Mẫu Triển Khai 1 Màn Hình Chuẩn (Step-by-Step Blueprint)

Khi viết lại màn hình hệ thống hoặc màn hình theo role (Phần 2–6), thực hiện 4 bước theo khuôn mẫu sau:

```mermaid
flowchart LR
  Step1["Bước 1: Tạo file .html ngữ nghĩa + gắn .layout.css"] --> Step2["Bước 2: Viết <Page>.logic.js (State, Validation, Store -> ViewModel)"]
  Step2 --> Step3["Bước 3: Viết <Page>.ui.js (Render ViewModel, gắn Widget Nhóm 3 & bắn guiActions)"]
  Step3 --> Step4["Bước 4: Viết <Page>.entry.js (~20 dòng gọi bootPage nối Logic <-> UI)"]
```

### Mẫu code chuẩn cho 3 file JS của một màn hình

```js
// 1) ExamplePage.logic.js — 100% Logic thuần (0 DOM, 0 CSS)
export function createExamplePageLogic({ store, query, navigateTo }) {
  let keyword = query.q || '';
  const listeners = new Set();

  function getViewModel() {
    const courses = (store.state.courses || []).filter((c) =>
      c.title.toLowerCase().includes(keyword.trim().toLowerCase()),
    );
    return {
      keyword,
      courses,
      isEmpty: courses.length === 0,
    };
  }

  function notify() {
    const vm = getViewModel();
    listeners.forEach((fn) => fn(vm));
  }

  const unsubStore = store.subscribeEvent('change:state', notify);

  return {
    getViewModel,
    subscribe(fn) {
      listeners.add(fn);
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      setKeyword(rawValue) {
        keyword = String(rawValue ?? '');
        notify();
      },
      openCourse(courseId) {
        navigateTo('course-preview', { courseId });
      },
    },
    destroy() {
      unsubStore();
      listeners.clear();
    },
  };
}
```

```js
// 2) ExamplePage.ui.js — 100% Giao diện & Sự kiện GUI (0 Store, 0 API, 0 Domain)
import { h, clearAndMount } from '../../../../utils/dom.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';

export function mountExamplePageUI(rootEl, actions) {
  const searchInput = rootEl.querySelector('[data-ref="search-input"]');
  const listContainer = rootEl.querySelector('[data-ref="course-list"]');

  const onInput = (e) => actions.setKeyword(e.target.value);
  searchInput?.addEventListener('input', onInput);

  function update(vm) {
    if (searchInput && document.activeElement !== searchInput) {
      searchInput.value = vm.keyword;
    }
    if (vm.isEmpty) {
      clearAndMount(listContainer, renderFeedbackState({
        status: 'empty',
        title: 'Không tìm thấy khóa học phù hợp',
      }));
      return;
    }
    const cards = vm.courses.map((course) =>
      h('article', { className: 'nw-panel' }, [
        h('h3', { className: 'nw-panel-title' }, course.title),
        h('button', {
          type: 'button',
          className: 'nw-btn nw-btn-primary nw-btn-sm',
          onClick: () => actions.openCourse(course.id),
        }, 'Xem khóa học'),
      ]),
    );
    clearAndMount(listContainer, cards);
  }

  return {
    update,
    destroy() {
      searchInput?.removeEventListener('input', onInput);
    },
  };
}
```

```js
// 3) ExamplePage.entry.js — Điểm nối mỏng (~12 dòng)
import { bootPage } from '../../../../mpa/bootPage.js';
import { createExamplePageLogic } from './ExamplePage.logic.js';
import { mountExamplePageUI } from './ExamplePage.ui.js';

bootPage({
  routeId: 'discovery',
  createLogic: createExamplePageLogic,
  mountUI: mountExamplePageUI,
});
```

---

## 4. Cây Thư Mục Mục Tiêu Toàn Dự Án

```text
NetWiz/
├── db.json                                       # Cơ sở dữ liệu Mock API (JSON Server)
├── package.json                                  # 0 React, chỉ còn devDependencies: vite + json-server
├── vite.config.js                                # Multi-page build (base: './' cho GitHub Pages)
├── index.html                                    # Trang chủ Học viện (Route: landing)
├── pages/
│   ├── shared/
│   │   ├── 403.html                              # Không đủ quyền truy cập
│   │   └── 404.html                              # Không tìm thấy trang
│   ├── guest/                                    # 7 trang Khách còn lại (cùng index.html = 8 trang)
│   │   ├── discovery.html
│   │   ├── course-preview.html
│   │   ├── packet-preview.html
│   │   ├── shared-note.html
│   │   ├── topic-feedback.html
│   │   ├── login.html
│   │   └── register.html
│   ├── student/                                  # 8 trang Sinh viên
│   │   ├── dashboard.html
│   │   ├── learning.html
│   │   ├── topology-editor.html
│   │   ├── packet-sim.html
│   │   ├── network-calc.html
│   │   ├── protocol-flashcards.html
│   │   ├── boss-battle.html
│   │   └── notes.html
│   ├── lecturer/                                 # 8 trang Giảng viên đang hoạt động
│   │   ├── dashboard.html
│   │   ├── classrooms.html
│   │   ├── grading.html
│   │   ├── knowledge.html
│   │   ├── topology-builder.html
│   │   ├── exercise-build.html
│   │   ├── proposals.html
│   │   └── analytics.html
│   └── admin/                                    # 2 trang Quản trị viên
│       ├── dashboard.html
│       └── moderation.html
├── public/
│   └── images/                                   # Ảnh tĩnh Hero & Boss
└── src/
    ├── mpa/                                      # Bộ khung điều phối Multi-Page
    │   ├── routes.js                             # Danh mục 28 routeId, đường dẫn .html & luật quyền RBAC (Logic thuần)
    │   ├── guard.logic.js                        # Hàm thuần kiểm tra quyền truy cập route theo vai trò
    │   ├── links.js                              # Tính đường dẫn tương đối theo data-root & query string
    │   ├── themeSync.ui.js                       # Đồng bộ data-theme, data-calm, meta theme-color lên DOM
    │   └── bootPage.js                           # Điểm khởi chạy chung cho mọi trang .html
    ├── styles/
    │   ├── tokens.css                            # Giữ nguyên 100% (12 màu phẳng Dark/Light/Calm)
    │   ├── base.css                              # Giữ nguyên 100%
    │   ├── typography.css                        # Giữ nguyên 100%
    │   ├── layout.css                            # Giữ nguyên 100%
    │   ├── animations.css                        # Giữ nguyên 100%
    │   ├── components.css                        # [MỚI] Gom toàn bộ CSS phẳng .nw-* của Nhóm 1, 2, 3
    │   └── index.css                             # Import tập trung các file CSS nền + components.css
    ├── constants/                                # Giữ nguyên 3 file .js
    ├── types/                                    # Giữ nguyên 6 file .js (JSDoc @typedef)
    ├── utils/
    │   ├── date.js                               # Giữ nguyên (Logic thuần)
    │   └── dom.js                                # [MỚI] Helper tạo DOM & escapeHtml chống XSS (Chỉ tầng UI dùng)
    ├── domain/                                   # 100% Logic nghiệp vụ thuần (0 DOM)
    │   ├── subnetCalculator.js                   # Giữ nguyên
    │   ├── topologyValidator.js                  # Giữ nguyên
    │   ├── topologyGraph.js                      # [MỚI] Tách phép toán đồ thị/tọa độ từ TopologyBoard
    │   ├── listReorder.js                        # [MỚI] Tách hàm reorderItems (insert/swap) từ SortableList
    │   ├── fileIntake.js                         # [MỚI] Tách kiểm tra/thống kê tệp từ FileDropzone
    │   └── packetFlow.js                         # [MỚI] Tách máy trạng thái mô phỏng gói tin từ NetworkInspector
    ├── store/
    │   └── appStore.js                           # [MỚI] Global Store (EventTarget thuần logic, 0 DOM)
    ├── services/api/                             # Giữ nguyên 7 file .js
    ├── data/mockData.js                          # Giữ nguyên
    ├── components/
    │   ├── layout/AcademyShell/
    │   │   ├── AcademyShell.logic.js             # Tính menu theo role, % Boss, số lượng badge cảnh báo
    │   │   ├── AcademyShell.ui.js                # Render Header/Footer & đóng/mở menu GUI
    │   │   └── AcademyShell.css                  # Phẳng hóa từ AcademyShell.module.css
    │   └── ui/
    │       ├── icons.ui.js                       # Bộ SVG icon inline & hydrateIcons([data-icon])
    │       ├── DataFeedback/                     # DataFeedback.ui.js + ToastContainer.ui.js + DataFeedback.css
    │       ├── Tabs/                             # Tabs.ui.js + Tabs.css (Nhóm 3 Adapter)
    │       ├── Dropdown/                         # Dropdown.ui.js + Dropdown.css (Nhóm 3 Adapter)
    │       ├── Modal/                            # Modal.ui.js + Modal.css (Nhóm 3 Adapter)
    │       ├── ImageFigure/                      # ImageFigure.ui.js + ImageFigure.css (Nhóm 3 Adapter)
    │       ├── SortableList/                     # SortableList.ui.js + SortableList.css (Nhóm 3 Adapter)
    │       ├── FileDropzone/                     # FileDropzone.ui.js + FileDropzone.css (Nhóm 3 Adapter)
    │       └── TopologyBoard/                    # TopologyBoard.ui.js + TopologyBoard.css (Nhóm 3 Adapter)
    └── features/
        ├── shared/pages/
        │   ├── ForbiddenPage/                    # ForbiddenPage.{logic.js,ui.js,entry.js,layout.css}
        │   └── NotFoundPage/                     # NotFoundPage.{logic.js,ui.js,entry.js,layout.css}
        ├── guest/pages/<8 trang>/                # <Page>.{logic.js,ui.js,entry.js,layout.css}
        ├── student/
        │   ├── components/
        │   │   ├── MissionPanel/                 # MissionPanel.ui.js + MissionPanel.css (Nhóm 3 Adapter)
        │   │   └── NetworkInspector/             # NetworkInspector.ui.js + NetworkInspector.css (Nhóm 3 Adapter)
        │   └── pages/<8 trang>/                  # <Page>.{logic.js,ui.js,entry.js,layout.css}
        ├── lecturer/pages/<8 trang>/             # <Page>.{logic.js,ui.js,entry.js,layout.css}
        └── admin/pages/<2 trang>/                # <Page>.{logic.js,ui.js,entry.js,layout.css}
```

---

## 5. Danh Mục Ánh Xạ 28 Trang `.html`, Tham Số URL & Widget Sử Dụng

| STT | `routeId` | Đường dẫn File HTML (MPA) | Đối chiếu mẫu `BTL-23` (`docs/screen-list.md`) | Quyền RBAC | Query Params & Widget Nhóm 3 sử dụng | Phần |
| :-: | :--- | :--- | :--- | :---: | :--- | :---: |
| 1 | `landing` | `index.html` | `index.html` | Public | Không dùng widget Nhóm 3 (chỉ Nhóm 1 & 2) | Phần 3 |
| 2 | `discovery` | `pages/guest/discovery.html` | `visitor-packet-preview.html` *(khóa học)* | Public | `?q=...&level=...` | Phần 3 |
| 3 | `course-preview` | `pages/guest/course-preview.html` | `visitor-packet-preview.html` *(chi tiết)* | Public | `?courseId=...` | Phần 3 |
| 4 | `packet-preview` | `pages/guest/packet-preview.html` | `visitor-packet-preview.html` | Public | Bộ điều khiển bước gói tin GUI | Phần 3 |
| 5 | `shared-note` | `pages/guest/shared-note.html` | `visitor-topic-feedback.html` *(ghi chú)* | Public | `?noteId=...` | Phần 3 |
| 6 | `topic-feedback` | `pages/guest/topic-feedback.html` | `visitor-topic-feedback.html` | Public | Form góp ý + bộ lọc trạng thái | Phần 3 |
| 7 | `login` | `pages/guest/login.html` | `login.html` | Public | `?redirect=...` | Phần 3 |
| 8 | `register` | `pages/guest/register.html` | `register.html` | Public | Form đăng ký | Phần 3 |
| 9 | `student-dashboard` | `pages/student/dashboard.html` | `student-dashboard.html` | Student | Nhóm 1 (`ProgressBar`, `HeroHealthBar`) | Phần 4 |
| 10 | `learning` | `pages/student/learning.html` | `student-packet-sim.html` *(học bài)* | Student | `?chapterId=...&lessonId=...` · `MissionPanel`, `NetworkInspector`, `ImageFigure` | Phần 4 |
| 11 | `topology-editor` | `pages/student/topology-editor.html` | `student-topology-editor.html` | Student | `TopologyBoard`, `Tabs`, `ConfirmDialog` | Phần 4 |
| 12 | `packet-sim` | `pages/student/packet-sim.html` | `student-packet-sim.html` | Student | `Tabs` + điều khiển hoạt ảnh gói tin | Phần 4 |
| 13 | `network-calc` | `pages/student/network-calc.html` | `student-network-calculation.html` | Student | `Tabs` | Phần 4 |
| 14 | `protocol-flashcards` | `pages/student/protocol-flashcards.html` | `student-protocol-flashcards.html` | Student | `Tabs` + lật thẻ bàn phím GUI | Phần 4 |
| 15 | `boss-battle` | `pages/student/boss-battle.html` | `student-network-calculation.html` *(Boss)* | Student | `?chapterId=...` | Phần 4 |
| 16 | `notes` | `pages/student/notes.html` | `student-network-calculation.html` *(sổ tay)* | Student | `Tabs`, `Modal`, `ConfirmDialog` | Phần 4 |
| 17 | `lecturer-dashboard` | `pages/lecturer/dashboard.html` | `teacher-dashboard.html` | Lecturer | Chỉ Nhóm 1 & 2 | Phần 5 |
| 18 | `classrooms` | `pages/lecturer/classrooms.html` | `teacher-grading.html` *(lớp học)* | Lecturer | `Modal` | Phần 5 |
| 19 | `teacher-grading` | `pages/lecturer/grading.html` | `teacher-grading.html` | Lecturer | `?submissionId=...` | Phần 5 |
| 20 | `knowledge` | `pages/lecturer/knowledge.html` | `teacher-exercise-build.html` *(học liệu)* | Lecturer | `SortableList`, `Tabs`, `Modal` | Phần 5 |
| 21 | `teacher-topology-builder` | `pages/lecturer/topology-builder.html` | `teacher-topology-builder.html` | Lecturer | `TopologyBoard` | Phần 5 |
| 22 | `teacher-exercise-build` | `pages/lecturer/exercise-build.html` | `teacher-exercise-build.html` | Lecturer | `Modal`, `Tabs` | Phần 5 |
| 23 | `proposals` | `pages/lecturer/proposals.html` | `teacher-exercise-build.html` *(đồng thuận)* | Lecturer | `Tabs` | Phần 5 |
| 24 | `analytics` | `pages/lecturer/analytics.html` | `teacher-class-analysis.html` | Lecturer | Chỉ Nhóm 1 & 2 | Phần 5 |
| 25 | `admin-dashboard` | `pages/admin/dashboard.html` | `admin-dashboard.html` | Admin | Chỉ Nhóm 1 & 2 | Phần 6 |
| 26 | `moderation` | `pages/admin/moderation.html` | `admin-user-management.html` *(kiểm duyệt)* | Admin | `Tabs`, `Modal`, `ConfirmDialog` | Phần 6 |
| 27 | `403` | `pages/shared/403.html` | `403.html` | Public | `?from=...` | Phần 2 |
| 28 | `404` | `pages/shared/404.html` | `404.html` | Public | Không | Phần 2 |
