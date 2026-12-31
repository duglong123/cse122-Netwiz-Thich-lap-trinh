# Luồng Người dùng (User Flows)

Tài liệu mô tả các luồng thao tác chính đã được hiện thực trong mã nguồn Frontend (`src/features/` & `src/app/router/`), đối chiếu với đặc tả [`docs/Usage/Prompts/Prompt UI.md`](../Usage/Prompts/Prompt%20UI.md).

---

## 1. Guest Flow (Khách)
1. Truy cập `LandingPage` (`page = 'landing'`) → xem giới thiệu nền tảng, bản đồ 5 chương `CN-101`, sổ tay nhanh và nút truy cập nhanh `Xem mô phỏng mẫu` / `Góp ý chủ đề mạng`.
2. Mở `CourseDiscovery` (`page = 'discovery'`) → tìm kiếm và lọc khóa học công khai (`isPublic === true`).
3. Chọn khóa học → xem `CoursePreview` (`page = 'course-preview'`), kiểm tra danh sách chương, mục tiêu và giảng viên phụ trách.
4. Mở `PacketPreview` (`page = 'packet-preview'`) → xem mô phỏng luồng gói tin mẫu qua 4 tầng TCP/IP (không yêu cầu đăng nhập).
5. Mở `TopicFeedback` (`page = 'topic-feedback'`) → đọc danh sách, tìm kiếm/lọc, bình chọn và gửi đề xuất chủ đề mới (lưu `localStorage`).
6. Mở `SharedNoteView` (`#/shared-note/:noteId`) → đọc ghi chú được sinh viên đặt ở chế độ `public` (từ chối nếu ghi chú đang là `private`).
7. Chuyển tới `LoginPage` (`page = 'login'`) hoặc `RegisterPage` (`page = 'register'`) để đăng nhập / đăng ký mô phỏng tài khoản Sinh viên (chuyển nhanh 4 vai trò Demo từ menu vai trò trên Header `AcademyShell`).

## 2. Student Flow (Sinh viên)
1. Đăng nhập tài khoản demo (`Nguyễn Minh Anh`) → vào `StudentDashboard` (`page = 'student-dashboard'`) kèm 4 thẻ **Phòng thực hành Mạng máy tính**.
2. Chọn khóa học (`CN-101`) → vào `LearningInterface` (`page = 'learning'`) để đọc bài học, thực hành **Network Lab (`NetworkInspector`)**, mở ghi chú song song và đánh dấu hoàn thành bài học (`+25 XP`).
3. Từ menu **`Thực hành ▾`** trên header hoặc `StudentDashboard`, mở 4 phòng Lab:
   - `TopologyEditor` (`page = 'topology-editor'`): dựng & kiểm tra sơ đồ mạng (`TopologyBoard`), lưu nháp/đã lưu/lưu trữ (`localStorage`).
   - `PacketSimulation` (`page = 'packet-sim'`): mô phỏng từng bước, điều chỉnh tốc độ, tạo kịch bản tùy chỉnh (`localStorage`).
   - `NetworkCalculation` (`page = 'network-calc'`): làm bài tập CIDR kèm gợi ý từng bước và dùng máy tính Subnet trực quan 32-bit (`localStorage`).
   - `ProtocolFlashcards` (`page = 'protocol-flashcards'`): lật thẻ 18 giao thức/cổng (`Space`, `←/→`, `1/2`) và đố nhanh (`localStorage`).
4. Vào nhiệm vụ giữa chương (`MissionPanel`) → hoàn thành bài tập ghép cặp / sắp xếp / tình huống để nhận vật phẩm vào Inventory của Hero `Aegis-01`.
5. Vào `BossBattle` (`page = 'boss-battle'`) → sử dụng vật phẩm từ Inventory, trả lời câu hỏi để gây sát thương Boss.
   - Trả lời sai: Boss phản công trừ HP Hero, lưu vào `WrongAnswerRecord` kèm lời giải thích.
   - HP Hero về `0`: kết thúc trận ở trạng thái `defeat`, chuyển sang ôn tập ở `NotesHub` (`Wrong Answers`).
   - Bấm **Đánh Boss lại (Rematch)**: câu sai được giữ lại, câu đã vượt qua được hoán đổi sang câu mới cùng `knowledgeObjective`.
