# Phần 4 — Cụm Màn Hình Sinh Viên (Student Module — 8 Màn Hình Học Tập & Phòng Lab)

> **Đã hoàn tất chuyển đổi MPA.** Đây là kế hoạch lịch sử. Các ô bàn giao, lệnh chuyển đổi và ví dụ phản ánh giai đoạn triển khai. Tra [quy trình hiện hành](../workflow.md) và [kết quả bàn giao](../../PROJECT_PROGRESS.md).

> **Thuộc bộ kế hoạch:** [`docs/plan/README.md`](./README.md)  
> **Người phụ trách:** ___  
> **Nhánh gợi ý:** `refactor/mpa-student`  
> **Phạm vi sửa:** `pages/student/` và `src/features/student/pages/`. Hai widget ở `src/features/student/components/` thuộc Phần 2 và được tích hợp qua adapter.  
> **Đầu vào:** Hợp đồng Phần 1–2. Xem [cách làm song song](./README.md#cách-làm-song-song).  
> **Đầu ra bàn giao:** 8 file `.html` trong `pages/student/`, cùng 8 bộ file `.logic.js` + `.ui.js` + `.entry.js` trong `src/features/student/pages/` sử dụng lại 8 file `.layout.css` sẵn có và kết nối các widget Nhóm 3 qua Hợp đồng Adapter.

---

## 1. Tổng Quan: Cần Làm Gì Trong Phần 4?

1. Viết lại toàn bộ 8 màn hình được bảo vệ quyền `access: 'student'` sang mô hình Multi-Page HTML + CSS + Vanilla JS.
2. Đưa 100% thuật toán chia mạng IPv4, kiểm tra tô pô mạng, đóng/mở gói tin OSI/TCP-IP, luật tính điểm & tái đấu câu sai Boss Battle về tầng `*.logic.js` và `src/domain/*.js`.
3. Tích hợp `MissionPanel` và `NetworkInspector` do Phần 2 bàn giao. `LearningInterface.logic.js` tạo view model từ store, còn `LearningInterface.ui.js` truyền props và nối callback qua adapter.

---

## 2. Thứ Tự Thực Hiện Khuyến Nghị (3 Đợt Nhỏ)

- **Đợt 4.1 — Tổng quan & Ghi nhớ:** `StudentDashboard` → `NotesHub` → `ProtocolFlashcards`.
- **Đợt 4.2 — Tính toán & Học bài:** `NetworkCalculation` → `LearningInterface`.
- **Đợt 4.3 — Mô phỏng tương tác cao:** `PacketSimulation` → `TopologyEditor` → `BossBattle`.

---

## 3. Chi Tiết Cần Làm Gì & Làm Như Thế Nào Cho Từng Màn Hình

### 3.1. Bản Đồ Tiến Độ Học Viên — `StudentDashboard`
- **Cần làm gì:** Tạo `pages/student/dashboard.html` (`routeId: 'student-dashboard'`) hiển thị hồ sơ Hero, bản đồ 5 chương, câu sai cần ôn và lối vào 4 phòng Lab.
- **Làm như thế nào:**
  - **Trong `StudentDashboard.logic.js`:** Đọc `store.state.hero`, `courses[0]`, `bossProgress` và `wrongAnswers`; tính phần trăm hoàn thành từng chương, lọc danh sách câu hỏi đang ở trạng thái `needs_review`, gom danh sách vật phẩm đã mở khóa và chuẩn bị tham số URL cho từng chương (`?chapterId=...`).
  - **Trong `StudentDashboard.ui.js`:** Render khối thông số Hero kèm thanh `.nw-hero-hp`, lưới thẻ chương có viền màu theo `CHAPTER_THEMES`, khối nhắc ôn câu sai (nếu rỗng thì hiện `DataFeedback` trạng thái hoàn thành tốt) và 4 thẻ dẫn sang `topology-editor.html`, `packet-sim.html`, `network-calc.html`, `protocol-flashcards.html`.

### 3.2. Kho Ghi Chú Cá Nhân & Chia Sẻ — `NotesHub`
- **Cần làm gì:** Tạo `pages/student/notes.html` (`routeId: 'notes'`) hỗ trợ CRUD ghi chú học tập, phân loại `private` / `public` và lấy đường dẫn chia sẻ.
- **Làm như thế nào:**
  - **Trong `NotesHub.logic.js`:** Quản lý trạng thái bộ lọc `{ visibilityTab: 'all' | 'private' | 'public', chapterFilter, searchKeyword }`, trạng thái ghi chú đang soạn/chỉnh sửa và hàm kiểm tra biểu mẫu (tiêu đề và nội dung không được để trống). Cung cấp các action `saveNote`, `archiveOrDeleteNote`, `toggleVisibility` gọi vào `store`.
  - **Trong `NotesHub.ui.js`:** Gắn `createTabs(...)` cho bộ lọc chế độ hiển thị, `createModal(...)` cho hộp thoại tạo/sửa ghi chú và `createConfirmDialog(...)` khi xác nhận xóa; nút sao chép liên kết công khai tạo URL tuyệt đối từ `resolveRouteUrl('shared-note', { noteId })` và chép vào clipboard.

### 3.3. Thẻ Ghi Nhớ Giao Thức & Số Cổng — `ProtocolFlashcards`
- **Cần làm gì:** Tạo `pages/student/protocol-flashcards.html` (`routeId: 'protocol-flashcards'`) giúp học thuộc bảng giao thức/cổng chuẩn và làm trắc nghiệm phản xạ nhanh.
- **Làm như thế nào:**
  - **Trong `ProtocolFlashcards.logic.js`:** Nạp `PROTOCOL_DECK` từ `src/constants/protocolDeck.js`; quản lý 2 chế độ (`mode: 'flashcard' | 'quiz'`), bộ lọc tầng mạng, chỉ số thẻ hiện tại, tập thẻ đã đánh dấu "Đã nhớ" / "Cần ôn lại" (lưu tiến độ cá nhân), và bộ sinh câu hỏi trắc nghiệm 4 đáp án kèm tính điểm chuỗi đúng (streak).
  - **Trong `ProtocolFlashcards.ui.js`:** Gắn `createTabs(...)` chuyển đổi giữa chế độ Học thẻ và Đố nhanh; ở chế độ Học thẻ quản lý biến GUI `isCardFlipped` (bật/tắt class `.is-flipped` khi click thẻ hoặc bấm phím `Space`, chuyển thẻ bằng `ArrowLeft`/`ArrowRight` khi không đứng trong ô `<input>`).

### 3.4. Bài Tập & Máy Tính Chia Mạng Con IPv4 — `NetworkCalculation`
- **Cần làm gì:** Tạo `pages/student/network-calc.html` (`routeId: 'network-calc'`) gồm máy tính phân tích Subnet/CIDR trực quan đến từng bit và bộ bài tập thực hành có giải thích từng bước.
- **Làm như thế nào:**
  - **Trong `NetworkCalculation.logic.js`:**
    - Chế độ Công cụ tính: kiểm tra định dạng IPv4 & prefix `/0`..`/32`, gọi các hàm trong `src/domain/subnetCalculator.js` để xuất bảng thông số (Network, Broadcast, Subnet Mask, Wildcard Mask, dải Host khả dụng, số lượng Host) và mảng 32 bit đã gán nhãn `'network' | 'subnet' | 'host'`.
    - Chế độ Bài tập: quản lý đề bài đang chọn, kiểm tra từng ô đáp án sinh viên nhập so với kết quả chuẩn từ `subnetCalculator.js`, sinh lời giải thích từng bước và lưu điểm/trạng thái nộp bài vào `store`.
  - **Trong `NetworkCalculation.ui.js`:** Dùng `createTabs(...)` tách 2 chế độ; vẽ dải 32 ô bit nhị phân `.mono` theo nhãn mà `viewModel` truyền xuống, hiển thị lỗi nhập liệu trên từng ô `.nw-input` và bảng đối chiếu lời giải sau khi nộp.

### 3.5. Giao Diện Học Bài & Nhiệm Vụ — `LearningInterface`
- **Cần làm gì:** Tạo `pages/student/learning.html` (`routeId: 'learning'`) hiển thị bài giảng theo chương, bảng nhiệm vụ và khung quan sát gói tin đi kèm bài học.
- **Làm như thế nào:**
  - **Trong `LearningInterface.logic.js`:** Đọc `query.chapterId` và `query.lessonId` (nếu thiếu thì tự chọn chương/bài đầu tiên chưa hoàn thành). Kiểm tra trạng thái kiểm duyệt của bài học (nếu bài đang bị Admin khóa `locked` thì trả trạng thái thông báo tạm khóa). Chuẩn bị trọn bộ dữ liệu `missionProps` và `inspectorProps` từ `store` cùng các action đánh dấu hoàn thành bài học, lưu ghi chú nhanh và chuyển bài kế tiếp.
  - **Trong `LearningInterface.ui.js`:** Dựng danh mục bài học bên cạnh nội dung bài giảng, dùng `createImageFigure(...)` cho hình minh họa trong bài, gắn `createMissionPanel(...)` và `createNetworkInspector(...)` bằng đúng Hợp đồng Adapter Nhóm 3 (truyền `props` và nối `guiEvents` về `actions` của `LearningInterface.logic.js`).

### 3.6. Phòng Mô Phỏng Dòng Chảy Gói Tin — `PacketSimulation`
- **Cần làm gì:** Tạo `pages/student/packet-sim.html` (`routeId: 'packet-sim'`) cho phép cấu hình thông số gói tin và điều khiển tiến/lùi từng bước qua mô hình OSI / TCP-IP.
- **Làm như thế nào:**
  - **Trong `PacketSimulation.logic.js`:** Sử dụng `isValidIpv4` (`src/domain/topologyValidator.js`) để kiểm tra IP nguồn/đích tùy chỉnh của sinh viên, kết hợp `src/domain/packetFlow.js` để tính chuỗi bước truyền tin, giảm `TTL` qua mỗi Router, phát hiện lỗi hết hạn `TTL` hoặc sai cổng đích, và kết xuất chi tiết đóng gói/mở gói ở bước hiện tại.
  - **Trong `PacketSimulation.ui.js`:** Gắn `createTabs(...)` chọn chế độ kịch bản mẫu hoặc tự cấu hình, vẽ đường đi gói tin giữa các trạm, bảng PDU từng tầng, điều khiển tốc độ chạy tự động (`setInterval` thuần trình diễn GUI) và các nút `Play/Pause/Prev/Next/Reset`.

### 3.7. Trình Thiết Kế Tô Pô Mạng — `TopologyEditor`
- **Cần làm gì:** Tạo `pages/student/topology-editor.html` (`routeId: 'topology-editor'`) cho phép kéo–thả thiết bị (`PC`, `Switch`, `Router`, `Hub`, `Server`), đi dây, cấu hình IPv4, kiểm tra lỗi mạng và quản lý bản lưu (`Nháp / Đã lưu / Lưu trữ`).
- **Làm như thế nào:**
  - **Trong `TopologyEditor.logic.js`:**
    - Quản lý danh sách sơ đồ đã lưu, bộ lọc trạng thái (`all | draft | saved | archived`), danh sách mẫu khởi tạo nhanh (`Star LAN`, `Router-Server`...), sơ đồ đang mở `workingGraph`, phần tử đang chọn (`selectedNodeId`, `selectedLinkId`), cờ `isDirty` và kết quả `validationResult`.
    - Khi nhận các action từ bảng vẽ, gọi trực tiếp các hàm thuần bất biến trong `src/domain/topologyGraph.js` (`addNode`, `moveNode`, `patchNode`, `addLink`, `removeNode`, `removeLink`) và gọi `validateTopology(workingGraph)` từ `src/domain/topologyValidator.js`.
  - **Trong `TopologyEditor.ui.js`:**
    - Tái sử dụng bố cục trực quan từ nguyên mẫu `User/topology-editor-vanilla/` và khởi tạo bảng vẽ qua `createTopologyBoard(boardContainer, initialBoardProps, guiCallbacks)` (Nhóm 3 Adapter).
    - Xử lý chế độ Tập trung (`Focus Mode` chỉ bật/tắt class CSS trên khung trang) và dùng `createConfirmDialog(...)` khi chuyển sơ đồ khác lúc đang có thay đổi chưa lưu (`isDirty === true`).

### 3.8. Đấu Trùm Cuối Chương — `BossBattle`
- **Cần làm gì:** Tạo `pages/student/boss-battle.html` (`routeId: 'boss-battle'`) tổ chức trận đấu trắc nghiệm tính giờ/máu cuối mỗi chương có áp dụng luật trộn lại câu từng sai.
- **Làm như thế nào:**
  - **Trong `BossBattle.logic.js`:** Đọc `query.chapterId` để nạp thông tin Boss và bộ câu hỏi của chương; khi bắt đầu hoặc tái đấu, ưu tiên đưa các câu sinh viên đang có trong `wrongAnswers` của chương đó lên danh sách ra đề. Tính toán trừ HP Boss khi chọn đúng, trừ HP Hero và ghi nhận vào `wrongAnswers` khi chọn sai; khi HP Boss về `0` thì cập nhật `bossProgress[chapterId].defeated = true` trong `store`.
  - **Trong `BossBattle.ui.js`:** Vẽ đấu trường Boss tự thích ứng Dark/Light theme, cập nhật biến `--progress-pct` trên thanh `.nw-boss-hp` và `.nw-hero-hp`, gắn sự kiện chọn phương án trả lời, chuyển câu tiếp theo và hiển thị bảng tổng kết chiến thắng / thử lại.

---

## 4. Cách Kiểm Chứng Hoàn Thành Phần 4

Gửi PR riêng cho Student. Dùng dữ liệu demo Student để mở trực tiếp các trang, thử chuyển đến `403` bằng vai trò khác và ghi kết quả `npm run build` vào PR.

1. Đặt vai trò là `guest` rồi mở trực tiếp `http://localhost:5173/pages/student/topology-editor.html` → phải bị chặn và chuyển ngay sang `pages/shared/403.html?from=topology-editor`.
2. Đăng nhập vai trò `student`, kiểm thử trọn vẹn vòng lặp nghiệp vụ trên cả 8 trang; kiểm tra riêng chế độ **Calm Mode** (`[data-calm="true"]`) tắt toàn bộ chuyển động trang trí trên `PacketSimulation`, `TopologyEditor`, `ProtocolFlashcards`, `BossBattle`.
3. Chạy kiểm tra ranh giới kiến trúc:
   ```powershell
   Select-String -Path (Get-ChildItem -Path src\features\student -Recurse -Filter *.logic.js).FullName -Pattern "\b(document|HTMLElement|querySelector|innerHTML|classList)\b"
   Select-String -Path (Get-ChildItem -Path src\features\student -Recurse -Filter *.ui.js).FullName -Pattern "(store/|services/api|domain/)"
   ```
   *(Cả 2 lệnh phải trả về 0 dòng vi phạm).*
