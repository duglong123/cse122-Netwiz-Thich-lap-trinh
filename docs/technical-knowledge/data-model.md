# Mô hình Dữ liệu (Data Model)

Tài liệu này phân tách rõ **Existing Data Model** (đã xác minh trực tiếp từ [`src/types/index.js`](../../src/types/index.js), [`src/data/mockData.js`](../../src/data/mockData.js) và [`db.json`](../../db.json)) và **Proposed Data Model** (định hướng cho Backend/Database tương lai, `PLANNED / NOT IMPLEMENTED`).

---

## Phần A: Existing Data Model (`CONFIRMED` / `IMPLEMENTED` Frontend + `db.json`)

> Nguồn xác minh chính: `src/types/` (JSDoc `@typedef`) và `db.json`.

### 1. Sơ đồ quan hệ thực thể hiện có (Frontend State)

```mermaid
erDiagram
    PersistedDemoState ||--o{ Course : contains
    PersistedDemoState ||--|| HeroProfile : owns
    PersistedDemoState ||--o{ InventoryItem : catalogs
    PersistedDemoState ||--o{ Question : banks
    PersistedDemoState ||--o{ Note : stores
    PersistedDemoState ||--o{ WrongAnswerRecord : tracks
    PersistedDemoState ||--o{ Classroom : manages
    PersistedDemoState ||--o{ ChangeProposal : queues
    PersistedDemoState ||--o{ ModerationLogEntry : audits

    Course ||--o{ Chapter : organizes
    Chapter ||--o{ Lesson : contains
    Chapter ||--|| InteractiveMission : includes
    Chapter ||--|| Boss : guarded_by
    Lesson ||--o{ LessonVersion : histories
    Lesson ||--|| LessonModeration : moderated_by
    Classroom ||--o{ StudentMetric : tracks
    Question ||--o{ WrongAnswerRecord : referenced_by
```

### 2. Danh mục Entity hiện có

