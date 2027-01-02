# Hệ thống thiết kế Cyber Academy

Nguồn màu của ứng dụng là [src/styles/tokens.css](../../src/styles/tokens.css), được nạp qua [index.css](../../src/styles/index.css). [Design/Style](../../Design/Style/README.md) lưu bản tham khảo độc lập.

## Màu và theme

Mỗi theme dùng 5 màu trung tính (`--bg`, `--surface`, `--line`, `--text`, `--muted`), 6 màu nhấn và màu đen cho bóng. Dùng `--on-accent` cho chữ trên nền nhấn. `--reading-bg` và `--panel` cùng trỏ đến `--surface`. `--code-bg` theo `--bg`.

| Mục đích | Biến màu |
|---|---|
| Chương 1 đến 5 | `--ch-1` đến `--ch-5` lần lượt trỏ tới `--yellow`, `--blue`, `--teal`, `--red`, `--green` |
| Điểm nhấn tím | `--purple` |
| Lớp phủ và bóng panel | `--backdrop`, `--shadow-panel` |

Trong CSS ứng dụng, lấy giá trị bằng `var(--...)`. Tránh mã hex ngoài tệp token, `rgba()` và `color-mix()`. Đặt khoảng cách ngoài bằng `gap` ở bố cục cha.

## Kiểu chữ và khởi tạo

- Dùng Be Vietnam Pro cho nội dung đọc dài, Barlow Condensed (`.display-font`) cho tiêu đề lớn và JetBrains Mono (`.mono`) cho IP, cổng hoặc CLI.
- Script đầu mỗi trang đọc `netwiz_v3_theme` và `netwiz_v3_calm_mode` trước stylesheet. Mặc định là tối, Calm Mode tắt. [themeSync](../../src/mpa/themeSync.ui.js) cập nhật DOM khi người dùng đổi thiết lập.
- Xem [hướng dẫn UI](ui-guidelines.md), [bố cục](responsive-guidelines.md) và [API component](../plan/components-api.md).
