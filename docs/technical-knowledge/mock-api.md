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

## 2. Danh sách Endpoints (`http://localhost:3000`)

| Endpoint | Kiểu dữ liệu | Hỗ trợ HTTP Methods | Mô tả |
|---|---|---|---|
| `/users` | Array (`UserAccount[]`) | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | 5 tài khoản demo (Student, 3 Lecturers, Admin). |
| `/hero` | Object (`HeroProfile`) | `GET`, `PUT`, `PATCH` | Hồ sơ Hero duy nhất `Aegis-01`. |
| `/courses` | Array (`Course[]`) | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | 3 khóa học kèm `chapters`, `lessons`, `mission`, `boss`. |
| `/questions` | Array (`Question[]`) | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | Ngân hàng 32 câu hỏi tách rời bài học. |
| `/inventoryCatalog` | Array (`InventoryItem[]`) | `GET` | Danh mục 7 vật phẩm thưởng/chiến đấu. |
| `/notes` | Array (`Note[]`) | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | 5 ghi chú mẫu (`private` / `public`). |
| `/classrooms` | Array (`Classroom[]`) | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | Lớp `NW-2026-K22` và danh sách `StudentMetric`. |
| `/proposals` | Array (`ChangeProposal[]`) | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | Đề xuất chỉnh sửa khóa học dùng chung. |
| `/moderationLogs` | Array (`ModerationLogEntry[]`) | `GET`, `POST` | Lịch sử cảnh báo/khóa/mở khóa của Admin. |
| `/wrongAnswers` | Array (`WrongAnswerRecord[]`) | `GET`, `POST`, `PUT`, `PATCH` | Câu trả lời sai cần ôn tập của sinh viên. |
| `/studentHistory` | Array (`LearningHistoryItem[]`) | `GET`, `POST` | Nhật ký học tập gần đây. |
| `/meta` | Object (`MetaStatePayload`) | `GET`, `PUT`, `PATCH` | Vai trò hiện tại, bài đang học, tiến độ bài/nhiệm vụ/Boss. |

---

## 3. Cơ chế Online / Offline & Fallback

- Khi `AppProvider` mount, gọi `fetchBootstrapData()`:
  - **Nếu JSON Server đang chạy:** State nạp từ `db.json` và `apiStatus` chuyển sang `'connected'` (hiển thị `API: JSON Server` ở footer). Các thao tác ghi (`createNote`, `updateNote`, `deleteNote`, `createClassroom`, `createCourse`, `upsertQuestion`, `deleteQuestion`, log kiểm duyệt) được đồng bộ xuống `db.json`.
  - **Nếu JSON Server chưa bật:** State giữ nguyên dữ liệu từ `localStorage` / `src/data/mockData.js` và `apiStatus` là `'offline'` (`API: Offline (Local)`), đảm bảo ứng dụng không bị crash. Nhấp vào pill ở footer để thử đồng bộ lại (`syncFromApi()`).

---

## 4. Cách chạy Mock API

Terminal 1 (Mock API):
```powershell
npm.cmd run mock-api
```

Terminal 2 (Frontend Vite):
```powershell
npm.cmd run dev
```
