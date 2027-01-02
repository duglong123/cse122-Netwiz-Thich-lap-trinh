# NetWiz — Thiết kế dữ liệu

Tài liệu mô tả mô hình đề xuất cho JSON demo và cơ sở dữ liệu sau này. Các trường mới chưa nhất thiết đã có trong ứng dụng.

## Phạm vi lưu dữ liệu

| Phạm vi | Khóa xác định | Ví dụ |
|---|---|---|
| Cá nhân | `studentId` hoặc `userId` | Ghi chú, đánh dấu, thẻ, Hero, kho đồ, câu cần ôn |
| Tự học | `studentId` và nội dung, không có `enrollmentId` | Tiến độ, lượt luyện tập |
| Theo lớp | `enrollmentId` | Tiến độ học kỳ, lượt làm bài được giao, điểm |
| Học liệu dùng chung | `courseId` | Quyển, chương, bài học, ngân hàng câu hỏi, đề bài |

Khi học lại ở lớp mới, sinh viên có lần ghi danh mới và giữ nguyên dữ liệu cá nhân. Một lần làm bài chỉ thuộc một phạm vi. Tự học không tự động ghi điểm vào lớp.

# Quy ước chung
- Dấu `?` chỉ trường tùy chọn. Khi có điều kiện bắt buộc, áp dụng quy tắc ghi tại thực thể. Trường tính toán chỉ phục vụ đọc, không nhận giá trị từ biểu mẫu.
- **ID (`id`):** Dùng kiểu chuỗi (`string`) có tiền tố theo từng loại thực thể kèm số thứ tự (ví dụ: `usr-00` cho Admin, `usr-01`..., `course-01`, `book-01`, `ch-01`, `les-01`, `note-01`, `cls-01`, `enr-01`, `prog-01`, `q-01`, `wa-01`, `ex-01`, `sub-01`, `topo-sim-01`, `sublab-01`, `subatt-01`, `card-http`, `col-01`, `fb-01`, `fbv-01`, `noti-01`, `notir-01`, `miscomp-01`, `act-01`...). Cách này tránh lỗi số `00` bị ép thành `0` trong JS/JSON và tránh trùng ID giữa các loại đối tượng.
- **Thời gian:** Dùng chuỗi chuẩn ISO-8601 (ví dụ: `"2027-01-01T13:30:00Z"`) cho các trường `createdAt`, `updatedAt`, `lastLoginAt`, `completedAt`, `lastAttemptAt`, `dueAt`, `submittedAt`, `gradedAt`, `expiresAt`, `readAt`...
- **Nội dung Markdown (`content` / `prompt`):** Lưu dạng một chuỗi `string` chứa ký tự xuống dòng `\n`. Nếu cần soạn thảo file JSON mẫu bằng tay, có thể tách tạm thành mảng các dòng rồi `join('\n')` khi nạp, nhưng cấu trúc chuẩn khi vận hành là `string`.
- Khóa cha trực tiếp và `order` xác định cây học liệu. Các ID cấp trên ghi kèm để lọc phải suy ra từ cây này. Khi di chuyển nội dung, cập nhật toàn bộ ID phụ thuộc cùng lúc.
- Mỗi ID tham chiếu phải tồn tại và đúng loại. Thứ tự bắt đầu từ 1, chỉ số đáp án bắt đầu từ 0.

---

# Dữ liệu môn học
- Phân ra thành 4 cấp từ cao tới thấp:
  - **Khóa học (`Course`):** Cấp cao nhất chứa một hoặc nhiều Quyển tài liệu.
  - **Quyển (`Book`):** Một Khóa học có thể có nhiều Quyển tài liệu.
  - **Chương (`Chapter`):** Trong mỗi Quyển có nhiều Chương.
  - **Bài học (`Lesson`):** Trong mỗi Chương có nhiều Bài học.
- **Lưu ý quan hệ với Ghi chú:** Không đặt `Note ID` trong Quyển, Chương hay Bài học, vì mỗi sinh viên có thể tạo nhiều ghi chú riêng trên cùng một đối tượng. Chiều liên kết được đặt ngược lại ở thực thể `Ghi chú` (`userId`, `courseId?`, `bookId?`, `chapterId?`, `lessonId?`).

## Khóa học (`Course`)
- `id`: ID chính nó (ví dụ: `"course-01"`).
- `code`: Mã khóa học / mã môn (ví dụ: `"CN-101"`).
- `title`: Tên Khóa học.
- `subtitle`: Mô tả phụ ngắn hiển thị trên thẻ khóa học.
- `description`: Mô tả đầy đủ của Khóa học.
- `category`: Danh mục phân loại (dùng để lọc trên màn Khám phá khóa học).
- `level`: `'Cơ bản' | 'Trung cấp' | 'Nâng cao'`.
- `isPublic`: `boolean` — Guest (khách chưa đăng nhập) có được xem công khai hay không.
- `ownerId`: Giảng viên sở hữu khóa học, quyết định công bố, lưu trữ, chuyển quyền và quản lý cộng tác viên.
- `collaboratorIds`: Danh sách giảng viên cùng biên soạn, không trùng nhau và không gồm chủ sở hữu.
- `thumbnail?`, `publishedAt?`: Ảnh bìa và thời điểm công bố.
- `status`: `'draft' | 'published' | 'archived'`.
- `createdAt`: Ngày tạo.
- `updatedAt`: Ngày sửa cuối cùng.
- `enrolledCount` đếm sinh viên khác nhau có ghi danh đang hoạt động trong các lớp của khóa.

## Quyển (`Book`)
- `id`: ID chính nó (ví dụ: `"book-01"`).
- `courseId`: ID Khóa học chứa Quyển này.
- `title`: Tên Quyển.
- `description`: Mô tả của Quyển.
- `order`: Số thứ tự hiển thị trong Khóa học (thay cho `Quyển trước nó` / `Quyển sau nó`; khi cần lấy quyển liền kề chỉ cần suy ra từ danh sách đã sắp xếp theo `order`).
- `status`: `'draft' | 'published' | 'archived'`.
- `createdBy`: ID người tạo (`User.id`).
- `createdAt`: Ngày tạo.
- `updatedAt`: Ngày sửa cuối cùng.

## Chương (`Chapter`)
- `id`: ID chính nó (ví dụ: `"ch-01"`).
- `courseId`: ID Khóa học chứa Chương này (giúp truy vấn nhanh toàn khóa và lọc ghi chú cấp Khóa học/Quyển).
- `bookId`: ID Quyển chứa Chương này.
- `title`: Tên Chương.
- `description`: Mô tả của Chương.
- `order`: Số thứ tự hiển thị trong Quyển.
- `status`: `draft | published | archived`.
- `createdBy`: ID người tạo.
- `visualThemeId?`: Tham chiếu `ChapterVisualTheme.id` dùng cho NetworkInspector.
- `createdAt`: Ngày tạo.
- `updatedAt`: Ngày sửa cuối cùng.

