# Kiến trúc Hệ thống (Architecture)

Tài liệu này mô tả **kiến trúc thực tế** của dự án **NetWiz** sau khi chuẩn hóa Application Root về thư mục gốc (`PROJECT_ROOT`).

---

## 1. Tổng quan thực tế (`CONFIRMED`)

- **Application Root duy nhất tại gốc:** `package.json`, `vite.config.js`, `index.html`, `db.json`, `public/`, `src/`.
- **Bộ CSS tham chiếu độc lập:** [`Design/Style/`](../../Design/Style/README.md) (`tokens.css`, `cyber-academy.css`).
- **Phạm vi hiện tại (CSE122 Frontend Prototype):** Frontend React + Pure JavaScript (`.js`/`.jsx` + JSDoc `@typedef`) + Pure CSS / CSS Modules + Vite giao tiếp với **Mock API (JSON Server + `db.json`)** qua tầng `src/services/api/`, có cơ chế fallback `localStorage` khi chạy offline. Backend Node.js thật, PostgreSQL, Production Auth và AI API thật **chưa triển khai (`NOT IMPLEMENTED / PLANNED`)**.

---

## 2. Chi tiết từng lớp kiến trúc

| Thành phần | Trạng thái | Mô tả thực tế đã xác minh |
|---|---|---|
| **App Entry & Router** | `IMPLEMENTED` | `index.html` → `src/app/main.jsx` → `src/app/App.jsx` (`AppProvider` → `AcademyShell` → `PageRouter` **28 `RoutePage`** + RBAC `403`/`404` + `ToastContainer`). |
| **UI & Layout** | `IMPLEMENTED` | `src/components/layout/AcademyShell/` (thanh điều hướng theo nhóm tối đa 5 mục cấp 1 desktop) & **13 thư mục primitive** trong `src/components/ui/<Name>/` (`<Name>.jsx` + `.module.css`). |
| **Styling System** | `IMPLEMENTED` | 100% Pure CSS + CSS Modules: `src/styles/{tokens,base,typography,animations,layout,index}.css` (12-color palette, zero Tailwind) + `<PageName>.layout.css`. |
| **Features (4 vai trò)** | `IMPLEMENTED` | `src/features/{guest,student,lecturer,admin}/{pages,components}/` (`.jsx` + `*.layout.css` / `*.module.css`). |
| **Services / Mock API Client** | `IMPLEMENTED` | `src/services/api/` (`apiConfig.js`, `apiClient.js`, `courseService.js`, `userService.js`, `noteService.js`, `governanceService.js`, `index.js`). |
| **Mock Database** | `IMPLEMENTED` | `db.json` ở thư mục gốc, chạy bởi `json-server` (`npm.cmd run mock-api`, cổng `3000`). |
| **State Management** | `IMPLEMENTED` | `src/store/AppContext.jsx` (`useApp()`) nạp dữ liệu từ JSON Server khi online (`apiStatus = 'connected'`), đồng bộ thao tác CRUD và fallback `localStorage` khi offline. |
| **Routing & RBAC** | `IMPLEMENTED` | React state `page: RoutePage` + đồng bộ hai chiều `window.location.hash` (`#/<route>`, `#/shared-note/:noteId`; tự bỏ qua khi đang mở `Design/page-preview`), kiểm soát quyền `PUBLIC`/`STUDENT`/`LECTURER`/`ADMIN` → `ForbiddenPage (403)` / `NotFoundPage (404)`. |
| **Backend / Database / Real Auth** | `NOT IMPLEMENTED` / `PLANNED` | Chưa có Node.js server, PostgreSQL, JWT/OAuth hay RBAC phía server. |

---

## 3. Sơ đồ Kiến trúc Hiện tại

```mermaid
flowchart TD
    Browser["Người dùng (Trình duyệt)"] --> Entry["index.html → src/app/main.jsx"]
    Entry --> App["src/app/App.jsx (AppProvider)"]

    subgraph FRONTEND["IMPLEMENTED: Frontend SPA (src/)"]
        App --> Shell["components/layout/AcademyShell/AcademyShell.jsx"]
        Shell --> Router["app/router/PageRouter.jsx (28 Views + RBAC 403/404)"]
        Router --> Features["features/{guest,student,lecturer,admin}/"]
        UI["components/ui/ (13 Primitives)"] -.-> Shell
        UI -.-> Features
        App --> Store["store/AppContext.jsx"]
        Store --> LocalStorage[("Browser localStorage (Fallback)")]
        Seed["data/mockData.js + constants/* + domain/*"] --> Store
        Store --> ApiLayer["services/api/ (apiClient + Domain Services)"]
    end

    subgraph MOCKAPI["IMPLEMENTED: Local Mock API"]
        ApiLayer -- "HTTP REST (http://localhost:3000)" --> JsonServer["JSON Server (npm run mock-api)"]
        JsonServer --> DbJson[("db.json")]
    end

    subgraph PLANNED["PLANNED / NOT IMPLEMENTED"]
        ProdAPI["Production Backend & PostgreSQL & Real Auth"]
    end

    ApiLayer -. "Thay thế ở giai đoạn sau" .-> ProdAPI
```

---

## 4. Khóa `localStorage` (`CONFIRMED`)

| Key | Mục đích | Giá trị |
|---|---|---|
| `netwiz_superhero_demo_v3_state` | Lưu `PersistedDemoState` làm bộ nhớ đệm / offline fallback | JSON |
| `netwiz_v3_theme` | Lưu lựa chọn giao diện Sáng / Tối | `'dark'` \| `'light'` |
| `netwiz_v3_calm_mode` | Lưu trạng thái chế độ Dịu mắt | `'true'` \| `'false'` |
| `netwiz_guest_topic_feedback_v1` | Danh sách góp ý chủ đề mạng (`TopicFeedback`) | JSON |
| `netwiz_guest_topic_votes_v1` | Danh sách chủ đề Guest đã bình chọn (`TopicFeedback`) | JSON |
| `netwiz_student_topologies_v1` | Sơ đồ tô pô nháp/đã lưu/lưu trữ (`TopologyEditor`) | JSON |
| `netwiz_student_packet_scenarios_v1` | Kịch bản mô phỏng gói tin tùy chỉnh (`PacketSimulation`) | JSON |
| `netwiz_student_calc_submissions_v1` | Nháp & bài nộp bài tập CIDR/Subnet (`NetworkCalculation`) | JSON |
| `netwiz_student_flashcards_v1` | Trạng thái thuộc thẻ giao thức (`ProtocolFlashcards`) | JSON |
| `netwiz_lecturer_topologies_v1` | Thư viện tô pô mẫu của giảng viên (`LecturerTopologyBuilder`) | JSON |
| `netwiz_lecturer_exercises_v1` | Bài tập giảng viên xây dựng (`LecturerExerciseBuild`) | JSON |
| `netwiz_lecturer_grading_v1` | Điểm & nhận xét chấm bài (`LecturerGrading`) | JSON |
