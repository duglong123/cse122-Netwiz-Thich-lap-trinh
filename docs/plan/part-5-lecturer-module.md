# Phần 5 — Cụm Màn Hình Giảng Viên (Lecturer Module — 8 Màn Hình Hoạt Động)

> **Đã hoàn tất chuyển đổi MPA.** Đây là kế hoạch lịch sử. Các ô bàn giao, lệnh chuyển đổi và ví dụ phản ánh giai đoạn triển khai. Tra [quy trình hiện hành](../workflow.md) và [kết quả bàn giao](../../PROJECT_PROGRESS.md).

> **Thuộc bộ kế hoạch:** [`docs/plan/README.md`](./README.md)  
> **Người phụ trách:** ___  
> **Nhánh gợi ý:** `refactor/mpa-lecturer`  
> **Phạm vi sửa:** `pages/lecturer/` và `src/features/lecturer/pages/`.  
> **Đầu vào:** Hợp đồng Phần 1–2. Xem [cách làm song song](./README.md#cách-làm-song-song).  
> **Đầu ra bàn giao:** 8 file `.html` trong `pages/lecturer/`, cùng 8 bộ file `.logic.js` + `.ui.js` + `.entry.js` trong `src/features/lecturer/pages/` sử dụng lại 8 file `.layout.css` của các trang đang hoạt động.

---

## 1. Tổng Quan: Cần Làm Gì Trong Phần 5?

1. Viết lại 8 màn hình giảng dạy được bảo vệ quyền `access: 'lecturer'` sang mô hình Multi-Page HTML + CSS + Vanilla JS.
2. Tích hợp 2 widget tương tác phức tạp của Nhóm 3 vào luồng biên soạn học liệu của Giảng viên qua đúng Hợp đồng Adapter:
   - `SortableList.ui.js` (kết hợp `src/domain/listReorder.js`) để kéo–thả sắp xếp thứ tự bài học.
   - `TopologyBoard.ui.js` (kết hợp `src/domain/topologyGraph.js` & `topologyValidator.js`) để thiết kế sơ đồ tô pô đáp án mẫu.
3. Cài đặt chuẩn xác **luật đồng thuận 100%** giữa các giảng viên khi biểu quyết đề xuất sửa đổi học liệu chung, và quy tắc dùng trạng thái **Lưu trữ / Vô hiệu hóa** thay cho xóa cứng dữ liệu nghiệp vụ.
4. Bàn giao danh sách trang React cũ bị trùng cho Phần 7 dọn khi tích hợp (`src/features/lecturer/pages/KnowledgeManagement/` và `src/features/lecturer/pages/SharedProposals/`).

---

## 2. Chi Tiết Cần Làm Gì & Làm Như Thế Nào Cho Từng Màn Hình

### 2.1. Bảng Điều Khiển Giảng Viên — `LecturerDashboard`
- **Cần làm gì:** Tạo `pages/lecturer/dashboard.html` (`routeId: 'lecturer-dashboard'`) tổng hợp tình hình lớp học, bài chờ chấm, đề xuất chờ duyệt và cảnh báo kiểm duyệt từ Admin.
- **Làm như thế nào:**
  - **Trong `LecturerDashboard.logic.js`:** Lấy thông tin giảng viên đang hoạt động (`activeLecturerId`), đếm số lớp phụ trách, tổng học viên, số bài nộp ở trạng thái `pending`, số đề xuất mà giảng viên này chưa bỏ phiếu, và trích danh sách các bài học đang có `moderation.status !== 'normal'` kèm ghi chú của Admin.
  - **Trong `LecturerDashboard.ui.js`:** Vẽ dãy thẻ chỉ số tổng quan, khối cảnh báo kiểm duyệt nổi bật (nếu có bài bị gắn cờ/khóa) và lưới 6 thẻ điều hướng sang các không gian làm việc chuyên môn.

### 2.2. Quản Lý Lớp Học — `ClassroomManagement`
- **Cần làm gì:** Tạo `pages/lecturer/classrooms.html` (`routeId: 'classrooms'`) quản lý danh sách lớp, mã tham gia lớp và danh sách sinh viên ghi danh.
- **Làm như thế nào:**
  - **Trong `ClassroomManagement.logic.js`:** Quản lý lớp đang chọn, kiểm tra hợp lệ biểu mẫu tạo/cập nhật lớp học (tên lớp không rỗng, mã lớp viết hoa không trùng, học kỳ), xử lý thêm học viên hoặc chuyển trạng thái lớp sang `archived` thay vì xóa cứng, tính tiến độ trung bình của lớp.
  - **Trong `ClassroomManagement.ui.js`:** Hiển thị danh sách lớp và bảng học viên, nút chép mã lớp vào clipboard, sử dụng `createModal(...)` (Nhóm 3 Adapter) cho biểu mẫu tạo/sửa thông tin lớp.

### 2.3. Chấm Bài Thực Hành — `LecturerGrading`
- **Cần làm gì:** Tạo `pages/lecturer/grading.html` (`routeId: 'teacher-grading'`) để giảng viên duyệt bài nộp tô pô/tính mạng của sinh viên, cho điểm và gửi phản hồi.
- **Làm như thế nào:**
  - **Trong `LecturerGrading.logic.js`:** Đọc `query.submissionId` (nếu có) và lọc danh sách bài nộp theo lớp / trạng thái (`pending | passed | revision_requested`). Kiểm tra hợp lệ khi chấm: điểm nằm trong thang quy định, bắt buộc nhập nhận xét hướng dẫn nếu đánh dấu yêu cầu làm lại (`revision_requested`), sau đó lưu kết quả vào `store`.
  - **Trong `LecturerGrading.ui.js`:** Dựng bố cục 2 cột (danh sách bài nộp kèm bộ lọc bên trái, chi tiết bài làm của sinh viên + form nhập điểm/nhận xét bên phải); nếu bài nộp có đính kèm cấu trúc sơ đồ mạng thì hiển thị ở chế độ chỉ đọc qua `createTopologyBoard(..., { readOnly: true })`.

### 2.4. Quản Lý Học Liệu & Kéo Thả Thứ Tự Bài Học — `LecturerKnowledgeManagement`
- **Cần làm gì:** Tạo `pages/lecturer/knowledge.html` (`routeId: 'knowledge'`) quản lý cây Chương → Bài học → Tài liệu/Câu hỏi và sắp xếp lại thứ tự bài học bằng kéo–thả.
- **Làm như thế nào:**
  - **Trong `LecturerKnowledgeManagement.logic.js`:**
    - Quản lý chương đang chọn, tab nội dung và biểu mẫu thêm/sửa/lưu trữ (`archived`) bài học.
    - Khi nhận yêu cầu đổi vị trí `{ fromIndex, toIndex, shiftKey }` từ UI, gọi `reorderItems(currentLessons, fromIndex, toIndex, shiftKey ? 'swap' : 'insert')` từ `src/domain/listReorder.js`, cập nhật thứ tự bài học của chương vào `store` và phát `viewModel` mới.
  - **Trong `LecturerKnowledgeManagement.ui.js`:**
    - Khởi tạo `createTabs(...)` và `createModal(...)` cho thao tác soạn bài học.
    - Khởi tạo danh sách bài học qua `createSortableList(listEl, sortableProps, { onRequestMove: (payload) => actions.moveLesson(payload) })` — giữ đầy đủ cả kéo–thả chuột, giữ `Shift` để đổi chỗ trực tiếp (`swap`) lẫn nút mũi tên Lên/Xuống cho bàn phím.

### 2.5. Xây Dựng Tô Pô Mẫu — `LecturerTopologyBuilder`
- **Cần làm gì:** Tạo `pages/lecturer/topology-builder.html` (`routeId: 'teacher-topology-builder'`) để thiết kế sơ đồ mạng chuẩn làm học liệu minh họa hoặc đề bài thực hành.
- **Làm như thế nào:**
  - **Trong `LecturerTopologyBuilder.logic.js`:** Quản lý danh sách mẫu tô pô của khóa học, thông tin mô tả/yêu cầu đề bài, áp dụng các phép biến đổi đồ thị từ `src/domain/topologyGraph.js` và bắt buộc chạy `validateTopology()` đạt `0` lỗi cấu hình nghiêm trọng trước khi cho phép xuất bản mẫu chuẩn vào `store`.
  - **Trong `LecturerTopologyBuilder.ui.js`:** Gắn `createTopologyBoard(...)` (Nhóm 3 Adapter) cùng biểu mẫu thiết lập tiêu đề, chương gắn kết, gợi ý và tiêu chí chấm cho sơ đồ mẫu.

### 2.6. Xây Dựng Bài Tập & Ngân Hàng Đề — `LecturerExerciseBuild`
- **Cần làm gì:** Tạo `pages/lecturer/exercise-build.html` (`routeId: 'teacher-exercise-build'`) để soạn thảo bài tập tính IP/cổng, câu hỏi trắc nghiệm và cấu hình bộ đề Boss chương.
- **Làm như thế nào:**
  - **Trong `LecturerExerciseBuild.logic.js`:** Lọc câu hỏi theo chương/loại bài/trạng thái kích hoạt; kiểm tra chặt biểu mẫu tạo câu hỏi (nội dung câu hỏi, đủ các phương án lựa chọn không rỗng, chỉ số đáp án đúng hợp lệ, lời giải thích sau khi trả lời); hỗ trợ chuyển trạng thái `disabled / archived` thay cho xóa vĩnh viễn.
  - **Trong `LecturerExerciseBuild.ui.js`:** Hiển thị danh sách ngân hàng câu hỏi, dùng `createModal(...)` cho khung soạn thảo và hộp thoại Xem trước (Preview) hiển thị câu hỏi giống giao diện sinh viên làm bài.

### 2.7. Đề Xuất Chỉnh Sửa Học Liệu Chung (Đồng Thuận 100%) — `LecturerSharedProposals`
- **Cần làm gì:** Tạo `pages/lecturer/proposals.html` (`routeId: 'proposals'`) thực thi quy trình tạo đề xuất và bỏ phiếu đồng thuận 100% giữa các giảng viên cùng phụ trách học phần.
- **Làm như thế nào:**
  - **Trong `LecturerSharedProposals.logic.js`:**
    - Lọc đề xuất theo tab trạng thái (`pending | approved | rejected`) và từ khóa tìm kiếm; tính số phiếu đã đồng ý trên tổng số giảng viên bắt buộc (`approvedCount / totalLecturers`).
    - Kiểm tra giảng viên đang đăng nhập (`activeLecturerId`) đã bỏ phiếu trên đề xuất đó chưa (`canVote`).
    - Khi gọi action `castVote(proposalId, decision, comment)`: nếu `decision === 'reject'` thì yêu cầu có lý do và chuyển trạng thái đề xuất sang `rejected`; nếu `decision === 'approve'` và tập phiếu đồng ý đạt đủ **100% danh sách giảng viên**, tự động chuyển sang `approved` và hợp nhất thay đổi vào học liệu trong `store`.
  - **Trong `LecturerSharedProposals.ui.js`:** Dùng `createTabs(...)` lọc danh sách, vẽ tiến độ biểu quyết, hiển thị bản so sánh nội dung đề xuất và vô hiệu hóa cụm nút Đồng ý / Từ chối khi `item.canVote === false`.

### 2.8. Phân Tích Kết Quả Học Tập Lớp — `LearningAnalytics`
- **Cần làm gì:** Tạo `pages/lecturer/analytics.html` (`routeId: 'analytics'`) thống kê mức độ nắm vững kiến thức theo chương, tỷ lệ vượt Boss và các chủ đề sinh viên hay mắc lỗi.
- **Làm như thế nào:**
  - **Trong `LearningAnalytics.logic.js`:** Tổng hợp dữ liệu từ tiến độ lớp học, kết quả bài nộp và bảng `wrongAnswers` để tính tỷ lệ hoàn thành từng chương, điểm trung bình và xếp hạng các nhóm kiến thức có tỷ lệ sai cao nhất (tuyệt đối không đọc ghi chú `private` của sinh viên).
  - **Trong `LearningAnalytics.ui.js`:** Vẽ các thanh tỷ lệ `.nw-progress` thuần HTML/CSS theo sắc độ chương, bảng thống kê điểm yếu cần ôn tập trên lớp và trạng thái `empty` nếu lớp chưa có dữ liệu làm bài.

---

## 3. Cách Kiểm Chứng Hoàn Thành Phần 5

Gửi PR riêng cho Lecturer. Dùng dữ liệu demo Lecturer để mở trực tiếp các trang, thử chuyển đến `403` bằng vai trò khác và ghi kết quả `npm run build` vào PR.

1. Kiểm thử cơ chế **Đồng thuận 100%** trên `pages/lecturer/proposals.html`: tạo 1 đề xuất mới → dùng bộ chuyển đổi Giảng viên hoạt động trên `AcademyShell` để lần lượt bỏ phiếu từng người → xác nhận đề xuất chỉ áp dụng khi người cuối cùng bấm Đồng ý (và bị bác bỏ ngay nếu có 1 người Từ chối).
2. Kiểm thử kéo–thả bài học trên `pages/lecturer/knowledge.html` (kéo thường để chèn, giữ `Shift` khi kéo để đổi chỗ trực tiếp, bấm nút mũi tên Lên/Xuống) rồi F5 trang để xác nhận thứ tự đã lưu bền vững.
3. Chạy kiểm tra ranh giới kiến trúc:
   ```powershell
   Select-String -Path (Get-ChildItem -Path src\features\lecturer -Recurse -Filter *.logic.js).FullName -Pattern "\b(document|HTMLElement|querySelector|innerHTML|classList)\b"
   Select-String -Path (Get-ChildItem -Path src\features\lecturer -Recurse -Filter *.ui.js).FullName -Pattern "(store/|services/api|domain/)"
   ```
   *(Cả 2 lệnh phải trả về 0 dòng vi phạm).*
