# Công nghệ Sử dụng (Tech Stack)

Thông tin dưới đây được xác minh trực tiếp từ [`package.json`](../../package.json), [`package-lock.json`](../../package-lock.json), [`vite.config.js`](../../vite.config.js) và môi trường chạy thực tế của repository **NetWiz** sau khi hoàn tất chuyển đổi MPA (Phần 7).

---

## 1. Tech Stack Hiện tại (`CONFIRMED`)

| Nhóm | Công nghệ | Khai báo (`package.json`) | Ghi chú |
|---|---|---|---|
| **Ngôn ngữ chính** | HTML5, CSS3, Pure Vanilla JavaScript (ES2022+ ES Modules) + JSDoc `@typedef` | `"type": "module"` | Không TypeScript, không React, không JSX |
| **Runtime Dependencies** | **Không có (0 gói)** | Không có mục `dependencies` | Đã gỡ toàn bộ `react`, `react-dom`, `lucide-react`, `@dnd-kit/react`, `react-dropzone`, `motion` |
| **Icon Library** | SVG nội tuyến (`src/components/ui/icons.ui.js`) | Không cần npm package | Kế thừa từ Lucide (`lucide-LICENSE.txt`) |
| **Styling** | 100% Pure CSS3 | Zero Tailwind, zero CSS Modules | Hệ 12 màu phẳng (`src/styles/tokens.css`), 0 `rgba()`, 0 `color-mix()`, 0 `#hex` ngoài `tokens.css` |
| **Kiến trúc ứng dụng** | Multi-Page Application (MPA) | 28 file HTML | `index.html` + 27 trang trong `pages/{shared,guest,student,lecturer,admin}/` |
| **Build Tool / Dev Server** | Vite | `vite: ^6.0.3` (`devDependencies`) | Không dùng `@vitejs/plugin-react` |
| **Mock API Server** | JSON Server | `json-server: ^1.0.0-beta.15` (`devDependencies`) | Phục vụ `db.json` trên cổng `3000` |
| **Kiểm thử logic** | Node.js built-in test runner | `node --test` | Không cần dependency kiểm thử ngoài |
| **Package Manager** | npm (`package-lock.json`) | `"type": "module"` | `npm 11.20.0` |

---

## 2. Cấu hình Build & Scripts (`CONFIRMED`)

- **Vite ([`vite.config.js`](../../vite.config.js)):** Cấu hình `base: './'`, không có plugin React, và `build.rollupOptions.input` tự động quét `index.html` cùng toàn bộ `pages/**/*.html` để xuất 28 trang HTML vào `dist/`.
- **Styling (`src/styles/`):** Gồm `tokens.css`, `base.css`, `typography.css`, `animations.css`, `layout.css`, `components.css`, `index.css` kết hợp `<Page>.layout.css` cho từng trang và `*.css` cho từng widget.
- **Scripts trong [`package.json`](../../package.json):**
  - `dev`: `vite` (cổng mặc định `5173`)
  - `mock-api`: `json-server db.json --port 3000`
  - `build`: `vite build`
  - `preview`: `vite preview`
- **Unit test thuần Node:** `node --test tests/core.test.js tests/guest-student.logic.test.js`

---

## 3. Môi trường Phát triển & Quy ước CLI (`CONFIRMED`)

- **Runtime đã quan sát:** Node.js `v26.13.1`, npm `11.20.0`, Windows PowerShell 5.1.
- **Ràng buộc Windows PowerShell:** Chính sách thực thi script chặn `.ps1` (`npm.ps1`, `npx.ps1`). Luôn chạy bằng `npm.cmd` / `npx.cmd` và nối lệnh bằng `;` thay cho `&&`.

---

## 4. Các thành phần Chưa có / Ngoài phạm vi Hiện tại (`NOT IMPLEMENTED`)

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| **Linter / Formatter (ESLint, Prettier)** | `NOT IMPLEMENTED` | Chưa cấu hình script lint/format. |
| **E2E Browser Runner cố định trong `package.json`** | `NOT IMPLEMENTED` | Đã gỡ `playwright` khỏi `package.json` theo đúng Phần 7.2.3 (kiểm thử trình duyệt thực hiện thủ công hoặc qua Chromium/Playwright bên ngoài khi cần). |
| **Production Backend, PostgreSQL & Real Auth** | `NOT IMPLEMENTED` | Ngoài phạm vi CSE122 Frontend Prototype hiện tại. |
| **CI/CD Pipeline** | `IMPLEMENTED` | [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) — tự động build & deploy GitHub Pages từ `dist/` khi push vào `main`. |