## Bài học (`Lesson`)
- `id`: ID chính nó (ví dụ: `"les-01"`).
- `courseId`: ID Khóa học chứa Bài học.
- `bookId`: ID Quyển chứa Bài học.
- `chapterId`: ID Chương chứa Bài học.
- `title`: Tên Bài học.
- `summary`: Tóm tắt ngắn của Bài học.
- `durationMinutes`: Thời lượng học ước tính (phút).
- `order`: Số thứ tự hiển thị trong Chương.
- `content`: Nội dung Bài học (chuỗi Markdown `string` chứa `\n`).
- `keyTakeaways`: Mảng `string` — các ý chính cần ghi nhớ.
- `images`: Mảng đối tượng `{ url, alt, caption? }` — hỗ trợ 0, 1 hoặc nhiều ảnh minh họa (hoặc nhúng trực tiếp bằng cú pháp Markdown trong `content`).
- `publishedAt?`: Thời điểm công bố.
- `prerequisiteLessonIds`: Các bài phải hoàn thành trước trong cùng khóa, mặc định rỗng. Không cho phép chu trình.
- Tra cứu mô phỏng mẫu theo `TopologySimulationLab.lessonId` và `scope = template`.
- `status`: `'draft' | 'published' | 'archived'`.
- `version`: Số phiên bản hiện tại (tăng khi nội dung được cập nhật/duyệt).
- `versionHistory`: Mảng `LessonVersion` lưu lịch sử các phiên bản cũ để đối chiếu/khôi phục (khi lên DB quan hệ có thể tách thành bảng riêng gắn `lessonId`):
  - `{ version, updatedAt, updatedBy, summary, content }`
- `moderation`: Trạng thái kiểm duyệt hiện tại:
  - `status`: `'normal' | 'warned' | 'locked'`.
  - `reason?`: Lý do khóa/cảnh báo gần nhất.
  - `lockedBy?`: ID người khóa (`User.id`).
  - `lockedAt?`: Thời điểm khóa.
  - Lịch sử cảnh báo lấy từ `AuditLog` theo đối tượng bài học.
- `createdBy`: ID người tạo (`User.id`).
- `createdAt`: Ngày tạo.
- `updatedAt`: Ngày sửa cuối cùng.

---

# Dữ liệu ghi chú (`Note`)
- Có 4 kiểu ghi chú từ cao tới thấp:
  - **Ghi chú toàn cục (`global`):** Bao quát tất cả môn học / toàn bộ quá trình học.
  - **Ghi chú Quyển (`book`):** Ghi chú ở phạm vi một Quyển.
  - **Ghi chú Chương (`chapter`):** Ghi chú ở phạm vi một Chương.
  - **Ghi chú Bài học (`lesson`):** Ghi chú ở phạm vi một Bài học.
- Quy tắc hiển thị kế thừa từ cấp cao xuống cấp thấp:
  - Khi ở một Bài học, hệ thống hiển thị đồng thời ghi chú `global` + `book` + `chapter` + `lesson` tương ứng của chính người dùng đó (và các ghi chú `public` được chia sẻ, nếu có).
  - Ngược lại, ghi chú `lesson` chỉ hiển thị khi mở đúng Bài học đó.
- Ghi chú cần lưu:
  - `id`: ID chính nó (ví dụ: `"note-01"`).
  - `userId`: ID chủ sở hữu ghi chú (bắt buộc).
  - `authorName?`: Tên hiển thị của tác giả (tùy chọn cache/join từ `userId` khi hiển thị ghi chú `public` cho Guest mà không trả toàn bộ thông tin `User`).
  - `title`: Tiêu đề ghi chú.
  - `content`: Nội dung ghi chú (chuỗi Markdown `string` chứa `\n`).
  - `type`: `'global' | 'book' | 'chapter' | 'lesson'`.
  - Liên kết ngữ cảnh (tùy chọn theo `type`):
    - `courseId?`: Dùng khi gắn với phạm vi khóa học/quyển/chương/bài.
    - `bookId?`: Bắt buộc khi `type` là `'book'`, `'chapter'` hoặc `'lesson'`.
    - `chapterId?`: Bắt buộc khi `type` là `'chapter'` hoặc `'lesson'`.
    - `lessonId?`: Bắt buộc khi `type` là `'lesson'`.
  - `visibility`: `'private' | 'public'` (mặc định `'private'`; ghi chú riêng tư chỉ chủ sở hữu thấy).
  - `tags`: Mảng `string` (nhãn tìm kiếm, tùy chọn).
  - `isPinned`: `boolean` (ghim ghi chú quan trọng, tùy chọn).
  - `createdAt`: Ngày tạo.
  - `updatedAt`: Ngày sửa cuối cùng.

## Đánh dấu bài học (`Bookmark`)

- `id`, `userId`, `lessonId`, `createdAt`. Mỗi người chỉ đánh dấu một lần cho mỗi bài.
- Bỏ đánh dấu chỉ xóa liên kết này. Khi mở lại vẫn kiểm tra quyền đọc bài.

## Tệp đính kèm (`Attachment`)

- `id`, `uploadedBy`, `fileName`, `mimeType`, `sizeBytes`, `storageKey`, `createdAt`.
- `Lesson`, `Exercise` và `ExerciseSubmission` có thể lưu `attachmentIds` để dùng chung tệp. Kiểm tra quyền tải theo đối tượng chứa liên kết. Tệp đã nộp cần giữ nguyên nội dung.

---

# Dữ liệu người dùng (`User`)
- Có 3 vai trò có tài khoản từ cao tới thấp (kèm vai trò khách chưa đăng nhập):
  - **Admin:** Chỉ có 1 tài khoản Admin duy nhất (ràng buộc ở tầng nghiệp vụ/seed, không khóa cứng schema) và có **toàn quyền cao nhất**.
  - **Lecturer:** Có thể có nhiều Lecturer và cấp bậc các Lecturer là ngang nhau.
  - **Student:** Student chịu sự quản lý của các Lecturer thông qua các lớp học (`Classroom` / `Enrollment`).
  - **Guest** *(không lưu tài khoản trong bảng User)*: Khách chưa đăng nhập, chỉ xem được các Khóa học có `isPublic: true`, Ghi chú có `visibility: 'public'`, Góp ý công khai (`GuestFeedback`) và Thông báo dành cho Guest.
- Cơ chế đổi góc nhìn từ vai trò cao xuống vai trò thấp:
  - **Admin có thể đổi xuống Lecturer và có các nghiệp vụ tương tự Lecturer thật.** *(Định hướng thay đổi về sau của dự án nhằm trao toàn quyền cho Admin, thay thế giới hạn chỉ-đọc học liệu cũ.)*
  - **Lecturer có thể đổi xuống góc nhìn Student** để kiểm tra trải nghiệm học (chạy ở chế độ xem thử/sandbox, không ghi đè tiến độ học và không truy cập ghi chú `private` của sinh viên thật).
  - Trạng thái vai trò đang xem (`viewingAsRole`) lưu ở **session/client state**, không lưu cố định trong bản ghi `User` ở cơ sở dữ liệu.
