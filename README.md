# NetWiz – Hệ thống hỗ trợ giảng dạy và học tập môn Mạng máy tính

## 1. Giới thiệu dự án (Project Introduction)

**NetWiz (Project: Superhero)** là nền tảng hỗ trợ giảng dạy và học tập môn **Mạng máy tính (Computer Networking)** cho bài tập lớn **CSE122**, kết hợp quản lý học liệu theo chương, lớp học, cộng tác giảng viên và các hoạt động học tập được **game hóa**.

> **Trạng thái hiện tại:** Ứng dụng chạy theo kiến trúc **Multi-Page Application (MPA) 30 trang** bằng **100% HTML5, CSS3 và Vanilla JavaScript (ES Modules)** — **không còn React, JSX, CSS Modules hay runtime dependencies**. Dự án kết nối **Mock API (JSON Server + `db.json`)** và tự động fallback về `localStorage` khi chạy offline/tĩnh (GitHub Pages). Chưa triển khai Backend Server thật, PostgreSQL hay Production Auth. Xem chi tiết tại [`PROJECT_PROGRESS.md`](./PROJECT_PROGRESS.md).

---

## 2. Tầm nhìn sản phẩm (Product Vision)

NetWiz giúp sinh viên tiếp cận kiến thức Mạng máy tính qua bài giảng theo chương, mô phỏng trực quan (`NetworkInspector`), 4 phòng Lab tương tác và thử thách Boss Battle. Gamification thúc đẩy động lực; trọng tâm vẫn là hiểu bản chất kiến thức thông qua lời giải thích chi tiết và ôn tập câu sai.

---

## 3. Các nhóm người dùng (User Roles)

| Vai trò | Trách nhiệm chính |
|---|---|
| **Guest** | Khám phá nền tảng, tìm kiếm/lọc khóa học công khai, xem mô phỏng gói tin mẫu (`packet-preview.html`), góp ý chủ đề (`topic-feedback.html`), đọc ghi chú công khai (`shared-note.html`) và đăng nhập/đăng ký (`login.html` / `register.html`). |
| **Student** | Học kiến thức theo chương (`learning.html`), thực hành 4 phòng Lab (`topology-editor.html`, `packet-sim.html`, `network-calc.html`, `protocol-flashcards.html`), làm nhiệm vụ cho Hero `Aegis-01`, đấu Boss (`boss-battle.html`), ôn câu sai và quản lý ghi chú (`notes.html`). |
| **Lecturer** | Quản lý lớp học (`classrooms.html`), chấm bài (`grading.html`), biên soạn `Course → Chapter → Lesson` có kéo–thả (`knowledge.html`), dựng tô pô mẫu (`topology-builder.html`), xây bài tập (`exercise-build.html`), biểu quyết đồng thuận (`proposals.html`) và phân tích lớp (`analytics.html`). |
| **Admin** | [Quản lý tài khoản, mẫu thiết bị và thông tin khóa học](docs/quality/admin-mpa.md). Giám sát tổng quan hệ thống (`pages/admin/dashboard.html`) và kiểm duyệt nội dung chỉ đọc (`pages/admin/moderation.html`): xem chi tiết học liệu (không tự sửa nội dung của Giảng viên, không truy cập ghi chú riêng tư của Sinh viên), gửi cảnh báo, khóa/khôi phục kèm lý do & nhật ký kiểm duyệt. |

---

## 4. Tính năng cốt lõi & Quy tắc nghiệp vụ

- **30 trang HTML MPA** (`index.html` + 29 trang trong `pages/{shared,guest,student,lecturer,admin}/`) với bảo vệ phân quyền RBAC (`src/mpa/guard.logic.js`) và tham số query string (`src/mpa/routes.js`), không dùng `HashRouter`.
- **Kiến trúc tách biệt `UI !== Logic`:** Mọi trang tách 3 file `<Page>.logic.js` (thuần logic, chạy được trên Node.js), `<Page>.ui.js` (chỉ render DOM & bắt sự kiện) và `<Page>.entry.js` (nối qua `bootPage`).
- **3 nhóm component chuẩn hóa:** 6 CSS primitive phẳng `.nw-*` (`src/styles/components.css`), nhóm khung/phản hồi dùng chung (`AcademyShell`, `ToastContainer`, `DataFeedback`, `icons.ui.js`) và 9 widget tương tác theo mẫu factory `create<Widget>(el, props, events)` (`update`/`destroy`).
- **Đồng thuận 100% khóa học chung:** Chỉnh sửa bài học `published` trên khóa nhiều giảng viên tạo `ChangeProposal`, chỉ công bố khi tất cả giảng viên đồng ý.
- **Ranh giới Admin & Quyền riêng tư:** Admin chỉ đọc kiến thức, không tự sửa nội dung; ghi chú mặc định `private`. Trang giảng viên và quản trị không hiển thị ghi chú riêng tư. Xem [giới hạn khi chia sẻ và đổi tài khoản demo](./docs/requirements/business-requirements.md).
- **Game & Tái đấu Boss:** 1 Hero duy nhất (`Aegis-01`); đánh Boss lại giữ câu sai kèm giải thích và ưu tiên đổi câu đã đúng sang câu mới cùng `knowledgeObjective`.

Chi tiết quy tắc xem tại [`docs/requirements/business-requirements.md`](./docs/requirements/business-requirements.md).

---

## 5. Cài đặt & Chạy dự án (Installation & Running)

- **Yêu cầu:** Node.js (đã kiểm thử trên `v26.13.1`), npm (`11.20.0`).
- **Lưu ý Windows PowerShell:** Dùng `npm.cmd` / `npx.cmd` và dấu `;` thay cho `&&`.

