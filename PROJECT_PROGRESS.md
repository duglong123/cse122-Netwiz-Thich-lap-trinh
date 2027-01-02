# Tiến trình Dự án NetWiz (PROJECT_PROGRESS)

Đây là nguồn thông tin trung tâm để theo dõi trạng thái triển khai, cột mốc, hoạt động gần đây và các vấn đề đang mở của **NetWiz (Project: Superhero)** qua nhiều phiên làm việc và nhiều AI Agent.

---

## 1. Project Summary

| Thuộc tính | Giá trị hiện tại (`CONFIRMED`) |
|---|---|
| **Tên dự án** | NetWiz – Project: Superhero (CSE122 Frontend Prototype) |
| **Mục tiêu** | Nền tảng hỗ trợ giảng dạy và học tập môn Mạng máy tính cho 4 vai trò (**Guest, Student, Lecturer, Admin**), kết hợp quản lý học liệu, lớp học, đồng thuận khóa học chung và Gamification. |
| **Giai đoạn hiện tại** | **Phase 4: Pure HTML5 / CSS3 / Vanilla JavaScript Multi-Page Application (28 MPA pages, Zero React)** |
| **Trạng thái tổng thể** | Đã hoàn tất chuyển đổi toàn bộ 28 trang MPA (Phần 1–7), gỡ React, JSX, CSS Modules khỏi `src/` và bỏ toàn bộ runtime dependencies (không khai báo `dependencies`; `devDependencies` chỉ còn `vite` và `json-server`). Toàn bộ 5 kiểm định kiến trúc đều đạt chuẩn (0 JSX/CSS Module, 0 import React, 0 truy cập DOM trong logic/domain/store/routes, 0 import store/api/domain trong UI, 0 `rgba()`/`color-mix()`, 0 `#hex` ngoài `tokens.css`). |
| **Các module chính** | `index.html`, `pages/{shared,guest,student,lecturer,admin}/*.html` (28 trang), `src/mpa/`, `src/components/{layout/AcademyShell/,ui/}`, `src/features/{shared,guest,student,lecturer,admin}/`, `src/domain/`, `src/services/api/`, `src/store/appStore.js`, `src/styles/`, `src/types/` (JSDoc), `db.json`, `tests/`. |

---

## 2. Development Status

> Quy ước trạng thái: `NOT_STARTED` | `IN_PROGRESS` | `BLOCKED` | `REVIEW` | `COMPLETED`