- Các trường chung của mọi `User`:
  - `id`: ID chính nó dạng chuỗi có tiền tố (Admin là `"usr-00"`).
  - `fullName`: Tên người dùng.
  - `username`: Tên đăng nhập (**unique**).
  - `email`: Email người dùng (**unique** — không giới hạn chỉ Gmail để hỗ trợ email trường/tổ chức).
  - `passwordHash`: Giá trị băm mật khẩu chỉ lưu phía máy chủ khi có backend. Dữ liệu demo chỉ dùng tài khoản giả lập.
  - `role`: `'admin' | 'lecturer' | 'student'`.
  - `status`: `'active' | 'locked'` (dùng khi vô hiệu hóa tài khoản mà không xóa dữ liệu liên quan).
  - `avatar`: Đường dẫn ảnh đại diện (tùy chọn).
  - `dateOfBirth`: Ngày tháng năm sinh.
  - `phone`: Số điện thoại (không bắt buộc).
  - `createdAt`: Ngày tạo tài khoản.
  - `updatedAt`: Ngày cập nhật hồ sơ gần nhất.
  - `lastLoginAt`: Thời điểm đăng nhập gần nhất (tùy chọn).
- Thêm ở role **Admin**:
  - `adminCode`: Mã quản trị viên (tùy chọn).
  - Xem lịch sử quản trị trong `AuditLog`.
- Thêm ở role **Lecturer**:
  - `lecturerCode`: Mã giảng viên.
  - `academicTitle`: Học hàm / học vị (ví dụ: `ThS.`, `TS.`).
  - `department`: Khoa / bộ môn.
  - *(Danh sách lớp phụ trách và khóa học biên soạn được liên kết từ `Classroom.lecturerId` và `Course.collaboratorIds`.)*
- Thêm ở role **Student**:
  - `studentCode`: Mã sinh viên.
  - XP và cấp độ hiển thị từ `HeroProfile`, tách khỏi điểm đánh giá của lớp.
  - *(Danh sách lớp tham gia, tiến độ học, câu sai, bộ sưu tập thẻ, bài nộp và hồ sơ Hero lưu ở các bảng riêng liên kết theo `studentId`.)*

---

# Dữ liệu liên kết cốt lõi (Lớp học, Tiến độ, Câu hỏi)

## Lớp học (`Classroom`) & Ghi danh (`Enrollment`)
- Hiện thực hóa quan hệ **Student chịu sự quản lý của Lecturer**.
- **`Classroom`:**
  - `id`: ID chính nó (ví dụ: `"cls-01"`).
  - `code`: Mã lớp học (ví dụ: `"CSE122-K64-01"`).
  - `name`: Tên lớp học.
  - `joinCode`: Mã tham gia lớp (ví dụ: `"NW-2026-K22"`).
  - `semester`: Học kỳ.
  - `courseId`: ID Khóa học áp dụng cho lớp.
  - `status`: `draft | active | closed | archived`.
  - `startAt?`, `endAt?`, `maxStudents?`, `joinCodeExpiresAt?`: Thời gian hoạt động, sĩ số tối đa và hạn dùng mã tham gia.
  - `lecturerId`: ID Lecturer phụ trách lớp.
  - `createdAt`, `updatedAt`.
- **`Enrollment`:**
  - `id`: ID chính nó (ví dụ: `"enr-01"`).
  - `classroomId`: ID lớp học.
  - `studentId`: ID sinh viên (`User.id`).
  - `joinedAt`: Ngày tham gia lớp.
  - `status`: `'active' | 'completed' | 'dropped'`.
  - `completedAt?`, `droppedAt?`: Thời điểm tương ứng với trạng thái kết thúc.
  - `score?`: Điểm tổng kết tính theo các lần giao bài của lớp, xem mục tính điểm.

## Tiến độ học tập (`LearningProgress`)
- `id`: ID chính nó (ví dụ: `"prog-01"`).
- `studentId`, `enrollmentId?`: Khi học theo lớp, lần ghi danh phải thuộc sinh viên và cùng khóa học.
- `timeSpentSeconds`: Tổng thời gian học tích cực, mặc định 0.
- `courseId`: ID Khóa học.
- `bookId`: ID Quyển.
- `chapterId`: ID Chương.
- `lessonId`: ID Bài học.
- `status`: `'not_started' | 'in_progress' | 'completed'`.
- `completedAt?`: Thời điểm hoàn thành (nếu `status === 'completed'`).
- `lastAccessedAt`: Thời điểm truy cập bài học gần nhất.

## Ngân hàng câu hỏi (`Question`) & Câu trả lời sai (`WrongAnswer`)
- **`Question`:**
  - `id`: ID chính nó (ví dụ: `"q-01"`).
  - `courseId`: ID Khóa học.
  - `bookId?`: ID Quyển (tùy chọn).
  - `chapterId`: ID Chương.
  - `knowledgeObjective`: Mục tiêu kiến thức (dùng để thay câu tương đương khi tái đấu Boss).
  - `prompt`: Nội dung câu hỏi.
  - `options`: Mảng `string` các phương án trả lời.
  - `correctIndex`: Chỉ số đáp án đúng trong `options`.
  - `explanation`: Lời giải thích chi tiết.
  - `difficulty`: `basic | intermediate | advanced`.
  - `version`, `status` (`draft | published | archived`), `createdBy`, `createdAt`, `updatedAt`. Tăng phiên bản khi sửa nội dung hoặc đáp án.
- **`WrongAnswer`:**
  - `id`: ID chính nó (ví dụ: `"wa-01"`).
  - `studentId`: ID sinh viên.
  - `questionId`: ID câu hỏi (`Question.id`).
  - `courseId`: ID Khóa học.
  - `chapterId`: ID Chương.
  - `selectedIndex`: Đáp án sai gần nhất mà sinh viên đã chọn.
  - `attempts`: Số lần làm sai.
  - `status`: `'needs_review' | 'resolved'`.
  - `lastAttemptAt`: Thời điểm làm gần nhất.

Cập nhật `WrongAnswer` từ lượt trả lời đã chấm. Sai thì tăng số lần sai và chuyển sang `needs_review`. Trả lời đúng khi ôn thì chuyển sang `resolved`. Giữ nguyên lịch sử từng lượt.

## Bài kiểm tra và lịch sử trả lời

### Đề kiểm tra (`Quiz`)

- `id`, `courseId`, `chapterId?`, `lessonId?`, `title`, `description?`, `createdBy`, `createdAt`, `updatedAt`.
- `status` = `draft | published | archived`, `timeLimitMinutes?` là số dương, bỏ trống nếu không giới hạn.
- `shuffleQuestions`, `shuffleAnswers` là hai cờ độc lập. `maxAttempts?`, `passingPercent?`, `scoringPolicy` là mặc định khi tự luyện.
- `QuizQuestion` gồm `id`, `quizId`, `questionId`, `order`, `points` (số dương). Mỗi đề đã công bố có ít nhất một câu, không trùng câu hoặc thứ tự.

### Lượt làm bài (`QuizAttempt`)

