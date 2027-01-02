# Kiểm kê màn hình theo vai trò

[Danh mục 28 trang MPA](../screen-list.md) là bảng tra duy nhất cho ID, URL, query và thư mục mã nguồn. Dùng [bảng route](../../src/mpa/routes.js) khi thay đổi quyền hoặc thêm trang.

| Khu vực | Số trang | Quyền | Phạm vi |
|---|---:|---|---|
| Guest | 8 | `public` | Trang chủ, khám phá, xem trước khóa học và gói tin, ghi chú chia sẻ, góp ý, đăng nhập, đăng ký |
| Student | 8 | `student` | Dashboard, học bài, bốn Lab, Boss và sổ tay |
| Lecturer | 8 | `lecturer` | Dashboard, lớp, chấm bài, học liệu, tô pô, bài tập, đề xuất, phân tích |
| Admin | 2 | `admin` | Dashboard và kiểm duyệt |
| Dùng chung | 2 | `public` | 403 và 404 |

Bảng SPA trước đây có 30 mục, bao gồm quản lý tài khoản và cấu hình thiết bị. Hai mục này đã được gỡ trong đợt chuyển đổi. Xem [phạm vi đề xuất](../project-proposal.md) và [phân công](../team-assignment.md) khi chuẩn bị minh chứng.