6. Mở `NotesHub` (`page = 'notes'`) → tạo/sửa `Chapter Notes`, `Global Notes` (mặc định `private`), chuyển trạng thái `public` để chia sẻ link `#/shared-note/:noteId`, hoặc luyện tập lại `Wrong Answers`.

## 3. Lecturer Flow (Giảng viên)
1. Đăng nhập tài khoản giảng viên (có thể chuyển nhanh giữa 3 giảng viên đồng sở hữu `CN-101`).
2. Xem `LecturerDashboard` (`page = 'lecturer-dashboard'`) → theo dõi lớp học, đề xuất chờ duyệt, cảnh báo từ Admin và 6 nút truy cập nhanh.
3. Từ nhóm **`Lớp & Chấm ▾`**: mở `ClassroomManagement` (`page = 'classrooms'`) tạo/sửa lớp học, thêm sinh viên bằng `joinCode`; mở `LecturerGrading` (`page = 'teacher-grading'`) chấm điểm `0..30`, bắt buộc nhận xét khi `Chưa đạt` (lưu `localStorage`).
4. Từ nhóm **`Học liệu ▾`**:
   - `LecturerKnowledgeManagement` (`page = 'knowledge'`): tạo khóa học, chương, bài học (`draft`/`published`/`archived`), kéo thả sắp xếp (`SortableList` + nút điều hướng dự phòng), chuyển chương, quản lý ngân hàng câu hỏi tách rời và cấu hình Boss.
   - `LecturerTopologyBuilder` (`page = 'teacher-topology-builder'`): dựng sơ đồ tô pô mẫu & quản lý thư viện mẫu (deep-clone, lưu `localStorage`).
   - `LecturerExerciseBuild` (`page = 'teacher-exercise-build'`): tạo/sửa bài tập có validation và xem trước bằng `Modal` (lưu `localStorage`).
5. Khi sửa bài học `published` trên khóa dùng chung (`collaboratorIds.length > 1`), hệ thống tạo `ChangeProposal` và chuyển sang `LecturerSharedProposals` (`page = 'proposals'`) để các giảng viên xem hộp thoại đối chiếu trước/sau và biểu quyết đạt **100% đồng thuận** trước khi công bố phiên bản mới.
6. Xem `LearningAnalytics` (`page = 'analytics'`) → tỷ lệ đúng, hoàn thành chương, kết quả Boss và chủ đề khó (ẩn hoàn toàn ghi chú cá nhân của sinh viên).

## 4. Admin Flow (Quản trị viên)
1. Đăng nhập tài khoản Admin (`Phạm Quốc Bảo`) → xem `AdminDashboard` (`page = 'admin-dashboard'`).
2. Mở `ContentModeration` (`page = 'moderation'`) → xem nội dung bài học và lịch sử phiên bản ở chế độ **chỉ đọc**.
3. Gửi cảnh báo (`warning`) hoặc nhắc nhở (`reminder`) cho giảng viên.
4. Khóa (`lock`) một phần kiến thức kèm lý do bắt buộc (bảo toàn dữ liệu & `versionHistory`), kiểm tra trạng thái hiển thị bên Student/Lecturer, sau đó mở khóa (`unlock`) và xem lại `ModerationLogEntry`.

## 5. Phân quyền RBAC & Trang lỗi hệ thống (`PageRouter.jsx`)
- Khi truy cập tuyến đường không thuộc vai trò hiện tại → hiển thị `ForbiddenPage` (`403`) kèm thông tin vai trò đang hoạt động và nút chuyển tới `LoginPage` / trang chủ.
- Khi truy cập hash/route không tồn tại → hiển thị `NotFoundPage` (`404`) kèm chẩn đoán tuyến đường và lối về trang chủ / danh mục khóa học.