- `id`, `quizId`, `studentId`, `assignmentId?`, `enrollmentId?`, `attemptNumber`, `startedAt`, `expiresAt?`, `submittedAt?`.
- `status` = `in_progress | submitted | expired`. Khi hết giờ, chấm phần đã trả lời, câu bỏ trống nhận 0 điểm. Lượt hết giờ vẫn tính vào giới hạn.
- Khi bắt đầu, cố định thứ tự câu, phương án và điểm từng câu bằng các bản ghi `QuestionAttempt`. Hạn làm là mốc sớm nhất giữa hết giờ và hạn nhận bài có hiệu lực.
- `score?`, `maxScore` là tổng điểm đạt và tổng điểm tối đa của các câu trước khi quy đổi sang thang điểm giao bài.

### Chi tiết từng câu (`QuestionAttempt`)

- `id`, `studentId`, `questionId`, `questionVersion`, `context` = `quiz | boss | review`.
- Với quiz chỉ có `quizAttemptId`, với Boss chỉ có `bossAttemptId`, khi ôn độc lập bỏ cả hai.
- `order`, `questionSnapshot` gồm đề, các phương án gốc, đáp án và giải thích. `optionOrder` là mảng chỉ số gốc theo thứ tự hiển thị. Chỉ gửi dữ liệu được phép xem đến trình duyệt.
- `selectedIndex?` dùng chỉ số gốc, bỏ trống nếu chưa chọn. `answeredAt?`, `timeSpentSeconds`, `maxPoints`, `isCorrect?`, `earnedPoints?`. Khóa kết quả sau chấm.

---

# Đề thực hành, giao bài và chấm điểm
Giảng viên biên soạn đề một lần, sau đó giao cho từng lớp với lịch và thang điểm riêng. Sinh viên chỉ sửa bản nháp của mình. Giảng viên phụ trách lớp hoặc Admin chấm bài.

## Bài tập thực hành (`Exercise`)
- Dùng chung một thực thể nhưng phân nhánh bằng trường `type`; mỗi `type` có thêm nhóm thuộc tính riêng:
- **Trường chung:**
  - `id`: ID chính nó (ví dụ: `"ex-01"`).
  - `courseId`: ID Khóa học.
  - `bookId?`: ID Quyển (tùy chọn).
  - `chapterId`: ID Chương.
  - `createdBy`: ID người tạo (`User.id`).
  - `title`: Tiêu đề bài tập.
  - `prompt`: Đề bài (chuỗi Markdown `string`).
  - `type`: `'topology_simulation' | 'subnet' | 'written'`.
  - `points`: Điểm tối đa khi tự luyện.
  - `status`: `draft | published | archived`.
  - `createdAt`, `updatedAt`.
- **Thuộc tính riêng theo từng `type`:**
  - Khi `type === 'topology_simulation'` *(bài thiết kế tô pô / mô tả hoặc dựng luồng gói tin)*:
    - `starterTopologySimId?`: ID mẫu **Lab 1 (`TopologySimulationLab.id`)** cấp sẵn cho sinh viên làm xuất phát điểm.
    - `requiredDevices?`: Mảng loại/số lượng thiết bị tối thiểu yêu cầu.
    - `expectedScenario?`: Mô tả hoặc cấu hình kịch bản gói tin kỳ vọng.
    - `validationRules?`: Các quy tắc kiểm tra tự động (ví dụ: không trùng IP, không có node cô lập...).
  - Khi `type === 'subnet'` *(bài tập tính toán địa chỉ IPv4 / Subnet)*:
    - `given`: Object thông số đề bài cung cấp (ví dụ: `{ ip, prefix, requirements }`).
    - `fields`: Mảng các ô cần trả lời `{ key, label, placeholder }`.
    - `expected`: Object đáp án chuẩn tương ứng từng `key` trong `fields` (phục vụ chấm tự động).
    - `hints`: Mảng `string` gợi ý.
    - `solutionSteps`: Mảng `string` các bước giải mẫu.
  - Khi `type === 'written'` *(bài tự luận / phân tích mô tả luồng gói tin)*:
    - `rubric?`: Tiêu chí chấm điểm (mảng hoặc chuỗi Markdown).
    - `sampleAnswer?`: Đáp án mẫu cho giảng viên đối chiếu khi chấm.
    - `allowAttachments?`: `boolean` — cho phép sinh viên đính kèm file/ảnh hay không.

## Giao bài theo lớp (`ClassroomAssignment`)

- `id`, `classroomId`, `assignedBy`, `assignedAt`. Chọn đúng một trong `exerciseId` và `quizId`, thuộc cùng khóa với lớp.
- `status` = `draft | open | closed`. Chỉ nhận bài khi đang mở và trong khoảng cho phép.
- `openAt`, `dueAt`, `closeAt?` theo thứ tự thời gian. Nếu `allowLateSubmission = false`, ngừng nhận tại hạn nộp. Nếu cho nộp muộn, bắt buộc có `closeAt` sau hạn nộp.
- `maxAttempts` ≥ 1, `maxScore` > 0, `passingPercent?` từ 0 đến 100, `weight` ≥ 0, `scoringPolicy` = `highest | latest | average`. Các giá trị này áp dụng riêng cho lần giao.
- Khi mở, lưu `contentSnapshot` của đề, câu hỏi, tiêu chí chấm và mẫu Lab liên quan để các lượt trong lớp dùng cùng nội dung. Sửa đề gốc không thay đổi bài đã giao.

Với cả hai loại bài, `assignmentId` và `enrollmentId` cùng có hoặc cùng vắng. Khi có, kiểm tra đúng lớp, sinh viên, loại đề và ID đề. Chỉ ghi danh đang hoạt động được bắt đầu lượt mới.

## Bài nộp bài tập (`ExerciseSubmission`)
- `id`: ID chính nó (ví dụ: `"sub-01"`).
- `exerciseId`: ID bài tập (`Exercise.id`).
- `exerciseType`: Đồng bộ với `Exercise.type` (`'topology_simulation' | 'subnet' | 'written'`).
- `assignmentId?`, `enrollmentId?`, `attemptNumber`: Mỗi lần nộp lại tạo bản ghi mới, đánh số từ 1.
- `studentId`: ID sinh viên nộp bài (`User.id`).
- `status`: `'draft' | 'submitted' | 'graded'`.
- `answerText?`: Nội dung bài làm dạng văn bản/Markdown (dùng cho `written` hoặc phần giải thích kèm theo).
- `answerPayload?`: Dữ liệu bài làm có cấu trúc tùy theo `exerciseType`:
  - `topology_simulation`: Bản chụp `{ topology, packetFlow }` khi nộp, có thể kèm `topologySimId` để truy nguồn.
  - `subnet`: `{ [fieldKey]: value }`.
  - `written`: tùy chọn hoặc `null`.
