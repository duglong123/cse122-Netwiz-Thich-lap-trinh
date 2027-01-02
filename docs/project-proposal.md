# ĐỀ XUẤT DỰ ÁN (PROJECT PROPOSAL)
## BTL-23 – NetWiz – Hệ thống hỗ trợ giảng dạy và học tập môn Mạng máy tính

---

## 1. Thông tin chung đề tài

| Hạng mục | Nội dung |
|---|---|
| **Mã đề tài** | `BTL-23` |
| **Tên sản phẩm** | **NetWiz** – Hệ thống hỗ trợ giảng dạy và học tập môn Mạng máy tính |
| **Học phần** | Phát triển Ứng dụng Web cơ bản – **CSE122** |
| **Nhóm thực hiện** | 3 sinh viên: **Nông Tiến Dũng**, **Nguyễn Phương Đông**, **Khuất Quang Huy** |
| **Loại sản phẩm** | Sản phẩm Web Frontend (nguyên mẫu) nhiều trang, nhiều vai trò, CRUD, responsive, tương tác JavaScript; AI là tùy chọn nâng cao |
| **CSDL / Mock API** | `JSON Server` (`db.json`) kết hợp `localStorage` fallback (không dùng backend production ở giai đoạn CSE122) |
| **Nguyên tắc minh chứng** | Mỗi giao diện thực tế đã duyệt trong bảng kiểm kê màn hình = 1 video OBS giảng giải, chứng minh sinh viên hiểu và **làm lại được** |

---

## 2. Lĩnh vực & Tóm tắt sản phẩm

- **Lĩnh vực:** Giáo dục đại học / Khoa học Máy tính – Giảng dạy và học tập môn **Mạng máy tính** (kiến trúc phân tầng OSI/TCP/IP, giao thức, địa chỉ IP/subnet, sơ đồ tô pô, định tuyến, luồng gói tin).
- **Tóm tắt sản phẩm (`BTL-23`):** NetWiz giúp **giảng viên** dựng học liệu trực quan (bài giảng phân tầng, bộ bài tập cổng/giao thức, sơ đồ tô pô mẫu) và giúp **sinh viên** hiểu sâu qua vẽ sơ đồ tô pô mạng, mô phỏng luồng gói tin khi truyền dữ liệu qua các lớp, và bài tập tính toán (subnet, cổng, địa chỉ IP).
- **Mở rộng thực tế trong mã nguồn hiện tại (`src/`):** Nguyên mẫu Frontend hiện có ([`src/`](../src/)) tích hợp thêm hướng **Gamification (Project: Superhero)** với nhân vật `Aegis-01`, `NetworkInspector` (xem từng bước và lớp gói tin) và `BossBattle` kèm lời giải thích đáp án.

---

## 3. Ngữ cảnh & Phát biểu vấn đề

Mạng máy tính có nhiều khái niệm "ẩn" khiến người học khó hình dung mối quan hệ giữa các tầng và dễ học vẹt:

- **P1.** Sinh viên khó hình dung **gói tin truyền như thế nào** qua các lớp khi dữ liệu chuyển từ máy này sang máy khác.
- **P2.** Việc **vẽ và đọc sơ đồ tô pô mạng** (hub, switch, router, mạng LAN/WAN) còn khó, thiếu công cụ tương tác để thử sửa lỗi kết nối.
- **P3.** Sinh viên hay nhầm **số cổng, giao thức, dải địa chỉ IP**, thiếu nơi tự luyện tính subnet và trắc nghiệm nhanh.
- **P4.** Giảng viên khó giao và chấm bài tập mô tả luồng gói tin / thiết kế tô pô một cách nhất quán.

---

## 4. Mục tiêu dự án (`O1`–`O7`)

