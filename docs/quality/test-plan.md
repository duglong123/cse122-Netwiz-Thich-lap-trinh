# Kế hoạch kiểm thử MPA

Dùng [checklist](./testing-checklist.md) để ghi phạm vi đã chạy cho mỗi lần thay đổi. [Tiến trình dự án](../../PROJECT_PROGRESS.md) lưu kết quả theo thời điểm. Mốc 21/21 ngày 01/01/2027 chỉ áp dụng cho hai tệp Node dưới đây.

## Kiểm tra logic và đóng gói

Từ thư mục gốc sau khi cài phụ thuộc, chạy các lệnh phù hợp với thay đổi.

```powershell
node --test tests/core.test.js tests/guest-student.logic.test.js
npm.cmd run build
npm.cmd run preview
```

- [core.test.js](../../tests/core.test.js) kiểm tra route, quyền, store, sắp xếp, xử lý tệp, đồ thị và điều khiển gói tin.
- [guest-student.logic.test.js](../../tests/guest-student.logic.test.js) kiểm tra logic Guest và Student, gồm đăng ký, đăng nhập, ghi chú, Lab, bài học và Boss.
- Bản build cần có `dist/index.html` và 27 trang trong `dist/pages/`. Kiểm tra tài nguyên và điều hướng ở cả trang gốc và trang sâu hai cấp.
- [package.json](../../package.json) chưa có script test, lint hay phụ thuộc Playwright. [Workflow triển khai](../../.github/workflows/deploy.yml) cài gói và build trước khi phát hành.

## Trình duyệt và dữ liệu

- [mpa.chrome.cjs](../../tests/mpa.chrome.cjs) dùng Chrome, `playwright-core` và Vite. Xem [cách chuẩn bị](../plan/components-api.md#kiểm-thử).
- [admin-mpa.test.mjs](../../tests/browser/admin-mpa.test.mjs) dùng [netwiz.mjs](../../tests/browser/netwiz.mjs). Cần Playwright có thể nạp bằng `require` hoặc qua `NETWIZ_PLAYWRIGHT` và Chromium tương ứng. Có thể chỉ định trình duyệt bằng `NETWIZ_CHROME`. Chạy riêng bằng `node --test tests/browser/admin-mpa.test.mjs` trong môi trường đã chuẩn bị.
- Khi kiểm tra ghi dữ liệu, dùng bản sao `db.json` và đối chiếu phản hồi API. Khi tắt JSON Server, kiểm tra fallback cục bộ ở cùng origin. Xem [phạm vi đồng bộ](../technical-knowledge/mock-api.md).
- Ưu tiên kiểm tra thủ công các luồng liên vai trò, đặc biệt biểu quyết, dữ liệu lớp, chấm bài và kiểm duyệt. Ghi lại commit, trình duyệt, kích thước, kết quả và các trường hợp chưa kiểm tra.
