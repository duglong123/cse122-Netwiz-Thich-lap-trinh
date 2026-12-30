# NetWiz – Hệ thống hỗ trợ giảng dạy và học tập môn Mạng máy tính

## 1. Giới thiệu dự án (Project Introduction)

**NetWiz (Project: Superhero)** là nền tảng hỗ trợ giảng dạy và học tập môn **Mạng máy tính (Computer Networking)** cho bài tập lớn **CSE122**, kết hợp quản lý học liệu theo chương, lớp học, cộng tác giảng viên và các hoạt động học tập được **game hóa**.

> **Trạng thái hiện tại:** Đây là **Frontend Prototype** chạy từ thư mục gốc (`src/`) kết hợp **Mock API (JSON Server + `db.json`)** và fallback `localStorage`. **Chưa triển khai Node.js Backend Server, PostgreSQL, Production Auth hay AI API thật.** Xem chi tiết tại [`PROJECT_PROGRESS.md`](./PROJECT_PROGRESS.md).

---

## 2. Tầm nhìn sản phẩm (Product Vision)

NetWiz giúp sinh viên tiếp cận kiến thức Mạng máy tính qua bài giảng theo chương, mô phỏng trực quan (`NetworkInspector`), nhiệm vụ tương tác và thử thách Boss Battle. Gamification đóng vai trò thúc đẩy động lực; trọng tâm vẫn là hiểu bản chất kiến thức thông qua lời giải thích chi tiết và ôn tập câu sai.

---

## 3. Các nhóm người dùng (User Roles)

| Vai trò | Trách nhiệm chính |
|---|---|
| **Guest** | Khám phá nền tảng, tìm kiếm/lọc khóa học công khai, xem mô phỏng gói tin mẫu (`PacketPreview`), góp ý chủ đề (`TopicFeedback`), đọc ghi chú công khai và đăng nhập/đăng ký (`LoginPage` / `RegisterPage`). |
| **Student** | Học kiến thức theo chương, thực hành 4 phòng Lab (`TopologyEditor`, `PacketSimulation`, `NetworkCalculation`, `ProtocolFlashcards`), làm nhiệm vụ nhận vật phẩm cho 1 Hero (`Aegis-01`), đánh Boss, ôn câu sai và quản lý ghi chú. |
| **Lecturer** | Quản lý lớp học, chấm bài (`LecturerGrading`), biên soạn `Course → Chapter → Lesson` có kéo thả (`LecturerKnowledgeManagement`), dựng tô pô mẫu (`LecturerTopologyBuilder`), xây bài tập (`LecturerExerciseBuild`), biểu quyết đồng thuận kèm đối chiếu (`LecturerSharedProposals`) và xem thống kê. |
| **Admin** | [Quản lý tài khoản, phân quyền SV/GV, thiết bị mẫu và chương trình học](docs/admin-integration-acceptance.md), giám sát hệ thống, xem nội dung chỉ đọc, gửi cảnh báo/nhắc nhở và khóa/mở khóa học liệu kèm lý do & lịch sử. |

---

## 4. Tính năng cốt lõi & Quy tắc nghiệp vụ

- **30 màn hình tương tác** (`8` Guest, `8` Student, `8` Lecturer, `4` Admin và `2` trang lỗi hệ thống `403`/`404` kèm kiểm soát quyền RBAC & đồng bộ hash routing), đồng bộ REST Mock API qua `src/services/api/` với fallback `localStorage`.
- **Đồng thuận 100% khóa học chung:** Chỉnh sửa bài học `published` trên khóa nhiều giảng viên tạo `ChangeProposal`, chỉ công bố khi tất cả giảng viên đồng ý.
- **Ranh giới Admin & Quyền riêng tư:** Admin chỉ đọc kiến thức, không tự sửa nội dung; ghi chú sinh viên mặc định `private`, ẩn hoàn toàn khỏi Giảng viên/Admin.
- **Game & Tái đấu Boss:** 1 Hero duy nhất (`Aegis-01`); đánh Boss lại giữ câu sai kèm giải thích và hoán đổi câu đã đúng sang câu mới cùng `knowledgeObjective`.

Chi tiết quy tắc xem tại [`docs/requirements/business-requirements.md`](./docs/requirements/business-requirements.md).

---

## 5. Cài đặt & Chạy dự án (Installation & Running)

- **Yêu cầu:** Node.js (`v26.13.1`), npm (`11.20.0`).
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

*(Nếu chỉ chạy `npm.cmd run dev`, ứng dụng vẫn hoạt động ở chế độ `API: Offline (Local)` sử dụng `localStorage` + `src/data/mockData.js`.)*

- **Mở Component Lab (test & phát triển UI component với Vite HMR):** `http://localhost:5173/Design/component-lab/index.html`
- **Mở Page Preview (xem trước & phát triển page cô lập với Vite HMR):** `http://localhost:5173/Design/page-preview/index.html`

Build production (`vite build`):

```powershell
npm.cmd run build
```

---

