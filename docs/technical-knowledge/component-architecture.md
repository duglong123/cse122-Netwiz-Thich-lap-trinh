# Kiến trúc Component (Component Architecture)

Toàn bộ giao diện trong `src/` được tổ chức tách biệt theo 3 lớp rõ ràng:

---

## 1. Application Shell & Layout (`src/components/layout/`)
- [`AcademyShell.jsx`](../../src/components/layout/AcademyShell/AcademyShell.jsx): Khung bao toàn ứng dụng (Header 78px với logo nghiêng, thanh điều hướng đóng khung theo vai trò, tiến độ Boss, 1 nút icon gộp Sáng/Tối + Dịu mắt, chuyển đổi vai trò/giảng viên, menu Mobile, Footer hiển thị trạng thái `API: JSON Server / Offline (Local)` và `ConfirmDialog` khôi phục dữ liệu).

## 2. Shared UI Primitives (`src/components/ui/`)
Các component thuần trình bày, không chứa logic nghiệp vụ đặc thù vai trò:
- [`Badge.jsx`](../../src/components/ui/Badge/Badge.jsx): Nhãn trạng thái theo ngữ nghĩa (`yellow`, `blue`, `green`, `red`, `muted`).
- [`Button.jsx`](../../src/components/ui/Button/Button.jsx): 6 biến thể (`primary`, `secondary`, `outline`, `ghost`, `danger`, `success`) và 3 kích cỡ (`sm`, `md`, `lg`).
- [`DataFeedback.jsx`](../../src/components/ui/DataFeedback/DataFeedback.jsx): `DataTable`, `EmptyState`, `LoadingState`, `ToastContainer`.
- [`Dropdown.jsx`](../../src/components/ui/Dropdown/Dropdown.jsx): Menu thả xuống đóng khi click ngoài.
- [`FormControls.jsx`](../../src/components/ui/FormControls/FormControls.jsx): `Input`, `Textarea`, `Select` hỗ trợ `label`, `error`, `hint`.
- [`Modal.jsx`](../../src/components/ui/Modal/Modal.jsx): `Modal` (hỗ trợ `Escape`) và `ConfirmDialog`.
- [`Panel.jsx`](../../src/components/ui/Panel/Panel.jsx): `Panel`, `PanelHeader`, `PanelTitle`, `PanelContent`, `Eyebrow`.
- [`ProgressBar.jsx`](../../src/components/ui/ProgressBar/ProgressBar.jsx): `ProgressBar`, `BossHealthBar` (5 phân đoạn vát chéo), `HeroHealthBar`.
- [`Tabs.jsx`](../../src/components/ui/Tabs/Tabs.jsx): Bộ tab điều hướng kèm badge số lượng.

## 3. Feature Pages & Feature Components (`src/features/`)
Mỗi vai trò sở hữu thư mục `pages/` và `components/` (khi có component riêng):
- **Guest (`src/features/guest/`):**
  - `pages/`: `LandingPage`, `CourseDiscovery`, `CoursePreview`, `SharedNoteView`
  - `components/`: `LoginModal`
- **Student (`src/features/student/`):**
  - `pages/`: `StudentDashboard`, `LearningInterface`, `BossBattle`, `NotesHub`
  - `components/`: `MissionPanel` (ghép cặp, sắp xếp, tình huống), `NetworkInspector` (5 mô hình trực quan theo chương + CLI console)
- **Lecturer (`src/features/lecturer/`):**
  - `pages/`: `LecturerDashboard`, `ClassroomManagement`, `KnowledgeManagement`, `SharedProposals`, `LearningAnalytics`
- **Admin (`src/features/admin/`):**
  - `pages/`: `AdminDashboard`, `ContentModeration`