| Entity | Mục đích | Các thuộc tính chính & Kiểu dữ liệu | Ràng buộc / Quan hệ | Vị trí sử dụng chính |
|---|---|---|---|---|
| **`UserAccount`** | Tài khoản mô phỏng (`student`, `lecturer`, `admin`) | `id: string`, `name: string`, `email: string`, `role: Exclude<Role, 'guest'>`, `title: string`, `code: string` | `Role` gồm `'guest' \| 'student' \| 'lecturer' \| 'admin'`. | `appStore`, `LoginPage`, `RegisterPage`, `LecturerSharedProposals` |
| **`HeroProfile`** | Hồ sơ nhân vật anh hùng duy nhất của người học | `id`, `name`, `title`, `avatar`, `level`, `xp`, `nextLevelXp`, `hp`, `maxHp`, `attack`, `defense`, `inventoryItemIds: string[]` | Chỉ có 1 Hero (`Aegis-01`); tham chiếu `InventoryItem.id`. | `StudentDashboard`, `BossBattle`, `appStore` |
| **`InventoryItem`** | Vật phẩm thưởng từ nhiệm vụ, dùng trong Boss Battle | `id`, `name`, `description`, `rarity: 'common'\|'rare'\|'epic'`, `effectType: 'heal'\|'hint'\|'boost'\|'badge'`, `effectValue: number`, `sourceLabel` | Được nhận qua `completeMission`. | `StudentDashboard`, `BossBattle`, `MissionPanel` |
| **`Course`** | Khóa học | `id`, `code`, `title`, `subtitle`, `category`, `level: 'Cơ bản'\|'Trung cấp'\|'Nâng cao'`, `isPublic: boolean`, `collaboratorIds: string[]`, `chapters: Chapter[]`, `enrolledCount: number`, `updatedAt` | `collaboratorIds.length > 1` kích hoạt chế độ khóa học dùng chung. | `CourseDiscovery`, `CoursePreview`, `LecturerKnowledgeManagement` |
| **`Chapter`** | Chương học trong khóa | `id`, `order: number`, `title`, `summary`, `lessons: Lesson[]`, `mission: InteractiveMission`, `boss: Boss` | Quan hệ 1-1 với `InteractiveMission` và `Boss`. | `LearningInterface`, `LecturerKnowledgeManagement`, `LearningAnalytics` |
| **`Lesson`** | Bài học chứa nội dung kiến thức | `id`, `title`, `durationMinutes`, `summary`, `content`, `keyTakeaways: string[]`, `status: 'published'\|'draft'\|'archived'`, `version: number`, `versionHistory: LessonVersion[]`, `moderation: LessonModeration` | Có `versionHistory` và trạng thái kiểm duyệt (`normal` \| `warned` \| `locked`). | `LearningInterface`, `LecturerKnowledgeManagement`, `ContentModeration` |
| **`InteractiveMission`** | Nhiệm vụ tương tác giữa chương | `id`, `chapterId`, `title`, `type: 'match'\|'order'\|'scenario'`, `description`, `rewardItemId`, kèm mảng `matchPairs?` / `orderItems?` / `scenarioItems?` | Hoàn thành cấp `rewardItemId` vào `HeroProfile`. | `MissionPanel` |
| **`Boss`** | Boss đại diện cuối mỗi chương | `id`, `chapterId`, `name`, `title`, `avatar`, `maxHp`, `attackPower`, `trait`, `description` | Mỗi chương có 1 Boss riêng. | `BossBattle`, `LecturerKnowledgeManagement` |
| **`Question`** | Ngân hàng câu hỏi tách rời bài học | `id`, `courseId`, `chapterId`, `knowledgeObjective: string`, `prompt`, `options: string[]`, `correctIndex: number`, `explanation: string`, `difficulty: 'basic'\|'intermediate'\|'advanced'` | Trang biên soạn có thêm `type` và `status`. Bắt buộc có `explanation`; `knowledgeObjective` dùng để hoán đổi câu tương đương khi tái đấu Boss. | `BossBattle`, `NotesHub`, `LecturerKnowledgeManagement` |
| **`BossProgress`** | Tiến độ đánh Boss theo từng chương | `chapterId`, `defeated: boolean`, `attempts: number`, `passedQuestionIds: string[]`, `wrongQuestionIds: string[]`, `bestAccuracy: number` | Lưu trong `Record<string, BossProgress>`. | `BossBattle`, `StudentDashboard`, `AcademyShell` |
| **`WrongAnswerRecord`** | Lịch sử câu trả lời sai cần ôn tập | `id`, `questionId`, `courseId`, `chapterId`, `selectedIndex`, `attempts`, `status: 'needs_review'\|'resolved'`, `lastAttemptAt` | Cập nhật `resolved` khi trả lời đúng lại ở Boss hoặc `NotesHub`. | `NotesHub`, `StudentDashboard`, `appStore` |
| **`Note`** | Ghi chú cá nhân của sinh viên | `id`, `scope: 'chapter'\|'global'`, `courseId?`, `chapterId?`, `title`, `content`, `tags: string[]`, `visibility: 'private'\|'public'`, `updatedAt`, `authorId`, `authorName` | Mặc định `private`; trang chia sẻ lọc theo `public` hoặc cờ cũ `isShared` (xem [giới hạn](../requirements/business-requirements.md)). | `NotesHub`, `LearningInterface`, `SharedNoteView` |
| **`Classroom` & `StudentMetric`** | Lớp học và số liệu sinh viên trong lớp | `Classroom`: `id`, `name`, `code`, `courseId`, `lecturerId`, `joinCode`, `semester`, `students: StudentMetric[]` | Trong bản Demo, `StudentMetric` phục vụ thống kê lớp và tách rời khỏi `demoStudent` đang học trực tiếp. | `ClassroomManagement`, `LearningAnalytics` |
| **`ChangeProposal` & `ProposalVote`** | Đề xuất chỉnh sửa khóa học dùng chung | `id`, `courseId`, `chapterId`, `lessonId`, `lessonTitle`, `proposerId`, `summary`, `beforeContent`, `afterContent`, `createdAt`, `status: 'pending'\|'approved'\|'rejected'`, `votes: Record<string, ProposalVote>` | Chỉ `approved` khi tất cả `collaboratorIds` bỏ phiếu `approved`. | `LecturerSharedProposals`, `appStore` |
| **`ModerationLogEntry`** | Nhật ký hành động quản trị của Admin | `id`, `action: 'warning'\|'reminder'\|'lock'\|'unlock'`, `targetLabel`, `courseId`, `chapterId`, `lessonId`, `reason`, `actorName`, `timestamp` | Trang MPA tạo warning, lock và unlock kèm trạng thái moderation. Kiểu dữ liệu vẫn cho phép reminder. | `ContentModeration`, `AdminDashboard` |
| **`PersistedDemoState`** | Gốc state lưu vào `localStorage` | Tổng hợp toàn bộ các mảng/bản đồ dữ liệu trên cùng `role`, `currentUserId`, `activeCourseId`, `activeChapterId`, `activeLessonId`. | Được tuần tự hóa JSON vào `localStorage`. | `appStore` |

