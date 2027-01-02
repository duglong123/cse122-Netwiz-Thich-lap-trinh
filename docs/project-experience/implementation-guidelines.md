# Hướng dẫn Triển khai cho AI Agent (Implementation Guidelines)

Tài liệu này quy định các nguyên tắc bắt buộc khi AI Agent hoặc lập trình viên thực hiện thay đổi trên repository **NetWiz**.

---

## 1. Before Coding (Trước khi viết code)

1. Theo [thứ tự đọc tài liệu](../README.md) để nắm phạm vi, nghiệp vụ, kiến trúc, nhật ký lỗi và tiến trình trước khi sửa mã.
2. **Đọc trực tiếp các file liên quan:** Không đoán tên hàm, props, CSS token hoặc state chỉ dựa vào tên file.
3. Tra [cấu trúc dự án](../project-structure.md), [appStore](../../src/store/appStore.js) và [kiểu JSDoc](../../src/types/index.js). Xác định tệp thuộc phạm vi và các thay đổi đang có của người dùng.

---

## 2. During Coding (Trong quá trình viết code)

1. Dùng lại [CSS và widget](../technical-knowledge/component-architecture.md). Đặt màu tại `src/styles/tokens.css` và bố cục ở trang.
2. Theo [kiến trúc MPA](../architecture.md). Logic chạy được trên Node, UI nhận view model và gọi action, entry nối qua `bootPage`. Dữ liệu mẫu nằm trong `src/data/` và `db.json`.
3. Giữ ranh giới vai trò. Admin chỉ kiểm duyệt, ghi chú mặc định riêng tư, sửa nội dung bài đã công bố trên khóa chung cần đồng thuận. Khi tái đấu, ưu tiên giữ câu sai và đổi câu đúng theo `knowledgeObjective`. Xem [các giới hạn nghiệp vụ](../requirements/business-requirements.md).
4. Xác định thao tác nào lưu cục bộ và thao tác nào gọi [Mock API](../technical-knowledge/mock-api.md).
5. **Xử lý đầy đủ trạng thái biên:** Kiểm tra null/undefined, danh sách rỗng (`EmptyState`), dữ liệu động có 0 phần tử (ví dụ chương mới chưa có câu hỏi), và cleanup timer/listener khi unmount.
6. **Không để lộ secrets:** Không ghi token, mật khẩu thật, API key hoặc dữ liệu cá nhân thật vào code hoặc tài liệu.

---

## 3. After Coding (Sau khi viết code)

1. **Kiểm tra diff & file thay đổi:** Đảm bảo không sửa nhầm file ngoài phạm vi.
2. Theo [kế hoạch kiểm thử](../quality/test-plan.md) cho thay đổi ứng dụng. Khi chỉ sửa Markdown, đối chiếu nguồn và rà các liên kết. Ghi đúng phạm vi đã kiểm tra.
3. **Kiểm tra luồng liên quan:** Kiểm tra tác động chéo giữa 4 vai trò (ví dụ: Admin khóa bài -> Student và Lecturer đều thấy trạng thái khóa; GV biểu quyết đủ 100% -> phiên bản mới tự động công bố).
4. **Cập nhật tài liệu đồng bộ:**
   - Cập nhật [`bug-and-fix-log.md`](./bug-and-fix-log.md) nếu phát hiện hoặc xử lý lỗi mới.
   - Cập nhật [`lessons-learned.md`](./lessons-learned.md) nếu có bài học tái sử dụng.
   - Cập nhật [`docs/technical-knowledge/`](../technical-knowledge/README.md) nếu thay đổi kiến trúc, mô hình dữ liệu, tech stack hoặc quy tắc nghiệp vụ.
   - Cập nhật [`PROJECT_PROGRESS.md`](../../PROJECT_PROGRESS.md) với bằng chứng lệnh chạy thực tế, vấn đề còn tồn tại và bước tiếp theo.
