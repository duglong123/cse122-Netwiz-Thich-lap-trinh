# Luồng Người dùng (User Flows)

Tài liệu mô tả các luồng thao tác chính đã được hiện thực trong mã nguồn Frontend (`src/features/`), đối chiếu với đặc tả [`docs/prompts/Prompt UI.md`](../prompts/Prompt%20UI.md).

---

## 1. Guest Flow (Khách)
1. Truy cập `LandingPage` (`page = 'landing'`) → xem giới thiệu nền tảng, bản đồ 5 chương `CN-101` và sổ tay nhanh.
2. Mở `CourseDiscovery` (`page = 'discovery'`) → tìm kiếm và lọc khóa học công khai (`isPublic === true`).
3. Chọn khóa học → xem `CoursePreview` (`page = 'course-preview'`), kiểm tra danh sách chương, mục tiêu và giảng viên phụ trách.
4. Mở `SharedNoteView` (`#/shared-note/:noteId`) → đọc ghi chú được sinh viên đặt ở chế độ `public` (từ chối nếu ghi chú đang là `private`).
5. Chuyển tới `LoginPage` (`page = 'login'`) hoặc `RegisterPage` (`page = 'register'`) để đăng nhập / đăng ký mô phỏng tài khoản Sinh viên (chuyển nhanh 4 vai trò Demo từ menu vai trò trên Header `AcademyShell`).

## 2. Student Flow (Sinh viên)
1. Đăng nhập tài khoản demo (`Nguyễn Minh Anh`) → vào `StudentDashboard` (`page = 'student-dashboard'`).
2. Chọn khóa học (`CN-101`) → vào `LearningInterface` (`page = 'learning'`) để đọc bài học, thực hành **Network Lab (`NetworkInspector`)**, mở ghi chú song song và đánh dấu hoàn thành bài học (`+25 XP`).
3. Vào nhiệm vụ giữa chương (`MissionPanel`) → hoàn thành bài tập ghép cặp / sắp xếp / tình huống để nhận vật phẩm vào Inventory của Hero `Aegis-01`.
4. Vào `BossBattle` (`page = 'boss-battle'`) → sử dụng vật phẩm từ Inventory, trả lời câu hỏi để gây sát thương Boss.
   - Trả lời sai: Boss phản công trừ HP Hero, lưu vào `WrongAnswerRecord` kèm lời giải thích.
   - HP Hero về `0`: kết thúc trận ở trạng thái `defeat`, chuyển sang ôn tập ở `NotesHub` (`Wrong Answers`).
   - Bấm **Đánh Boss lại (Rematch)**: câu sai được giữ lại, câu đã vượt qua được hoán đổi sang câu mới cùng `knowledgeObjective`.
5. Mở `NotesHub` (`page = 'notes'`) → tạo/sửa `Chapter Notes`, `Global Notes` (mặc định `private`), chuyển trạng thái `public` để chia sẻ link `#/shared-note/:noteId`, hoặc luyện tập lại `Wrong Answers`.

## 3. Lecturer Flow (Giảng viên)
1. Đăng nhập tài khoản giảng viên (có thể chuyển nhanh giữa 3 giảng viên đồng sở hữu `CN-101`).
2. Xem `LecturerDashboard` (`page = 'lecturer-dashboard'`) → theo dõi lớp học, đề xuất chờ duyệt và cảnh báo từ Admin.
3. Mở `ClassroomManagement` (`page = 'classrooms'`) → tạo/sửa lớp học, thêm sinh viên bằng `joinCode`, xem tiến độ từng sinh viên.
4. Mở `KnowledgeManagement` (`page = 'knowledge'`) → tạo khóa học, chương, bài học (`draft`/`published`/`archived`), sắp xếp thứ tự, chuyển chương, quản lý ngân hàng câu hỏi tách rời và cấu hình Boss.
5. Khi sửa bài học `published` trên khóa dùng chung (`collaboratorIds.length > 1`), hệ thống tạo `ChangeProposal` và chuyển sang `SharedProposals` (`page = 'proposals'`) để các giảng viên biểu quyết đạt **100% đồng thuận** trước khi công bố phiên bản mới.
6. Xem `LearningAnalytics` (`page = 'analytics'`) → tỷ lệ đúng, hoàn thành chương, kết quả Boss và chủ đề khó (ẩn hoàn toàn ghi chú cá nhân của sinh viên).

## 4. Admin Flow (Quản trị viên)
1. Đăng nhập tài khoản Admin (`Phạm Quốc Bảo`) → xem `AdminDashboard` (`page = 'admin-dashboard'`).
2. Mở `ContentModeration` (`page = 'moderation'`) → xem nội dung bài học và lịch sử phiên bản ở chế độ **chỉ đọc**.
3. Gửi cảnh báo (`warning`) hoặc nhắc nhở (`reminder`) cho giảng viên.
4. Khóa (`lock`) một phần kiến thức kèm lý do bắt buộc (bảo toàn dữ liệu & `versionHistory`), kiểm tra trạng thái hiển thị bên Student/Lecturer, sau đó mở khóa (`unlock`) và xem lại `ModerationLogEntry`.