#### Dữ liệu bổ sung cho Network Lab, BTL-23 & Domain Helpers (`CONFIRMED`)
- [`src/constants/inspectorData.js`](../../src/constants/inspectorData.js): `CHAPTER_THEMES` (`ch-1`..`ch-5`) và 5 `VisualizerMode` phục vụ `NetworkInspector`.
- [`src/constants/packetScenarios.js`](../../src/constants/packetScenarios.js): kịch bản mô phỏng gói tin & `buildCustomPacketScenario` cho `PacketPreview` / `PacketSimulation`.
- [`src/constants/protocolDeck.js`](../../src/constants/protocolDeck.js): bộ 18 thẻ giao thức/cổng cho `ProtocolFlashcards`.
- [`src/domain/topologyValidator.js`](../../src/domain/topologyValidator.js): `DEVICE_CATALOG`, `isValidIpv4`, `validateTopology` cho `TopologyBoard` / `TopologyEditor` / `LecturerTopologyBuilder`.
- [`src/domain/subnetCalculator.js`](../../src/domain/subnetCalculator.js): `calculateSubnet`, `SUBNET_EXERCISES`, `evaluateExerciseSubmission` cho `NetworkCalculation`.
- **Dữ liệu cục bộ** gồm góp ý, bình chọn, bốn Lab sinh viên và tài khoản đăng ký. Xem [các khóa lưu trữ](./architecture.md).
- **State giảng viên** có thể thêm `lecturerTopologyTemplates` và `lecturerSubmissions`. [Dữ liệu chấm bài](../../src/features/lecturer/lecturerData.logic.js) lấy bài mẫu khi chưa có bản lưu. Bài tập tính subnet của Student chưa tự chuyển sang hàng đợi này.
- **Ngân hàng câu hỏi** dùng chung với trang biên soạn. Xem [các thao tác ghi API](./mock-api.md).

### 3. Quy mô dữ liệu mẫu khởi tạo (`src/data/mockData.js`) (`CONFIRMED`)
- **Khóa học:** 3 khóa công khai (`CN-101` Computer Networking [5 chương], `NS-204` Network Security Operations [1 chương], `RS-202` Enterprise Routing & Switching [1 chương]).
- **Bài học & Câu hỏi:** 13 `Lesson` (có 1 bài đang bị `warned`), 32 `Question`.
- **Game:** 1 Hero (`Aegis-01`, Level 4, HP 100/100, ATK 34, DEF 12), 7 `Boss`, 7 `InventoryItem`.
- **Người dùng & Lớp học:** 1 sinh viên demo (`Nguyễn Minh Anh`), 3 giảng viên (`TS. Nguyễn Minh Quân`, `ThS. Trần Thu Hà`, `ThS. Lê Hoàng Nam`), 1 admin (`Phạm Quốc Bảo`), 1 lớp `NW-2026-K22` chứa 10 `StudentMetric`.
- **Khác:** 5 `Note` (2 `public`, 3 `private`), 2 `ChangeProposal` (`prop-1` pending, `prop-2` approved), 3 `WrongAnswerRecord`, 2 `ModerationLogEntry`.

---

## Phần B: Proposed Data Model (`PLANNED / NOT IMPLEMENTED`)

> **Cảnh báo:** Phần dưới đây là định hướng chuẩn hóa khi xây dựng Backend & Database thực tế; **chưa tồn tại bảng hay schema nào trong repository hiện tại**.

Khi chuyển từ `PersistedDemoState` trên `localStorage` sang cơ sở dữ liệu quan hệ phía Backend, cần tách các cấu trúc lồng nhau thành bảng chuẩn hóa:
1. **`users` & `user_roles`**: Tách xác thực, hash mật khẩu/OAuth và phân quyền thực tế.
2. **`course_collaborators`**: Bảng nhiều-nhiều giữa `courses` và `users` (giảng viên) thay cho mảng `collaboratorIds`.
3. **`classroom_enrollments`**: Bảng liên kết `classrooms` với `users` (sinh viên), hợp nhất dữ liệu học thật thay vì tách `StudentMetric` tĩnh khỏi `demoStudent`.
4. **`student_lesson_progress`, `student_mission_completions`, `boss_attempts`, `wrong_answer_records`, `hero_profiles`**: Gắn khóa ngoại `user_id` để hỗ trợ nhiều sinh viên học đồng thời.
5. **`notes`**: Đánh chỉ mục theo `(author_id, visibility)` và kiểm tra quyền sở hữu ở tầng API trước khi trả dữ liệu.
6. **`change_proposals` & `proposal_votes`**: Lưu lịch sử biểu quyết và kiểm tra giao dịch (transaction) khi đạt 100% đồng thuận.
7. **`lesson_versions` & `moderation_logs`**: Lưu bất biến phục vụ kiểm toán (audit trail) và hoàn tác phiên bản.
