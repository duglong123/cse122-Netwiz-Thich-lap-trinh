# Luồng Người dùng (User Flows)

Tài liệu mô tả các luồng thao tác chính đã được hiện thực trong mã nguồn Frontend (`src/features/` & `src/mpa/`), đối chiếu với đặc tả [`docs/Usage/Prompts/Prompt UI.md`](../Usage/Prompts/Prompt%20UI.md).

---

## 1. Guest Flow (Khách)
1. Truy cập `LandingPage` (`landing`) → xem giới thiệu nền tảng, bản đồ 5 chương `CN-101`, sổ tay nhanh và nút truy cập nhanh `Xem mô phỏng mẫu` / `Góp ý chủ đề mạng`.
2. Mở `CourseDiscovery` (`discovery`) → tìm kiếm và lọc khóa học công khai (`isPublic === true`).
3. Chọn khóa học → xem `CoursePreview` (`course-preview`), kiểm tra danh sách chương, mục tiêu và giảng viên phụ trách.
4. Mở `PacketPreview` (`packet-preview`) → xem mô phỏng luồng gói tin mẫu qua 4 tầng TCP/IP (không yêu cầu đăng nhập).
5. Mở `TopicFeedback` (`topic-feedback`) → đọc danh sách, tìm kiếm/lọc, bình chọn và gửi đề xuất chủ đề mới (lưu `localStorage`).
6. Mở `SharedNoteView` (`pages/guest/shared-note.html?noteId=note-pub-osi`) → đọc ghi chú được sinh viên đặt ở chế độ `public` (từ chối nếu ghi chú đang là `private`).
7. Chuyển tới `LoginPage` (`login`) hoặc `RegisterPage` (`register`) để đăng nhập / đăng ký mô phỏng tài khoản Sinh viên (chuyển nhanh 4 vai trò Demo từ menu vai trò trên Header `AcademyShell`).

## 2. Student Flow (Sinh viên)
1. Đăng nhập tài khoản demo (`Nguyễn Minh Anh`) → vào `StudentDashboard` (`student-dashboard`) kèm 4 thẻ **Phòng thực hành Mạng máy tính**.
2. Chọn khóa học (`CN-101`) → vào `LearningInterface` (`learning`) để đọc bài học, thực hành **Network Lab (`NetworkInspector`)**, mở ghi chú song song và đánh dấu hoàn thành bài học (`+25 XP`).
3. Từ menu **`Thực hành ▾`** trên header hoặc `StudentDashboard`, mở 4 phòng Lab:
   - `TopologyEditor` (`topology-editor`): dựng & kiểm tra sơ đồ mạng (`TopologyBoard`), lưu nháp/đã lưu/lưu trữ (`localStorage`).
   - `PacketSimulation` (`packet-sim`): mô phỏng từng bước, điều chỉnh tốc độ, tạo kịch bản tùy chỉnh (`localStorage`).
   - `NetworkCalculation` (`network-calc`): làm bài tập CIDR kèm gợi ý từng bước và dùng máy tính Subnet trực quan 32-bit (`localStorage`).
   - `ProtocolFlashcards` (`protocol-flashcards`): lật thẻ 18 giao thức/cổng (`Space`, `←/→`, `1/2`) và đố nhanh (`localStorage`).
4. Vào nhiệm vụ giữa chương (`MissionPanel`) → hoàn thành bài tập ghép cặp / sắp xếp / tình huống để nhận vật phẩm vào Inventory của Hero `Aegis-01`.
5. Vào `BossBattle` (`boss-battle`) → sử dụng vật phẩm từ Inventory, trả lời câu hỏi để gây sát thương Boss.
   - Trả lời sai: Boss phản công trừ HP Hero, lưu vào `WrongAnswerRecord` kèm lời giải thích.
   - HP Hero về `0`: kết thúc trận ở trạng thái `defeat`, có thể chuyển sang ôn tập ở `NotesHub` (`Wrong Answers`).
   - Khi hết câu mà hai bên còn HP, trả lời đúng ít nhất 60% số câu để thắng.
   - Bấm **Đánh Boss lại (Rematch)**: câu sai được giữ lại, câu đã vượt qua được ưu tiên đổi sang câu mới cùng `knowledgeObjective`.
