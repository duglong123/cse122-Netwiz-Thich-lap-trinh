# Tổ chức Thư mục & Mã nguồn NetWiz (Project Structure)

> **Trạng thái:** `CURRENT / IMPLEMENTED` — Phản ánh cấu trúc thực tế của kiến trúc **MPA 30 trang** thuần HTML5, CSS3 và Vanilla JavaScript (ES Modules) sau Phần 7. Đi kèm với [`docs/architecture.md`](./architecture.md).

---

## 1. Sơ đồ cây thư mục hiện tại

```text
NetWiz/
├── db.json                                # Cơ sở dữ liệu tập trung cho JSON Server
├── index.html                             # Trang chủ MPA (entry gốc)
├── package.json                           # 0 runtime dependencies; devDependencies: vite, json-server
├── vite.config.js                         # base: './', rollupOptions.input quét index.html + pages/**/*.html
├── public/
│   └── images/                            # Ảnh tĩnh Hero & 5 Boss
├── pages/                                 # 29 file HTML MPA còn lại
│   ├── shared/                            # 403.html, 404.html
│   ├── guest/                             # discovery, course-preview, packet-preview, shared-note, topic-feedback, login, register
│   ├── student/                           # dashboard, learning, topology-editor, packet-sim, network-calc, protocol-flashcards, boss-battle, notes
│   ├── lecturer/                          # dashboard, classrooms, grading, knowledge, topology-builder, exercise-build, proposals, analytics
│   └── admin/                             # dashboard, moderation, user-management, device-config
├── src/
│   ├── mpa/                               # routes.js, guard.logic.js, bootPage.js, links.js, themeSync.ui.js
│   ├── styles/
│   │   ├── index.css                      # Entry nhập tập trung CSS nền
│   │   ├── tokens.css                     # Hệ 12 màu phẳng & biến theme (dark/light/calm)
│   │   ├── base.css                       # Reset, html, body, focus, scrollbar
│   │   ├── typography.css                 # Font & lớp kiểu chữ (.display-font, .mono, .eyebrow)
│   │   ├── animations.css                 # @keyframes & luật [data-calm="true"], prefers-reduced-motion
│   │   ├── layout.css                     # Biến và class layout dùng chung
│   │   └── components.css                 # 6 CSS primitives (.nw-btn, .nw-badge, .nw-panel, .nw-progress, .nw-link, .nw-input/select/textarea)
│   ├── domain/                            # Logic thuần không phụ thuộc DOM (fileIntake, listReorder, packetFlow, subnetCalculator, topologyGraph, topologyValidator)
│   ├── constants/                         # inspectorData.js, packetScenarios.js, protocolDeck.js
│   ├── types/                             # JSDoc @typedef domain contracts + index.js
│   ├── utils/                             # date.js, dom.js (helper h(), clearAndMount())
│   ├── store/                             # appStore.js (EventTarget + sync API + 3 khóa localStorage)
│   ├── services/api/                      # apiConfig.js, apiClient.js, index.js & domain services
│   ├── data/
│   │   ├── mockData.js                    # Khởi tạo state cho AppStore
│   │   ├── demo/                          # Dữ liệu offline theo nghiệp vụ
│   │   └── sample/                        # JSON mẫu và createSampleData() theo đặc tả mới
│   ├── components/
│   │   ├── layout/AcademyShell/           # AcademyShell.{logic,ui}.js + AcademyShell.css
│   │   └── ui/                            # 7 widget dùng chung (*.ui.js, *.css), DataFeedback/, ToastContainer.ui.js, icons.ui.js, widget.ui.js
│   └── features/
│       ├── shared/pages/                  # ForbiddenPage/, NotFoundPage/
│       ├── guest/pages/                   # 8 trang Guest
│       ├── student/                       # pages/ (8 trang Student) + components/{MissionPanel,NetworkInspector}/
│       ├── lecturer/pages/                # 8 trang Lecturer trong pages/, lecturerData.logic.js và lecturerWidgets.ui.js ở cấp lecturer/
│       └── admin/pages/                   # AdminDashboard/, ContentModeration/
└── tests/
    ├── core.test.js                       # Unit test routes, guard, store, domain thuần
    ├── guest-student.logic.test.js        # Unit test logic 16 trang Guest & Student
    ├── mpa.chrome.cjs                     # Kiểm tra trình duyệt, cần playwright-core
    └── browser/                           # netwiz.mjs, admin-mpa.test.mjs
```

> `Design/Style/` lưu CSS tham khảo. Component Lab và Page Preview là bản JSX lưu trữ ngoài ứng dụng (`vite.config.js` chỉ quét `index.html` và `pages/**/*.html`).

---

## 2. Chi tiết các thư mục chính

- **`pages/` & `index.html`:** Mỗi file HTML chỉ chứa khung ngữ nghĩa (`#shell-header`, `#page-root`, `#shell-footer`, `#toast-root`), gắn CSS layout của trang và 1 `<script type="module">` trỏ về `<Page>.entry.js`.
- **`src/mpa/`:** Điểm lõi điều phối đa trang — bảng route (`routes.js`), kiểm tra quyền (`guard.logic.js`), tạo đường dẫn tương đối (`links.js`), đồng bộ theme/calm (`themeSync.ui.js`) và khởi chạy trang (`bootPage.js`).
- **`src/features/<role>/pages/<Page>/`:** Mỗi trang có 4 file chính, có thể kèm helper như `LoginPage/authAccounts.logic.js`:
  - `<Page>.logic.js` — logic thuần, không chạm DOM.
  - `<Page>.ui.js` — dựng DOM, gắn widget, chuyển sự kiện thô.
  - `<Page>.entry.js` — file nối mỏng gọi `bootPage`.
  - `<Page>.layout.css` — CSS bố cục riêng của trang.
- **`src/components/ui/`:** 7 widget tương tác dùng chung (`Dropdown`, `FileDropzone`, `ImageFigure`, `Modal`, `SortableList`, `Tabs`, `TopologyBoard`), `DataFeedback/` kèm `ToastContainer.ui.js`, `icons.ui.js` (SVG nội tuyến) và `widget.ui.js`.

---

## 3. Quy tắc đặt tên & ranh giới phụ thuộc

- Tên thư mục và tên cơ sở của trang dùng `PascalCase`: `<Page>.logic.js`, `<Page>.ui.js`, `<Page>.entry.js`, `<Page>.layout.css`.
- File trong `src/components/ui/` và `src/features/student/components/` chỉ chứa `*.ui.js` và `*.css`; **cấm** import từ `store/`, `services/api/` hoặc `domain/`.
- File `*.logic.js`, `src/domain/*.js`, `src/store/*.js`, `src/mpa/routes.js` **cấm** truy cập DOM (`document`, `querySelector`, `innerHTML`, `classList`, `createElement`, ...).
- Các file CSS trong `src/` **cấm** dùng `rgba()`, `color-mix()` hoặc mã `#hex` cứng ngoài `src/styles/tokens.css`.
- Không còn bất kỳ file `.jsx`, `.module.css`, thư mục `src/app/` hay `src/store/AppContext.jsx` nào trong `src/`. Các tệp JSX của công cụ xem thử cũ vẫn nằm trong `Design/`.
