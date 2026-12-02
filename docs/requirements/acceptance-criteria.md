# Tiêu chí Nghiệm thu (Acceptance Criteria)

Tổng hợp tiêu chí nghiệm thu từ đặc tả gốc [`docs/prompts/Prompt UI.md`](../prompts/Prompt%20UI.md) và yêu cầu cấu trúc dự án [`docs/prompts/Prompt Init.md`](../prompts/Prompt%20Init.md):

## A. Nghiệp vụ & Phân quyền
- [x] Giao diện nhất quán trên 4 khu vực **Guest, Student, Lecturer, Admin**, không có lỗi điều hướng cơ bản giữa 15 màn hình.
- [x] Mọi thao tác chính đều có tương tác thực tế qua State, `localStorage` và Mock API (`db.json` + JSON Server), không dùng nút giả.
- [x] Thể hiện đúng cơ chế đồng thuận **100%** khi sửa bài học `published` trên khóa học dùng chung (`SharedProposals.tsx`). *(Ghi chú: phạm vi mở rộng cho thao tác cấu trúc/câu hỏi vẫn mở tại `BUG-004`.)*
- [x] Ghi chú mặc định ở chế độ `private`, sinh viên có thể bật/tắt `public`, trang chia sẻ từ chối ghi chú `private`, và Giảng viên/Admin không thấy ghi chú riêng tư của sinh viên.
- [x] Admin chỉ xem nội dung ở chế độ chỉ đọc; gửi cảnh báo, nhắc nhở, khóa/mở khóa đều lưu lý do & lịch sử mà không mất `versionHistory`.
- [x] Chỉ có 1 Hero duy nhất (`Aegis-01`); Boss Battle hiển thị lời giải thích sau mỗi câu trả lời và khi tái đấu giữ lại câu sai, thay thế câu đúng bằng câu mới cùng `knowledgeObjective`.

## B. Kiến trúc, Mock API & Tài liệu
- [x] Một Application Root duy nhất tại thư mục gốc (`package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/`).
- [x] Tách tập trung Mock Data (`db.json`) và tầng giao tiếp API (`src/services/api/*`) sử dụng `apiClient` chung.
- [x] Đầy đủ tài liệu có tổ chức trong `docs/`, `README.md`, `PROJECT_PROGRESS.md` và `Design/Style/`.
- [ ] Bộ kiểm thử tự động (Unit/E2E) và kiểm tra trình duyệt thật qua Chrome DevTools *(chưa triển khai trong phạm vi prototype hiện tại)*.