- **O1.** Biến bài toán dạy–học Mạng máy tính thành một sản phẩm Frontend có hành trình người dùng rõ ràng.
- **O2.** Thiết kế đầy đủ giao diện cho từng vai trò với tối thiểu 3 màn hình/vai trò (ưu tiên độ đầy đủ nghiệp vụ hơn số lượng giao diện).
- **O3.** Thể hiện CRUD và trạng thái nghiệp vụ phù hợp: chương, bài giảng, bài tập, đề, nộp bài, chấm điểm, tiến độ.
- **O4.** Dùng JavaScript/DOM để vẽ **sơ đồ tô pô mạng (SVG/Canvas)** và mô phỏng **luồng gói tin** với điều khiển tiến/lùi.
- **O5.** Xây dựng dữ liệu qua Mock API (`JSON Server` + `db.json` + `localStorage` fallback).
- **O6.** Thiết kế 3 ý tưởng AI mô phỏng ở Frontend (mô tả luồng gói tin, đề xuất tô pô, giải thích giao thức) — **tùy chọn, không bắt buộc**.
- **O7.** Tổ chức làm việc nhóm bằng Trello/Jira/Notion và Git/GitHub theo nhánh + Pull Request.

---

## 5. Đối tượng sử dụng và hành trình đề xuất

> **Chênh lệch với mục tiêu O2.** [Bản MPA hiện hành](./screen-list.md) có 2 trang Admin, dưới mục tiêu tối thiểu 3 trang mỗi vai trò. Admin hiện xem Dashboard và kiểm duyệt bài học. Quản lý tài khoản, cấu hình thiết bị và chương trình bên dưới thuộc đề xuất ban đầu. Nhóm cần xác nhận lại phạm vi khi duyệt đề.

| Vai trò | Trách nhiệm chính |
|---|---|
| **Khách (Guest)** | Xem giới thiệu khóa học, xem mô phỏng luồng gói tin mẫu, đọc ghi chú công khai / góp ý chủ đề cần bổ sung. |
| **Sinh viên (Student)** | Học bài giảng phân tầng, vẽ tô pô, xem mô phỏng gói tin, làm bài tập tính toán/thử thách Boss, xem điểm & tiến độ, (tùy chọn) hỏi AI. |
| **Giảng viên (Lecturer)** | Dựng bài giảng và học liệu, xây tô pô mẫu, tạo bài tập subnet/giao thức, chấm bài & phản hồi, theo dõi phân tích lớp. |
| **Quản trị viên (Admin)** | Quản lý tài khoản, chương trình học, thiết bị mạng mẫu, cấu hình hệ thống, kiểm duyệt nội dung & báo cáo. |

**Hành trình người dùng tổng quát:**

```text
Khám phá / Đăng nhập
  ↓
Thực hiện nghiệp vụ chính theo vai trò (vẽ tô pô, mô phỏng gói tin, làm bài, soạn học liệu)
  ↓
Xem trạng thái / dữ liệu / phản hồi
  ↓
(Tùy chọn) AI hỗ trợ phân tích, gợi ý hoặc tạo nội dung
  ↓
Người dùng Chấp nhận / Sửa / Từ chối / Lưu
  ↓
Vai trò vận hành duyệt / chấm / xử lý
  ↓
Bảng điều khiển / báo cáo / hoàn tất
```

---

## 6. Kỹ năng truyền đạt kiến thức trực quan (Điểm nhấn sáng tạo)

Theo mục 11 của đề xuất gốc BTL-23, sản phẩm tập trung vào tối thiểu 3 cách truyền đạt kiến thức trực quan gắn với môn Mạng máy tính:

