# Quy trình phát triển NetWiz

## 1. Xác định phạm vi

Đọc [tổng quan](./requirements/project-overview.md), [quy tắc nghiệp vụ](./requirements/business-requirements.md), [kiến trúc](./architecture.md), [kinh nghiệm](./project-experience/README.md) và [tiến trình](../PROJECT_PROGRESS.md). Đối chiếu tệp liên quan cùng nơi gọi trong mã nguồn. Giữ riêng khu vực cá nhân `User/` trừ khi chủ dự án yêu cầu rõ ràng.

## 2. Phát triển trang và component

1. Tra [danh mục trang](./screen-list.md), [hợp đồng nền tảng](./plan/core-api.md) và [component](./plan/components-api.md). Tạo nhánh theo [phân công nhóm](./team-assignment.md).
2. Tạo HTML trong `pages/<role>/` theo mẫu [403.html](../pages/shared/403.html). Giữ `data-root="../../"`, script theme, CSS chung, CSS bố cục, các điểm gắn shell, trang, toast và script module. Trang chủ ở gốc dùng `data-root="."`.
3. Đặt `<Page>.logic.js`, `<Page>.ui.js`, `<Page>.entry.js` và `<Page>.layout.css` trong `src/features/<role>/pages/<Page>/`. Entry gọi `bootPage`. Logic xử lý dữ liệu và quyền nghiệp vụ, UI gắn sự kiện và hiển thị view model.
4. Dùng lại CSS và widget có sẵn. Khi cần widget mới, theo [vòng đời component](./technical-knowledge/component-architecture.md) và [quy tắc thiết kế](./design/design-system.md). Xem trực tiếp trên trang MPA sử dụng widget.
5. Đăng ký ID, đường dẫn, quyền, tiêu đề và query trong [routes.js](../src/mpa/routes.js). Nếu cần mục menu, cập nhật [AcademyShell.logic.js](../src/components/layout/AcademyShell/AcademyShell.logic.js). Dùng `navigateTo` hoặc `resolveRouteUrl` để giữ đúng tiền tố đường dẫn. Vite tự quét HTML trong `pages/`.

## 3. Chạy và kiểm tra

Xem [hướng dẫn cài đặt](../README.md). Chạy `npm.cmd run dev` từ gốc, thêm `npm.cmd run mock-api` ở terminal riêng khi cần API. Xem [cách lưu dữ liệu](./technical-knowledge/mock-api.md) trước khi sửa store.

Đối với thay đổi ứng dụng, đối chiếu [kế hoạch kiểm thử](./quality/test-plan.md) và [checklist](./quality/testing-checklist.md). Ghi lệnh, kết quả thực tế và phần chưa kiểm tra. Khi chỉ sửa tài liệu, rà nội dung, liên kết và phạm vi diff. Cập nhật tài liệu bị ảnh hưởng và tiến trình. Nếu sử dụng Graphify, cập nhật đồ thị sau thay đổi mã nguồn và giữ khu vực cá nhân ngoài phạm vi.

## 4. Bàn giao và phát hành

- Nhánh đi từ `feature/<sv>-<ten-nhiem-vu>` qua PR và review vào `dev`. Sau tích hợp và kiểm tra, nhóm hợp nhất vào `main`. AI Agent chỉ commit hoặc push khi chủ dự án yêu cầu.
- Theo dõi công việc từ tồn đọng, cần làm, đang làm, chờ duyệt đến hoàn thành. Gắn PR, commit và video OBS theo [quy định nhóm](./team-assignment.md). Bổ sung [báo cáo AI](./Usage/ai-usage-report.md) trước khi nộp.
- [Workflow GitHub Pages](../.github/workflows/deploy.yml) chạy khi push vào `main` hoặc kích hoạt thủ công. Ubuntu với Node.js 22 chạy `npm ci` và `npm run build` rồi triển khai `dist/`. Bản tĩnh không kèm tiến trình JSON Server.
