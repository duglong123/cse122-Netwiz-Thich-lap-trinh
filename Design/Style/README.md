# NetWiz // Finalized Style Package (`Design/Style/`)

Gói CSS này lưu thiết kế tham khảo từ giai đoạn demo. Khi sửa ứng dụng MPA, dùng [tokens.css của ứng dụng](../../src/styles/tokens.css) và [index.css](../../src/styles/index.css). Hai bộ CSS được lưu riêng và có thể khác giá trị màu.

## Thành phần

| File | Nội dung |
|---|---|
| [`tokens.css`](./tokens.css) | Toàn bộ biến CSS cho 2 chế độ **Tối (`Soft Slate Midnight`)** và **Sáng (`Daylight Academy Paper`)**, bao gồm bề mặt đọc `--reading-bg`, màu nhấn ngữ nghĩa và bảng màu 5 chương (`--ch-1`..`--ch-5`). |
| [`cyber-academy.css`](./cyber-academy.css) | Style nền, Calm Mode (`[data-calm="true"]`), nút CTA hard-shadow, `.hero-poster`, `.mission-card`, sơ đồ `.inspector-stage` / `.net-stage-btn` / `.net-wire-seg`, đấu trường `.boss-arena` và `@media (prefers-reduced-motion: reduce)`. |

Chi tiết quy chuẩn thiết kế xem tại [`docs/design/design-system.md`](../../docs/design/design-system.md).
