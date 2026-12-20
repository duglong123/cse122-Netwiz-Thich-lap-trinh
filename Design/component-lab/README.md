# NetWiz Component Lab (`Design/component-lab/`)

Môi trường thử nghiệm và phát triển trực tiếp các React component bằng **Vite HMR**, tách biệt khỏi luồng trang ứng dụng chính.

## 1. Cách mở và sử dụng

Chạy Vite dev server tại thư mục gốc dự án:

```powershell
npm.cmd run dev
```

Sau đó mở trình duyệt tại:

- **Component Lab (React + HMR):** `http://localhost:5173/Design/component-lab/index.html`
- **Style Showcase (Token & CSS tĩnh):** `http://localhost:5173/User/style-showcase/index.html`

> Lưu ý: Khác với `User/style-showcase/` (trang HTML/CSS tĩnh để soi Design Tokens), `Design/component-lab/` import và render trực tiếp các component React thật, gom sidebar trái thành **2 nhóm có thể thu gọn** (**Component chung** — `src/components/ui/` gồm 13 primitives, và **Component riêng** — `src/features/*/components/` gồm 2 component của Student) theo thứ tự **mới thêm lên đầu** (mặc định mở `FileDropzone`).

## 2. Phát triển component mới trong `sandbox/`

1. Sửa hoặc tạo thư mục component mới trong `Design/component-lab/sandbox/` (mẫu có sẵn: `sandbox/SandboxComponent/SandboxComponent.jsx` + `SandboxComponent.module.css`).
2. Import component đó vào `Design/component-lab/ComponentLab/ComponentLab.jsx` để test tương tác, Dark/Light theme, Calm Mode và khung `Desktop / Tablet (768px) / Mobile (390px)` (Tablet/Mobile chạy trong `<iframe>` viewport thật để kích hoạt `@media` giống DevTools).
3. Tuân thủ quy tắc dự án:
   - JavaScript thuần (`.jsx`) + CSS Modules (`.module.css`), không Tailwind, không TypeScript.
   - Chỉ dùng biến màu `var(--...)` từ `src/styles/tokens.css`, không hardcode mã màu `#hex` và không dùng `color-mix()`.
4. Khi hoàn thiện, chuyển thư mục component sang `src/components/ui/<TenComponent>/`.