- `attachmentIds?`: Danh sách ID tệp đính kèm nếu đề cho phép.
- `submittedAt?`: Thời điểm sinh viên bấm nộp bài.
- `updatedAt`: Thời điểm sinh viên hoặc giảng viên cập nhật gần nhất.
- **Nhóm chấm điểm (do Lecturer / Admin cập nhật):**
  - `result`: `'pending' | 'passed' | 'failed'`.
  - `score?`: Điểm chấm thực tế (số).
  - `comment?`: Nhận xét của giảng viên.
  - `gradedBy?`: ID người chấm (`User.id`).
  - `gradedAt?`: Thời điểm chấm.

---

# Danh mục mạng do Admin quản lý

Trang `pages/admin/device-config.html` quản lý ba danh mục độc lập. Mỗi danh mục có `id` dạng chuỗi trong bộ mẫu mới và `name` bắt buộc, duy nhất trong danh mục sau khi bỏ khoảng trắng hai đầu và bỏ qua hoa thường.

## Mẫu thiết bị (`Device` → `devices`)

- `type` là `PC | Switch | Router | Hub`. Danh sách này theo biểu mẫu Admin. Loại `Server` trong Lab 1 thuộc danh mục của trình mô phỏng.
- `ip` là địa chỉ IPv4 hợp lệ hoặc `null` khi chưa gán.
- `disabled?` mặc định là `false`. Có thể vô hiệu hóa và kích hoạt lại. Chỉ được xóa vĩnh viễn sau khi vô hiệu hóa và nhập đúng tên mẫu.

## Giao thức (`Protocol` → `protocols`)

- `name` lưu dạng chữ hoa, `port` là số nguyên từ 1 đến 65535, `protocol` là phương thức vận chuyển `TCP | UDP | UDP/TCP`.
- Ví dụ DNS có `port = 53` và `protocol = UDP/TCP`. Thẻ học tập `ProtocolCard` có nội dung, điều kiện mở khóa và tiến độ sưu tầm riêng.

## Sơ đồ mạng (`Topology` → `topologies`)

- `nodes` là danh sách không rỗng gồm các số nguyên dương khác nhau. Số nút chỉ có nghĩa bên trong sơ đồ, không tham chiếu `Device.id`.
- `links` gồm các cặp nút vô hướng. Hai đầu phải khác nhau và thuộc `nodes`. Không lưu đồng thời `[1, 2]` và `[2, 1]`. Cho phép danh sách liên kết rỗng.
- Ví dụ `nodes: [1, 2, 3]`, `links: [[1, 2], [2, 3]]`. Sơ đồ này độc lập với `TopologySimulationLab` có tọa độ, thông tin thiết bị và kịch bản gói tin.
- Khi sửa hoặc xóa giao thức và sơ đồ, đối chiếu bản hiện tại với bản lúc mở biểu mẫu. Khi xóa phải nhập đúng tên.

---

# Dữ liệu 3 phòng Lab thực hành
- Thiết kế **mỗi phòng Lab thành một kiểu dữ liệu riêng biệt** (không gộp chung 3 phòng Lab rồi phân biệt bằng `type` để tránh cộng/bớt thuộc tính lộn xộn).
- Hai trang thiết kế tô pô và mô phỏng gói tin cùng dùng Lab 1. Trang tính subnet dùng Lab 2, trang thẻ giao thức dùng Lab 3.

## Lab 1: Tô pô & Mô phỏng gói tin (`TopologySimulationLab`)
- Gộp cả phần thiết kế sơ đồ thiết bị mạng (`topology`) và luồng mô phỏng gói tin chạy trên sơ đồ đó (`packetFlow`).
- `id`: ID chính nó (ví dụ: `"topo-sim-01"`).
- `ownerId`: ID người tạo / sở hữu (`User.id` — Lecturer tạo mẫu hoặc Student tự tạo bản thực hành).
- `scope`: `'template' | 'student_workspace'` (mẫu dùng chung/gắn bài học hay không gian làm việc riêng của sinh viên).
- `courseId?`, `chapterId?`, `lessonId?`: Liên kết ngữ cảnh tùy chọn.
- `title`: Tiêu đề sơ đồ / kịch bản.
- `description`: Mô tả ngắn.
- `level?`: `'Cơ bản' | 'Trung cấp' | 'Nâng cao'`.
- `guestPreview`: `boolean` — Guest có được xem trước mô phỏng mẫu này hay không.
- `status`: `'draft' | 'saved' | 'published' | 'archived'`.
- `schemaVersion`: Phiên bản cấu trúc (ví dụ: `"1.0"`).
- `topology`: Sơ đồ mạng:
  - `nodes`: Mảng `{ id, type, label, ip, mac?, x, y, role? }` *(loại thiết bị tham chiếu danh mục tĩnh `DEVICE_CATALOG`: `PC`, `Switch`, `Router`, `Hub`, `Server`)*.
  - `links`: Mảng `{ id, from, to, cableType? }`.
- `packetFlow?`: Kịch bản mô phỏng luồng gói tin chạy trên `topology` *(tùy chọn nếu người dùng mới dựng tô pô và chưa cấu hình bước chạy gói tin)*:
  - `protocol`: Tên giao thức hiển thị (ví dụ: `'HTTPS / TLS 1.3'`).
  - `port`: Cổng đích.
  - `transport`: `'TCP' | 'UDP' | string`.
  - `payload?`: Chuỗi dữ liệu mẫu (tùy chọn).
  - `steps`: Mảng `{ id, order, title, layer, pdu, activeNodeId, fromNodeId?, toNodeId?, direction, headers[], cliSnippet?, explanation, takeaway? }`.
- `createdAt`, `updatedAt`.

## Lab 2: Thực hành Tính Subnet (`SubnetLabExercise` & `SubnetLabAttempt`)
- Tách riêng bộ đề luyện tập (`SubnetLabExercise`) và lịch sử tự làm (`SubnetLabAttempt`).
- **`SubnetLabExercise`:**
  - `id`: ID chính nó (ví dụ: `"sublab-01"`).
  - `courseId?`, `chapterId?`: Liên kết khóa/chương tùy chọn.
  - `title`: Tiêu đề bài luyện.
  - `difficulty`: `'basic' | 'intermediate' | 'advanced'`.
  - `category`: Nhóm kỹ năng (ví dụ: `'CIDR'`, `'VLSM'`, `'Host Range'`).
  - `prompt`: Đề bài.
  - `given`: Object thông số đề cho.
  - `fields`: Mảng `{ key, label, placeholder }`.
  - `expected`: Object đáp án chuẩn.
  - `hints`: Mảng `string` gợi ý.
  - `solutionSteps`: Mảng `string` các bước giải chi tiết.
- **`SubnetLabAttempt`:**
  - `id`: ID chính nó (ví dụ: `"subatt-01"`).
  - `studentId`: ID sinh viên (`User.id`).
  - `subnetExerciseId`: ID bài luyện (`SubnetLabExercise.id`).
  - `answers`: Object `{ [fieldKey]: value }` đáp án sinh viên đã điền.
  - `status`: `'draft' | 'passed' | 'retry'`.
  - `attempts`: Số lần kiểm tra/nộp thử.
  - `updatedAt`.

