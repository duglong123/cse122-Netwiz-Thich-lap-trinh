# Hướng dẫn giao diện và trải nghiệm học tập

1. Dùng vùng đọc có độ tương phản rõ cho bài giảng, ghi chú và giải thích đáp án. Hỗ trợ thu gọn mục lục và mở ghi chú song song theo [bố cục trang học](./responsive-guidelines.md).
2. Dùng [AcademyShell](../../src/components/layout/AcademyShell/) cho điều hướng, chuyển vai trò, theme và Calm Mode. Giữ nhãn dễ hiểu cho nút biểu tượng, trạng thái focus rõ và lối thao tác bằng bàn phím.
3. Khi bật `data-calm="true"` hoặc `prefers-reduced-motion: reduce`, giảm chuyển động trang trí. Đối chiếu [animations.css](../../src/styles/animations.css) và CSS riêng của widget khi thêm hiệu ứng.
4. Trong Boss Battle, giữ hiệu ứng trong vùng nhân vật, bảo đảm lời giải luôn đọc được ở cả hai theme. Dùng [token](./design-system.md) cho màu nền, thanh HP và thông báo đúng sai.
5. Với NetworkInspector, thể hiện rõ bước hiện tại và lớp đang chọn. Phân biệt trạng thái bằng nhãn hoặc biểu tượng bên cạnh màu sắc. Với sơ đồ và danh sách kéo thả, giữ các điều khiển thay thế nếu có.
