# Quy trình Làm việc Dự án NetWiz (Project Workflow)

> **Trạng thái:** Bản nháp phản ánh hiện trạng thực tế của repository (`CONFIRMED`) — dùng để nhóm và AI Agent thống nhất quy trình phát triển, kiểm thử, đồng bộ tài liệu và triển khai.

---

## 1. Tổng quan luồng làm việc

```mermaid
flowchart LR
    A["1. Đọc ngữ cảnh & Tiến trình"] --> B["2. Viết Component / Page trong src/"]
    B --> C["3. Nối vào Design/ để cô lập & review"]
    C --> D["4. Đưa vào web chính sau khi chốt"]
    D --> E["5. Kiểm thử & Build local"]
    E --> F["6. Cập nhật graphify & docs/"]
    F --> G["7. PR -> Review -> Merge main"]
    G --> H["8. GitHub Pages Deploy"]
```

---

## 2. Giai đoạn 1 — Chuẩn bị & Đọc ngữ cảnh (Before Work)

Trước khi bắt đầu bất kỳ nhiệm vụ nào (sửa lỗi, thêm component, dựng page mới):

1. **Đọc tài liệu nền tảng theo thứ tự:**
   - [`PROJECT_PROGRESS.md`](../PROJECT_PROGRESS.md) — trạng thái hiện tại, cột mốc và lỗi đang mở.
   - [`requirements/project-overview.md`](./requirements/project-overview.md) — mục tiêu và phạm vi sản phẩm.
   - [`requirements/business-requirements.md`](./requirements/business-requirements.md) — quy tắc nghiệp vụ bắt buộc (đồng thuận 100%, quyền Admin chỉ đọc, ghi chú mặc định riêng tư, tái đấu Boss).
   - [`technical-knowledge/architecture.md`](./technical-knowledge/architecture.md), [`technical-knowledge/component-architecture.md`](./technical-knowledge/component-architecture.md), [`technical-knowledge/data-model.md`](./technical-knowledge/data-model.md) và [`technical-knowledge/mock-api.md`](./technical-knowledge/mock-api.md).
   - [`project-experience/bug-and-fix-log.md`](./project-experience/bug-and-fix-log.md) và [`project-experience/lessons-learned.md`](./project-experience/lessons-learned.md) để tránh lặp lại lỗi cũ.
2. **Tra cứu kiến trúc mã nguồn:** ưu tiên truy vấn qua `graphify-out/` khi cần hiểu quan hệ giữa các module.
3. **Cô lập thư mục `User/`:** theo [`User/README.md`](../User/README.md), `User/` là khu vực ghi chú & thử nghiệm riêng của chủ dự án — AI Agent không tự ý đọc, chỉnh sửa hoặc đưa vào `graphify-out/` trừ khi có yêu cầu rõ ràng.

---

## 3. Giai đoạn 2 — Phát triển UI Component mới (`src/components/ui/` → `Design/component-lab/` → web chính)

1. **Viết trực tiếp trong `src/` (chưa nối vào web chính):**
   - Tạo thư mục `src/components/ui/<TenComponent>/` gồm đúng cặp `<TenComponent>.jsx` + `<TenComponent>.module.css`.
   - Không viết nháp trong `Design/` rồi viết lại sang `src/`; chưa import component này vào các màn hình chính thức khi chưa review xong.
2. **Nối vào Component Lab để cô lập & review:**
   - Import component từ `src/components/ui/<TenComponent>/` vào [`ComponentLab.jsx`](../Design/component-lab/ComponentLab/ComponentLab.jsx) và kiểm tra tại `http://localhost:5173/Design/component-lab/index.html`.
   - Kiểm tra đầy đủ tương tác, Dark/Light theme, Calm Mode (`data-calm="true"`) và responsive trên `Desktop` / `Tablet (768px)` / `Mobile (390px)` (chế độ Tablet & Mobile chạy trong `<iframe>` viewport thật nên `@media` khớp với DevTools).
