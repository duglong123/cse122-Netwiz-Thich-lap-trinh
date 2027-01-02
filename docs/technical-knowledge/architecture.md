# Vòng đời trang và trạng thái MPA

[Kiến trúc chung](../architecture.md) quy định ranh giới UI, logic và dữ liệu. [Danh mục màn hình](../screen-list.md) liệt kê 28 URL, quyền và tham số. Mỗi lần chuyển trang, trình duyệt tải HTML mới và tạo lại store trong bộ nhớ.

## Từ URL tới giao diện

1. HTML khai báo `data-root` và đọc theme trước khi nạp CSS. Entry gọi [bootPage](../../src/mpa/bootPage.js) với `routeId`, `createLogic` và `mountUI`.
2. [Guard](../../src/mpa/guard.logic.js) đọc quyền từ [bảng route](../../src/mpa/routes.js). Khi vai trò không hợp lệ, trang chuyển tới `403.html?from=<routeId>`. ID lạ trong bộ điều hướng dẫn tới `404.html`. Máy chủ tĩnh tự xử lý yêu cầu đến tệp không tồn tại.
3. `bootPage` đồng bộ theme, gắn shell, toast và icon, đọc query rồi nối `logic.subscribe(vm => ui.update(vm))`. Đổi vai trò làm mất quyền sẽ đưa người dùng về trang mặc định của vai trò mới.
4. [appStore](../../src/store/appStore.js) lưu state, phát các sự kiện `change:state`, `change:role`, `change:display`, `change:api` và `change:toasts`. Trang lắng nghe `storage` từ tab khác và gọi `syncFromApi()` ở nền. Xem [điều kiện nạp và ghi API](./mock-api.md).

## Khóa localStorage

| Key | Mục đích | Giá trị |
|---|---|---|
| `netwiz_superhero_demo_v3_state` | Lưu `PersistedDemoState` làm bộ nhớ đệm / offline fallback | JSON |
| `netwiz_v3_theme` | Lưu lựa chọn giao diện Sáng / Tối | `'dark'` \| `'light'` |
| `netwiz_v3_calm_mode` | Lưu trạng thái chế độ Dịu mắt | `'true'` \| `'false'` |
| `netwiz_guest_topic_feedback_v1` | Danh sách góp ý chủ đề mạng (`TopicFeedback`) | JSON |
| `netwiz_guest_topic_votes_v1` | Danh sách chủ đề Guest đã bình chọn (`TopicFeedback`) | JSON |
| `netwiz_student_topologies_v1` | Sơ đồ tô pô nháp/đã lưu/lưu trữ (`TopologyEditor`) | JSON |
| `netwiz_student_packet_scenarios_v1` | Kịch bản mô phỏng gói tin tùy chỉnh (`PacketSimulation`) | JSON |
| `netwiz_student_calc_submissions_v1` | Nháp & bài nộp bài tập CIDR/Subnet (`NetworkCalculation`) | JSON |
| `netwiz_student_flashcards_v1` | Trạng thái thuộc thẻ giao thức (`ProtocolFlashcards`) | JSON |
| `netwiz_mpa_registered_accounts_v1` | Tài khoản đăng ký mô phỏng và giá trị băm mật khẩu | JSON |

Điểm chấm và mẫu tô pô của giảng viên nằm trong state chung (`lecturerSubmissions`, `lecturerTopologyTemplates`). Trang tạo bài tập dùng `questions` và cấu hình Boss của chương. Các khóa riêng của phòng Lab sinh viên không tự chuyển thành bài nộp của giảng viên.

## Phạm vi phiên

Các trang cần cùng origin để đọc chung dữ liệu cục bộ. Khi đổi cổng giữa Vite dev và preview, trình duyệt dùng vùng lưu trữ khác. Trên GitHub Pages, liên kết chỉ mang ID. Người nhận cần có bản ghi tương ứng trong dữ liệu của họ.