## Lab 3: Sưu tầm Bộ thẻ Giao thức (`ProtocolCard` & `StudentCardCollection`)
- Định hướng theo cơ chế **sưu tầm thẻ (collectible)** kết hợp **ôn tập ghi nhớ (flashcard mastery)**.
- **`ProtocolCard` (danh mục thẻ gốc):**
  - `id`: ID chính nó (ví dụ: `"card-http"`).
  - `protocol`: Tên giao thức (ví dụ: `"HTTPS"`).
  - `port`: Cổng chuẩn (ví dụ: `"443"`, `"20 / 21"`, `"N/A"`).
  - `transport`: Giao thức vận chuyển (`"TCP"`, `"UDP"`, `"UDP / TCP"`...).
  - `layer`: Tầng hoạt động (ví dụ: `"Application (L7)"`).
  - `rarity`: Độ hiếm của thẻ (`'common' | 'rare' | 'epic'`).
  - `unlockCondition`: Điều kiện mở khóa thẻ (mã/mô tả: học xong chương, hạ Boss, hoàn thành quiz hoặc mặc định mở sẵn).
  - `shortDesc`: Mô tả ngắn.
  - `howItWorks`: Nguyên lý hoạt động.
  - `examTip`: Mẹo nhớ / lưu ý khi thi.
  - `example`: Ví dụ thực tế.
  - `artwork?`: Đường dẫn hình minh họa mặt thẻ (tùy chọn).
- **`StudentCardCollection` (bộ sưu tập & tiến độ thuộc thẻ của từng sinh viên):**
  - `id`: ID chính nó (ví dụ: `"col-01"`).
  - `studentId`: ID sinh viên (`User.id`).
  - `cardId`: ID thẻ (`ProtocolCard.id`).
  - Chỉ tạo bản ghi khi nhận thẻ lần đầu. Nếu chưa có bản ghi, thẻ còn khóa.
  - `unlockedAt`: Thời điểm nhận đầu tiên, giữ nguyên khi nhận lại.
  - `unlockSource?`: Nguồn nhận thẻ (ví dụ: `"lesson:les-01"`, `"boss:ch-01"`, `"starter"`).
  - `mastery`: `'unseen' | 'review' | 'known'` (mức độ ghi nhớ).
  - `reviewCount`: Số lần ôn thẻ.
  - `lastReviewedAt?`: Lần ôn gần nhất.

### Thành tựu sưu tầm ngay trên trang thẻ

Thành tựu của sinh viên là số **thẻ giao thức khác nhau đã sưu tầm** trên toàn tài khoản. Trang `protocol-flashcards.html` hiển thị hai chỉ số riêng, tính trên toàn bộ sưu tập trước khi lọc theo tầng hoặc trạng thái ôn.

| Chỉ số | Cách tính |
|---|---|
| Đã sưu tầm | Đếm `cardId` khác nhau của sinh viên trong `StudentCardCollection` trên tổng số thẻ trong `ProtocolCard` |
| Đã thuộc | Đếm thẻ của sinh viên có `mastery = known` trên số thẻ đã sưu tầm |

- Mỗi cặp `(studentId, cardId)` chỉ có một bản ghi. Thẻ khởi đầu cũng được ghi nhận. Nhận trùng không đặt lại tiến độ ôn.
- Ví dụ bộ thẻ có 20 thẻ. Sinh viên nhận HTTP, DNS rồi HTTP lần nữa và đã thuộc DNS. Trang hiển thị **Đã sưu tầm 2/20** và **Đã thuộc 1/2**. Đánh dấu DNS cần ôn lại chỉ đổi chỉ số thứ hai thành **0/2**.
- Khi chưa có thẻ, hiển thị 0 và tránh chia cho 0. Bổ sung thẻ mới chỉ tăng tổng số thẻ có thể thu thập. Giữ ID ổn định khi chỉnh sửa thẻ.
- Khi chuyển dữ liệu cũ, giữ các thẻ đã mở và thẻ đã được sinh viên ôn, kể cả khi dữ liệu ôn cũ chưa có cờ mở khóa. Nếu thiếu thời điểm nhận, cho phép `unlockedAt` trống với dữ liệu chuyển đổi.
- Không cần bảng thành tựu hay bộ đếm riêng. Chưa đặt mốc thưởng theo số thẻ.

---

# Dữ liệu góp ý của Khách (`GuestFeedback` & `FeedbackVote`)
- Tách riêng hoàn toàn khỏi học liệu/người dùng và mặc định hiển thị công khai (`isPublic: true`) để cộng đồng cùng bình chọn ưu tiên xử lý.

## `GuestFeedback`
- `id`: ID chính nó (ví dụ: `"fb-01"`).
- `title`: Tiêu đề góp ý / chủ đề đề xuất.
- `description`: Nội dung chi tiết.
- `category`: Nhóm chủ đề (ví dụ: `'Tô pô mạng'`, `'Luồng gói tin'`, `'Giao thức & Cổng'`, `'Subnet & IP'`, `'Bảo mật mạng'`).
- `priority?`: `'basic' | 'needed' | 'advanced'` (mức độ ưu tiên đề xuất, tùy chọn).
- `type` *(trạng thái xử lý — đúng 3 giá trị)*:
  - `'submitted'` (*Đang gửi*)
  - `'reviewing'` (*Đang xem xét*)
  - `'completed'` (*Đã hoàn thành*)
- `authorName`: Tên người gửi (tùy chọn — nếu để trống hoặc `null` thì hệ thống hiển thị là **`"Ẩn danh"`**).
- `authorUserId?`: ID tài khoản nếu người góp ý đã đăng nhập (tùy chọn).
- `isPublic`: `boolean` (mặc định `true` để nhiều người cùng xem và vote).
- `voteCount`: Tổng số lượt bình chọn (dùng để sắp xếp thứ tự ưu tiên xử lý).
- `createdAt`: Ngày tạo.
- `updatedAt?`: Ngày cập nhật trạng thái gần nhất.

## `FeedbackVote` (chống bình chọn trùng)
- `id`: ID chính nó (ví dụ: `"fbv-01"`).
- `feedbackId`: ID góp ý (`GuestFeedback.id`).
- `voterKey`: Định danh người vote (`User.id` nếu đã đăng nhập, hoặc mã `clientToken` lưu phía trình duyệt đối với Guest).
- `createdAt`: Thời điểm bình chọn.

---

# Dữ liệu thông báo (`Notification` & `NotificationReceipt`)
- Hỗ trợ các luồng thông báo:
  - **Lecturer → Student:** Gửi cho cá nhân sinh viên hoặc cả lớp học mình phụ trách.
  - **Admin → Lecturer, Student, Guest:** Gửi cho cá nhân, theo nhóm vai trò hoặc toàn hệ thống (gồm cả thông báo banner cho Guest).

