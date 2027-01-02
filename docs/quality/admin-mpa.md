# Quản trị NetWiz trên MPA

## Cách dùng

Chạy `npm run mock-api` và `npm run dev` ở hai terminal. Mở URL Vite, chọn Quản trị viên. Các màn quản lý cần JSON Server. Nếu bảng báo lỗi, kiểm tra API rồi bấm Thử lại.

- **Người dùng**. Tìm theo họ tên, mã hoặc email. Lọc theo vai và trạng thái. Thêm, sửa, vô hiệu hóa hoặc kích hoạt lại sinh viên và giảng viên. Mở chi tiết để xem điều kiện đổi vai. Tài khoản Admin được bảo vệ. Không xóa vĩnh viễn.
- **Thiết bị mẫu**. Tạo hoặc sửa PC, Switch, Hub, Router. Danh mục ghi vào /devices. Trình tô pô dùng bộ thiết bị có sẵn của nhóm. Vô hiệu hóa hoặc kích hoạt lại để cập nhật trạng thái. Với mẫu đã vô hiệu hóa, nút **Xóa vĩnh viễn** yêu cầu nhập đúng tên mẫu và xóa bản ghi khỏi Mock API.
- **Danh mục chương trình học** nằm dưới thiết bị. Tạo khóa riêng tư với giảng viên hoạt động. Sửa mã, tên, mô tả và cấp độ. Học liệu vẫn do giảng viên soạn.
- **Giới hạn**. Phân quyền trong giao diện demo chỉ phục vụ bài tập. JSON Server không thực thi phân quyền máy chủ. Danh mục đọc trực tiếp từ API, các màn học tập giữ dữ liệu phiên cục bộ để bảo toàn bài đang làm.

## Phạm vi sau khi tách Admin

- Guest, Student, Lecturer, TopologyBoard, bootPage và appStore giữ nguyên như dev tại c0e228f.
- Thay đổi vai và trạng thái chỉ ghi vào /users. Admin không can thiệp vào đăng nhập demo, chọn tài khoản hoặc thu hồi phiên.
- Dashboard đọc /users và bổ sung khóa mới từ /courses vào phần hiển thị. Không ghi dữ liệu này vào phiên học tập. Khi API không sẵn sàng Dashboard dùng dữ liệu phiên.
- Gán giảng viên và sửa thông tin khóa vẫn ghi vào /courses. Đồng bộ các phiên Giảng viên đã mở thuộc phạm vi tích hợp riêng.

Kiểm tra sau khi tách phạm vi đạt 45/45 bài Node và 10/10 bài Chrome với bản sao dữ liệu dev. Vite build tạo đủ 30 tệp HTML. Bộ kiểm thử đã bỏ các ca yêu cầu thay đổi mã đăng nhập, phiên liên vai trò và trình tô pô.

## Nhật ký lịch sử trước khi tách Admin

Các mốc dưới đây mô tả từng phiên bản cũ. Các thay đổi liên vai trò ở #113–115, #125–127 và #129–131 đã được gỡ hoặc giới hạn lại cho Admin. Các số liệu kiểm thử bên dưới thuộc thời điểm thực hiện từng mốc.

