# Phần 3 — Cụm Màn Hình Khách (Guest Module — 8 Màn Hình Công Khai)

> **Đã hoàn tất chuyển đổi MPA.** Đây là kế hoạch lịch sử. Các ô bàn giao, lệnh chuyển đổi và ví dụ phản ánh giai đoạn triển khai. Tra [quy trình hiện hành](../workflow.md) và [kết quả bàn giao](../../PROJECT_PROGRESS.md).

> **Thuộc bộ kế hoạch:** [`docs/plan/README.md`](./README.md)  
> **Người phụ trách:** ___  
> **Nhánh gợi ý:** `refactor/mpa-guest`  
> **Phạm vi sửa:** `index.html`, `pages/guest/` và `src/features/guest/pages/`.  
> **Đầu vào:** Hợp đồng Phần 1–2. Xem [cách làm song song](./README.md#cách-làm-song-song).  
> **Đầu ra bàn giao:** 8 file `.html` công khai (`index.html` + 7 trang trong `pages/guest/`), cùng 8 bộ file `.logic.js` + `.ui.js` + `.entry.js` trong `src/features/guest/pages/` tái sử dụng nguyên vẹn 8 file `.layout.css` sẵn có.

---

## 1. Tổng Quan: Cần Làm Gì Trong Phần 3?

1. Viết lại 8 màn hình không yêu cầu đăng nhập (`access: 'public'`) sang mô hình Multi-Page HTML + CSS + Vanilla JS.
2. Tách rời hoàn toàn xử lý dữ liệu/validation biểu mẫu sang `*.logic.js` (0 DOM) và việc dựng DOM/gắn sự kiện giao diện sang `*.ui.js` (0 Store/API/Domain).
3. Thiết lập luồng truyền tham số qua URL Query (`?courseId=...`, `?noteId=...`, `?redirect=...`) giữa các trang công khai và luồng xác thực tạo phiên đăng nhập vào `appStore`.

---

## 2. Quy Trình Chung Khi Viết Từng Trang Guest (Làm Như Thế Nào?)

Với mỗi màn hình `<PageName>` trong 8 màn hình dưới đây, thực hiện tuần tự 4 thao tác:
1. **Tạo file `.html`:** Khai báo `data-root="../.."` (riêng `index.html` ở gốc đặt `data-root="."`), nhúng script chống chớp theme trên `<head>`, `<link>` tới `index.css` và `<PageName>.layout.css`, đặt khung HTML tĩnh có các mốc `data-ref="..."` bên trong `<main id="page-root">`, cuối trang nạp `<PageName>.entry.js`.
2. **Viết `<PageName>.logic.js`:** Đọc `store.state` và `query`, cài đặt các hàm lọc/kiểm tra hợp lệ dữ liệu, xuất `{ getViewModel, subscribe, actions, destroy }` hoàn toàn không dùng `document` hay `window`.
3. **Viết `<PageName>.ui.js`:** Truy vấn các vùng `[data-ref="..."]` bên trong `rootEl`, gắn listener giao diện (`input`, `change`, `submit`, `click`) gọi vào `actions`, viết hàm `update(viewModel)` dựng/cập nhật DOM qua `src/utils/dom.js` và `DataFeedback.ui.js`.
4. **Viết `<PageName>.entry.js`:** Gọi `bootPage({ routeId, createLogic, mountUI })`.

---

## 3. Chi Tiết Cần Làm Gì & Làm Như Thế Nào Cho Từng Màn Hình

### 3.1. Trang Chủ Học Viện — `LandingPage`
- **Cần làm gì:** Chuyển `index.html` gốc và `src/features/guest/pages/LandingPage/` sang trang mở đầu Multi-Page (`routeId: 'landing'`).
- **Làm như thế nào:**
  - **Trong `index.html`:** Đặt sẵn cấu trúc ngữ nghĩa cho khối Hero giới thiệu Học viện, lưới 4 phòng Lab đặc trưng và khung danh sách 5 chương học để trang hiển thị bố cục tức thì ngay khi tải HTML. Thêm 4 dòng kiểm tra tương thích link chia sẻ cũ: nếu `window.location.hash` khớp `#/shared-note/<id>` thì chuyển hướng sang `./pages/guest/shared-note.html?noteId=<id>`.
  - **Trong `LandingPage.logic.js`:** Lấy khóa học chính từ `store.state.courses[0]`, kết hợp hằng số `CHAPTER_THEMES` để tạo mảng thẻ chương (số bài học, tên Boss chương), kiểm tra `store.state.role` để trả về nhãn và đích đến của nút hành động chính (`role === 'guest'` → mở `discovery` / `login`; đã đăng nhập → mở Dashboard đúng vai trò).
  - **Trong `LandingPage.ui.js`:** Điền số liệu khóa học, render danh sách thẻ chương bằng `h(...)`, gắn sự kiện click cho các thẻ dẫn sang `packet-preview`, `discovery`, `topic-feedback`, `login`.

### 3.2. Khám Phá Khóa Học — `CourseDiscovery`
- **Cần làm gì:** Tạo `pages/guest/discovery.html` (`routeId: 'discovery'`) cho phép tìm kiếm và lọc danh sách khóa học công khai.
- **Làm như thế nào:**
  - **Trong `CourseDiscovery.logic.js`:** Khởi tạo `{ keyword: query.q || '', level: query.level || 'all' }`. Viết hàm lọc danh sách `store.state.courses` theo từ khóa (so khớp tiêu đề, mô tả, mã khóa) và cấp độ; tính tổng số chương, tổng số bài học hợp lệ trên mỗi khóa; trả cờ `isEmpty` khi không có kết quả.
  - **Trong `CourseDiscovery.ui.js`:** Bắt `input` trên ô tìm kiếm (chỉ đồng bộ lại `input.value` khi ô đó không phải `document.activeElement` để không nhảy con trỏ khi gõ) và `change` trên `<select>` cấp độ; khi `vm.isEmpty === true` thì hiển thị `renderFeedbackState({ status: 'empty', ... })` kèm nút xóa bộ lọc; bấm vào khóa học gọi `actions.viewCourse(courseId)` để sang `course-preview.html?courseId=...`.

### 3.3. Xem Trước Khóa Học — `CoursePreview`
- **Cần làm gì:** Tạo `pages/guest/course-preview.html` (`routeId: 'course-preview'`) hiển thị đề cương chương/bài học và thông tin Boss của một khóa học cụ thể.
- **Làm như thế nào:**
  - **Trong `CoursePreview.logic.js`:** Tìm khóa học theo `query.courseId` (nếu thiếu thì chọn khóa mặc định đầu tiên; nếu `courseId` không tồn tại thì trả trạng thái `notFound: true`). Quản lý tập `expandedChapterIds` (mặc định mở chương đầu tiên) và action `toggleChapter(chapterId)`.
  - **Trong `CoursePreview.ui.js`:** Hiển thị thông tin tổng quan khóa học, danh sách chương dạng đóng/mở (accordion), danh sách bài học bên trong chương đang mở, nút quay về `discovery.html` và nút bắt đầu học (dẫn sang `learning.html` nếu là `student` hoặc `login.html?redirect=learning` nếu là `guest`).

### 3.4. Mô Phỏng Gói Tin Bản Dùng Thử — `PacketPreview`
- **Cần làm gì:** Tạo `pages/guest/packet-preview.html` (`routeId: 'packet-preview'`) cho khách trải nghiệm mô phỏng gói tin đi qua các tầng TCP/IP.
- **Làm như thế nào:**
  - **Trong `PacketPreview.logic.js`:** Nạp `PACKET_SCENARIOS` và `TCP_IP_LAYERS` từ `src/constants/packetScenarios.js`, sử dụng các hàm thuần trong `src/domain/packetFlow.js` để quản lý `{ activeScenarioId, stepIndex, selectedLayerId, isPlaying }`. Tính sẵn dữ liệu bước hiện tại, danh sách PDU từng tầng và phần trăm tiến trình `(stepIndex + 1) / totalSteps * 100`.
  - **Trong `PacketPreview.ui.js`:** Render sơ đồ trạm truyền tin, thanh `.nw-progress`, bảng chi tiết Header tầng đang chọn; gắn các nút `Play/Pause`, `Prev`, `Next`, chọn kịch bản; quản lý `setInterval` thuần trình diễn khi `vm.isPlaying === true` (mỗi nhịp gọi `actions.tickStep()`) và xóa timer khi `isPlaying === false` hoặc `destroy()`.

### 3.5. Xem Ghi Chú Chia Sẻ Công Khai — `SharedNoteView`
- **Cần làm gì:** Tạo `pages/guest/shared-note.html` (`routeId: 'shared-note'`) hiển thị các ghi chú đã được sinh viên bật chế độ chia sẻ công khai.
- **Làm như thế nào:**
  - **Trong `SharedNoteView.logic.js`:** Lọc mảng `store.state.notes` **chỉ giữ lại các ghi chú công khai** (`isShared === true` hoặc `visibility === 'public'`). Nếu URL có `query.noteId`, tìm ghi chú đó *bên trong tập đã lọc công khai* — nếu `noteId` trỏ tới một ghi chú `private`, bắt buộc trả về `selectedNote: null, accessDeniedOrMissing: true` để bảo vệ quyền riêng tư của sinh viên.
  - **Trong `SharedNoteView.ui.js`:** Render nội dung ghi chú qua text node / `escapeHtml` chống XSS, hiển thị trạng thái `empty` khi chưa có ghi chú công khai nào, và xử lý nút sao chép URL chia sẻ qua `navigator.clipboard.writeText(...)` (sau khi copy thành công thì báo `actions.notifyCopied()` để tạo toast).

### 3.6. Góp Ý Chủ Đề Học Tập — `TopicFeedback`
- **Cần làm gì:** Tạo `pages/guest/topic-feedback.html` (`routeId: 'topic-feedback'`) để thu thập và hiển thị đề xuất bổ sung chủ đề giao thức/mạng máy tính.
- **Làm như thế nào:**
  - **Trong `TopicFeedback.logic.js`:** Quản lý dữ liệu biểu mẫu `{ authorName, category, priority, title, detail }`, bộ lọc danh sách góp ý và hàm kiểm tra hợp lệ `validateFeedbackForm(draft)` (kiểm tra tiêu đề không rỗng, nội dung đủ độ dài tối thiểu, danh mục hợp lệ). Khi hợp lệ, lưu góp ý mới qua `store` và reset form.
  - **Trong `TopicFeedback.ui.js`:** Bắt sự kiện `submit` form (`e.preventDefault()`), hiển thị lỗi từng trường dưới ô `.nw-input.is-invalid`, render danh sách góp ý đã gửi kèm huy hiệu trạng thái (`pending / reviewed / completed`) và nút bình chọn.

### 3.7. Đăng Nhập — `LoginPage`
- **Cần làm gì:** Tạo `pages/guest/login.html` (`routeId: 'login'`) xử lý đăng nhập bằng tài khoản/mật khẩu và chuyển nhanh tài khoản Demo 3 vai trò.
- **Làm như thế nào:**
  - **Trong `LoginPage.logic.js`:** Kiểm tra thông tin đăng nhập không rỗng, gọi phương thức xác thực của `store` (đối chiếu mã băm mật khẩu SHA-256 hoặc tài khoản seed). Khi thành công, tính trang đích: ưu tiên `query.redirect` nếu vai trò vừa đăng nhập có quyền truy cập route đó (kiểm tra qua `evaluateRouteAccess`), ngược lại về `defaultRouteForRole(role)`.
  - **Trong `LoginPage.ui.js`:** Gắn sự kiện `submit` biểu mẫu đăng nhập, các nút vào nhanh chế độ Demo (`Student`, `Lecturer`, `Admin`), hiển thị hộp báo lỗi xác thực và liên kết sang `pages/guest/register.html`.

### 3.8. Đăng Ký Tài Khoản — `RegisterPage`
- **Cần làm gì:** Tạo `pages/guest/register.html` (`routeId: 'register'`) cho phép tạo tài khoản học viên mới.
- **Làm như thế nào:**
  - **Trong `RegisterPage.logic.js`:** Kiểm tra hợp lệ họ tên, tên đăng nhập/email chưa tồn tại trong danh sách người dùng của `store`, độ dài mật khẩu tối thiểu và xác nhận mật khẩu khớp nhau; gọi `store` băm mật khẩu và lưu tài khoản mới với `role: 'student'`, sau đó điều hướng sang `student-dashboard`.
  - **Trong `RegisterPage.ui.js`:** Gắn sự kiện `submit` biểu mẫu đăng ký, tô viền `.is-invalid` và hiển thị thông báo lỗi cụ thể cho từng ô nhập sai, kèm liên kết quay lại `pages/guest/login.html`.

---

## 4. Cách Kiểm Chứng Hoàn Thành Phần 3

Gửi PR riêng cho Guest. Kiểm tra màn hình bằng dữ liệu demo của Guest và ghi kết quả `npm run build` cùng các luồng cần kiểm thử xuyên vai trò.

1. Mở `index.html` trên trình duyệt (`npm run dev`), bấm lần lượt qua cả 8 trang công khai trên thanh điều hướng và các nút trong trang, kiểm tra nút Back/Forward của trình duyệt hoạt động tự nhiên.
2. Kiểm thử đăng ký tài khoản mới → đăng xuất → đăng nhập lại bằng tài khoản vừa tạo; kiểm tra trường hợp tắt `mock-api` vẫn hoạt động qua `localStorage`.
3. Thử mở `pages/guest/shared-note.html?noteId=<id-ghi-chu-rieng-tu>` để xác nhận dữ liệu `private` không bao giờ lộ ra giao diện công khai.
4. Chạy quét tự động:
   ```powershell
   Select-String -Path (Get-ChildItem -Path src\features\guest -Recurse -Filter *.logic.js).FullName -Pattern "\b(document|HTMLElement|querySelector|innerHTML|classList)\b"
   Select-String -Path (Get-ChildItem -Path src\features\guest -Recurse -Filter *.ui.js).FullName -Pattern "(store/|services/api|domain/)"
   ```
   *(Cả 2 lệnh phải trả về 0 dòng vi phạm).*
