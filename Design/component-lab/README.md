# NetWiz Component Lab (`User/component-lab/`)

Môi trường thử nghiệm và phát triển trực tiếp các React component bằng **Vite HMR**, tách biệt khỏi luồng trang ứng dụng chính.

## 1. Cách mở và sử dụng

Chạy Vite dev server tại thư mục gốc dự án:

```powershell
npm.cmd run dev
```

Sau đó mở trình duyệt tại:

- **Component Lab (React + HMR):** `http://localhost:5173/Design/component-lab/index.html`
- **Style Showcase (Token & CSS tĩnh):** `http://localhost:5173/User/style-showcase/index.html`

> Lưu ý: Khác với `User/style-showcase/` (trang HTML/CSS tĩnh để soi Design Tokens), `User/component-lab/` import và render trực tiếp các component React thật từ `src/components/ui/`.

## 2. Phát triển component mới trong `sandbox/`

1. Sửa hoặc tạo file mới trong `User/component-lab/sandbox/` (mẫu có sẵn: `SandboxComponent.jsx` + `SandboxComponent.module.css`).
2. Import component đó vào `User/component-lab/ComponentLab.jsx` để test tương tác, Dark/Light theme, Calm Mode và khung `Desktop / Tablet (768px) / Mobile (390px)`.
3. Tuân thủ quy tắc dự án:
   - JavaScript thuần (`.jsx`) + CSS Modules (`.module.css`), không Tailwind, không TypeScript.
   - Chỉ dùng biến màu `var(--...)` từ `src/styles/tokens.css`, không hardcode mã màu `#hex` và không dùng `color-mix()`.
4. Khi hoàn thiện, chuyển thư mục component sang `src/components/ui/<TenComponent>/`.