- Chạy `node --test tests/*.test.js` đạt 43/43. Chạy 6 ca trong management.test.mjs và 2 ca trong admin-mpa.test.mjs đạt 8/8 với Chrome, Playwright và bản sao db.json. Dùng biến NETWIZ_PLAYWRIGHT và NETWIZ_CHROME theo tests/browser/netwiz.mjs.
- Kiểm tra 72 tổ hợp bộ lọc với 10.000 tài khoản và vòng lặp 10.000 cặp tài khoản, thiết bị ở tầng logic. Đây không phải phép đo tải đồng thời lên máy chủ.
- Chặn GET để thử lại, mô phỏng POST thiết bị trả 503 rồi lưu lại, kiểm tra chiều rộng trang ở 320, 390, 768, 1024 và 1440 px. Kiểm tra ID sau tải lại, bảo toàn học liệu, trạng thái và liên kết.
- Lỗi hồi quy đã xử lý gồm tests/core.test.js cố định 28 trang thay vì 30 (#116) và tests/browser/admin-mpa.test.mjs chỉ chờ 8 chỉ số thay vì 10 (#122b). Cả hai đã chạy lại thành công.
- `npm run build` tạo đủ 30 HTML. Chưa kiểm thử máy chủ xác thực thật hoặc nhiều quản trị viên ghi đồng thời.

## Thay đổi theo commit

Số thứ tự theo kế hoạch nhóm. Bỏ #86 vì #81 đã thực hiện xóa mềm.

| Mốc | Git | Tệp thay đổi | Công dụng |
| --- | --- | --- | --- |
| 64 | d203eed | `pages/admin/user-management.html`<br>`src/components/layout/AcademyShell/AcademyShell.logic.js`<br>`src/features/admin/pages/UserManagement/UserManagement.entry.js`<br>`src/features/admin/pages/UserManagement/UserManagement.layout.css`<br>`src/features/admin/pages/UserManagement/UserManagement.logic.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js`<br>`src/mpa/routes.js` | Tạo trang HTML, đăng ký menu và chặn truy cập trái vai trò. |
| 65 | d018965 | `src/features/admin/pages/UserManagement/UserManagement.layout.css`<br>`src/features/admin/pages/UserManagement/UserManagement.logic.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js`<br>`src/features/admin/pages/catalog.layout.css`<br>`src/features/admin/pages/catalog.logic.js`<br>`src/features/admin/pages/catalog.ui.js` | Đọc /users và dựng bảng tài khoản từ API. |
| 66 | 8e4636e | `src/features/admin/pages/catalog.logic.js`<br>`src/features/admin/pages/catalog.ui.js` | Hiển thị lỗi và nút Thử lại để phục hồi danh sách. |
| 67 | 6662c5d | `src/features/admin/pages/UserManagement/UserManagement.logic.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js`<br>`src/features/admin/pages/catalog.layout.css`<br>`src/features/admin/pages/catalog.ui.js` | Tra cứu theo tên, email hoặc mã bằng một ô. |
| 68 | c4324cc | `src/features/admin/pages/UserManagement/UserManagement.logic.js` | Chuẩn hóa dấu và khoảng trắng để gõ tên tiếng Việt dễ hơn. |
| 69 | 1091274 | `src/features/admin/pages/UserManagement/UserManagement.logic.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js`<br>`src/features/admin/pages/catalog.ui.js` | Lọc riêng sinh viên, giảng viên hoặc quản trị viên. |
| 70 | cdbfc64 | `src/features/admin/pages/UserManagement/UserManagement.logic.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js` | Tách tài khoản đang hoạt động và đã vô hiệu hóa. |
| 71 | ae01844 | `src/features/admin/pages/catalog.layout.css`<br>`src/features/admin/pages/catalog.ui.js` | Đếm kết quả và đặt lại bộ lọc để trở về toàn bộ danh sách. |
| 72 | 678bb72 | `src/features/admin/pages/UserManagement/UserForm.ui.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js`<br>`src/features/admin/pages/catalog.layout.css`<br>`src/features/admin/pages/editor.ui.js` | Mở hộp thoại tạo sinh viên, nhập thông tin hoặc hủy. |
| 73 | 53f6d69 | `src/features/admin/pages/UserManagement/UserForm.logic.js`<br>`src/features/admin/pages/UserManagement/UserForm.ui.js`<br>`src/features/admin/pages/editor.ui.js` | Báo thiếu trường bắt buộc trước khi gửi. |
| 74 | b8a355b | `src/features/admin/pages/UserManagement/UserForm.logic.js` | Kiểm tra cấu trúc email và mã tài khoản. |
| 75 | e33406e | `src/features/admin/pages/UserManagement/UserForm.logic.js`<br>`src/features/admin/pages/UserManagement/UserForm.ui.js` | So sánh email và mã đã có, loại trừ chính bản ghi đang sửa. |
| 76 | 4e01cc9 | `src/features/admin/pages/UserManagement/UserForm.logic.js`<br>`src/features/admin/pages/UserManagement/UserForm.ui.js` | Ghi sinh viên mới vào /users và đọc lại bảng. |
| 77 | 5cc6512 | `src/features/admin/pages/UserManagement/UserForm.logic.js`<br>`src/features/admin/pages/UserManagement/UserForm.ui.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js` | Dùng chung hộp thoại để tạo giảng viên đúng vai. |
| 78 | 0d8c0ac | `src/features/admin/pages/UserManagement/UserForm.logic.js`<br>`src/features/admin/pages/UserManagement/UserForm.ui.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js` | Cập nhật tài khoản sinh viên và giảng viên theo ID. |
| 79 | d10ea96 | `src/features/admin/pages/editor.ui.js` | Giữ dữ liệu khi lỗi mạng để thử lưu lại. |
| 80 | 50c8ce3 | `src/features/admin/pages/catalog.layout.css`<br>`src/features/admin/pages/editor.ui.js` | Đặt con trỏ vào biểu mẫu và chuyển tới thông báo lỗi. |
| 81 | 3844d39 | `src/features/admin/pages/UserManagement/UserForm.logic.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js` | Xác nhận vô hiệu hóa và bảo vệ tài khoản Admin. |
| 82 | 77e407d | `src/features/admin/pages/UserManagement/UserForm.logic.js`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js` | Kích hoạt lại cùng tài khoản để giữ liên kết. |
| 83 | 6bfc351 | `src/features/admin/pages/UserManagement/UserForm.logic.js`<br>`tests/admin-role.test.js` | Đối chiếu lớp và khóa học trước khi cho đổi vai. |
| 84 | bbd4f62 | `src/features/admin/pages/UserManagement/UserForm.logic.js`<br>`src/features/admin/pages/UserManagement/UserForm.ui.js` | Ghi vai mới cho tài khoản đủ điều kiện. |
| 85 | 74679da | `src/features/admin/pages/UserManagement/UserManagement.ui.js`<br>`src/features/admin/pages/editor.ui.js` | Xem chi tiết và lý do bị giới hạn đổi vai. |
| 87 | 2802f4f | `src/features/admin/pages/UserManagement/UserManagement.layout.css`<br>`src/features/admin/pages/UserManagement/UserManagement.ui.js` | Phân biệt trạng thái và nhóm các nút thao tác. |
| 88 | fae3879 | `src/features/admin/pages/catalog.layout.css`<br>`src/features/admin/pages/catalog.ui.js` | Chuyển hàng và bộ lọc sang bố cục hẹp trên di động. |
| 89 | 533ef86 | `pages/admin/device-config.html`<br>`src/components/layout/AcademyShell/AcademyShell.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.entry.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.layout.css`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js`<br>`src/mpa/routes.js` | Thêm trang thiết bị vào menu và giới hạn cho Admin. |
| 90 | f81493f | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.layout.css`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js`<br>`src/services/api/deviceService.js` | Đọc /devices và hiển thị loại, tên, IPv4. |
| 91 | c56ccfe | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js`<br>`src/features/admin/pages/catalog.ui.js` | Tải lại thiết bị khi trình duyệt báo có mạng trở lại. |
| 92 | 0655a60 | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js` | Lọc mẫu theo loại thiết bị. |
| 93 | 36a4b08 | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js` | Tra cứu tên hoặc địa chỉ IP. |
| 94 | 49df097 | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js`<br>`src/features/admin/pages/catalog.ui.js` | Đếm từng loại trong kết quả hiện tại. |
| 95 | 540aee2 | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceForm.ui.js` | Nhập tên, loại và IP trong hộp thoại tạo mẫu. |
| 96 | a67f1b9 | `src/features/admin/pages/DeviceConfiguration/DeviceForm.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceForm.ui.js` | Chặn thiếu tên, trùng tên hoặc sai loại. |
| 97 | 2645ec3 | `src/features/admin/pages/DeviceConfiguration/DeviceForm.logic.js` | Dùng quy tắc IPv4 của trình tô pô khi có nhập IP. |
| 98 | 60729d0 | `src/features/admin/pages/DeviceConfiguration/DeviceForm.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceForm.ui.js` | Ghi mẫu mới lên API để giữ sau khi tải lại. |
| 99 | 16b95d3 | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceForm.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceForm.ui.js` | Sửa đúng mẫu theo ID và giữ các trường khác. |
| 100 | 2fa7c9d | `src/features/admin/pages/DeviceConfiguration/DeviceForm.logic.js` | Đọc lại khi mất phản hồi để tránh gửi lặp. |
| 101 | 3e4bbed | `src/features/admin/pages/DeviceConfiguration/DeviceForm.ui.js`<br>`src/features/admin/pages/editor.ui.js` | Gắn hướng dẫn nhập liệu với trường tương ứng. |
| 102 | c167546 | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.layout.css` | Cho địa chỉ và thao tác xuống dòng ở màn hình nhỏ. |
| 103 | f4fef72 | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.layout.css`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js`<br>`src/features/admin/pages/catalog.ui.js` | Tách bảng khóa học khỏi trạng thái tải của thiết bị. |
| 104 | e372dd0 | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js` | Tìm khóa học theo tên hoặc mã. |
| 105 | f9f7d8a | `src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js` | Lọc theo ba cấp độ. |
| 106 | af92d85 | `src/features/admin/pages/DeviceConfiguration/CourseForm.ui.js`<br>`src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.ui.js` | Tạo hộp thoại chung cho thêm và sửa khóa học. |
| 107 | fcb95d7 | `src/features/admin/pages/DeviceConfiguration/CourseForm.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/CourseForm.ui.js` | Chặn trùng mã, thiếu tên và cấp độ ngoài danh sách. |
| 108 | 5a83c6a | `src/features/admin/pages/DeviceConfiguration/CourseForm.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/CourseForm.ui.js` | Chọn giảng viên đang hoạt động khi tạo khóa. |
| 109 | c6feee8 | `src/features/admin/pages/DeviceConfiguration/CourseForm.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/CourseForm.ui.js` | Tạo khóa riêng tư với danh sách chương rỗng. |
| 110 | 136d35c | `src/features/admin/pages/DeviceConfiguration/CourseForm.logic.js`<br>`src/features/admin/pages/DeviceConfiguration/CourseForm.ui.js` | Chỉ cập nhật thông tin mô tả, giữ nguyên học liệu. |
| 111 | e5f81a1 | `src/features/admin/pages/AdminDashboard/AdminDashboard.logic.js`<br>`src/features/admin/pages/AdminDashboard/AdminDashboard.ui.js` | Đi thẳng từ tổng quan đến hai màn quản lý. |
| 112 | 825e699 | `src/features/admin/pages/AdminDashboard/AdminDashboard.logic.js`<br>`src/store/appStore.js` | Làm mới số tài khoản và số đã vô hiệu hóa từ danh bạ API. |
| 113 | 14866f0 | `src/features/guest/pages/CoursePreview/CoursePreview.logic.js`<br>`src/features/guest/pages/LandingPage/LandingPage.logic.js`<br>`src/features/guest/pages/LoginPage/LoginPage.logic.js`<br>`src/store/appStore.js` | Chặn đăng nhập demo bằng tài khoản bị vô hiệu hóa. |
| 114 | 34b023e | `src/features/guest/pages/LoginPage/authAccounts.logic.js`<br>`src/store/appStore.js` | Đối chiếu vai và ID khi đăng nhập demo. |
| 115 | 6762226 | `src/components/ui/TopologyBoard/TopologyBoard.ui.js`<br>`src/features/student/pages/TopologyEditor/TopologyEditor.logic.js` | Sao chép tên và IP mẫu vào nút mới, giữ công cụ mặc định khi mất mạng. |
| 116 | 2f55533 | `tests/browser/management.test.mjs`<br>`tests/core.test.js` | Kiểm tra 30 tệp HTML và quyền truy cập của bốn vai trò. |
| 117 | b20252c | `tests/browser/management.test.mjs` | Kiểm tra tạo, sửa và dữ liệu trùng trên Chrome. |
| 118 | ec61b43 | `tests/admin-login.test.js`<br>`tests/browser/management.test.mjs` | Kiểm tra đổi vai, xóa mềm, khôi phục, đăng nhập và thống kê. |
| 119 | de5bc4a | `tests/browser/management.test.mjs` | Kiểm tra lỗi ghi thiết bị, thử lại, sửa và tải lại. |
| 120 | d76ad2d | `tests/browser/management.test.mjs` | So sánh học liệu trước và sau khi sửa thông tin khóa học. |
| 121 | b3fc034 | `tests/admin-volume.test.js`<br>`tests/browser/management.test.mjs` | Thử dữ liệu lớn, lỗi tải danh sách và năm chiều rộng. |
| 122 | ea220f2 | `tests/admin-topology.test.js` | Lưu sơ đồ rồi đổi mẫu hoặc ngắt API để kiểm tra bản đã lưu. |
| 122b | 47d9882 | `tests/browser/admin-mpa.test.mjs` | Vô hiệu hóa một sinh viên thử nghiệm để kiểm tra đủ 10 chỉ số. |
| 123 | Tài liệu | README.md, docs/architecture.md, docs/project-structure.md, docs/screen-list.md, docs/quality/admin-mpa.md | Đồng bộ số trang và ghi kết quả kiểm thử. |

## Nghiệm thu bổ sung #124–139

| Mốc | Tệp hoặc module | Thay đổi và mục đích |
| --- | --- | --- |
| 124 d35b03b | tests/admin-sync.test.js | Tái hiện Dashboard vẫn hiện 3 khi API có 4 khóa. |
| 125 d99eb23 | src/store/appStore.js | Thêm khóa mới từ API vào phiên đã lưu. |
| 126 a4619fb | tests/admin-sync.test.js | Tái hiện tên khóa cũ ở phiên Giảng viên. |
| 127 2375fa9 | src/store/appStore.js | Đồng bộ thông tin mới hơn theo updatedAt, giữ chương cục bộ. |
| 128 676574f | tests/admin-sync.test.js | Kiểm tra các vai, trạng thái và liên kết lớp, khóa. |
| 129 027d585 | appStore.js và admin-sync.test.js | Xử lý danh bạ trống và chọn tài khoản khả dụng khi không chỉ định ID. |
| 130 dab77cd | tests/admin-sync.test.js | Tái hiện phiên cũ vẫn còn quyền sau khi đổi vai hoặc khóa tài khoản. |
| 131 37184a5 | appStore.js, src/mpa/bootPage.js, admin-sync.test.js | Kiểm tra khi đồng bộ hoặc trở lại tab. Tách đăng ký cục bộ khỏi tài khoản quản lý. |
| 132 39a5de5 | catalog.logic.js, catalog.ui.js, catalog.layout.css, UserManagement.logic.js, admin-sync.test.js | 10 tài khoản mỗi trang. Lọc đưa về đầu và tự điều chỉnh trang cuối. |
| 133 8157a3c | catalog.logic.js, catalog.ui.js, DeviceConfiguration.logic.js, admin-sync.test.js | Tách phân trang thiết bị và khóa. Thống kê trên toàn bộ kết quả lọc. |
| 134 a87b4c9 | catalog.layout.css | Co hộp thoại, tăng vùng bấm trên màn hình hẹp và thấp. |
| 135 a843962 | editor.ui.js, catalog.ui.js, catalog.layout.css | Nhãn trường, liên kết tiêu đề bảng và viền khi dùng bàn phím. |
| 136 b2b00d8 | tests/browser/management.test.mjs | Kiểm tra 100, 500, 1.000 bản ghi mỗi bảng bằng phản hồi API mô phỏng. |
| 137 92ca552 | tests/browser/management.test.mjs, admin-mpa.test.mjs, netwiz.mjs | Kiểm tra ba vai, đặt đúng ID Admin và hỗ trợ NETWIZ_TEST_DB. |
| 138 467c68c | docs/quality/testing-checklist.md, test-plan.md | Cập nhật phạm vi 30 trang và đánh dấu các ca đã thử. |
| 139 | docs/quality/admin-mpa.md | Ghi kết quả và giới hạn của đợt nghiệm thu. |

### Kết quả

- Node đạt 52/52. Build Vite tạo 30 HTML. Các ca tái hiện lỗi ở #124, #126 và #130 thất bại trước khi sửa và đạt sau khi sửa.
- Chrome đạt ca danh mục lớn và ca tạo khóa ở 390 × 680, kiểm tra Dashboard, mở Tạo lớp với Giảng viên và thử URL Admin ở vai Sinh viên. Thời gian từ điều hướng đến khi thấy bảng trong 6 lượt từ 699 đến 2.288 ms. Đây là số đo trên một máy với phản hồi mô phỏng, không phải cam kết hiệu năng API.
- Kiểm tra dữ liệu riêng tư đạt. Hồi quy Kiểm duyệt lần đầu hết 60 giây khi mở trang chủ. Lần hai hết thời gian đợi số tài khoản bị vô hiệu hóa. Sau khi đặt phiên Admin trước khi mã Dashboard chạy thay vì ghi từ trang 403, tests/browser/admin-mpa.test.mjs đạt 2/2 với tệp mẫu lấy từ Git. Không hạ điều kiện kiểm tra chỉ số.
- Phân trang phía trình duyệt vẫn tải toàn bộ danh mục. Thu hồi quyền diễn ra khi đồng bộ hoặc trở lại tab có kết nối. Kiểm thử hai store dùng bộ nhớ mô phỏng. Xem thêm [các ca còn mở](testing-checklist.md).
