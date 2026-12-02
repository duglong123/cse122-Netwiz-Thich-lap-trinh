# Công nghệ Sử dụng (Tech Stack)

Thông tin dưới đây được xác minh trực tiếp từ [`package.json`](../../package.json), [`package-lock.json`](../../package-lock.json), [`tsconfig.json`](../../tsconfig.json), [`vite.config.ts`](../../vite.config.ts) và môi trường chạy thực tế của repository **NetWiz**.

---

## 1. Tech Stack Hiện tại (`CONFIRMED`)

| Nhóm | Công nghệ | Khai báo (`package.json`) | Phiên bản cài thực tế (`package-lock.json`) |
|---|---|---|---|
| **Ngôn ngữ chính** | TypeScript + TSX, HTML5, CSS3 | `typescript: ^5.6.3` | `5.9.3` |
| **UI Framework** | React & React DOM | `react: ^18.3.1`, `react-dom: ^18.3.1` | `18.3.1` |
| **Icon Library** | Lucide React | `lucide-react: ^0.468.0` | `0.468.0` |
| **Styling** | Tailwind CSS v4 + `@tailwindcss/vite` | `tailwindcss: ^4.0.0`, `@tailwindcss/vite: ^4.0.0` | `4.3.5` |
| **Build Tool / Dev Server** | Vite + `@vitejs/plugin-react` | `vite: ^6.0.3`, `@vitejs/plugin-react: ^4.3.4` | `vite 6.4.6`, plugin `4.7.0` |
| **Mock API Server** | JSON Server | `json-server: ^1.0.0-beta.15` (devDependencies) | `1.0.0-beta.15` |
| **Package Manager** | npm (`package-lock.json`) | `"type": "module"` | `npm 11.20.0` |

---

## 2. Cấu hình Trình biên dịch & Scripts (`CONFIRMED`)

- **TypeScript ([`tsconfig.json`](../../tsconfig.json)):**
  - `target: "ES2020"`, `module: "ESNext"`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`
  - Bật kiểm tra nghiêm ngặt: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`, `noEmit: true`.
- **Vite ([`vite.config.ts`](../../vite.config.ts)):** Sử dụng `react()` và `tailwindcss()`.
- **Scripts trong [`package.json`](../../package.json):**
  - `dev`: `vite` (cổng mặc định `5173`)
  - `mock-api`: `json-server db.json --port 3000`
  - `build`: `tsc && vite build`
  - `preview`: `vite preview`
  - `typecheck`: `tsc --noEmit`

---

## 3. Môi trường Phát triển & Quy ước CLI (`CONFIRMED`)

- **Runtime đã quan sát:** Node.js `v26.13.1`, npm `11.20.0`, Windows PowerShell.
- **Ràng buộc Windows PowerShell:** Chính sách thực thi script chặn `.ps1` (`npm.ps1`, `npx.ps1`). Luôn chạy bằng `npm.cmd` và `npx.cmd`, và nối lệnh bằng `;` thay cho `&&`.

---

## 4. Các thành phần Chưa có / Ngoài phạm vi Hiện tại (`NOT IMPLEMENTED`)

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| **Linter / Formatter (ESLint, Prettier)** | `NOT IMPLEMENTED` | Chưa cấu hình script lint/format. |
| **Testing Framework (Vitest, Jest, Playwright)** | `NOT IMPLEMENTED` | Chưa cài đặt bộ test tự động. |
| **Production Backend, PostgreSQL & Real Auth** | `NOT IMPLEMENTED` | Ngoài phạm vi CSE122 Frontend Prototype hiện tại. |
| **CI/CD Pipeline** | `NOT IMPLEMENTED` | Chưa có `.github/workflows/`. |