3. **Đưa vào web chính sau khi chốt:**
   - Sau khi duyệt xong trên `Design/component-lab/`, giữ nguyên mã nguồn tại `src/components/ui/<TenComponent>/` và bắt đầu sử dụng trong `src/features/` hoặc `src/components/layout/`.
4. **Ràng buộc kỹ thuật bắt buộc:**
   - **100% Pure JavaScript (`.js`/`.jsx`) + CSS Modules (`.module.css`)** — không dùng TypeScript, không dùng Tailwind CSS.
   - **Chỉ dùng bảng 12 màu từ [`src/styles/tokens.css`](../src/styles/tokens.css)** — không hardcode mã `#hex`, không dùng `color-mix()`.
   - **Ranh giới phân tầng:** các primitive trong `src/components/ui/` không import từ `src/store/` hay `src/services/`.

---

## 4. Giai đoạn 3 — Phát triển Page mới (`src/features/` → `Design/page-preview/` → web chính)

1. **Viết trực tiếp trong `src/` (chưa nối vào web chính):**
   - Tạo thư mục `src/features/<role>/pages/<TenTrang>/` gồm `<TenTrang>.jsx` + `<TenTrang>.layout.css`.
   - Không viết trong `Design/` rồi viết/chuyển lại sang `src/`; chưa nối trang vào [`PageRouter.jsx`](../src/app/router/PageRouter.jsx) hay [`AcademyShell.jsx`](../src/components/layout/AcademyShell/AcademyShell.jsx).
2. **Nối vào Page Preview để cô lập & xem trước:**
   - Import trang từ `src/features/<role>/pages/<TenTrang>/` vào mảng `PAGES` trong [`PagePreview.jsx`](../Design/page-preview/PagePreview/PagePreview.jsx) và mở `http://localhost:5173/Design/page-preview/index.html?page=<id>`.
   - Tận dụng sẵn `AppProvider` (`useApp()`), chuyển nhanh 4 vai trò (`guest`/`student`/`lecturer`/`admin`), bật/tắt bọc `<AcademyShell>`, Dark/Light, Calm Mode và viewport thật `768px`/`390px` mà không ảnh hưởng tới luồng web chính.
3. **Đưa vào web chính sau khi chốt:**
   - Sau khi chốt giao diện và logic trên `Design/page-preview/`, giữ nguyên mã nguồn tại `src/features/<role>/pages/<TenTrang>/`, khai báo route trong [`PageRouter.jsx`](../src/app/router/PageRouter.jsx) và bổ sung mục điều hướng trong [`AcademyShell.jsx`](../src/components/layout/AcademyShell/AcademyShell.jsx) nếu màn hình xuất hiện trên menu.
4. **Lưu ý kiến trúc hiện tại:**
   - Ứng dụng chính trong `src/features/` vẫn giữ chuẩn React SPA (`<Page>.jsx` + `<Page>.layout.css`).

---

## 5. Giai đoạn 4 — Chạy Local, Kiểm thử & Đồng bộ tài liệu

### 5.1. Chạy ứng dụng local (Windows PowerShell 5.1)

Luôn dùng `npm.cmd` / `npx.cmd` và dấu `;` thay cho `&&`:

- **Terminal 1 — Mock API (tùy chọn, `http://localhost:3000`):**
  ```powershell
  npm.cmd run mock-api
  ```
- **Terminal 2 — Vite Dev Server (`http://localhost:5173`):**
  ```powershell
  npm.cmd run dev
  ```

*(Nếu không chạy Terminal 1, ứng dụng vẫn chạy ở chế độ `API: Offline (Local)` bằng `localStorage` + `src/data/mockData.js`.)*

### 5.2. Kiểm tra trước khi bàn giao

1. **Rà quy tắc CSS & phân tầng:** đảm bảo code mới không chứa `#hex`, `color-mix()`, cú pháp TypeScript, class Tailwind, hay import sai chiều (`ui/` → `store/` hoặc `services/`).
2. **Build production (bắt buộc):**
   ```powershell
   npm.cmd run build
   ```
   *(Lưu ý: `package.json` hiện **chưa có** script lint hoặc unit test tự động — không ghi "tests passed" cho phần chưa tồn tại.)*
