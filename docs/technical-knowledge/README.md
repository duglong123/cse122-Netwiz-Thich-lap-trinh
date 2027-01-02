# Kiến thức Kỹ thuật (`docs/technical-knowledge/`)

Thư mục này lưu trữ tài liệu kỹ thuật phản ánh đúng kiến trúc và mã nguồn thực tế tại thư mục gốc của dự án **NetWiz**.

---

## 1. Danh sách tài liệu

| Tài liệu | Mục đích |
|---|---|
| [`architecture.md`](./architecture.md) | Vòng đời trang MPA, store, sự kiện và khóa lưu trữ. Xem thêm [quy tắc kiến trúc](../architecture.md). |
| [`component-architecture.md`](./component-architecture.md) | CSS dùng chung, shell, phản hồi và vòng đời 9 widget. |
| [`data-model.md`](./data-model.md) | Mô hình dữ liệu hiện có trong `src/types/index.js` & `db.json`, cùng mô hình đề xuất cho Backend tương lai. |
| [`mock-api.md`](./mock-api.md) | Đặc tả `db.json`, các endpoints JSON Server, `apiClient` và cách chạy 2 terminal (`mock-api` + `dev`). |
| [`tech-stack.md`](./tech-stack.md) | Công nghệ, phiên bản gói thực tế (`package-lock.json`) và quy ước CLI trên Windows. |

> **Lưu ý:** Các tài liệu yêu cầu và thiết kế đã được tách sang đúng thư mục chuyên biệt:
> - Yêu cầu & Nghiệp vụ: [`docs/requirements/`](../requirements/project-overview.md)
> - Thiết kế UI/UX & Style: [`docs/design/design-system.md`](../design/design-system.md)

---

## 2. Quy ước đánh dấu trạng thái

- **`CONFIRMED`**: Đã xác minh trực tiếp từ mã nguồn, cấu hình hoặc đặc tả gốc ([`Prompt UI.md`](../Usage/Prompts/Prompt%20UI.md)).
- **`IMPLEMENTED`**: Đã có mã nguồn chạy thực tế trong repository (`src/`, `db.json`, `Design/Style/`).
- **`PLANNED`**: Định hướng tương lai, chưa triển khai trong phạm vi CSE122 Prototype hiện tại.
- **`UNKNOWN`**: Chưa đủ thông tin hoặc chưa có quyết định chốt để kết luận.
