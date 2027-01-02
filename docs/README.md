# Hệ thống Tài liệu Dự án NetWiz (`docs/`)

Hệ thống tài liệu này là **bộ nhớ dài hạn** của dự án **NetWiz (Project: Superhero)** — nền tảng hỗ trợ giảng dạy và học tập môn **Mạng máy tính** (CSE122 Frontend Prototype + Mock API JSON Server).

---

## 1. Vai trò của từng thư mục

| Thư mục / File | Vai trò chính |
|---|---|
| [`docs/project-proposal.md`](./project-proposal.md) | Đề xuất dự án BTL-23 (mục tiêu, vấn đề, điểm nhấn trực quan, MVP, thang điểm). |
| [`docs/architecture.md`](./architecture.md) | Kiến trúc MPA hiện hành, ranh giới UI và logic, định tuyến và store. |
| [`docs/project-structure.md`](./project-structure.md) | Tổ chức thư mục & mã nguồn hiện hành. |
| [`docs/screen-list.md`](./screen-list.md) | Danh mục 28 trang HTML, query, quyền và điều kiện hoàn thành. |
| [`docs/team-assignment.md`](./team-assignment.md) | Phân công nhóm 3 sinh viên (SV1–SV3), quy trình Git, Trello & chuẩn video OBS. |
| [`docs/workflow.md`](./workflow.md) | Quy trình làm việc hiện tại (đọc ngữ cảnh, phát triển MPA, kiểm thử, Git & CI/CD). |
| [`docs/plan/`](./plan/README.md) | Kế hoạch chuyển đổi đã hoàn tất. [API nền tảng](./plan/core-api.md) và [API component](./plan/components-api.md) dùng để tra cứu khi phát triển. |
| [`docs/requirements/`](./requirements/project-overview.md) | Tổng quan sản phẩm, quy tắc nghiệp vụ, luồng người dùng, danh mục 28 màn hình và tiêu chí nghiệm thu. |
| [`docs/design/`](./design/design-system.md) | Hệ thống thiết kế Cyber Academy, hướng dẫn công thái học UI/UX và quy tắc responsive. |
| [`docs/technical-knowledge/`](./technical-knowledge/README.md) | Kiến trúc thực tế tại root, phân lớp component, mô hình dữ liệu (`db.json` & `src/types/`), Mock API và tech stack. |
| [`docs/project-experience/`](./project-experience/README.md) | Kinh nghiệm triển khai, nhật ký lỗi (`bug-and-fix-log.md`), bài học thực tế và checklist phòng ngừa lỗi. |
| [`docs/quality/`](./quality/test-plan.md) | Kế hoạch kiểm thử và checklist kiểm tra hồi quy cho 4 vai trò + Mock API. |
| [`docs/Usage/Prompts/Prompt UI.md`](./Usage/Prompts/Prompt%20UI.md) | Prompt giao diện gốc, lưu lịch sử. |
| [`docs/Usage/Prompts/Prompt Init.md`](./Usage/Prompts/Prompt%20Init.md) | Prompt tái cấu trúc ban đầu, lưu lịch sử. |
| [Báo cáo sử dụng AI](./Usage/ai-usage-report.md) | Bản nháp cần thành viên bổ sung trước khi nộp. |
| [`PROJECT_PROGRESS.md`](../PROJECT_PROGRESS.md) | Nguồn theo dõi tiến trình chính thức của dự án qua nhiều phiên làm việc. |
| [`README.md`](../README.md) | Trang giới thiệu tổng quan, hướng dẫn cài đặt và chạy 2 terminal (`mock-api` + `dev`). |

---

## 2. Thứ tự đọc bắt buộc khi bắt đầu một nhiệm vụ

1. Đọc [`requirements/project-overview.md`](./requirements/project-overview.md) để hiểu mục tiêu và phạm vi hiện tại.
2. Đọc [`requirements/business-requirements.md`](./requirements/business-requirements.md) để nắm các quy tắc nghiệp vụ bắt buộc.
3. Đọc [kiến trúc MPA](./architecture.md), [`technical-knowledge/architecture.md`](./technical-knowledge/architecture.md), [`technical-knowledge/data-model.md`](./technical-knowledge/data-model.md) và [`technical-knowledge/mock-api.md`](./technical-knowledge/mock-api.md) trước khi sửa cấu trúc, API hoặc state.
4. Đọc [`project-experience/`](./project-experience/README.md) trước khi triển khai hoặc sửa lỗi.
5. Đọc [`PROJECT_PROGRESS.md`](../PROJECT_PROGRESS.md) để nắm trạng thái hiện tại, các lỗi đang mở và bước tiếp theo.

---

## 3. Quy tắc bảo trì tài liệu

1. **Read Before Work:** Không bắt đầu sửa code khi chưa kiểm tra tiến trình, nghiệp vụ, kiến trúc và nhật ký lỗi liên quan.
2. **Learn From Previous Errors:** Tra cứu `bug-and-fix-log.md` trước khi xử lý lỗi mới.
3. **Update Documentation Alongside Code:** Cập nhật các file bị ảnh hưởng song song với thay đổi mã nguồn.
4. **Evidence-Based Documentation:** Chỉ ghi nhận kết quả build/test thực tế đã chạy; phân biệt rõ `CONFIRMED`, `IMPLEMENTED`, `PLANNED`, `UNKNOWN`.
5. **Preserve History:** Không xóa nhật ký lỗi hay lịch sử tiến trình cũ.
