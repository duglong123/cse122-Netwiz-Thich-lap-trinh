# Hệ thống Thiết kế UI/UX (Design System — `Cyber Academy`)

Dự án **NetWiz** đã chốt một Design System duy nhất: **Cyber Academy** (chuyển đổi Sáng / Tối dịu mắt và chế độ Dịu mắt cho học tập dài hạn).

- **Ứng dụng chuẩn:** [`src/styles/index.css`](../../src/styles/index.css) & [`src/components/`](../../src/components/layout/AcademyShell/AcademyShell.jsx)
- **Gói CSS độc lập để tái sử dụng:** [`Design/Style/`](../../Design/Style/README.md) ([`tokens.css`](../../Design/Style/tokens.css), [`cyber-academy.css`](../../Design/Style/cyber-academy.css))

---

## 1. Bảng màu Chính thức (Dark & Light)

### A. Chế độ Tối — `Soft Slate Midnight` (`[data-theme="dark"]`, mặc định)
- **Bề mặt:** `--bg: #111824`, `--panel: #172030`, `--panel-2: #1f2b3e`, `--panel-deep: #131b29`, **vùng đọc `--reading-bg: #151e2c`**, `--code-bg: #0e1522`.
- **Chữ & Viền:** `--text: #e4eaf4`, `--text-body: #c7d2e2`, `--muted: #94a4ba`, `--line: #2a374d`, `--line-strong: #3b4c68`.
- **Màu nhấn:** `--yellow: #e8c65a` (`--yellow-fg: #f0d372`, `--yellow-on: #111824`), `--blue: #58a6ff`, `--green: #3ecf8e`, `--red: #e55353`.

### B. Chế độ Sáng — `Daylight Academy Paper` (`[data-theme="light"]`)
- **Bề mặt:** `--bg: #f2efe9`, `--panel: #faf8f4`, `--panel-2: #ebe6dc`, `--panel-deep: #ece7dd`, **vùng đọc `--reading-bg: #fdfbf7`**, khối mã CLI giữ tối `--code-bg: #182234`.
- **Chữ & Viền:** `--text: #1a2232`, `--text-body: #2d394d`, `--muted: #596579`, `--line: #d6cfc2`, `--line-strong: #b4aa98`.
- **Màu nhấn tương phản cao trên giấy sáng:** `--yellow-fg: #946500` (nền nút `--yellow: #eab938`, chữ `--yellow-on: #1a2232`), `--blue-fg: #1d4ed8`, `--green-fg: #117a46`, `--red-fg: #b91c1c`.

### C. Bảng màu 5 Chương (`--ch-1`..`--ch-5`)
- **Ch.1 (Physical Edge):** `--ch-1` (`#e8c65a` tối / `#b57f00` sáng)
- **Ch.2 (Structural Grid):** `--ch-2` (`#58a6ff` tối / `#1d64d8` sáng)
- **Ch.3 (OSI Core):** `--ch-3` (`#3fd0b8` tối / `#0f8776` sáng)
- **Ch.4 (TCP/IP Grid):** `--ch-4` (`#f06868` tối / `#cc3434` sáng)
- **Ch.5 (Cyber Citadel):** `--ch-5` (`#42ce7d` tối / `#168449` sáng)

---

## 2. Typography & Chống FOUC
- **Display (`Barlow Condensed`, `.display-font`):** Chỉ dùng cho tiêu đề lớn, banner và chỉ số game; không dùng cho tiêu đề ghi chú người dùng hoặc văn bản dài.
- **Body (`Be Vietnam Pro`):** Dùng cho nội dung bài giảng, ghi chú và giải thích câu hỏi.
- **Monospace (`JetBrains Mono`, `.mono`):** Dùng cho IP, MAC, Port, lệnh CLI và thông số telemetry.
- **Pre-paint script trong `index.html`:** Đọc `netwiz_v3_theme` và `netwiz_v3_calm_mode` từ `localStorage` trước khi React mount để tránh nháy giao diện.