6. Mở `NotesHub` (`notes`) → tạo/sửa `Chapter Notes`, `Global Notes` (mặc định `private`), chuyển trạng thái `public` để sao chép liên kết dạng `pages/guest/shared-note.html?noteId=<id>`, hoặc luyện tập lại `Wrong Answers`.

## 3. Lecturer Flow (Giảng viên)
1. Đăng nhập tài khoản giảng viên (có thể chuyển nhanh giữa 3 giảng viên đồng sở hữu `CN-101`).
2. Xem `LecturerDashboard` (`lecturer-dashboard`) → theo dõi lớp học, đề xuất chờ duyệt, cảnh báo từ Admin và 6 nút truy cập nhanh.
3. Từ menu giảng viên: mở `ClassroomManagement` (`classrooms`) tạo/sửa lớp học, ghi danh bằng tên và mã sinh viên; mở `LecturerGrading` (`teacher-grading`) chấm từ 0 đến `maxScore` của bài mẫu, bắt buộc nhận xét khi yêu cầu làm lại (lưu `localStorage`).
4. Từ nhóm **`Biên soạn ▾`**:
   - `LecturerKnowledgeManagement` (`knowledge`): chọn chương, tạo và chỉnh sửa bài học (`draft`/`published`/`archived`), kéo thả sắp xếp (`SortableList` + nút điều hướng dự phòng), lưu trữ bài và xem câu hỏi.
   - `LecturerTopologyBuilder` (`teacher-topology-builder`): dựng sơ đồ tô pô mẫu & quản lý thư viện mẫu (lưu nháp hoặc kiểm tra sơ đồ trước khi xuất bản).
   - `LecturerExerciseBuild` (`teacher-exercise-build`): tạo/sửa câu hỏi, xem trước, đổi trạng thái và cấu hình Boss.
5. Khi sửa bài học `published` trên khóa dùng chung (`collaboratorIds.length > 1`), hệ thống tạo `ChangeProposal`. Mở `LecturerSharedProposals` (`proposals`) để các giảng viên đối chiếu trước/sau và biểu quyết đạt **100% đồng thuận** trước khi công bố phiên bản mới.
6. Xem `LearningAnalytics` (`analytics`) → điểm trung bình, tỷ lệ hoàn thành chương, kết quả Boss và chủ đề khó (ẩn hoàn toàn ghi chú cá nhân của sinh viên).

## 4. Admin Flow (Quản trị viên)

1. Mở `pages/admin/dashboard.html` để xem thống kê và năm sự kiện kiểm duyệt gần nhất.
2. Mở `pages/admin/moderation.html`, tìm bài theo tiêu đề hoặc chương, lọc theo trạng thái và đọc chi tiết.
3. Với bài bình thường, cảnh báo hoặc khóa kèm lý do. Với bài đã cảnh báo, khóa hoặc khôi phục. Với bài đã khóa, khôi phục để gỡ khóa. Nội dung và lịch sử phiên bản được giữ nguyên.
4. Đối chiếu sự kiện trên Dashboard, cảnh báo của giảng viên phụ trách và trạng thái bài bên Student trong cùng phiên demo.

## 5. Phân quyền và điều hướng

- Sai vai trò dẫn đến `pages/shared/403.html?from=<routeId>`. Khách có thể đăng nhập. `redirect` là ID route và được kiểm tra lại theo vai trò.
- ID lạ trong điều hướng nội bộ dẫn đến `pages/shared/404.html`. URL trỏ thẳng tới tệp thiếu do máy chủ xử lý.
- [Trang chủ](../../index.html) chuyển tiếp liên kết cũ `#/shared-note/:noteId` sang URL dùng `noteId`. Chia sẻ ghi chú tạo ngoại tuyến cần cùng vùng dữ liệu trình duyệt. Xem [giới hạn quyền riêng tư](business-requirements.md).
