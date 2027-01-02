# Tài liệu Mock API (`db.json` & JSON Server)

Dự án **NetWiz** sử dụng **JSON Server** (`1.0.0-beta.15`) chạy từ file [`db.json`](../../db.json) ở thư mục gốc làm nguồn dữ liệu REST Mock API tập trung cho Frontend.

---

## 1. Kiến trúc Giao tiếp (`src/services/api/`)

- [`apiConfig.js`](../../src/services/api/apiConfig.js): Đọc `VITE_API_BASE_URL` (mặc định `http://localhost:3000`), cấu hình timeout `5000ms` và bảng hằng số `API_ENDPOINTS`.
- [`apiClient.js`](../../src/services/api/apiClient.js): Bọc `fetch` với `AbortController`, kiểm tra `response.ok`, parse JSON an toàn (ném `ApiError` khi invalid JSON, HTTP error hoặc timeout).
- **Domain Services:**
  - [`courseService.js`](../../src/services/api/courseService.js): `courses`, `questions`
  - [`userService.js`](../../src/services/api/userService.js): `users`, `hero`, `inventoryCatalog`, `classrooms`, `wrongAnswers`, `studentHistory`, `meta`
  - [`noteService.js`](../../src/services/api/noteService.js): `notes`
  - [`governanceService.js`](../../src/services/api/governanceService.js): `proposals`, `moderationLogs`
- [`index.js`](../../src/services/api/index.js): Export tập trung và cung cấp `fetchBootstrapData()` tải đồng bộ toàn bộ state qua `Promise.all`.

---

## 2. Dữ liệu nạp và phạm vi ghi

[fetchBootstrapData](../../src/services/api/index.js) đọc song song 12 tài nguyên bằng GET. Trang quản lý thiết bị của Admin tải riêng ba danh mục qua [deviceService](../../src/services/api/deviceService.js) khi mở từng tab.

| Tài nguyên | Dữ liệu | Thao tác ghi từ ứng dụng |
|---|---|---|
| `/devices` | Mẫu thiết bị và trạng thái | POST tạo, PATCH sửa hoặc đổi trạng thái, DELETE sau khi vô hiệu hóa và xác nhận tên |
| `/protocols`, `/topologies` | Giao thức và sơ đồ mạng | POST tạo, PATCH sửa, DELETE khi xác nhận đúng tên |
| `/users`, `/hero`, `/inventoryCatalog` | Tài khoản mẫu, Hero và vật phẩm | Đăng ký demo và tiến độ Hero lưu trong trình duyệt |
| `/courses` | Khóa học, chương, bài, nhiệm vụ và Boss | Store có POST tạo khóa. Trang học liệu sửa bài, thứ tự và cấu hình Boss trong state cục bộ |
| `/questions` | Ngân hàng câu hỏi | POST khi thêm, PUT khi sửa. Store cũng có DELETE. Màn hình biên soạn hỗ trợ vô hiệu hóa và lưu trữ |
| `/notes` | Ghi chú cá nhân | POST nhận lại ID của server. PATCH và DELETE dùng ID của ghi chú |
| `/classrooms` | Lớp và danh sách sinh viên | POST khi tạo. Sửa lớp, ghi danh và lưu trữ cập nhật cục bộ |
| `/proposals` | Đề xuất và phiếu | Tạo và biểu quyết trong state cục bộ |
| `/moderationLogs` | Nhật ký kiểm duyệt | POST kèm trạng thái `moderation`. Khi khởi tạo từ API, áp dụng bản ghi trạng thái cuối cho từng bài |
| `/wrongAnswers`, `/studentHistory`, `/meta` | Câu sai, lịch sử, tiến độ | Thay đổi khi học và đánh Boss được lưu cục bộ |

Các hàm có sẵn ở tầng service có thể nhiều hơn những hàm trang đang gọi. Xem [appStore.js](../../src/store/appStore.js) và [logic kiểm duyệt](../../src/features/admin/pages/ContentModeration/ContentModeration.logic.js).

## 3. Vòng đời dữ liệu

1. Trang bắt đầu với state đã lưu hoặc [dữ liệu mẫu](../../src/data/mockData.js). `bootPage` gọi `syncFromApi()` ở nền.
2. Chỉ dùng kết quả API để khởi tạo khi chưa có khóa state và state chưa bị thay đổi trong lúc chờ. Store giữ vai trò và ID người dùng hiện tại. Trạng thái `connected` xác nhận kết nối, không bảo đảm hai bản dữ liệu giống nhau.
3. Khi tải thất bại, trạng thái là `offline`. Người dùng có thể thử kết nối lại ở footer. `persistRemote` chỉ gửi yêu cầu lúc `connected`. Hiện chưa có hàng đợi phát lại thao tác ngoại tuyến.
4. Tải lại trên cùng trình duyệt có thể chỉ đọc bản lưu cục bộ. Để xác nhận ghi từ xa, đối chiếu tài nguyên API hoặc bản sao `db.json` dùng để kiểm thử.

Xem [danh sách khóa localStorage](./architecture.md) cho tài khoản, góp ý, các Lab và dữ liệu giảng viên.

## 4. Cách chạy Mock API

Terminal 1 (Mock API):
```powershell
npm.cmd run mock-api
```

Terminal 2 (Frontend Vite):
```powershell
npm.cmd run dev
```
