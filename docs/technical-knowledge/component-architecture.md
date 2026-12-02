# Kiến trúc Component (Component Architecture)

Toàn bộ giao diện trong `src/` được tổ chức tách biệt theo 3 lớp rõ ràng:

---

## 1. Application Shell & Layout (`src/components/layout/`)
- [`AcademyShell.tsx`](../../src/components/layout/AcademyShell.tsx): Khung bao toàn ứng dụng (Header 78px với logo nghiêng, thanh điều hướng đóng khung theo vai trò, tiến độ Boss, 1 nút icon gộp Sáng/Tối + Dịu mắt, chuyển đổi vai trò/giảng viên, menu Mobile, Footer hiển thị trạng thái `API: JSON Server / Offline (Local)` và `ConfirmDialog` khôi phục dữ liệu).

## 2. Shared UI Primitives (`src/components/ui/`)
Các component thuần trình bày, không chứa logic nghiệp vụ đặc thù vai trò:
- [`Badge.tsx`](../../src/components/ui/Badge.tsx): Nhãn trạng thái theo ngữ nghĩa (`yellow`, `blue`, `green`, `red`, `muted`).
- [`Button.tsx`](../../src/components/ui/Button.tsx): 6 biến thể (`primary`, `secondary`, `outline`, `ghost`, `danger`, `success`) và 3 kích cỡ (`sm`, `md`, `lg`).
- [`DataFeedback.tsx`](../../src/components/ui/DataFeedback.tsx): `DataTable`, `EmptyState`, `LoadingState`, `ToastContainer`.
- [`Dropdown.tsx`](../../src/components/ui/Dropdown.tsx): Menu thả xuống đóng khi click ngoài.
- [`FormControls.tsx`](../../src/components/ui/FormControls.tsx): `Input`, `Textarea`, `Select` hỗ trợ `label`, `error`, `hint`.
- [`Modal.tsx`](../../src/components/ui/Modal.tsx): `Modal` (hỗ trợ `Escape`) và `ConfirmDialog`.
- [`Panel.tsx`](../../src/components/ui/Panel.tsx): `Panel`, `PanelHeader`, `PanelTitle`, `PanelContent`, `Eyebrow`.
- [`ProgressBar.tsx`](../../src/components/ui/ProgressBar.tsx): `ProgressBar`, `BossHealthBar` (5 phân đoạn vát chéo), `HeroHealthBar`.
- [`Tabs.tsx`](../../src/components/ui/Tabs.tsx): Bộ tab điều hướng kèm badge số lượng.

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
