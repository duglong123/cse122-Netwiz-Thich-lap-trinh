# Dữ liệu mẫu NetWiz

Bộ mẫu độc lập theo [đặc tả dữ liệu](../../docs/technical-knowledge/data-schema.md). Mỗi file JSON chứa các danh sách cùng nhóm nghiệp vụ. Trường `schemaVersion` ở cấp file nhận diện định dạng mẫu. Tài khoản là giả lập, không dùng để đăng nhập. Ứng dụng vẫn đọc `db.json` ở thư mục gốc.

| File | Nội dung |
|---|---|
| [users.json](./users.json) | users |
| [courses.json](./courses.json) | courses, books, chapters, lessons, attachments, chapterVisualThemes |
| [classrooms.json](./classrooms.json) | classrooms, enrollments, classroomAssignments |
| [learning.json](./learning.json) | learningProgress, notes, bookmarks |
| [assessments.json](./assessments.json) | questions, quizzes, quizQuestions, quizAttempts, questionAttempts, wrongAnswers, exercises, exerciseSubmissions |
| [labs.json](./labs.json) | topologySimulationLabs, subnetLabExercises, subnetLabAttempts |
| [cards.json](./cards.json) | protocolCards, studentCardCollection |
| [gamification.json](./gamification.json) | levelThresholds, heroProfiles, inventoryItems, interactiveMissions, missionCompletions, rewardTransactions, bosses, bossAttempts |
| [community.json](./community.json) | guestFeedback, feedbackVotes, notifications, notificationReceipts |
| [history.json](./history.json) | changeProposals, learningActivities, auditLogs |

## Theo dõi sinh viên Lê An (`usr-03`)

- Trong `learning.json`, cùng bài DNS có tiến độ tự học riêng và tiến độ đã hoàn thành theo ghi danh `enr-01`.
- Trong `classrooms.json`, hai lớp cùng nhận đề `ex-01` vào hai hạn khác nhau. Bản chụp trong mỗi lần giao giữ nguyên đề tại thời điểm mở.
- Trong `assessments.json`, lần đầu chọn sai và lần hai chọn đúng. Chính sách lấy điểm cao nhất cho quiz cho kết quả 10/10. Bài tự luận đạt 7/10. Điểm dự kiến theo trọng số 40% và 60% là 8,20/10. Lớp đang mở nên chưa chốt điểm.
- Trong `cards.json`, sinh viên đã nhận DNS và HTTP, đã thuộc DNS. Thành tựu là 2/3 thẻ, mức ghi nhớ là 1/2. Thẻ HTTPS mở khi thuộc HTTP.
- Hai giao dịch trong `gamification.json` cho tổng 100 XP, cấp 2 và một bình máu. Tính kho đồ và kết quả Boss từ giao dịch và lịch sử trận khi đọc.

Mốc thời gian mẫu là ngày 7 tháng 1 năm 2027 theo UTC. Tệp đính kèm được tra theo đường dẫn tương đối từ thư mục này.
