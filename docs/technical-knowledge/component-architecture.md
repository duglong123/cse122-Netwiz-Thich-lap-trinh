# Component trong ứng dụng MPA

## Chọn đúng thành phần

| Nhu cầu | Nơi triển khai | Cách sử dụng |
|---|---|---|
| Nút, nhãn, panel, tiến độ, liên kết, trường nhập | [components.css](../../src/styles/components.css) | Sáu nhóm class `.nw-*` áp dụng trực tiếp cho HTML |
| Điều hướng và trạng thái chung | [AcademyShell](../../src/components/layout/AcademyShell/), [DataFeedback](../../src/components/ui/DataFeedback/), [icons](../../src/components/ui/icons.ui.js) | `bootPage` gắn header, footer, toast và icon. Trang gọi `renderFeedbackState` khi cần |
| Tương tác dùng chung | [src/components/ui](../../src/components/ui/) | Bảy widget gồm Tabs, Dropdown, Modal (kèm ConfirmDialog), ImageFigure, SortableList, FileDropzone và TopologyBoard |
| Tương tác trong bài học | [Student components](../../src/features/student/components/) | NetworkInspector và MissionPanel |

Tổng cộng có **9 widget**. [Hợp đồng component](../plan/components-api.md) ghi đường dẫn import, props và sự kiện. [Menu theo vai trò](../../src/components/layout/AcademyShell/AcademyShell.logic.js) đặt bốn Lab dưới **Thực hành** và nhóm công cụ giảng viên dưới **Biên soạn**. Chỉ Student có thanh tiến độ trên header.

## Vòng đời widget

UI tạo widget bằng `createWidget(containerEl, initialProps, guiEvents)`, truyền toàn bộ props mới qua `update(nextProps)` và gọi `destroy()` khi tháo widget. Giữ trạng thái hiển thị trong widget. Chuyển thao tác có tác động nghiệp vụ sang action của trang.

Ví dụ, SortableList gửi `{fromIndex, toIndex, shiftKey}`. [Logic học liệu](../../src/features/lecturer/pages/LecturerKnowledgeManagement/LecturerKnowledgeManagement.logic.js) chọn chèn hoặc đổi chỗ rồi cập nhật store. Với TopologyBoard, [entry trang sơ đồ](../../src/features/student/pages/TopologyEditor/TopologyEditor.entry.js) truyền các hàm hình học cho UI để widget tính tọa độ.

## Tích hợp vào trang

Dùng [cấu trúc trang](../project-structure.md) và [quy trình phát triển](../workflow.md). Hai trang lỗi ở `src/features/shared/pages/` cũng dùng `bootPage`. Các công cụ JSX trong `Design/` chỉ lưu giao diện cũ.