| Phương pháp trực quan | Mô tả theo `BTL-23` | Trạng thái hiện tại trong `src/` |
|---|---|---|
| **1. Mô phỏng luồng gói tin từng bước** | Diễn hoạt gói dữ liệu qua Application → Transport → Network → Data Link trên máy gửi, qua router và mở gói ở máy nhận, có điều khiển tiến/lùi. | `IMPLEMENTED` qua [`PacketSimulation.logic.js`](../src/features/student/pages/PacketSimulation/PacketSimulation.logic.js), [`PacketPreview.logic.js`](../src/features/guest/pages/PacketPreview/PacketPreview.logic.js) và [`NetworkInspector.ui.js`](../src/features/student/components/NetworkInspector/NetworkInspector.ui.js). |
| **2. Sơ đồ tô pô kéo–thả tương tác (SVG/Canvas)** | Kéo PC, switch, router lên canvas, nối dây, chọn giao thức và gợi ý lỗi (chưa cấu hình IP, mất liên kết). | `IMPLEMENTED` qua [`TopologyEditor.logic.js`](../src/features/student/pages/TopologyEditor/TopologyEditor.logic.js), [`LecturerTopologyBuilder.logic.js`](../src/features/lecturer/pages/LecturerTopologyBuilder/LecturerTopologyBuilder.logic.js) và [`TopologyBoard.ui.js`](../src/components/ui/TopologyBoard/TopologyBoard.ui.js) *(lưu tạm `localStorage`)*. |
| **3. Bảng tính subnet tương tác + giải thích bit** | Nhập IP/subnet mask để tính network, broadcast, số host hợp lệ và minh họa nhị phân. | `IMPLEMENTED` qua [`NetworkCalculation.logic.js`](../src/features/student/pages/NetworkCalculation/NetworkCalculation.logic.js) và [`subnetCalculator.js`](../src/domain/subnetCalculator.js) *(lưu tạm `localStorage`)*. |
| **4. Thẻ flashcard & trắc nghiệm nhanh cổng/giao thức** | Flashcard số cổng (HTTP 80, HTTPS 443, FTP 21, DNS 53...) kèm đố nhanh. | `IMPLEMENTED` qua [`ProtocolFlashcards.logic.js`](../src/features/student/pages/ProtocolFlashcards/ProtocolFlashcards.logic.js) và [`protocolDeck.js`](../src/constants/protocolDeck.js) *(lưu tạm `localStorage`)*. |

---

## 7. Mô hình dữ liệu & Ma trận thực thể CRUD

### 7.1. Ma trận thực thể đề xuất (`BTL-23`)

| Thực thể | C (Tạo) | R (Đọc) | U (Sửa) | D (Xóa/Lưu trữ) | Ghi chú nghiệp vụ |
|---|---|---|---|---|---|
| `users` | ✓ | ✓ | ✓ | ✓ / Vô hiệu hóa | Tài khoản SV / GV / Admin |
| `courses` | ✓ | ✓ | ✓ | ✓ / Đóng | Khóa học Mạng máy tính |
| `chapters` | ✓ | ✓ | ✓ | ✓ / Lưu trữ | Chương: phân tầng, giao thức, định tuyến, tô pô |
| `lessons` | ✓ | ✓ | ✓ | ✓ / Lưu trữ | Bài giảng trực quan từng chương |
| `topologies` | ✓ | ✓ | ✓ | ✓ / Lưu trữ | Sơ đồ tô pô: thiết bị + đường nối |
| `devices` | ✓ | ✓ | ✓ | ✓ / Vô hiệu hóa | Thiết bị chuẩn: PC, Switch, Router, Hub |
| `protocols` | ✓ | ✓ | ✓ | ✓ / Lưu trữ | Số cổng / giao thức, dữ liệu Flashcard |
| `exercises` | ✓ | ✓ | ✓ | ✓ / Vô hiệu hóa | Bài tập subnet / cổng / giao thức kèm đáp án |
| `submissions` | ✓ | ✓ | ✓ | ✓ / Lưu trữ | Bài nộp, trạng thái Đang chờ / Đạt / Chưa đạt |
| `aiTutorLogs` | ✓ | ✓ | ✓ | ✓ / Xóa | Nhật ký hỏi AI (tùy chọn nâng cao) |

### 7.2. Đối chiếu với `db.json` hiện đang chạy

[Mock API](./technical-knowledge/mock-api.md) đọc 12 tài nguyên khi khởi tạo. [db.json](../db.json) còn có `devices`. Chương và bài nằm trong `courses`. Câu hỏi của giảng viên dùng `questions`. Mẫu tô pô và điểm chấm được lưu trong state của trình duyệt. Các bảng CRUD đề xuất ở mục 7.1 chưa tương ứng một đối một với API. Bài làm Lab của sinh viên chưa tự chuyển sang danh sách chấm bài.

---