## 6. Cấu trúc thư mục dự án (Project Directory Structure)

```text
NetWiz/
├── README.md                              # Giới thiệu & hướng dẫn chạy nhanh
├── PROJECT_PROGRESS.md                    # Theo dõi tiến trình, milestone & open issues
├── package.json, package-lock.json        # Cấu hình & dependencies tại Application Root
├── index.html, vite.config.js
├── db.json                                # Cơ sở dữ liệu Mock API tập trung (JSON Server)
├── .env.example, .gitignore
├── public/images/                         # Ảnh Hero & 5 Boss phục vụ tĩnh
├── src/
│   ├── app/                               # Entry (`main.jsx`, `App.jsx`, `router/{PageRouter.jsx, ForbiddenPage/, NotFoundPage/}`)
│   ├── components/
│   │   ├── layout/AcademyShell/           # Khung ứng dụng chính (`AcademyShell.jsx` + `AcademyShell.module.css`)
│   │   └── ui/<Component>/                # 14 UI primitives (`Badge`, `Button`, `DataFeedback`, `Dropdown`, `FileDropzone`, `FormControls`, `ImageFigure`, `Modal`, `Panel`, `ProgressBar`, `SortableList`, `Tabs`, `TextLink`, `TopologyBoard`)
│   ├── constants/                         # `inspectorData.js`, `packetScenarios.js`, `protocolDeck.js`
│   ├── domain/                            # `topologyValidator.js`, `subnetCalculator.js`
│   ├── features/                          # `guest/`, `student/`, `lecturer/`, `admin/` (`pages/<Page>/<Page>.{jsx,layout.css}` & `components/<Comp>/<Comp>.{jsx,module.css}`)
│   ├── services/api/                      # `apiClient.js`, `apiConfig.js`, `index.js` & domain services
│   ├── data/                              # `mockData.js` (seed/fallback)
│   ├── store/                             # `AppContext.jsx` (State + API sync + LocalStorage fallback)
│   ├── styles/                            # `tokens.css`, `base.css`, `typography.css`, `animations.css`, `layout.css`, `index.css` (100% Pure CSS)
│   ├── types/                             # JSDoc `@typedef` domain contracts (`user.js`, `course.js`, `game.js`, `note.js`, `governance.js`, `index.js`)
│   └── utils/                             # `date.js`
├── Design/
│   ├── component-lab/                     # Workbench React + Vite HMR (`ComponentLab/`, `sandbox/SandboxComponent/`, `index.html`, `main.jsx`)
│   ├── page-preview/                      # Workbench React + Vite HMR xem trước & phát triển page cô lập (`PagePreview/`, `draft/DraftPage/`)
│   └── Style/                             # Bộ CSS tokens & cyber-academy tách riêng để tham chiếu
└── docs/
    ├── README.md                          # Chỉ mục hệ thống tài liệu
    ├── project-proposal.md                # Đề xuất dự án BTL-23 (CSE122)
    ├── screen-list.md                     # Bảng kiểm kê màn hình & đối chiếu SPA
    ├── team-assignment.md                 # Phân công nhóm 3 thành viên (SV1–SV3)
    ├── architecture.md                    # Kiến trúc mục tiêu (Target Architecture)
    ├── project-structure.md               # Tổ chức thư mục mục tiêu
    ├── workflow.md                        # Quy trình làm việc chuẩn (src -> Design -> web chính)
    ├── requirements/                      # Tổng quan, nghiệp vụ, user flows, screens, nghiệm thu
    ├── design/                            # Design System, UI guidelines, responsive guidelines
    ├── technical-knowledge/               # Kiến trúc, component, data model, mock API, tech stack
    ├── project-experience/                # Bài học, bug log, guidelines, checklist
    ├── quality/                           # Test plan & testing checklist
    └── Usage/                             # Báo cáo AI (`ai-usage-report.md`) & `Prompts/` (`Prompt UI.md`, `Prompt Init.md`)
```

---

## 7. Tài liệu & Theo dõi Tiến trình

- [`docs/README.md`](./docs/README.md) — Chỉ mục và thứ tự đọc tài liệu bắt buộc cho AI Agent / thành viên mới.
- [`PROJECT_PROGRESS.md`](./PROJECT_PROGRESS.md) — Tiến trình hiện tại, lịch sử thay đổi và các vấn đề đang mở.
- [`Design/component-lab/README.md`](./Design/component-lab/README.md) — Hướng dẫn sử dụng Component Lab (`Design/component-lab/`) để test và phát triển component mới.
- [`Design/page-preview/README.md`](./Design/page-preview/README.md) — Hướng dẫn sử dụng Page Preview (`Design/page-preview/`) để xem trước và phát triển page cô lập.

---

## 8. Contributors

- [Nguyễn Phương Đông (@DongNP-27)](https://github.com/DongNP-27) — Lecturer, Mock API và Review Pull Request.
- [Khuất Quang Huy (@khuat-huy)](https://github.com/khuat-huy) — Admin, tích hợp hệ thống và QA.
