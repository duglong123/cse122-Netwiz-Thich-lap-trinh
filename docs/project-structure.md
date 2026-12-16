# Tổ chức Thư mục & Mã nguồn NetWiz (Project Structure)

> **Trạng thái:** `TARGET / PLANNED` — Tài liệu tổ chức thư mục mục tiêu biên tập từ [`User/architecture.md`](../User/architecture.md), đi kèm với [`docs/architecture.md`](./architecture.md).

---

## 1. Sơ đồ cây thư mục mục tiêu

```text
NetWiz/
├── db.json                                # Cơ sở dữ liệu tập trung cho JSON Server
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── images/                            # Ảnh tĩnh Hero & Boss
└── src/
    ├── app/
    │   ├── main.jsx                       # Điểm khởi chạy ứng dụng
    │   ├── App.jsx                        # Root providers & shell
    │   └── router/                        # HashRouter, RoleGuard, RBAC permissions, 403/404
    ├── styles/
    │   ├── index.css                      # Import tập trung các file CSS nền
    │   ├── tokens.css                     # Biến toàn cục về màu sắc & theme (dark/light/calm)
    │   ├── base.css                       # CSS Reset (thay Preflight), html, body, grain, focus, scrollbar
    │   ├── typography.css                 # Font & nhận diện dùng nhiều nơi (.display-font, .mono, .eyebrow, .outline-headline)
    │   ├── animations.css                 # @keyframes dùng chung + luật tắt chuyển động ([data-calm="true"], prefers-reduced-motion)
    │   └── layout.css                     # Các biến và class layout dùng chung
    ├── constants/                         # Hằng số bất biến toàn dự án
    ├── types/                             # Định nghĩa cấu trúc dữ liệu (JSDoc @typedef) + index.js
    ├── hooks/                             # Custom Hooks dùng chung
    ├── utils/                             # Hàm tiện ích thuần không phụ thuộc React
    ├── domain/                            # Luật nghiệp vụ thuần (subnet, Boss rematch, đồng thuận 100%)
    ├── store/                             # Global State & đồng bộ localStorage (có schemaVersion)
    ├── services/
    │   └── api/                           # apiConfig.js, apiClient.js & domain services
    ├── data/                              # Dữ liệu seed / fallback offline
    ├── components/
    │   ├── layout/                        # Khung bố cục chung (AcademyShell + CSS đi kèm)
    │   └── ui/                            # UI primitive thuần trình bày + CSS Modules đi kèm
    └── features/
        ├── guest/                         # { pages/, components/ } + CSS layout trùng tên từng page
        ├── student/                       # { pages/, components/ } + CSS layout trùng tên từng page
        ├── lecturer/                      # { pages/, components/ } + CSS layout trùng tên từng page
        └── admin/                         # { pages/, components/ } + CSS layout trùng tên từng page
```

---

## 2. Chi tiết tổ chức theo từng nhóm

### 2.1. Style (`src/styles/` & CSS đi kèm)
- `src/styles/tokens.css`: Lưu các biến toàn cục về màu sắc, bề mặt, accent và bảng màu chương cho các theme (`dark`, `light`, `calm`).
- `src/styles/index.css`: Đóng vai trò file nhập tập trung các file CSS nền.
- `src/styles/base.css`: CSS Reset (thay Tailwind Preflight), quy tắc cho `html`, `body`, nền grain, `::selection`, `:focus-visible`, và thanh cuộn (`scrollbar`).
- `src/styles/typography.css`: Quy định font chữ và các lớp nhận diện dùng nhiều nơi (`.display-font`, `.mono`, `.eyebrow`, `.outline-headline`).
- `src/styles/animations.css`: Toàn bộ `@keyframes` dùng chung cùng luật tắt chuyển động cho `[data-calm="true"]` và `prefers-reduced-motion`.
- `src/styles/layout.css`: Chứa các biến layout dùng chung và lớp bố cục lặp lại.
- **CSS theo Page:** Tạo 1 file layout bằng CSS cho từng page và đặt trùng tên với tên page.
- **CSS theo Component:** Những class chỉ dùng riêng cho một component được viết kèm một file CSS Modules (`*.module.css`) đặt cạnh component đó.

### 2.2. Logic (`src/constants/`, `src/types/`, `src/hooks/`, `src/utils/`, `src/domain/`)
- `src/constants/`: Lưu các hằng số bất biến dùng chung toàn dự án (cấu hình vai trò, bảng cổng/giao thức chuẩn, cấu hình Inspector).
- `src/types/`: Chia theo domain (`user`, `course`, `game`, `note`, `governance`) kèm file `index.js` re-export (dùng JSDoc `@typedef` khi chuyển sang JavaScript).
- `src/hooks/`: Chứa các Custom Hooks dùng chung cho nhiều màn hình (`useTheme`, `useCalmMode`, `useDebounce`, `useToast`, ...).
- `src/utils/` & `src/domain/`: Chứa các hàm logic thuần không phụ thuộc React (tính subnet IPv4, luật tái đấu Boss, luật đồng thuận 100%, hash mật khẩu, format ngày giờ).

### 2.3. Component & Feature (`src/app/`, `src/components/`, `src/features/`)
- `src/app/`: Chứa điểm khởi chạy (`main.jsx`, `App.jsx`) và cấu hình điều hướng.
- `src/components/ui/`: Chứa các UI primitive thuần trình bày (`Button`, `Badge`, `Panel`, `FormControls`, `Modal`, `Dropdown`, `Tabs`, `ProgressBar`, `DataFeedback` kèm 9 trạng thái).
- `src/components/layout/`: Chứa khung bố cục chung (`AcademyShell`).
- `src/features/{guest,student,lecturer,admin}/{pages,components}/`: Tách riêng từng vai trò; mỗi page có file CSS layout trùng tên đi kèm.

### 2.4. Routing & Bảo mật (`src/app/router/`)
- Quản lý cấu hình `HashRouter`, `RoleGuard`, bảng quyền RBAC theo route và các trang dùng chung (`403`, `404`).

### 2.5. State & Dữ liệu (`src/store/`, `src/services/api/`, `src/data/`, `db.json`)
- `src/store/`: Quản lý Global State (tách theo domain hoặc Store gọn nhẹ) và đồng bộ `localStorage` có `schemaVersion`.
- `src/services/api/`: Chứa `apiConfig.js`, `apiClient.js` và các domain service (`courseService`, `userService`, `noteService`, `governanceService`, `topologyService`).
- `src/data/`: Chứa dữ liệu seed/fallback offline khi chưa kết nối Mock API.
- [`db.json`](../db.json): Cơ sở dữ liệu tập trung tại thư mục gốc cho JSON Server.

### 2.6. Tài nguyên & Dọn dẹp
- `public/images/`: Lưu ảnh tĩnh của Hero và Boss.
- `Design/Style/`: Xóa sau khi hoàn tất hệ thống CSS mới trong `src/styles/`.

---

## 3. Quy tắc đặt tên & Phụ thuộc

- Component dùng `PascalCase` (`BossBattle.jsx`), CSS Modules đặt cùng tên (`Button.module.css`), Layout page đặt trùng tên page (`StudentDashboard.layout.css`), Hook dùng tiền tố `use` (`useCalmMode.js`).
- `components/ui/` không import từ `store/` hay `services/`; các thư mục `features/{guest,student,lecturer,admin}/` không import chéo lẫn nhau.
- Chi tiết nguyên tắc thiết kế xem thêm tại [`docs/architecture.md`](./architecture.md).
