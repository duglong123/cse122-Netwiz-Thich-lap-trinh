# Checklist Kiểm thử (Testing Checklist)

> Chỉ đánh dấu `[x]` khi thực sự đã chạy kiểm tra sau lần chỉnh sửa gần nhất.

## A. Build, TypeScript & Tài nguyên
- [ ] `npm.cmd run typecheck` thoát mã `0` với 0 lỗi TypeScript.
- [ ] `npm.cmd run build` tạo thư mục `dist/` sạch sẽ không lỗi.
- [ ] Tải trực tiếp ảnh tĩnh trong `public/images/` (`hero-sentinel.jpg`, `boss-1.jpg`..`boss-5.jpg`) trả về HTTP `200`.

## B. Mock API (JSON Server)
- [ ] `npm.cmd run mock-api` chạy thành công trên `http://localhost:3000`.
- [ ] `GET /courses`, `GET /notes`, `GET /hero`, `GET /meta` trả về đúng JSON.
- [ ] `POST`, `PATCH`, `PUT`, `DELETE` trên `/notes` cập nhật đúng vào `db.json` và khôi phục sạch sau test.
- [ ] Khi tắt JSON Server, ứng dụng chuyển về trạng thái `API: Offline (Local)` ở footer mà không crash.

## C. Hồi quy 4 vai trò & Giao diện
- [ ] **Guest:** Landing Page, lọc khóa học, xem trước chương trình và mở ghi chú công khai `#/shared-note/:noteId` (từ chối ghi chú `private`).
- [ ] **Student:** Học bài + mở ghi chú song song + Network Lab 5 chương, làm Mission nhận vật phẩm, đánh Boss (xem giải thích, thua về 0 HP, Rematch đổi câu đúng cùng `knowledgeObjective` và giữ câu sai), ôn `Wrong Answers`.
- [ ] **Lecturer:** Tạo lớp, thêm SV bằng `joinCode`, sửa bài `published` trên khóa dùng chung tạo `ChangeProposal`, chuyển tài khoản giảng viên khác biểu quyết đủ 100% để công bố phiên bản mới, kiểm tra `LearningAnalytics` không lộ ghi chú cá nhân SV.
- [ ] **Admin:** Xem bài học chỉ đọc, gửi cảnh báo/nhắc nhở, khóa/mở khóa bảo toàn `versionHistory`, xem log kiểm duyệt.
- [ ] **Theme & Calm Mode:** Nút icon gộp trên header chuyển mượt Tối (`Soft Slate`) ↔ Sáng (`Daylight Paper`) và Hiệu ứng ↔ Dịu mắt, giữ trạng thái qua `F5`.
