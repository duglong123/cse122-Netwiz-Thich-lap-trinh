# Dữ liệu NetWiz

| Nhu cầu | Điểm truy cập | Nơi sửa dữ liệu |
|---|---|---|
| Làm việc với cấu trúc mới | [createSampleData()](./sample/index.js) | [sample/](./sample/) |
| Chạy giao diện hiện tại khi offline | [createInitialDemoState()](./mockData.js) | [demo/](./demo/) |
| Chạy JSON Server | `npm run mock-api` | [db.json](../../db.json) |

## Đọc dữ liệu mẫu

Ví dụ chạy trong module JavaScript ở thư mục gốc dự án

```js
import { createSampleData } from './src/data/sample/index.js';

const data = createSampleData();
const owned = data.studentCardCollection.filter(row => row.studentId === 'usr-03');
const known = owned.filter(row => row.mastery === 'known');
console.log(`Đã sưu tầm ${owned.length}/${data.protocolCards.length} thẻ`);
console.log(`Đã thuộc ${known.length}/${owned.length} thẻ`);
```

Mỗi lần gọi trả về một bản sao độc lập. Có thể sửa dữ liệu trong bộ nhớ để thử một tình huống khác. Tài khoản chỉ dùng minh họa. Bộ mẫu chưa được nạp vào AppStore.

## Tìm dữ liệu theo nghiệp vụ

Mỗi file JSON chứa một mảng. Tên file dùng dấu gạch ngang, tên trường JavaScript dùng camelCase. Ví dụ [quiz-attempts.json](./sample/quizzes/quiz-attempts.json) tương ứng với `data.quizAttempts`. Khi thêm danh sách mới, khai báo trong [sample/index.js](./sample/index.js) và đối chiếu [đặc tả](../../docs/technical-knowledge/data-schema.md).

| Thư mục trong `sample/` | Nội dung |
|---|---|
| [accounts](./sample/accounts/) | Tài khoản mẫu của ba vai trò |
| [admin](./sample/admin/) | Thiết bị, giao thức và sơ đồ mạng của trang Quản lý thiết bị. HUB-01 được vô hiệu hóa để thử bộ lọc trạng thái |
| [courses](./sample/courses/) | Khóa, quyển, chương, bài học, giao diện chương và thông tin tệp |
| [files](./sample/files/) | Tệp đính kèm, tra theo `storageKey` tính từ `sample/` |
| [classrooms](./sample/classrooms/) | Lớp, ghi danh và lần giao bài thực hành hoặc quiz |
| [learning](./sample/learning/) | Tiến độ, ghi chú, đánh dấu, lịch sử học |
| [quizzes](./sample/quizzes/) | Ngân hàng câu hỏi, đề, lượt làm, từng câu trả lời và câu cần ôn |
| [exercises](./sample/exercises/) | Đề thực hành và bài nộp |
| [labs](./sample/labs/) | Tô pô, mô phỏng gói tin và luyện subnet |
| [cards](./sample/cards/) | Danh mục thẻ và bộ sưu tập của từng sinh viên |
| [gamification](./sample/gamification/) | Hero, cấp độ, vật phẩm, phần thưởng, nhiệm vụ và Boss |
| [feedback](./sample/feedback/) | Góp ý và lượt bình chọn |
| [notifications](./sample/notifications/) | Thông báo và trạng thái đã đọc |
| [governance](./sample/governance/) | Đề xuất sửa bài và nhật ký quản trị |

## Kịch bản ngày 7 tháng 1 năm 2027 (UTC)

- Lê An (`usr-03`) đã hoàn thành bài DNS trong lớp qua `enr-01`. Khi tự học, bài này vẫn đang học dở.
- Hai lớp dùng chung đề `ex-01` với hạn nộp khác nhau. Các bản chụp trong lần giao giữ nguyên nội dung tại thời điểm mở.
- Quiz lấy điểm cao nhất của hai lượt, đạt 10/10. Bài tự luận được 7/10. Theo trọng số 40% và 60%, điểm dự kiến là 8,20/10. Lớp đang mở nên chưa chốt điểm.
- An đã nhận DNS và HTTP, đã thuộc DNS. Thành tựu là 2/3 thẻ, mức ghi nhớ là 1/2. HTTPS mở khi thuộc HTTP.
- Hai giao dịch cho tổng 100 XP, cấp 2 và một bình máu. Kho đồ và kết quả Boss được tính từ giao dịch và lịch sử trận.

Chạy `node --test tests/data.test.js` từ thư mục gốc để kiểm tra bộ mẫu.
