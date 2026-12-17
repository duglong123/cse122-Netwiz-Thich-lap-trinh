# Tiến trình Dự án NetWiz (PROJECT_PROGRESS)

Đây là nguồn thông tin trung tâm để theo dõi trạng thái triển khai, cột mốc, hoạt động gần đây và các vấn đề đang mở của **NetWiz (Project: Superhero)** qua nhiều phiên làm việc và nhiều AI Agent.

---

## 1. Project Summary

| Thuộc tính | Giá trị hiện tại (`CONFIRMED`) |
|---|---|
| **Tên dự án** | NetWiz – Project: Superhero (CSE122 Frontend Prototype) |
| **Mục tiêu** | Nền tảng hỗ trợ giảng dạy và học tập môn Mạng máy tính cho 4 vai trò (**Guest, Student, Lecturer, Admin**), kết hợp quản lý học liệu, lớp học, đồng thuận khóa học chung và Gamification. |
| **Giai đoạn hiện tại** | **Phase 3: Pure JavaScript (`.js`/`.jsx` + JSDoc) & Pure CSS / CSS Modules** |
| **Trạng thái tổng thể** | Đã hoàn tất chuyển đổi toàn bộ mã nguồn sang Pure JavaScript (zero TypeScript) và 100% Pure CSS + CSS Modules (zero Tailwind CSS), tích hợp Mock API (`db.json` + JSON Server + `src/services/api/`) với fallback `localStorage`, và chuẩn hóa tài liệu trong `docs/`. |
| **Các module chính** | `app/` (`main.jsx`, `App.jsx`, `PageRouter.jsx`), `components/` (`ui/` + `layout/AcademyShell.jsx`), `features/{guest,student,lecturer,admin}/`, `services/api/`, `store/AppContext.jsx`, `styles/`, `types/` (JSDoc), `constants/inspectorData.js`, `db.json`. |

---

## 2. Development Status

> Quy ước trạng thái: `NOT_STARTED` | `IN_PROGRESS` | `BLOCKED` | `REVIEW` | `COMPLETED`

| Task ID | Task | Status | Evidence | Last Updated |
|---|---|---|---|---|
| `TASK-001` | Khởi tạo repository & placeholder gốc | `COMPLETED` | Commit `eeea5f1` (`2026-11-25`); các placeholder 0B và ảnh trùng từng lưu trữ ở `legacy/` và đã xóa sau khi xác minh không còn phụ thuộc (`2026-12-17`) | `2026-12-17` |
| `TASK-002` | Đặc tả yêu cầu gốc UI/UX | `COMPLETED` | Commit `81ed09b`, [`docs/prompts/Prompt UI.md`](./docs/prompts/Prompt%20UI.md) (428 dòng) | `2026-12-02` |
| `TASK-003` | UI/UX Demo V1 (`Dark Command Cobalt`) | `COMPLETED` | Commit `42a390c` (đã lưu trong Git, dọn khỏi `Design/` sau khi chốt V3) | `2026-11-27` |
| `TASK-004` | UI/UX Demo V2 (`Focus Studio`) | `COMPLETED` | Commit `f6f8a2b` (đã lưu trong Git, dọn khỏi `Design/` sau khi chốt V3) | `2026-11-27` |
| `TASK-005` | Chốt Style `Cyber Academy` (`UI-final` & [`Design/Style/`](./Design/Style/README.md)) | `COMPLETED` | Commit `ace8726` (`2026-11-27`); mã nguồn đã được nâng cấp thành ứng dụng chính tại gốc | `2026-12-02` |
| `TASK-006` | Hệ thống Tài liệu Dự án (`docs/`, `README.md`, `PROJECT_PROGRESS.md`) | `COMPLETED` | Đầy đủ nhóm `requirements/`, `design/`, `technical-knowledge/`, `project-experience/`, `quality/`, `prompts/` | `2026-12-02` |
| `TASK-007` | Chuẩn hóa Application Root tại gốc & Modular hóa `src/` | `COMPLETED` | `package.json`, `src/app/`, `src/components/`, `src/features/`, `src/utils/` tại root; `npm.cmd run typecheck` & `build` xanh | `2026-12-02` |
| `TASK-008` | Tập trung Mock Data (`db.json`) & Mock API (JSON Server + `src/services/api/`) | `COMPLETED` | `db.json` + `json-server@1.0.0-beta.15` + `apiClient` & 4 domain services; xác minh live CRUD `GET/POST/PATCH/PUT/DELETE` | `2026-12-02` |
| `TASK-009` | Chuyển đổi toàn bộ dự án sang Pure JS (`.js`/`.jsx` + JSDoc) & Pure CSS + CSS Modules | `COMPLETED` | Gỡ bỏ `typescript`/`tailwindcss`, `vite.config.js` build sạch (`1645 modules`), browser check pass 4 vai trò & 3 viewport | `2026-12-16` |
| `TASK-010` | Thiết lập Linter & Automated Tests (Unit / E2E) | `NOT_STARTED` | Chưa cài ESLint, Prettier, Vitest hoặc Playwright (`test-plan.md` đã có) | `2026-12-02` |
| `TASK-011` | Backend Server, PostgreSQL & Production Auth *(Ngoài phạm vi CSE122 hiện tại)* | `NOT_STARTED` | Chưa triển khai theo giới hạn phạm vi prototype | `2026-12-02` |