## `Notification`
- `id`: ID chính nó (ví dụ: `"noti-01"`).
- `senderId`: ID người gửi (`User.id`).
- `senderRole`: `'admin' | 'lecturer'`.
- `title`: Tiêu đề thông báo.
- `content`: Nội dung thông báo (chuỗi Markdown `string`).
- `category`: `'announcement' | 'reminder' | 'warning' | 'grading' | 'system'`.
- `priority`: `'normal' | 'important' | 'urgent'`.
- Phạm vi nhận:
  - `targetScope`: `'all_including_guest' | 'roles' | 'classroom' | 'users'`.
  - `targetRoles?`: Mảng con của `['guest', 'student', 'lecturer']` (dùng khi `targetScope === 'roles'`).
  - `targetClassroomId?`: ID lớp học (`Classroom.id`, dùng khi `targetScope === 'classroom'`).
  - `targetUserIds?`: Mảng `User.id` cụ thể (dùng khi `targetScope === 'users'`).
  - *(Ràng buộc nghiệp vụ: Lecturer chỉ được gửi tới Student thuộc lớp/phạm vi mình phụ trách; Admin gửi được tới mọi đối tượng gồm cả Guest.)*
- `relatedEntity?`: `{ type: 'lesson' | 'exercise' | 'submission' | 'classroom' | 'proposal', id }` (tùy chọn để bấm vào điều hướng nhanh).
- `isPinned`: `boolean` — ghim thông báo quan trọng.
- `expiresAt?`: Thời điểm hết hạn hiển thị (hữu ích cho thông báo Guest/bảo trì).
- `createdAt`, `updatedAt?`.

## `NotificationReceipt` (trạng thái đã đọc cho tài khoản đăng nhập)
- `id`: ID chính nó (ví dụ: `"notir-01"`).
- `notificationId`: ID thông báo (`Notification.id`).
- `userId`: ID người nhận (`User.id`).
- `isRead`: `boolean`.
- `readAt?`: Thời điểm đọc.
- `dismissed?`: `boolean` (người dùng đã ẩn khỏi banner/danh sách).
- *(Với **Guest** chưa đăng nhập, danh sách ID thông báo đã ẩn lưu cục bộ trong `localStorage`.)*

---

# Phần mở rộng theo nghiệp vụ NetWiz

## Gamification
- **`HeroProfile`** *(gắn `studentId`, mỗi sinh viên 1 Hero chính)*:
  - `id`, `studentId`, `name`, `title`, `avatar`, `hp`, `maxHp`, `attack`, `defense`. Tính `xp` từ tổng `xpDelta` của các giao dịch. Tra `level` theo ngưỡng XP cao nhất đã đạt trong cấu hình `{ level, minXp }[]` bắt đầu từ 0 XP. `nextLevelXp` là ngưỡng tiếp theo, để trống khi đạt cấp cuối.
- **`InventoryItem`** *(danh mục vật phẩm thưởng)*:
  - `id`, `name`, `description`, `rarity` (`common | rare | epic`), `effectType` (`heal | hint | boost`), `effectValue`, `sourceLabel`.
- **`RewardTransaction`** ghi từng lần nhận hoặc dùng vật phẩm, cộng XP.
  - `id`, `studentId`, `sourceType`, `sourceId`, `eventKey`, `xpDelta`, `itemId?`, `quantityDelta`, `createdAt`. Mỗi giao dịch tác động tối đa một loại vật phẩm. Khi không có vật phẩm, số lượng thay đổi bằng 0.
  - Khóa duy nhất `(studentId, eventKey)`. Ví dụ `mission:mis-01:first:item:potion` chỉ cấp một lần. Mỗi lần dùng vật phẩm có mã sự kiện riêng, gửi lại cùng thao tác phải dùng lại mã đó.
- **`StudentInventory`** là bảng tổng hợp theo `(studentId, itemId)`. `quantity` bằng tổng `quantityDelta`, `updatedAt` là lần thay đổi cuối. Kiểm tra số dư và ghi giao dịch trong cùng thao tác, không cho số lượng âm.
- **`InteractiveMission`** *(gắn `chapterId`)*:
  - `id`, `chapterId`, `title`, `type` (`'match' | 'order' | 'scenario'`), `description`, `rewardItemId`, kèm dữ liệu đề tùy loại: `matchPairs?` / `orderItems?` / `scenarioItems?`.
- **`MissionCompletion`** *(theo dõi nhiệm vụ đã hoàn thành để không nhận thưởng lặp)*:
  - `id`, `studentId`, `missionId`, `completedAt`. Suy ra `rewardClaimed` từ giao dịch cấp thưởng của nhiệm vụ.
- **`Boss`** *(gắn `chapterId`)*:
  - `id`, `chapterId`, `name`, `title`, `avatar`, `maxHp`, `attackPower`, `trait`, `description`, `requiredMissionIds`. Mở Boss khi hoàn thành đủ nhiệm vụ yêu cầu trong chương, danh sách trống cho phép đấu ngay.
- **`BossAttempt`** lưu mỗi trận với `id`, `studentId`, `bossId`, `startedAt`, `endedAt?`, `status` (`in_progress | won | lost | abandoned`). Lấy từng câu từ `QuestionAttempt` theo `bossAttemptId`.
- **`BossProgress`** tổng hợp theo `(studentId, bossId)` từ lịch sử trận. `attempts` đếm trận đã bắt đầu, `lastAttemptAt` là lần bắt đầu gần nhất. `defeated` và `firstDefeatedAt?` dựa trên lần thắng đầu. `bestAccuracy` là tỷ lệ đúng cao nhất trong các trận thắng hoặc thua có câu đã trả lời. Phân nhóm `passedQuestionIds`, `wrongQuestionIds` theo lần trả lời gần nhất của mỗi câu.

## Cộng tác & Kiểm duyệt
- **`ChangeProposal`** *(đề xuất sửa bài học đã công bố trên khóa chung)*:
  - `id`, `lessonId`, `baseVersion`, `proposerId`, `summary`, `beforeContent`, `afterContent`, `status` (`pending | approved | rejected`), `votes` (`Record<userId, ProposalVote>`), `createdAt`, `resolvedAt?`, `resolvedBy?`.
  - Chủ khóa hoặc Admin quyết định sau khi xem phiếu. Khi duyệt, kiểm tra `baseVersion = Lesson.version` và bài chưa bị khóa. Nếu lệch phiên bản, yêu cầu cập nhật đề xuất và lấy lại phiếu. Khi hợp lệ, lưu phiên bản cũ, cập nhật nội dung, tăng phiên bản và chốt đề xuất trong cùng giao dịch.
- **`ProposalVote`:**
  - `decision` (`'approved' | 'rejected'`), `comment?`, `votedAt`.

## Trực quan hóa theo chương (`ChapterVisualTheme` — cấu hình tĩnh)
- Dữ liệu cấu hình hiển thị `NetworkInspector` gắn với `Chapter.visualThemeId?`:
  - `id`, `number`, `alias`, `sector`, `color`, `rgb`, `mode` (`pipeline | topology | encapsulation | handshake-cidr | security-perimeter`), `stageBadge`, `inspectorTitle`, `coreTitle`, `coreSub`, `layers[]` (`{ id, shortTag, label, name, value, protocolPrompt, telemetry[], code, note }`).

