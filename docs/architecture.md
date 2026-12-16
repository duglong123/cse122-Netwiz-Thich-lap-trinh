# Kiến trúc Dự án NetWiz (Target Architecture)

> **Trạng thái:** `TARGET / PLANNED` — Tài liệu này tổng hợp kiến trúc mục tiêu từ [`User/architecture.md`](../User/architecture.md). Để xem kiến trúc mã nguồn hiện đang chạy tại root, tham khảo [`docs/technical-knowledge/architecture.md`](./technical-knowledge/architecture.md) và [`docs/project-structure.md`](./project-structure.md).

---

## 1. Mục đích

- Giúp việc phát triển và bảo trì dễ dàng nhất có thể: các phần dùng lặp lại chỉ cần sửa tại một nơi duy nhất, đồng thời chia nhỏ theo trách nhiệm để quản lý và tìm kiếm nhanh.

---

## 2. Stack & Ngôn ngữ

- Chuyển toàn bộ mã nguồn sang **JavaScript thuần** (`.js` / `.jsx`) trên nền **React 18** + **Vite 6**
- Thư viện bổ sung dự kiến (cài có chọn lọc khi triển khai tính năng tương ứng):
  - `@dnd-kit/react`: kéo–thả Topology và bài tập sắp xếp.
  - `react-dropzone`: tải/import tệp dữ liệu hoặc hình ảnh.
  - `Motion for React`: hoạt ảnh giao diện, bắt buộc đồng bộ với `[data-calm="true"]` thông qua `MotionConfig`.

---

## 3. Kiến trúc Style

- Sử dụng **100% CSS thuần** kết hợp **CSS Modules** (loại bỏ phụ thuộc Tailwind CSS).
- Các thông số layout lặp lại (kích thước container, khoảng cách chuẩn, breakpoint) có thể tách thành biến CSS; các mẫu bố cục dùng lại đặt trong file layout dùng chung.
- **Nguyên tắc ranh giới Component vs Layout:** Component chỉ tự quản lý `padding` và hình dáng bên trong, **không** tự đặt `margin` bên ngoài; khoảng cách giữa các khối do Layout cha quyết định bằng `gap`.

---

## 4. Kiến trúc Component & Feature

- **Tách biệt 2 lớp giao diện:**
  - `components/ui`: Presentational UI thuần trình bày, không import `store` hay `services`.
  - `features/*/pages`: Page Container kết nối state, gọi xử lý nghiệp vụ và ghép layout hoàn chỉnh.
- **Quy tắc phụ thuộc một chiều:** Các feature theo vai trò (`guest`, `student`, `lecturer`, `admin`) không import chéo lẫn nhau; thành phần dùng chung được đưa ra `components/`, `hooks/` hoặc `utils/`.
- **Chuẩn hóa 9 trạng thái UI bắt buộc (`BTL-23`):** Bao phủ `Đang tải`, `Rỗng`, `Thành công`, `Lỗi`, `Vô hiệu hóa`, `Đang chờ`, `Bị từ chối`, `Hoàn thành`, `Đã hủy / Lưu trữ` thông qua `DataFeedback` và `StatusBadge`.

---

## 5. Kiến trúc Logic

Chia phần logic thành 4 nhóm rõ ràng theo tính chất sử dụng:

- **Consts:** Lưu các hằng số bất biến dùng chung cho toàn dự án (cấu hình vai trò, bảng cổng/giao thức chuẩn, cấu hình Inspector).
- **Types:** Lưu định nghĩa cấu trúc dữ liệu của dự án (khi dùng JavaScript thuần, sử dụng JSDoc `@typedef` để giữ gợi ý kiểu và kiểm tra logic rõ ràng).
- **Hooks:** Lưu các React Hook dùng chung cho nhiều thành phần (`useTheme`, `useCalmMode`, `useDebounce`, `useToast`, ...).
- **Utils / Domain:** Bổ sung cho các hàm logic thuần không phải React Hook (tính toán subnet IPv4, lọc câu hỏi khi tái đấu Boss, kiểm tra đồng thuận 100%, băm mật khẩu, định dạng ngày giờ).