| Task ID | Task | Status | Evidence | Last Updated |
|---|---|---|---|---|
| `TASK-001` | Khởi tạo repository & placeholder gốc | `COMPLETED` | Commit `eeea5f1` (`2026-11-25`); các placeholder 0B và ảnh trùng từng lưu trữ ở `legacy/` và đã xóa sau khi xác minh không còn phụ thuộc (`2026-12-17`) | `2026-12-17` |
| `TASK-002` | Đặc tả yêu cầu gốc UI/UX | `COMPLETED` | Commit `81ed09b`, [`docs/Usage/Prompts/Prompt UI.md`](./docs/Usage/Prompts/Prompt%20UI.md) (428 dòng) | `2026-12-02` |
| `TASK-003` | UI/UX Demo V1 (`Dark Command Cobalt`) | `COMPLETED` | Commit `42a390c` (đã lưu trong Git, dọn khỏi `Design/` sau khi chốt V3) | `2026-11-27` |
| `TASK-004` | UI/UX Demo V2 (`Focus Studio`) | `COMPLETED` | Commit `f6f8a2b` (đã lưu trong Git, dọn khỏi `Design/` sau khi chốt V3) | `2026-11-27` |
| `TASK-005` | Chốt Style `Cyber Academy` (`UI-final` & [`Design/Style/`](./Design/Style/README.md)) | `COMPLETED` | Commit `ace8726` (`2026-11-27`); mã nguồn đã được nâng cấp thành ứng dụng chính tại gốc | `2026-12-02` |
| `TASK-006` | Hệ thống Tài liệu Dự án (`docs/`, `README.md`, `PROJECT_PROGRESS.md`) | `COMPLETED` | Đầy đủ nhóm `requirements/`, `design/`, `technical-knowledge/`, `project-experience/`, `quality/`, `prompts/` | `2026-12-02` |
| `TASK-007` | Chuẩn hóa Application Root tại gốc & Modular hóa `src/` | `COMPLETED` | `package.json`, `src/app/`, `src/components/`, `src/features/`, `src/utils/` tại root; `npm.cmd run typecheck` & `build` xanh | `2026-12-02` |
| `TASK-008` | Tập trung Mock Data (`db.json`) & Mock API (JSON Server + `src/services/api/`) | `COMPLETED` | `db.json` + `json-server@1.0.0-beta.15` + `apiClient` & 4 domain services; xác minh live CRUD `GET/POST/PATCH/PUT/DELETE` | `2026-12-02` |
| `TASK-009` | Chuyển đổi toàn bộ dự án sang Pure JS (`.js`/`.jsx` + JSDoc) & Pure CSS + CSS Modules | `COMPLETED` | Gỡ bỏ `typescript`/`tailwindcss`, `vite.config.js` build sạch (`1645 modules`), browser check pass 4 vai trò & 3 viewport | `2026-12-16` |
| `TASK-010` | Linter và kiểm thử tự động | `IN_PROGRESS` | Hai tệp test Node đã chạy 21/21 tại mốc MPA. Chưa có ESLint, Prettier hay bộ chạy E2E cố định trong npm. Xem [kế hoạch](./docs/quality/test-plan.md). | `2027-01-03` |
| `TASK-011` | Backend Server, PostgreSQL & Production Auth *(Ngoài phạm vi CSE122 hiện tại)* | `NOT_STARTED` | Chưa triển khai theo giới hạn phạm vi prototype | `2026-12-02` |
| `TASK-012` | Bổ sung UI primitives (`TopologyBoard`, `SortableList`, `TextLink`, `FileDropzone`) & chuẩn hóa `ComponentLab` (2 nhóm thu gọn, mới nhất lên đầu) / `PagePreview` | `COMPLETED` | `src/components/ui/` (13 primitives), `Design/component-lab/`, `Design/page-preview/` | `2026-12-20` |
| `TASK-013` | Xây dựng & tích hợp đủ 28 route vào `PageRouter.jsx` (RBAC `403`/`404`, hash routing, `LoginPage`/`RegisterPage` thay `LoginModal`, nav nhóm trên `AcademyShell`, 4 Student Labs, 5 trang Lecturer mới) | `COMPLETED` | `npm.cmd run build` (`1692 modules`), audit tĩnh/RBAC/link & kiểm thử Chrome headless (`0` lỗi JS, `37/37` viewport pass) | `2026-12-20` |
| `TASK-014` | Viết lại toàn bộ sang MPA 28 trang thuần HTML5/CSS3/Vanilla JS, gỡ bỏ React/JSX/CSS Modules, kiểm định 5 quy tắc kiến trúc & E2E Online/Offline (Phần 1–7) | `COMPLETED` | `vite build` (`182 modules`, 28 HTML, `784ms`), `node --test` (`21/21`), Chromium E2E Online `5/5` & Offline `4/4` (28/28 trang, 0 lỗi JS/404), 5 kiểm định kiến trúc sạch | `2027-01-01` |

---

## 3. Milestones

