# Công nghệ Sử dụng (Tech Stack)

Thông tin dưới đây được xác minh trực tiếp từ [`package.json`](../../package.json), [`package-lock.json`](../../package-lock.json), [`vite.config.js`](../../vite.config.js) và môi trường chạy thực tế của repository **NetWiz**.

---

## 1. Tech Stack Hiện tại (`CONFIRMED`)

| Nhóm | Công nghệ | Khai báo (`package.json`) | Phiên bản cài thực tế (`package-lock.json`) |
|---|---|---|---|
| **Ngôn ngữ chính** | Pure JavaScript (ES Modules, `.js`/`.jsx`) + JSDoc `@typedef`, HTML5, CSS3 | `"type": "module"` (không dùng TypeScript) | ES2022+ |
| **UI Framework** | React & React DOM | `react: ^18.3.1`, `react-dom: ^18.3.1` | `18.3.1` |
| **Icon Library** | Lucide React | `lucide-react: ^0.468.0` | `0.468.0` |
| **Kéo–thả & Tệp & Motion** | `@dnd-kit/react`, `react-dropzone`, `motion` | `@dnd-kit/react: ^0.5.4`, `react-dropzone: ^20.2.2`, `motion: ^15.0.2` | theo `package-lock.json` |
| **Styling** | Pure CSS3 + CSS Modules (`*.module.css`, `<PageName>.layout.css`) | Zero Tailwind CSS | 12-color token palette (`tokens.css`) |
| **Build Tool / Dev Server** | Vite + `@vitejs/plugin-react` | `vite: ^6.0.3`, `@vitejs/plugin-react: ^4.3.4` | `vite ^6.0.3`, plugin `^4.3.4` |
| **Mock API Server** | JSON Server | `json-server: ^1.0.0-beta.15` (devDependencies) | `1.0.0-beta.15` |
| **Package Manager** | npm (`package-lock.json`) | `"type": "module"` | `npm 11.20.0` |

---

## 2. Cấu hình Build & Scripts (`CONFIRMED`)

- **JavaScript & JSDoc (`src/types/`):**
  - Dự án chạy thuần JavaScript (`.js`/`.jsx`), không có `tsconfig.json` hay bước biên dịch `tsc`.
  - Hợp đồng kiểu dữ liệu được mô tả bằng JSDoc `@typedef` trong `src/types/{user,course,game,note,governance,index}.js`.
- **Vite ([`vite.config.js`](../../vite.config.js)):** Cấu hình `base: './'` và `plugins: [react()]` (không dùng `@tailwindcss/vite`).
- **Styling (`src/styles/`):** CSS thuần gồm `tokens.css`, `base.css`, `typography.css`, `animations.css`, `layout.css`, `index.css` kết hợp CSS Modules (`*.module.css`) cho components và `*.layout.css` cho từng page.
- **Scripts trong [`package.json`](../../package.json):**
  - `dev`: `vite` (cổng mặc định `5173`)
  - `mock-api`: `json-server db.json --port 3000`
  - `build`: `vite build`
  - `preview`: `vite preview`

---

## 3. Môi trường Phát triển & Quy ước CLI (`CONFIRMED`)

- **Runtime đã quan sát:** Node.js `v26.13.1`, npm `11.20.0`, Windows PowerShell.
- **Ràng buộc Windows PowerShell:** Chính sách thực thi script chặn `.ps1` (`npm.ps1`, `npx.ps1`). Luôn chạy bằng `npm.cmd` và `npx.cmd`, và nối lệnh bằng `;` thay cho `&&`.

---

## 4. Các thành phần Chưa có / Ngoài phạm vi Hiện tại (`NOT IMPLEMENTED`)

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| **Linter / Formatter (ESLint, Prettier)** | `NOT IMPLEMENTED` | Chưa cấu hình script lint/format. |
| **Testing Framework (Vitest, Jest, Playwright suite)** | `NOT IMPLEMENTED` | Chưa cấu hình test runner/script test trong `package.json`. |
| **Production Backend, PostgreSQL & Real Auth** | `NOT IMPLEMENTED` | Ngoài phạm vi CSE122 Frontend Prototype hiện tại. |
| **CI/CD Pipeline** | `IMPLEMENTED` | [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) — tự động build & deploy GitHub Pages khi push vào `main`. |
