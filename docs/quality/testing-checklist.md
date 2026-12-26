# Checklist Kiểm thử (Testing Checklist)

> Chỉ đánh dấu `[x]` khi thực sự đã chạy kiểm tra sau lần chỉnh sửa gần nhất.

## A. Build, Quy tắc tĩnh & Tài nguyên
- [ ] Quét tĩnh: `0` `#hex` ngoài `tokens.css`, `0` `color-mix(`, `0` cú pháp TS, `0` Tailwind, `0` import chéo feature.
- [ ] `npm.cmd run build` tạo thư mục `dist/` sạch sẽ không lỗi.
- [ ] Tải trực tiếp ảnh tĩnh trong `public/images/` (`hero-sentinel.jpg`, `boss-1.jpg`..`boss-5.jpg`) trả về HTTP `200`.

## B. Mock API (JSON Server)
- [ ] `npm.cmd run mock-api` chạy thành công trên `http://localhost:3000`.
- [ ] `GET /courses`, `GET /notes`, `GET /hero`, `GET /meta` trả về đúng JSON.
- [ ] `POST`, `PATCH`, `PUT`, `DELETE` trên `/notes` cập nhật đúng vào `db.json` và khôi phục sạch sau test.
- [ ] Khi tắt JSON Server, ứng dụng chuyển về trạng thái `API: Offline (Local)` ở footer mà không crash.

## C. Hồi quy 28 màn hình, RBAC & Workbench
- [ ] **Guest (8):** `LandingPage`, `CourseDiscovery`, `CoursePreview`, `PacketPreview`, `TopicFeedback` (validation + lưu `localStorage`), `SharedNoteView` (từ chối ghi chú `private`), `LoginPage`, `RegisterPage`.
- [ ] **Student (8):** `StudentDashboard` (4 thẻ Phòng thực hành), `LearningInterface` + Network Lab, `TopologyEditor`, `PacketSimulation`, `NetworkCalculation`, `ProtocolFlashcards`, `BossBattle` (giải thích, thua 0 HP, Rematch đổi câu đúng cùng `knowledgeObjective` và giữ câu sai), `NotesHub`.
- [ ] **Lecturer (8):** `LecturerDashboard` (6 workspace), `ClassroomManagement`, `LecturerGrading` (điểm `0..30`, bắt buộc nhận xét khi `Chưa đạt`), `LecturerKnowledgeManagement` (kéo thả `SortableList`, sửa bài `published` tạo `ChangeProposal`), `LecturerTopologyBuilder`, `LecturerExerciseBuild` (xem trước bằng `Modal`), `LecturerSharedProposals` (đối chiếu + 100% đồng thuận), `LearningAnalytics` (ẩn ghi chú SV).
- [ ] **Admin (2):** `AdminDashboard`, `ContentModeration` (chỉ đọc, cảnh báo/nhắc nhở, khóa/mở khóa bảo toàn `versionHistory`).
- [ ] **RBAC & Lỗi (`403`/`404`):** Sai vai trò hiện `ForbiddenPage`, route lạ hiện `NotFoundPage`, hash URL đồng bộ 2 chiều.
- [ ] **Theme, Calm Mode & Responsive:** Nút icon gộp trên header chuyển mượt Tối ↔ Sáng và Hiệu ứng ↔ Dịu mắt; không tràn ngang ở `1440px`, `1024px`, `768px`, `390px`.
- [ ] **Workbenches:** `ComponentLab` (2 nhóm thu gọn, mới nhất lên đầu, 13 `ui/` + 2 `student/components/`) và `PagePreview` (mở được các trang & `?page=403`/`?page=404`).
