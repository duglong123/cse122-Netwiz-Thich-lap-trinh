# Hướng dẫn Responsive (Responsive Guidelines)

1. **Container chuẩn:** `w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))] mx-auto` trong [`AcademyShell.jsx`](../../src/components/layout/AcademyShell/AcademyShell.jsx).
2. **Header & Navigation:**
   - Trên Desktop (`lg:` >= `1024px`): hiển thị thanh điều hướng đóng khung ngang hàng với logo, thanh tiến độ Boss và cụm nút điều khiển.
   - Trên Tablet/Mobile (`< 1024px`): ẩn `<nav>` ngang, hiển thị nút hamburger mở menu thả xuống đầy đủ các route theo vai trò.
3. **Bố cục học tập (`LearningInterface.jsx`):**
   - Khi bật cả mục lục và ghi chú song song: `grid-cols-1 lg:grid-cols-[260px_1fr_320px]`.
   - Khi thu gọn mục lục + mở ghi chú: `grid-cols-1 lg:grid-cols-[1fr_340px]`.
4. **Lưới thẻ & Bảng dữ liệu:**
   - Thẻ chương/vai trò/câu hỏi tự co giãn từ `grid-cols-1` (Mobile) sang `sm:grid-cols-2` / `lg:grid-cols-3` / `xl:grid-cols-5`.
   - Mọi bảng dữ liệu (`DataTable` trong `DataFeedback.jsx`) bọc trong `overflow-x-auto` để cuộn ngang mượt trên màn hình nhỏ mà không tràn trang.
