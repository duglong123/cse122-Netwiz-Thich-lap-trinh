# Kế hoạch Kiểm thử (Test Plan)

## 1. Phạm vi Kiểm thử Hiện tại (`CSE122 Frontend Prototype`)

Do dự án hiện ở giai đoạn **Frontend Prototype + Mock API (JSON Server)**, thuần JavaScript (không còn bước `typecheck`) và **chưa cấu hình** test suite tự động trong `package.json`, quy trình kiểm chứng tập trung vào 4 lớp:

1. **Audit tĩnh & ranh giới CSS/JS:** Rà `0` mã `#hex` ngoài `tokens.css`, `0` `color-mix(`, `0` cú pháp TS, `0` Tailwind, `0` import chéo feature, và kiểm tra toàn bộ `navigate()` / liên kết markdown.
2. **Production Bundle (`npm.cmd run build`):** Chạy `vite build`, đảm bảo đóng gói không lỗi module/CSS/asset.
3. **Mock API CRUD (`json-server`):** Khởi động `npm.cmd run mock-api` trên cổng `3000` và kiểm tra trực tiếp `GET`, `POST`, `PUT`/`PATCH`, `DELETE` với `db.json` (và dọn sạch bản ghi test sau khi chạy).
4. **Hồi quy 4 vai trò, `ComponentLab` & `PagePreview`:** Xác minh điều hướng **30 màn hình** (kèm RBAC `403`/`404` và đường dẫn HTML trực tiếp), 4 Lab Student, 5 workspace Lecturer, Sáng/Tối + Dịu mắt (`Calm Mode`), responsive (`1440px`/`1024px`/`768px`/`390px`) và offline fallback khi không bật JSON Server (thủ công hoặc Playwright CLI).

---

## 2. Hạn chế đã ghi nhận (`UNKNOWN` / Chưa tự động hóa)
- Chưa có unit test tự động trong `package.json` cho `buildBattleDeck`, `voteProposal`, `subnetCalculator` hay `apiClient`.
- Chưa có GitHub Actions workflow chạy lint/E2E tự động (mới có workflow build & deploy GitHub Pages).
- Quy trình kiểm tra chi tiết từng mục xem tại [`testing-checklist.md`](./testing-checklist.md).

### Quản trị MPA

Đối chiếu [checklist](testing-checklist.md) và [kết quả Admin](admin-mpa.md). Dùng `node --test tests/*.test.js` cho logic. Khi chạy Chrome, đặt `NETWIZ_TEST_DB` trỏ đến tệp JSON mẫu sạch nếu db.json đang có dữ liệu riêng. Máy chủ thử nghiệm sao chép tệp này trước khi ghi.