---

# Lịch sử hoạt động

Hai nhật ký chỉ ghi thêm. Dữ liệu nghiệp vụ gốc dùng để tính điểm, XP và số thẻ.

- **`LearningActivity`** gồm `id`, `studentId`, `enrollmentId?`, `action`, `targetType`, `targetId`, `createdAt`. Ghi các mốc hoàn thành bài học, nộp bài, kết thúc trận Boss và mở thẻ lần đầu. Sinh viên xem lịch sử cá nhân, giảng viên chỉ xem hoạt động gắn với lớp phụ trách.
- **`AuditLog`** gồm `id`, `actorId`, `action`, `targetType`, `targetId`, `reason?`, `before?`, `after?`, `createdAt`. Ghi cảnh báo, nhắc nhở, khóa/mở khóa, đổi quyền, duyệt đề xuất và sửa điểm. Bắt buộc ghi lý do khi sửa điểm hoặc khóa. Admin xem nhật ký quản trị, giảng viên chỉ xem mục được phép trong phạm vi phụ trách.

# Quy tắc vận hành

## Tiến độ và điểm số

- Tiến độ chuyển từ `not_started` sang `in_progress` khi mở bài và `completed` khi xác nhận hoàn thành. Xem lại không xóa ngày hoàn thành.
- Tỷ lệ hoàn thành bằng số bài đã hoàn thành chia cho số bài đã công bố trong cùng phạm vi. Chỉ tính bài có các cấp cha đã công bố. Nếu chưa có bài, hiển thị “Chưa có học liệu”. Đạt 100% là hoàn thành học liệu. Giảng viên chốt ghi danh riêng khi kết thúc lớp.
- Bài thực hành chuyển từ `draft` sang `submitted`, sau đó `graded`. Chỉ tính lượt đã nộp, mỗi bài được giữ tối đa một nháp đang làm. Quiz tính lượt ngay khi bắt đầu. Kiểm tra giới hạn trước khi nhận thêm lượt.
- Với từng lần giao, quy đổi điểm quiz bằng `score / maxScore` của lượt nhân với `ClassroomAssignment.maxScore`. Bài thực hành chấm trực tiếp trên thang điểm giao. Điểm phải từ 0 tới điểm tối đa. Nếu có ngưỡng đạt, so sánh phần trăm điểm với `passingPercent`.
- Chọn điểm cao nhất, lần cuối hoặc trung bình theo `scoringPolicy`. Khi chốt lớp, bài đã đóng mà sinh viên không nộp tính 0. Còn bài có trọng số đang mở hoặc chờ chấm thì chưa chốt điểm.
- Điểm lớp theo thang 10 là `10 × Σ(weight × điểm được chọn / điểm tối đa của lần giao) / Σ(weight)`. Chỉ tính bài đã giao có trọng số dương, làm tròn hai chữ số ở cuối. Tổng trọng số bằng 0 thì để trống điểm.

## Ràng buộc và vòng đời

| Thực thể | Khóa duy nhất ngoài ID |
|---|---|
| Book, Chapter, Lesson | Khóa cha trực tiếp và `order` |
| Enrollment | `classroomId, studentId` |
| LearningProgress | `enrollmentId, lessonId` khi học theo lớp, `studentId, lessonId` khi tự học |
| QuizAttempt, ExerciseSubmission | `enrollmentId, assignmentId, attemptNumber` khi học theo lớp, `studentId, ID đề, attemptNumber` khi tự học |
| WrongAnswer | `studentId, questionId` |
| MissionCompletion | `studentId, missionId` |
| StudentCardCollection | `studentId, cardId` |
| NotificationReceipt | `notificationId, userId` |
| HeroProfile | `studentId` |

- Với khóa tùy phạm vi, kiểm tra riêng từng trường hợp để giá trị trống không tạo bản ghi trùng. Sinh viên vào lại cùng lớp dùng lại ghi danh. Học kỳ mới tạo lớp mới.
- Chỉ chủ khóa và cộng tác viên được phân công mới biên soạn học liệu ngoài Admin. Quyền dạy lớp không tự cấp quyền sửa khóa. Chế độ xem thử không ghi điểm, cấp thưởng hoặc mở thẻ.
- Guest chỉ xem học liệu công khai đã công bố ở mọi cấp và không bị khóa. Áp dụng cùng điều kiện khi mở qua ghi chú hay liên kết trực tiếp.
- Học liệu đi từ `draft` đến `published` rồi `archived`. Lớp đi từ `draft` đến `active`, `closed` rồi `archived`. Khi lưu trữ, giữ nguyên lịch sử và ngừng tạo lượt mới. Khôi phục học liệu về bản nháp để rà soát trước khi công bố lại.
- Chỉ xóa hẳn bản nháp chưa có tham chiếu. Khóa tài khoản thay vì xóa lịch sử. Chuyển quyền sở hữu trước khi vô hiệu hóa chủ khóa. Tệp chỉ được dọn khi không còn liên kết, kể cả trong bản chụp.

## Sơ đồ quan hệ chính

```mermaid
erDiagram
    Course ||--o{ Book : contains
    Book ||--o{ Chapter : contains
    Chapter ||--o{ Lesson : contains
    Course ||--o{ Classroom : offers
    Classroom ||--o{ Enrollment : has
    User ||--o{ Enrollment : joins
    Enrollment o|--o{ LearningProgress : scopes
    Lesson ||--o{ LearningProgress : tracks
    Classroom ||--o{ ClassroomAssignment : assigns
    Exercise o|--o{ ClassroomAssignment : exercise
    Quiz o|--o{ ClassroomAssignment : quiz
    ClassroomAssignment o|--o{ ExerciseSubmission : receives
    ClassroomAssignment o|--o{ QuizAttempt : receives
    Quiz ||--o{ QuizQuestion : contains
    Question ||--o{ QuizQuestion : appears
    QuizAttempt o|--o{ QuestionAttempt : records
    BossAttempt o|--o{ QuestionAttempt : records
    User ||--o{ StudentCardCollection : collects
    ProtocolCard ||--o{ StudentCardCollection : identifies
```

---

# Dữ liệu trạng thái phía trình duyệt (Client / Session State — không lưu DB)
Các trường chỉ phục vụ phiên làm việc và tùy chọn giao diện trên máy người dùng (lưu ở state / `localStorage`, chỉ đưa lên DB nếu sau này muốn đồng bộ nhiều thiết bị):
- `viewingAsRole`: Vai trò góc nhìn hiện tại khi Admin/Lecturer chuyển xuống vai trò thấp hơn.
- `activeCourseId`, `activeChapterId`, `activeLessonId`: Bài học đang mở dở.
- `theme`: `'dark' | 'light'`.
- `calmMode`: `boolean` (giảm hiệu ứng chuyển động).
- `guestDismissedNotificationIds`: Mảng ID thông báo Guest đã bấm ẩn.
- `guestVotedFeedbackIds`: Mảng ID góp ý Guest đã vote trên trình duyệt hiện tại.