---

## 3. Milestones

| Milestone | Mục tiêu | Công việc chính | Trạng thái | Điều kiện hoàn thành | Phụ thuộc |
|---|---|---|---|---|---|
| **M0: Discovery & Spec** | Chuẩn hóa yêu cầu ban đầu | Khởi tạo repo, lưu đặc tả `Prompt UI.md` | `COMPLETED` | Có tài liệu yêu cầu và cấu trúc repo ban đầu | — |
| **M1: UI/UX Prototypes (V1–V3) & Style Freeze** | Thử nghiệm và chốt một Design System duy nhất | Xây dựng V1–V3, tinh chỉnh công thái học, Network Lab, Sáng/Tối & chốt `Design/Style/` | `COMPLETED` | Chốt Cyber Academy style, dọn bản thử nghiệm cũ | M0 |
| **M2: Documentation & Agent Memory** | Tạo hệ thống tài liệu & nhật ký tiến trình | Hoàn thiện `README.md`, `PROJECT_PROGRESS.md`, `docs/*` | `COMPLETED` | Toàn bộ file tồn tại, không rỗng, 100% link nội bộ hợp lệ | M0, M1 |
| **M3: Canonical Root & Mock API** | Chuẩn hóa Application Root & tích hợp JSON Server | Đưa app về root, modular hóa `src/`, tạo `db.json` + `src/services/api/`, lưu trữ `legacy/` | `COMPLETED` | `typecheck`, `vite build`, HTTP `200` assets & JSON Server CRUD đều pass | M1, M2 |
| **M4: QA Automation** | Bổ sung Linter & Automated Tests | Cấu hình ESLint, Vitest/Playwright cho các luồng chính | `NOT_STARTED` | Lint & test suite chạy tự động pass 100% | M3 |

---

## 4. Recent Activity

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

## 5. Open Issues

### Bugs chưa xử lý
- **`BUG-004` (High):** `saveLessonOrPropose` mới kích hoạt quy tắc đồng thuận 100% khi sửa `Lesson` `published` đã có; các thao tác sửa cấu trúc/câu hỏi/Boss khác trên khóa học chung vẫn ghi trực tiếp.

### Technical Debt & Gaps
- Các nhánh ghi `toggleLessonComplete`, `completeMission`, `recordBossAttemptResult`, `voteProposal` cập nhật `localStorage` ngay lập tức nhưng chưa đẩy đầy đủ lên endpoint `/meta` và `/proposals` của `db.json` (hiện `createNote`, `updateNote`, `deleteNote`, `createClassroom`, `createCourse`, `upsertQuestion`, `deleteQuestion`, `createModerationLog` đã đồng bộ trực tiếp).
- Chưa có ESLint, Prettier, Vitest/Jest, Playwright hay CI/CD.
- Chưa chốt 7 **OPEN QUESTION** nghiệp vụ trong [`docs/requirements/business-requirements.md`](./docs/requirements/business-requirements.md).

---

## 6. Quy tắc cập nhật tiến trình

1. Cập nhật `PROJECT_PROGRESS.md` sau mỗi nhiệm vụ đáng kể.
2. **Không xóa lịch sử hoạt động cũ** trong mục *Recent Activity*.
3. **Không đánh dấu `COMPLETED`** nếu chưa có bằng chứng kiểm tra thực tế.
4. Luôn cập nhật **Next Steps** và **Open Issues** phản ánh đúng hiện trạng.