3. **Kiểm thử trên trình duyệt thật:** kiểm tra luồng tương tác chính, Light/Dark, Calm Mode và responsive (thủ công hoặc qua Playwright CLI) với `0` lỗi JS/React trong console.
4. **Cập nhật knowledge graph:** chạy `graphify update .` sau khi chỉnh sửa mã nguồn (AST-only).
5. **Đồng bộ tài liệu bị ảnh hưởng:**
   - `PROJECT_PROGRESS.md` — ghi kết quả kiểm tra thực tế, file thay đổi và bước tiếp theo.
   - `README.md`, `docs/technical-knowledge/*`, `docs/requirements/*`, `docs/project-experience/*` — chỉ cập nhật những file thực sự liên quan tới thay đổi.

---

## 6. Giai đoạn 5 — Quy trình Git, Làm việc nhóm & Deploy

### 6.1. Phối hợp nhóm 3 sinh viên (theo [`team-assignment.md`](./team-assignment.md))

- **Phân vai:** `SV1` (Guest & Student), `SV2` (Lecturer & Mock API / `db.json`), `SV3` (Admin & Tích hợp hệ thống).
- **Bảng công việc 5 cột:** `TỒN ĐỌNG` → `CẦN LÀM` → `ĐANG LÀM` → `CHỜ DUYỆT` → `HOÀN THÀNH`.
- **Minh chứng & Khai báo AI:** mỗi màn hình được duyệt đi kèm video OBS theo quy định trong `team-assignment.md`, cùng báo cáo sử dụng AI tại [`docs/Usage/ai-usage-report.md`](./Usage/ai-usage-report.md) *(trạng thái hiện tại: file còn trống, cần điền trước khi nộp bài)*.

### 6.2. Quy ước Git

- **Cấu trúc nhánh:** `main` ← `dev` ← `feature/<sv>-<ten-nhiem-vu>`.
- **Luồng thực hiện:** `Task → Branch → Code → Commit → Push → Pull Request → Review → Merge dev → Test → Merge main`.
- **Conventional Commits:** `feat:`, `fix:`, `style:`, `refactor:`, `docs:` (tránh tên chung chung như `update`, `done`, `final`).
- **Quy tắc cho AI Agent:** không tự ý chạy `git commit` hoặc `git push` khi chưa được chủ dự án yêu cầu rõ ràng.

### 6.3. CI/CD Deploy lên GitHub Pages

Theo [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml):
- Kích hoạt khi **push vào nhánh `main`** hoặc chạy thủ công (`workflow_dispatch`).
- Pipeline trên `ubuntu-latest` (Node.js `22`): `npm ci` → `npm run build` → upload artifact `dist/` → deploy lên **GitHub Pages**.

---

## 7. Checklist tóm tắt cho mỗi Task

Tham chiếu bản đầy đủ tại [`project-experience/error-prevention-checklist.md`](./project-experience/error-prevention-checklist.md):

- [ ] Đã đọc `PROJECT_PROGRESS.md`, quy tắc nghiệp vụ, kiến trúc và nhật ký lỗi liên quan.
- [ ] Tuân thủ Pure JS + Pure CSS / CSS Modules (chỉ dùng biến từ `tokens.css`, không `#hex`, không `color-mix()`).
- [ ] Đúng ranh giới thư mục (`components/ui/` không import `store/` hay `services/`; không tự ý đụng `User/`).
- [ ] Đã viết component/page thẳng trong `src/`, nối vào `Design/component-lab/` hoặc `Design/page-preview/` để cô lập & review trước khi đưa vào web chính.
- [ ] Đã chạy `npm.cmd run build` thành công (exit code `0`).
- [ ] Đã kiểm thử thực tế trên trình duyệt với `0` lỗi JS/React.
- [ ] Đã chạy `graphify update .` và cập nhật các tài liệu bị ảnh hưởng.