---

## 6. Kiến trúc Routing & Điều hướng

- Sử dụng `react-router-dom` với **`HashRouter`** cho giai đoạn hiện tại để hỗ trợ nút Back/Forward của trình duyệt và chạy ổn định khi deploy tĩnh trên GitHub Pages; có thể nâng cấp sang URL router (`BrowserRouter`) ở giai đoạn sau.
- Tổ chức theo **4 nhánh trang chính** (`Admin`, `Lecturer`, `Student`, `Guest`) và các trang con bên trong từng vai trò.
- Bọc `RoleGuard` theo ma trận quyền cho từng nhóm route, đồng thời chuẩn bị màn hình `403` (không đủ quyền) và `404` (không tìm thấy).

---

## 7. Kiến trúc State & Lưu trữ cục bộ

- **Tách rõ Global State và Local State:**
  - **Global State:** Dữ liệu dùng chung nhiều màn hình (tài khoản/vai trò, khóa học, câu hỏi, ghi chú, lớp học, đề xuất, tiến độ Boss, `theme`, `calmMode`, thông báo `toast`).
  - **Local State:** Trạng thái tìm kiếm, bộ lọc, dữ liệu đang nhập trên form và trạng thái đóng/mở modal cục bộ của từng trang.
- **Lưu trữ `localStorage`:** Dùng cho `theme`, `calmMode`, phiên đăng nhập demo và bộ nhớ đệm offline; có đánh trường `schemaVersion` để tự động tương thích hoặc làm mới khi thay đổi cấu trúc dữ liệu.

---

## 8. Kiến trúc Dữ liệu & API

- Giao tiếp REST thông qua tầng `services/api/` với `apiClient` tập trung (xử lý timeout, HTTP error, parse JSON an toàn), tách riêng các domain service (`courseService`, `userService`, `noteService`, `governanceService`, `topologyService`).
- Dữ liệu Mock API tập trung tại [`db.json`](../db.json) (chạy bằng `json-server`), hỗ trợ đồng bộ `id` trả về từ server khi `POST` và tự động fallback về `localStorage` / seed mặc định khi chạy offline hoặc deploy tĩnh.

---

## 9. Kiến trúc Bảo mật & Phân quyền

- **Tài khoản & mật khẩu:** Bổ sung xác thực tài khoản và mật khẩu lưu dưới dạng mã băm (`hash` bằng Web Crypto `SHA-256` + salt ở Frontend + `db.json` phục vụ mô phỏng học thuật, không thay thế xác thực Backend thật).
- **Phân cấp & Ma trận quyền (RBAC):**
  - Phân mức độ vai trò từ lớn đến bé (`Admin → Lecturer → Student → Guest`): vai trò nhỏ hơn không truy cập được màn hình của vai trò lớn hơn.
  - Kết hợp ma trận phân quyền RBAC theo chức năng để giữ đúng 2 ràng buộc nghiệp vụ của NetWiz:
    1. **Admin** chỉ xem học liệu ở chế độ đọc (không tự thêm/sửa kiến thức của Lecturer).
    2. **Ghi chú `private`** của Student ẩn hoàn toàn với Lecturer và Admin.

---

## 10. Kiến trúc Tính năng đặc thù (`BTL-23`)

- **Packet Flow Simulation:** Nâng cấp `NetworkInspector` thành engine mô phỏng luồng gói tin từng bước (`stepIndex`, `Play / Pause / Next / Prev`), dùng chung dữ liệu cho cả Guest Preview và Student Learning.
- **Topology Editor:** Vẽ sơ đồ mạng tương tác kết hợp SVG/Canvas và thao tác kéo–thả thiết bị (`PC`, `Switch`, `Router`, `Hub`), nối dây và kiểm tra lỗi kết nối.
- **Subnet Calculator & Protocol Flashcards:** Công cụ tính địa chỉ network/broadcast/host kèm minh họa bit và bộ thẻ ghi nhớ số cổng/giao thức.
