# Kiến trúc Component (Component Architecture)

Toàn bộ giao diện trong `src/` được tổ chức tách biệt theo 3 lớp rõ ràng:

---

## 1. Application Shell & Layout (`src/components/layout/`)
- [`AcademyShell.jsx`](../../src/components/layout/AcademyShell/AcademyShell.jsx): Khung bao toàn ứng dụng (Header với logo nghiêng, thanh điều hướng đóng khung theo nhóm tối đa 5 mục cấp 1 trên desktop — Student có `Thực hành ▾`, Lecturer có `Lớp & Chấm ▾` và `Học liệu ▾`; thanh tiến độ Boss chỉ hiển thị cho `Guest`/`Student`; 1 nút icon gộp Sáng/Tối + Dịu mắt; chuyển đổi vai trò/giảng viên; menu Mobile theo nhóm có mục `Chuyển giảng viên`; Footer hiển thị trạng thái `API: JSON Server / Offline (Local)` và `ConfirmDialog` khôi phục dữ liệu).

## 2. Shared UI Primitives (`src/components/ui/`)
Các component thuần trình bày, không chứa logic nghiệp vụ đặc thù vai trò:
- [`Badge.jsx`](../../src/components/ui/Badge/Badge.jsx): Nhãn trạng thái theo ngữ nghĩa (`yellow`, `blue`, `green`, `red`, `muted`).
- [`Button.jsx`](../../src/components/ui/Button/Button.jsx): 6 biến thể (`primary`, `secondary`, `outline`, `ghost`, `danger`, `success`) và 3 kích cỡ (`sm`, `md`, `lg`).
- [`DataFeedback.jsx`](../../src/components/ui/DataFeedback/DataFeedback.jsx): `DataTable`, `EmptyState`, `LoadingState`, `ToastContainer`.
- [`Dropdown.jsx`](../../src/components/ui/Dropdown/Dropdown.jsx): Menu thả xuống đóng khi click ngoài.
- [`FileDropzone.jsx`](../../src/components/ui/FileDropzone/FileDropzone.jsx): Vùng kéo thả tệp và thư mục (`react-dropzone`), hỗ trợ chọn thư mục (`webkitdirectory`), kiểm tra định dạng/dung lượng/số lượng và danh sách tệp tải lên.
- [`FormControls.jsx`](../../src/components/ui/FormControls/FormControls.jsx): `Input`, `Textarea`, `Select` hỗ trợ `label`, `error`, `hint`.
- [`ImageFigure.jsx`](../../src/components/ui/ImageFigure/ImageFigure.jsx): `ImageFigure` (hiển thị ảnh độc lập kèm `label`, `caption`, skeleton tải ảnh, fallback lỗi có nút thử tải lại, trạng thái rỗng, kiểm tra `getSafeImageSrc`, phóng to Lightbox qua portal) và `ImageTextLayout` (bố cục chữ & ảnh kiểu sách giáo khoa `split` hoặc chảy chữ bao quanh ảnh kiểu Word `wrap`, tự co giãn 1 cột bằng `@container` và `@media`).
- [`Modal.jsx`](../../src/components/ui/Modal/Modal.jsx): `Modal` (hỗ trợ `Escape`) và `ConfirmDialog`.
- [`Panel.jsx`](../../src/components/ui/Panel/Panel.jsx): `Panel`, `PanelHeader`, `PanelTitle`, `PanelContent`, `Eyebrow`.
- [`ProgressBar.jsx`](../../src/components/ui/ProgressBar/ProgressBar.jsx): `ProgressBar`, `BossHealthBar` (5 phân đoạn vát chéo), `HeroHealthBar`.
- [`SortableList.jsx`](../../src/components/ui/SortableList/SortableList.jsx): Danh sách kéo thả sắp xếp (`@dnd-kit/react`) hỗ trợ layout `vertical`, `horizontal`, `grid`, chiến lược `insert` / `swap` và nút điều hướng `↑/↓`.
- [`Tabs.jsx`](../../src/components/ui/Tabs/Tabs.jsx): Bộ tab điều hướng kèm badge số lượng.
- [`TextLink.jsx`](../../src/components/ui/TextLink/TextLink.jsx): Liên kết nội tuyến (`inline`), điều hướng SPA (`to` + `onNavigate`), liên kết ngoài (`external` + icon) hoặc hash (`href`).
- [`TopologyBoard.jsx`](../../src/components/ui/TopologyBoard/TopologyBoard.jsx): Bảng vẽ và kiểm tra sơ đồ mạng tương tác (PC, Switch, Router, dây nối & validate).

## 3. Feature Pages & Feature Components (`src/features/`)
Mỗi vai trò sở hữu thư mục `pages/<Page>/<Page>.{jsx,layout.css}` và `components/<Comp>/<Comp>.{jsx,module.css}` (khi có component riêng):
- **Guest (`src/features/guest/`):**
  - `pages/`: `LandingPage`, `CourseDiscovery`, `CoursePreview`, `SharedNoteView`, `PacketPreview`, `TopicFeedback`, `LoginPage`, `RegisterPage`
- **Student (`src/features/student/`):**
  - `pages/`: `StudentDashboard`, `LearningInterface`, `TopologyEditor`, `PacketSimulation`, `NetworkCalculation`, `ProtocolFlashcards`, `BossBattle`, `NotesHub`
  - `components/`: `MissionPanel` (ghép cặp, sắp xếp, tình huống), `NetworkInspector` (5 mô hình trực quan theo chương + CLI console)
- **Lecturer (`src/features/lecturer/`):**
  - `pages/` (đang hoạt động trên `PageRouter`): `LecturerDashboard`, `ClassroomManagement`, `LecturerGrading`, `LecturerKnowledgeManagement`, `LecturerTopologyBuilder`, `LecturerExerciseBuild`, `LecturerSharedProposals`, `LearningAnalytics` *(2 bản cũ `KnowledgeManagement` và `SharedProposals` vẫn còn trong `src/` nhưng đã được thay thế trên route `knowledge`/`proposals`)*
- **Admin (`src/features/admin/`):**
  - `pages/`: `AdminDashboard`, `ContentModeration`

## 4. Router Error Pages (`src/app/router/`)
- [`ForbiddenPage.jsx`](../../src/app/router/ForbiddenPage/ForbiddenPage.jsx): Màn hình `403` hiển thị khi vai trò hiện tại không có quyền truy cập route.
- [`NotFoundPage.jsx`](../../src/app/router/NotFoundPage/NotFoundPage.jsx): Màn hình `404` hiển thị khi đường dẫn/route không tồn tại.
