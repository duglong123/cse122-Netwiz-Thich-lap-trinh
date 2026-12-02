# Kế hoạch Kiểm thử (Test Plan)

## 1. Phạm vi Kiểm thử Hiện tại (`CSE122 Frontend Prototype`)

Do dự án hiện ở giai đoạn **Frontend Prototype + Mock API (JSON Server)** và **chưa cài đặt** test runner (Vitest/Jest/Playwright), quy trình kiểm chứng tập trung vào 4 lớp:

1. **Static Type Safety (`npm.cmd run typecheck`):** Chạy `tsc --noEmit` với `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`.
2. **Production Bundle (`npm.cmd run build`):** Chạy `tsc && vite build`, đảm bảo đóng gói không lỗi module/CSS/asset.
3. **Mock API CRUD (`json-server`):** Khởi động `npm.cmd run mock-api` trên cổng `3000` và kiểm tra trực tiếp `GET`, `POST`, `PUT`/`PATCH`, `DELETE` với `db.json` (và dọn sạch bản ghi test sau khi chạy).
4. **Hồi quy thủ công 4 vai trò & Static Assets:** Xác minh điều hướng 15 màn hình, tải ảnh từ `public/images/`, bật/tắt Sáng/Tối và Dịu mắt (`Calm Mode`), và kiểm tra luồng offline fallback khi không bật JSON Server.

---

## 2. Hạn chế đã ghi nhận (`UNKNOWN` / Chưa tự động hóa)
- Chưa có unit test tự động cho `buildBattleDeck`, `voteProposal` hay `apiClient`.
- Chưa có kiểm thử trình duyệt headless/E2E (Playwright) hay kiểm tra pixel trên Chrome DevTools khi remote debugging chưa được kích hoạt.
- Quy trình kiểm tra chi tiết từng mục xem tại [`testing-checklist.md`](./testing-checklist.md).