```powershell
npm.cmd install
```

Chạy ứng dụng đầy đủ với **2 terminal**:

- **Terminal 1 (Mock API — `http://localhost:3000`):**
```powershell
npm.cmd run mock-api
```

- **Terminal 2 (Frontend Vite — `http://localhost:5173`):**
```powershell
npm.cmd run dev
```

Khi không kết nối được JSON Server, footer hiện `Mock API · offline`. Ứng dụng dùng dữ liệu cục bộ hoặc `src/data/mockData.js`. Phiên đã lưu vẫn được ưu tiên khi kết nối lại. Xem [phạm vi đồng bộ](./docs/technical-knowledge/mock-api.md).

Build production (30 file HTML MPA trong `dist/`) & xem thử tĩnh:

```powershell
npm.cmd run build
npm.cmd run preview
```

Chạy bộ unit test thuần Node.js:

```powershell
node --test tests/core.test.js tests/guest-student.logic.test.js
```

---

## 6. Cấu trúc thư mục dự án (Project Directory Structure)

```text
NetWiz/
├── README.md                              # Giới thiệu & hướng dẫn chạy nhanh
├── PROJECT_PROGRESS.md                    # Theo dõi tiến trình, milestone & open issues
├── package.json, package-lock.json        # 0 runtime dependencies; devDependencies: vite, json-server
├── index.html                             # Trang chủ (entry MPA ở gốc)
├── vite.config.js                         # base: './', rollupOptions.input quét index.html + pages/**/*.html
├── db.json                                # Cơ sở dữ liệu Mock API tập trung (JSON Server)
├── .env.example, .gitignore
├── public/images/                         # Ảnh Hero & 5 Boss phục vụ tĩnh
├── pages/                                 # 29 trang HTML MPA theo vai trò
│   ├── shared/                            # 403.html, 404.html
│   ├── guest/                             # discovery, course-preview, packet-preview, shared-note, topic-feedback, login, register
│   ├── student/                           # dashboard, learning, topology-editor, packet-sim, network-calc, protocol-flashcards, boss-battle, notes
│   ├── lecturer/                          # dashboard, classrooms, grading, knowledge, topology-builder, exercise-build, proposals, analytics
│   └── admin/                             # dashboard, moderation, user-management, device-config
├── src/
│   ├── mpa/                               # routes.js, guard.logic.js, bootPage.js, links.js, themeSync.ui.js
│   ├── components/
│   │   ├── layout/AcademyShell/           # Khung header/footer chung (.logic.js, .ui.js, .css)
│   │   └── ui/                            # 7 widget dùng chung (*.ui.js, *.css), DataFeedback, icons.ui.js, widget.ui.js
│   ├── constants/                         # inspectorData.js, packetScenarios.js, protocolDeck.js
│   ├── domain/                            # fileIntake.js, listReorder.js, packetFlow.js, subnetCalculator.js, topologyGraph.js, topologyValidator.js
│   ├── features/                          # shared/, guest/, student/, lecturer/, admin/
│   │   ├── <role>/pages/<Page>/           # <Page>.{entry,logic,ui}.js + <Page>.layout.css
│   │   └── student/components/            # MissionPanel/, NetworkInspector/ (*.ui.js, *.css)
│   ├── services/api/                      # apiClient.js, apiConfig.js, index.js & domain services
│   ├── data/                              # Dữ liệu offline và dữ liệu mẫu theo đặc tả mới
│   │   ├── mockData.js                    # Khởi tạo state cho AppStore
│   │   ├── demo/                          # Dữ liệu offline theo nghiệp vụ
│   │   └── sample/                        # JSON mẫu và createSampleData()
│   ├── store/                             # appStore.js (EventTarget + API sync + 3 khóa localStorage)
│   ├── styles/                            # tokens.css, base.css, typography.css, animations.css, layout.css, components.css, index.css
│   ├── types/                             # JSDoc @typedef domain contracts
│   └── utils/                             # date.js, dom.js
├── tests/                                 # core.test.js, guest-student.logic.test.js, mpa.chrome.cjs, browser/{netwiz.mjs,admin-mpa.test.mjs}
├── Design/                                # Tham chiếu thiết kế/sandbox cũ (không nằm trong bundle MPA chính)
└── docs/                                  # Tài liệu kiến trúc, màn hình, kế hoạch & báo cáo tiến độ
```

---

## 7. Tài liệu & Theo dõi Tiến trình

- [`docs/README.md`](./docs/README.md) — Chỉ mục hệ thống tài liệu.
- [`docs/architecture.md`](./docs/architecture.md) — Kiến trúc MPA thuần HTML/CSS/Vanilla JS hiện tại.
- [`docs/project-structure.md`](./docs/project-structure.md) — Cấu trúc thư mục & quy ước phụ thuộc.
- [`docs/screen-list.md`](./docs/screen-list.md) — Bảng kiểm kê 30 trang MPA.
- [`PROJECT_PROGRESS.md`](./PROJECT_PROGRESS.md) — Tiến trình hiện tại, lịch sử thay đổi và các vấn đề đang mở.

---

## 8. Nhóm thực hiện

Phân công chi tiết và minh chứng theo trang được ghi trong [bảng phân công](./docs/team-assignment.md).

- Nông Tiến Dũng — Guest, Student và các phòng thực hành.
- [Nguyễn Phương Đông (@DongNP-27)](https://github.com/DongNP-27) — Lecturer, Mock API và Review Pull Request.
- [Khuất Quang Huy (@khuat-huy)](https://github.com/khuat-huy) — Admin, tích hợp hệ thống và QA.