## 8. Ý tưởng AI tùy chọn nâng cao (`OPTIONAL / PLANNED`)

Phần AI **không bắt buộc**, chỉ mở rộng sau khi hoàn thành phần cốt lõi:

- **AI-1 – AI Packet Flow Narrator:** Nhập tình huống truyền dữ liệu bằng lời → sinh diễn giải luồng gói tin qua từng lớp kèm giao thức tham gia.
- **AI-2 – AI Topology Advisor:** Nhập số lượng PC/nhu cầu chia mạng → đề xuất sơ đồ tô pô ban đầu (JSON giả lập / rule-based JS).
- **AI-3 – AI Subnet Solver:** Nhập yêu cầu chia mạng → gợi ý subnet mask/phân vùng kèm giải thích từng bước nhị phân.
- **Luồng trải nghiệm chuẩn (nếu triển khai):** `Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save`, kèm đầy đủ trạng thái khi AI lỗi/không chắc chắn để chuyển sang thao tác thủ công.

---

## 9. Phạm vi sản phẩm tối thiểu (MVP)

- **BẮT BUỘC PHẢI CÓ:**
  - Đủ 4 vai trò và toàn bộ màn hình theo bảng kiểm kê tại [`docs/screen-list.md`](./screen-list.md).
  - Điều hướng xuyên suốt, Responsive, CRUD có ý nghĩa, tìm kiếm/lọc và validation biểu mẫu.
  - Dữ liệu Mock API (`db.json` + JSON Server).
  - **Sơ đồ tô pô kéo–thả (SVG/Canvas)** và **mô phỏng luồng gói tin** kèm tối thiểu **3 cách truyền đạt kiến thức trực quan**.
  - Minh chứng Trello/Jira/Notion + Git (branch/PR) + **video OBS giảng giải cho từng màn hình** + khả năng "làm lại được" khi bảo vệ.
- **NÊN CÓ:** Biểu đồ/dashboard, thông báo nổi, trạng thái rỗng/tải/lỗi, design tokens tái sử dụng, chế độ sáng/tối (Light/Dark + Calm Mode hiện đã có).
- **CÓ THÌ TỐT:** 3 ý tưởng AI nâng cao, hoạt ảnh vi mô, cá nhân hóa lộ trình.

---

## 10. Công nghệ, Quy trình & Tiêu chí duyệt đề

- **Công nghệ hiện hành** gồm HTML5, CSS3, JavaScript ES Modules, Vite và JSON Server. Xem [chi tiết](./technical-knowledge/tech-stack.md).
- **Công cụ phối hợp:** GitHub (`main` / `dev` / `feature/...`), Trello/Jira/Notion, Figma/Canva, OBS Studio.
- **Chuỗi kiểm tra duyệt đề (Mục 23):**
  `Ngữ cảnh → Vấn đề → Mục tiêu → Vai trò → Màn hình → Bản mô phỏng → Công việc → Nhánh → Commit → PR → Video OBS giảng giải → Làm lại được → Sản phẩm`.
- **Thang điểm gợi ý (Mục 24):**
  - Tính đầy đủ nghiệp vụ + chất lượng frontend: **30%**
  - Cách truyền đạt kiến thức trực quan: **25%**
  - Video OBS giảng giải + khả năng làm lại khi bảo vệ: **30%**
  - Git/GitHub + Trello + AI usage disclosure: **15%**

---

## 11. Tài liệu liên quan

- [`docs/screen-list.md`](./screen-list.md) — Bảng kiểm kê màn hình chi tiết, trạng thái bắt buộc và Definition of Done.
- [`docs/team-assignment.md`](./team-assignment.md) — Phân công nhóm 3 sinh viên (Nông Tiến Dũng, Nguyễn Phương Đông, Khuất Quang Huy), quy trình Git và chuẩn video OBS.
- [`docs/requirements/project-overview.md`](./requirements/project-overview.md) — Tổng quan sản phẩm MPA hiện hành.
- [`PROJECT_PROGRESS.md`](../PROJECT_PROGRESS.md) — Nhật ký tiến trình và các mốc đã hoàn thành.