| Milestone | Mục tiêu | Công việc chính | Trạng thái | Điều kiện hoàn thành | Phụ thuộc |
|---|---|---|---|---|---|
| **M0: Discovery & Spec** | Chuẩn hóa yêu cầu ban đầu | Khởi tạo repo, lưu đặc tả `Prompt UI.md` | `COMPLETED` | Có tài liệu yêu cầu và cấu trúc repo ban đầu | — |
| **M1: UI/UX Prototypes (V1–V3) & Style Freeze** | Thử nghiệm và chốt một Design System duy nhất | Xây dựng V1–V3, tinh chỉnh công thái học, Network Lab, Sáng/Tối & chốt `Design/Style/` | `COMPLETED` | Chốt Cyber Academy style, dọn bản thử nghiệm cũ | M0 |
| **M2: Documentation & Agent Memory** | Tạo hệ thống tài liệu & nhật ký tiến trình | Hoàn thiện `README.md`, `PROJECT_PROGRESS.md`, `docs/*` | `COMPLETED` | Toàn bộ file tồn tại, không rỗng, 100% link nội bộ hợp lệ | M0, M1 |
| **M3: Canonical Root & Mock API** | Chuẩn hóa Application Root & tích hợp JSON Server | Đưa app về root, modular hóa `src/`, tạo `db.json` + `src/services/api/`, lưu trữ `legacy/` | `COMPLETED` | `typecheck`, `vite build`, HTTP `200` assets & JSON Server CRUD đều pass | M1, M2 |
| **M4: QA Automation** | Bổ sung Linter & Automated Tests | Cấu hình ESLint, test unit thuần Node (`tests/*.test.js` đã chạy `21/21` pass) | `IN_PROGRESS` | Đã có Node unit tests; chưa cấu hình ESLint/Prettier và E2E runner cố định | M3 |
| **M5: Vanilla MPA Cutover** | Chuyển đổi hoàn toàn sang 28 trang HTML/CSS/Vanilla JS MPA & gỡ React | Hoàn tất Phần 1–7, kiểm thử liên vai trò Online/Offline, 5 audit kiến trúc & đồng bộ tài liệu | `COMPLETED` | Build 28 HTML sạch, 0 React/JSX/CSS Modules, 0 runtime deps, Online/Offline pass | M3 |

---

## 4. Recent Activity

> Các đường dẫn, công nghệ và số liệu trong từng mục phản ánh thời điểm ghi nhận. Xem [kiến trúc hiện hành](./docs/architecture.md) và [danh mục trang](./docs/screen-list.md) khi phát triển.

## 2026-11-25

### Completed
- Khởi tạo repository NetWiz (`eeea5f1`) với file placeholder gốc, `.gitignore`, `assets/images/Boss demo.jpg`.
- Tạo `README.md` ban đầu cho dự án (`b7e0360`).

---

## 2026-11-27

### Completed
- Hoàn thành `demo-v1` (`42a390c`), `demo-v2` (`f6f8a2b`), `demo-v3` (`4f04ae8`) và chốt `UI-final` + `Design/Style/` (`ace8726`), đồng thời xây dựng hệ thống tài liệu ban đầu (`docs/`, `PROJECT_PROGRESS.md`, `README.md`).

---

## 2026-12-02

