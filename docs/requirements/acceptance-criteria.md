# Tiêu chí nghiệm thu

Đối chiếu [đặc tả giao diện gốc](../Usage/Prompts/Prompt%20UI.md), [đề xuất BTL-23](../project-proposal.md) và [quy tắc nghiệp vụ](./business-requirements.md). Bảng này phân biệt phạm vi đang có với phần còn mở. Kết quả từng lần chạy được ghi ở [tiến trình](../../PROJECT_PROGRESS.md).

| Hạng mục | Tiêu chí và hiện trạng |
|---|---|
| Điều hướng | [28 trang MPA](../screen-list.md), phân vai phía trình duyệt, 403 cho sai quyền và 404 cho ID route lạ. Admin có 2 trang, cần chốt chênh lệch với mục tiêu O2. |
| Học và thực hành | Bốn Lab, nhiệm vụ, một Hero và Boss theo chương. Khi tái đấu giữ câu sai, ưu tiên câu mới cùng mục tiêu nếu có. Cần rà việc lọc câu đã vô hiệu hóa hoặc lưu trữ. |
| Ghi chú | Mặc định riêng tư, cho phép chuyển công khai và thu hồi. Cần xử lý trường hợp cờ `isShared` mâu thuẫn với `visibility`. Demo chưa tách sổ tay theo từng tài khoản. |
| Giảng viên | Quản lý lớp, học liệu, bài tập và chấm bài mẫu. Chưa nối tự động bài Lab vào danh sách chấm. |
| Đồng thuận | Sửa nội dung bài đã công bố trên khóa chung cần đủ 100% phiếu. Các thay đổi khác còn giới hạn theo `BUG-004`. |
| Kiểm duyệt | Admin chỉ đọc học liệu, cảnh báo, khóa và khôi phục có nhật ký, bảo toàn phiên bản. Chưa có thao tác nhắc nhở riêng. |
| Kỹ thuật | HTML, CSS thuần và ES Modules. Tách logic, UI, entry. Hỗ trợ Mock API và dữ liệu cục bộ theo [phạm vi ghi](../technical-knowledge/mock-api.md). |
| Kiểm thử | Có hai tệp test Node và script trình duyệt cần thêm phụ thuộc. Chưa có bộ chạy E2E cố định trong npm. Dùng [checklist](../quality/testing-checklist.md). |
| Minh chứng | Cần đối chiếu PR, video OBS theo màn hình được duyệt và hoàn thiện [báo cáo AI](../Usage/ai-usage-report.md) trước khi nộp. |