### Completed
- **Khảo sát & Chuẩn hóa Application Root:** Chuyển ứng dụng từ `Design/UI-final/` về `PROJECT_ROOT` (`package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `public/`, `src/`) và xóa `Design/UI-final/` để loại bỏ cấu trúc lồng nhau.
- **Tổ chức lại `src/` theo mô hình modular:** Tách `src/app/` (`main.tsx`, `App.tsx`, `router/PageRouter.tsx`), `src/components/` (`layout/AcademyShell.tsx` + `ui/*` kèm `LoadingState`), `src/features/{guest,student,lecturer,admin}/{pages,components}/`, `src/data/constants/inspectorData.ts`, `src/styles/index.css`, `src/utils/date.ts`.
- **Xây dựng Mock API (JSON Server):** Sinh [`db.json`](./db.json) từ `mockData.ts`, cài đặt `json-server@1.0.0-beta.15`, tạo tầng [`src/services/api/`](./src/services/api/index.js) (`apiConfig.ts`, `apiClient.ts`, `courseService.ts`, `userService.ts`, `noteService.ts`, `governanceService.ts`) và nối `AppContext.tsx` kèm fallback `localStorage` + chỉ báo `API: JSON Server / Offline (Local)` ở footer.
- **Lưu trữ Legacy & Vệ sinh Git:** Di chuyển `js/`, `style/`, `Pages/`, `assets/` sang `legacy/` (đã xóa khỏi repo ngày `2026-12-17` do không còn phụ thuộc); chuẩn hóa `.gitignore` và thêm `.env.example`.
- **Tái cấu trúc & Bổ sung Tài liệu:** Đổi `docs/Prompt/` → `docs/prompts/`; phân tách `docs/requirements/`, `docs/design/`, `docs/technical-knowledge/`, `docs/project-experience/`, `docs/quality/`; cập nhật `README.md` và `PROJECT_PROGRESS.md`.

### Structure Comparison (Old vs New)
- **Cũ:** Ứng dụng chạy nằm trong `Design/UI-final/`, thư mục gốc chứa placeholder 0B (`index.html`, `js/`, `style/`, `Pages/`) và ảnh trùng `assets/images/Boss demo.jpg`, chưa có `db.json` hay `src/services/api/`, tài liệu dồn trong `docs/technical-knowledge/` và `docs/Prompt/`.
- **Mới:** Một Application Root duy nhất tại gốc (`package.json`, `db.json`, `public/`, `src/`), `Design/Style/` chỉ giữ gói CSS chuẩn, `legacy/` lưu placeholder & ảnh cũ, `docs/` tổ chức đủ 6 nhóm (`requirements/`, `design/`, `technical-knowledge/`, `project-experience/`, `quality/`, `prompts/`).

### Verification
- `npm.cmd run typecheck` (`tsc --noEmit`): **PASS** (exit code `0`).
- `npm.cmd run build` (`tsc && vite build`): **PASS** (`✓ 1617 modules transformed`, `dist/index.html 1.49 kB`, `dist/assets/index-CbjkZOYx.css 52.72 kB`, `dist/assets/index-CKRwazZm.js 443.25 kB`, built in `4.36s`).
- JSON Server Mock API (`http://localhost:3000`, `json-server@1.0.0-beta.15`): **PASS** — `GET /courses` (`count=3`), `GET /hero` (`Aegis-01`), `GET /notes` (`count=5`), `POST /notes` -> `PATCH` -> `PUT` -> `DELETE` (`200`) -> `GET /notes` restored (`count=5`).
- Vite Dev Server (`http://localhost:5173`): **PASS** — HTTP `200` trên `/`, `/images/hero-sentinel.jpg`, `/images/boss-1.jpg`, `/images/boss-5.jpg`.
- Markdown Link Audit: **PASS** — kiểm tra `27` file `.md`, `132` liên kết tương đối, `0` liên kết gãy.

### Issues
- `BUG-004` (`Open`, High): Quy tắc đồng thuận 100% mới chặn sửa bài học `published` đã có; các thao tác khác trên khóa học chung vẫn ghi trực tiếp.
- Chưa có ESLint/Prettier và bộ test tự động (`Vitest`/`Playwright`); chưa kiểm tra trình duyệt thật qua Chrome DevTools.

---

## 2026-12-16

### Completed
- **Chuyển đổi Pure JavaScript (`.js`/`.jsx` + JSDoc):** Gỡ bỏ `typescript`, `@types/react`, `@types/react-dom`, xóa `tsconfig.json` và `src/vite-env.d.ts`, thay `vite.config.ts` bằng `vite.config.js`, tách `src/types/` thành các file JSDoc `@typedef` (`user.js`, `course.js`, `game.js`, `note.js`, `governance.js`, `index.js`), di chuyển `inspectorData` sang `src/constants/inspectorData.js`, và chuyển toàn bộ `src/` (`app/`, `components/`, `features/`, `services/api/`, `store/AppContext.jsx`, `data/mockData.js`, `utils/date.js`) sang `.js`/`.jsx`.
- **Chuyển đổi 100% Pure CSS + CSS Modules:** Gỡ bỏ `tailwindcss` và `@tailwindcss/vite`; tổ chức `src/styles/{tokens,base,typography,animations,layout,index}.css` giữ nguyên bảng 12 màu; tạo `*.module.css` cho `src/components/ui/`, `AcademyShell`, `LoginModal`, `MissionPanel`, `NetworkInspector` và `<PageName>.layout.css` cho toàn bộ 15 trang.

### Verification
- **Zero TypeScript & Zero Tailwind:** 0 file `.ts`/`.tsx` còn lại, 0 cú pháp TS trên 48 file JS/JSX, 0 Tailwind utility classes trên 32 file `.jsx`, 0 `#hex` ngoài `src/styles/tokens.css`, 0 `color-mix(`, 0 cross-feature imports.
- **Production Build (`npm.cmd run build`):** **PASS** (exit code `0` trong `4.70s`, `1645 modules transformed`, `dist/index.html 1.50 kB`, `dist/assets/index-BUV8htkb.css 111.30 kB`, `dist/assets/index-BH9rQec0.js 424.23 kB`, 0 warnings).
- **Live Runtime & Browser Visual Check:** **PASS** — Đã kiểm tra trên Desktop (`1440px`), Tablet (`768px`), Mobile (`390x844`, `scrollWidth: 390` không tràn ngang), Dark / Light / Calm Mode (`data-theme` + `data-calm="true"`), `User/style-showcase/index.html`, và cả 4 vai trò (Guest, Student `LearningInterface`/`BossBattle`/`NotesHub`, Lecturer `LecturerDashboard`/`SharedProposals`, Admin `AdminDashboard`/`ContentModeration`) với 0 lỗi JS/runtime.

### Next Steps
- Xem và chốt 7 câu hỏi mở nghiệp vụ trong [`docs/requirements/business-requirements.md`](./docs/requirements/business-requirements.md).
- Bổ sung đồng bộ API write cho các nhánh `voteProposal`, `saveLessonOrPropose`, `recordBossAttemptResult` nếu cần lưu 100% thay đổi tiến độ lên `db.json` theo thời gian thực.
- Thiết lập ESLint và bộ test tự động khi bước vào giai đoạn nâng cao chất lượng.

---

## 2026-12-18 – 2026-12-20

### Completed
- **UI Primitives & Workbenches:** Bổ sung `TopologyBoard`, `SortableList`, `TextLink`, `FileDropzone` (tổng 13 primitives trong `src/components/ui/`). Gom sidebar `ComponentLab` thành 2 nhóm thu gọn (**Component chung** & **Component riêng**), sắp xếp mới nhất lên đầu (`FileDropzone` mặc định) và dọn 2 bản trùng `{show('dropzone')}`/`{show('link')}`.
- **Guest & Student Pages (`BTL-23`):** Tạo `PacketPreview`, `TopicFeedback` (Guest), `TopologyEditor`, `PacketSimulation`, `NetworkCalculation` (`src/domain/subnetCalculator.js`), `ProtocolFlashcards` (`src/constants/protocolDeck.js`), cùng dữ liệu dùng chung `src/constants/packetScenarios.js`.
- **Auth Migration:** Chuyển `LoginPage` & `RegisterPage` sang `src/features/guest/pages/`, xóa `LoginModal` và thư mục `src/features/guest/components/`.
- **Lecturer Integration & Bug Fixes:** Chuyển 5 trang Lecturer (`LecturerTopologyBuilder`, `LecturerExerciseBuild`, `LecturerGrading`, `LecturerKnowledgeManagement`, `LecturerSharedProposals`) vào `src/features/lecturer/pages/`; sửa `onReorder` kéo xuống + bật nút điều hướng dự phòng, thay `window.alert` bằng `Modal` xem trước, bổ sung validation + lưu `localStorage`.
- **Main App Integration (28 Routes + RBAC + Navigation):** Chuyển `ForbiddenPage` (`403`) và `NotFoundPage` (`404`) vào `src/app/router/`; nối đủ 28 route kèm phân quyền (`PUBLIC` 10, `STUDENT` 8, `LECTURER` 8, `ADMIN` 2) và đồng bộ `window.location.hash` trong `AppContext.jsx`; nhóm lại header `AcademyShell` (tối đa 5 mục cấp 1 desktop, ẩn Boss meter khỏi Lecturer/Admin); thêm lối vào nhanh trên `LandingPage`, `StudentDashboard` (4 Lab) và `LecturerDashboard` (6 workspace).
- **UI Fixes:** Khắc phục tràn header Lecturer ở `1024px`, chồng icon ở `390px`, hạ `.header` xuống `z-index: 40` để không che backdrop `Modal`, sửa 3 selector CSS chết ở thẻ KPI của `LecturerExerciseBuild`, `LecturerGrading`, `LecturerTopologyBuilder`.

### Verification
- **Production Build (`npm.cmd run build`):** **PASS** (exit `0`, `1692 modules transformed`, `7.74s`).
- **Static & Link Audit:** `0` `#hex` ngoài `tokens.css`, `0` `color-mix(`, `0` TS syntax, `0` Tailwind, `0` import chéo feature, `0` `window.alert(`, `28/28` route & `20/20` lệnh `navigate()` hợp lệ; `onReorder` Node check `70/70` pass.
- **Browser UI QA (Playwright Chrome headless):** Pass 4 vai trò (`Guest`, `Student`, `Lecturer`, `Admin`), `403`/`404`, Dark/Light/Calm, `PagePreview` (`?page=403`, `?page=404`), header fit `8/8` (`1440px`/`1024px`), `37/37` viewport check (`1440px`/`768px`/`390px`) đạt `scrollWidth <= clientWidth`, `0` `pageerror`.

---

## 2026-12-28

### Completed
- **Thêm UI primitive `ImageFigure` & `ImageTextLayout`:** Tạo `src/components/ui/ImageFigure/ImageFigure.jsx` (bản SPA, nay là [ImageFigure.ui.js](./src/components/ui/ImageFigure/ImageFigure.ui.js)) và `ImageFigure.module.css` (tổng `14` UI primitives trong `src/components/ui/`), hỗ trợ:
  - Hiển thị ảnh độc lập (`ImageFigure`): `label`, `caption`, `aspectRatio`, `fit`, `align`, `maxWidth`, `framed`, `zoomable` (Lightbox qua `createPortal` kèm focus trap/`Escape`), skeleton tải ảnh, trạng thái rỗng, fallback lỗi kèm nút **Thử tải lại** và kiểm tra URL an toàn `getSafeImageSrc`.
  - Bố cục chữ & ảnh kiểu sách giáo khoa / Word (`ImageTextLayout`): chế độ `split` (2 cột CSS Grid hoặc xếp chồng `top`/`bottom`) và `wrap` (chảy chữ bao quanh ảnh kiểu MS Word Square Wrap qua `float`), tự co giãn 1 cột bằng `@container` và `@media`.
- **Nối vào Component Lab để cô lập & review:** Thêm mục `ImageFigure` (`NEW`, mặc định mở) ở đầu `SHARED_SECTIONS` trong `Design/component-lab/ComponentLab/ComponentLab.jsx`, cập nhật `Tất cả UI` thành `14` (chưa nối vào các màn hình `src/features/`).
- **Đồng bộ tài liệu & graphify:** Cập nhật `README.md`, `Design/component-lab/README.md`, `docs/technical-knowledge/component-architecture.md`, `PROJECT_PROGRESS.md`, và chạy `graphify update .` (`739 nodes, 2151 edges, 52 communities`).

### Verification
- **Static audit:** `0` `#hex`, `0` `color-mix(`, `0` `rgb()/rgba()`, `0` import `store/` hoặc `services/` trong `ImageFigure.{jsx,module.css}` và `ComponentLab.jsx`.
- **Helper self-check (Node):** `getSafeImageSrc` pass `15/15` test cases (URL hợp lệ, `blob:`, `data:image/`, và chặn `javascript:`, `vbscript:`, `data:text/html`, obfuscation).
- **Production build (`npm.cmd run build`):** **PASS** (`1692 modules transformed`, built in `11.37s`).
- **Browser UI QA (`playwright-cli`):** **PASS** (`0` JS/page errors; `split` right/left/top, `wrap` right/left chảy chữ tràn dưới ảnh `lastPRectW: 826 === textRectW: 826`, Lightbox mở/đóng `Escape` & trả focus, error/empty fallback, Dark/Light & Calm Mode, Tablet `768px` `scrollW=768` 2 cột, Mobile `390px` `scrollW=390` 1 cột). *(Lưu ý: `chrome_devtools` MCP không sẵn nên xác minh bằng `playwright-cli` headless.)*

---

## 2027-01-01

### Completed (Phần 7 — Tích hợp MPA, gỡ React & nghiệm thu)
- **Tạo nhánh `refactor/mpa-cutover`:** Tách nhánh từ `feature/sv1-student-and-guest` (giữ nguyên `BossBattle.logic.js` bản gốc theo yêu cầu người dùng).
- **Gỡ bỏ hoàn toàn React, JSX, CSS Modules & test SPA cũ:** Xóa `src/app/`, `src/store/AppContext.jsx`, `AcademyShell.{jsx,module.css}`, 6 thư mục primitive cũ (`Badge`, `Button`, `FormControls`, `Panel`, `ProgressBar`, `TextLink`), toàn bộ `*.jsx` & `*.module.css` trong 8 thư mục UI + 2 Student widget + các trang vai trò, 4 thư mục trang cũ không dùng (`KnowledgeManagement`, `SharedProposals`, `DeviceConfiguration`, `UserManagement`) và 8 file test hash-route SPA cũ trong `tests/browser/`.
- **Gỡ dependency & cập nhật cấu hình:** Gỡ `react`, `react-dom`, `@vitejs/plugin-react`, `lucide-react`, `@dnd-kit/react`, `react-dropzone`, `motion` và `playwright`; xóa script `test:browser`. `package.json` không còn `dependencies` và `devDependencies` chỉ còn `json-server` và `vite`. Gỡ plugin React khỏi `vite.config.js`.
- **Sửa vi phạm kiểm định CSS & comment:** Thay 11 dòng `rgba(...)` sang token phẳng (`--shadow-panel`, `--backdrop`, `--purple`, `--red-border`, `--line`) trong `LecturerSharedProposals.layout.css` (6) và `BossBattle.layout.css` (5); chỉnh sửa chú thích ở `src/styles/tokens.css:169` và `LoginPage.logic.js:111`.
- **Sửa bug đồng bộ `id` từ Mock API (`src/store/appStore.js`):** Khi `createNote()` gửi `POST /notes` tới `json-server@1.0.0-beta.15`, server tự sinh `id` mới khác `id` lạc quan ở client khiến thao tác `PATCH /notes/<id>` tiếp theo bị miss. Đã đồng bộ lại `saved.id` vào `this.state.notes` trong `persistRemote`.
- **Cập nhật 6 tài liệu dự án:** `README.md`, `docs/architecture.md`, `docs/project-structure.md`, `docs/technical-knowledge/tech-stack.md`, `docs/screen-list.md` và `PROJECT_PROGRESS.md` (xóa liên kết gãy `docs/admin-integration-acceptance.md`).

### Verification
- **Production Build (`npm.cmd run build`):** **PASS** (`✓ 182 modules transformed`, **28 file HTML**, built in `784ms`).
- **Node Unit Tests (`node --test tests/core.test.js tests/guest-student.logic.test.js`):** **PASS** (`21/21`, `0` fail).
- **Playwright MPA Admin Test (`tests/browser/admin-mpa.test.mjs`, trước khi gỡ `playwright`):** **PASS** (`2/2`).
- **Chromium E2E Online (Mock API trên bản sao tạm `db.json`) & Offline (`vite preview` tĩnh):** **PASS** — Online `5/5` (Login→Dashboard, RBAC→403, Student note private/public→Guest `shared-note.html`, Lecturer tạo lớp `POST` + reload, Admin khóa bài→Lecturer `Bị khóa` & Student `tạm khóa`); Offline `4/4` (28/28 trang HTTP 200, 0 lỗi JS, 0 lỗi 404 cục bộ, ảnh tải đủ ở gốc & trang sâu 2 cấp, điều hướng tương đối và fallback `localStorage`).
- **5 Kiểm định kiến trúc (Phần 7.3) + Audit `#hex`:**
  1. `*.jsx`, `*.module.css` trong `src/`: **0 hits**.
  2. Import React/thư viện cũ trong `src/**/*.js`: **0 hits**.
  3. Từ khóa DOM trong `*.logic.js`, `src/domain`, `src/store`, `src/mpa/routes.js`: **0 truy cập DOM** (chỉ 1 chuỗi literal `'document'` hợp lệ trong `classifyFileType` ở `src/domain/fileIntake.js:44`).
  4. Import `store/`/`services/api`/`domain/` trong UI component & toàn bộ `*.ui.js`: **0 hits**.
  5. `rgba()` / `color-mix()` trong `src/**/*.css`: **0 hits**.
  - Bonus `#hex` ngoài `src/styles/tokens.css`: **0 hits**.
- **Graphify:** Không có `graphify` CLI trên môi trường hiện tại nên bỏ qua `graphify update .`.

---

## 2027-01-03

### Đồng bộ tài liệu sau chuyển đổi

- Đối chiếu 46 tệp Markdown của `origin/dev` tại `c0e228f` với mã nguồn. Cập nhật hướng dẫn MPA, nghiệp vụ, kiểm thử, thiết kế, dữ liệu, bảng phân công và nhãn lịch sử. [Danh mục trang](./docs/screen-list.md) là bảng tra đường dẫn cho 28 trang.
- `git diff --check` không báo lỗi. Đã đối chiếu đường dẫn liên kết nội bộ với cây Git. Đợt này chỉ sửa tài liệu. Các kết quả chạy ứng dụng và kiểm thử ngày 01/01 thuộc lần bàn giao trước.

### Next Steps

- Chốt phạm vi Admin so với mục tiêu O2, đối chiếu video từng màn hình được duyệt và hoàn thiện [báo cáo sử dụng AI](./docs/Usage/ai-usage-report.md).
- Xử lý các giới hạn nghiệp vụ bên dưới và đồng bộ tham số `courseId` của trang học với bảng route.

---

## 5. Open Issues

### Bugs chưa xử lý
- **`BUG-004` (High):** `saveLessonOrPropose` mới kích hoạt quy tắc đồng thuận 100% khi sửa `Lesson` `published` đã có; các thao tác sửa cấu trúc/câu hỏi/Boss khác trên khóa học chung vẫn ghi trực tiếp.
- **`BUG-006`** Trang chia sẻ vẫn nhận cờ cũ `isShared: true` khi ghi chú có `visibility: private`.
- **`BUG-007`** Bộ câu hỏi Boss chưa loại câu bị vô hiệu hóa hoặc lưu trữ. Xem [nhật ký lỗi](./docs/project-experience/bug-and-fix-log.md).

### Technical Debt & Gaps
- Góp ý, tài khoản đăng ký, bốn Lab, mẫu tô pô và kết quả chấm bài lưu cục bộ. Trang biên soạn ghi câu hỏi qua API khi kết nối, còn cấu hình Boss lưu cục bộ. Xem [phạm vi đồng bộ](./docs/technical-knowledge/mock-api.md).
- Các nhánh ghi `toggleLessonComplete`, `completeMission`, `recordBossAttemptResult`, `voteProposal` cập nhật `localStorage` ngay lập tức nhưng chưa đẩy đầy đủ lên endpoint `/meta` và `/proposals` của `db.json` (hiện `createNote`, `updateNote`, `deleteNote`, `createClassroom`, `createCourse`, `upsertQuestion`, `deleteQuestion`, `createModerationLog` đã đồng bộ trực tiếp).
- Chưa có ESLint, Prettier hay E2E runner cố định cấu hình trong `package.json` (đã có `tests/core.test.js` & `tests/guest-student.logic.test.js` chạy `21/21` pass bằng `node --test`).
- Các nhánh `createClassroom`, `createCourse`, `upsertQuestion` trong `src/store/appStore.js` chưa đồng bộ ngược `id` tự sinh từ `json-server@1.0.0-beta.15` giống `createNote` vừa sửa.
- Chưa chốt 7 **OPEN QUESTION** nghiệp vụ trong [`docs/requirements/business-requirements.md`](./docs/requirements/business-requirements.md).

---

## 6. Quy tắc cập nhật tiến trình

1. Cập nhật `PROJECT_PROGRESS.md` sau mỗi nhiệm vụ đáng kể.
2. **Không xóa lịch sử hoạt động cũ** trong mục *Recent Activity*.
3. **Không đánh dấu `COMPLETED`** nếu chưa có bằng chứng kiểm tra thực tế.
4. Luôn cập nhật **Next Steps** và **Open Issues** phản ánh đúng hiện trạng.
