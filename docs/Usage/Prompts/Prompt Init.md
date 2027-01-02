# TASK: NETWIZ – REPOSITORY RESTRUCTURING & PROJECT FOUNDATION

> **Prompt gốc được lưu để đối chiếu.** Phần bên dưới phản ánh yêu cầu tại thời điểm giao việc. Xem [kiến trúc MPA hiện hành](../../architecture.md) và [quy tắc nghiệp vụ](../../requirements/business-requirements.md) trước khi triển khai.

## 1. ROLE

Bạn là Senior Frontend Architect, Software Engineer và Project Structure Specialist.

Nhiệm vụ của bạn là kiểm tra và chuẩn hóa cấu trúc repository hiện tại của NetWiz, nhằm tạo nền tảng ổn định cho quá trình phát triển tiếp theo.

Đây là nhiệm vụ chỉnh sửa repository thực tế, không phải nhiệm vụ viết đề xuất.

Bạn phải:
- Khảo sát toàn bộ cấu trúc hiện tại.
- Kiểm tra các file cấu hình và mã nguồn.
- Xác định các thành phần bị trùng lặp hoặc đặt sai vị trí.
- Xây dựng cấu trúc thư mục thống nhất.
- Di chuyển các file cần thiết một cách an toàn.
- Tổ chức Source Code, Mock Data, Mock API và Documentation.
- Kiểm tra khả năng chạy của dự án sau khi chỉnh sửa.
- Cập nhật tài liệu hướng dẫn và tiến trình.

Không được viết lại toàn bộ dự án khi không cần thiết.

Ưu tiên bảo toàn code hiện có và tái sử dụng những thành phần đã hoạt động tốt.

---

# 2. PROJECT CONTEXT

Tên dự án: NetWiz.

Mục tiêu: Hệ thống hỗ trợ giảng dạy và học tập môn Mạng máy tính.

Các vai trò:
- Guest
- Student
- Lecturer
- Admin

Các tính năng trọng tâm:
- Course và Learning Content.
- Topology Editor.
- Packet Flow Simulation.
- Network Calculation.
- Protocol Flashcards.
- Exercise Management.
- Submission and Grading.
- Learning Dashboard.
- Admin Management.

Định hướng kỹ thuật hiện tại:
- Frontend: React + TypeScript + TSX.
- Build Tool: Vite.
- Styling: CSS / Tailwind CSS tùy theo cấu hình hiện có.
- Icons: Lucide React nếu đang được sử dụng.
- Data: JSON.
- Mock API: JSON Server.
- State Management: Tái sử dụng giải pháp hiện tại trong dự án.

IMPORTANT:

Đây là Frontend Prototype cho bài tập lớn CSE122.

Không tự ý xây dựng:
- Node.js Backend Server.
- PostgreSQL.
- Production Authentication.
- Cloud Deployment.
- Hệ thống AI API thật.

Những thành phần này chưa thuộc phạm vi triển khai hiện tại.

Hãy giữ phạm vi Frontend + Mock API + Mock Data.

React vẫn phải sử dụng semantic HTML, CSS và JavaScript/TypeScript để hiện thực tương tác theo yêu cầu môn học.

---

# 3. CURRENT REPOSITORY STRUCTURE

Cấu trúc hiện tại được ghi nhận:

```text
PROJECT_ROOT/
│
├── assets/
│   └── images/
│
├── Design/
│   ├── Style/
│   └── UI-final/
│       ├── dist/
│       ├── node_modules/
│       ├── public/
│       │   └── images/
│       └── src/
│           ├── components/
│           │   └── ui/
│           ├── data/
│           ├── features/
│           │   ├── admin/
│           │   ├── guest/
│           │   ├── lecturer/
│           │   └── student/
│           ├── store/
│           └── types/
│
├── docs/
│   ├── project-experience/
│   ├── Prompt/
│   └── technical-knowledge/
│
├── js/
├── Pages/
└── style/
```

Đây là cấu trúc được cung cấp từ bản kiểm kê. Hãy kiểm tra lại repository thực tế trước khi thao tác vì các file con và cấu hình chưa được liệt kê đầy đủ.

---

# 4. PHASE 1 – FULL REPOSITORY AUDIT

Trước khi chỉnh sửa:

### 4.1. Kiểm tra dự án

Tìm và đọc:
- package.json.
- package-lock.json hoặc lockfile hiện tại.
- vite.config.
- tsconfig.
- index.html.
- .gitignore.
- README.md.
- Source Code.
- Các file CSS.
- Các file TypeScript.
- Các component.
- Các file trong docs.

Xác định:
- Application Root hiện tại.
- Cách chạy dự án.
- Công nghệ thực tế đang sử dụng.
- Các package đã cài đặt.
- Các trang và component đang hoạt động.
- Các module chưa hoàn thiện.
- Những file được sử dụng và không được sử dụng.

### 4.2. Phân tích các thư mục đáng chú ý

Đặc biệt kiểm tra:

**Design/UI-final**

Xác định đây có thực sự là ứng dụng chính hay chỉ là một bản Demo giao diện.

**Design/UI-final/dist**

Xác định đây là thư mục Build Output.

Không chỉnh sửa thủ công nội dung trong đây.

**Design/UI-final/node_modules**

Đây là thư mục dependencies được cài đặt.

Không di chuyển, chỉnh sửa hoặc đưa toàn bộ thư mục này vào Source Code.

**assets/images và public/images**

Kiểm tra hình ảnh trùng lặp, vị trí sử dụng và đường dẫn tham chiếu.

**js, Pages và style**

Kiểm tra đây là code cũ, code đang sử dụng hay các module độc lập.

Không tự ý xóa các thư mục này.

Nếu có code giá trị, hãy xác định cách tái sử dụng hoặc di chuyển.

### 4.3. Kiểm tra Git

Chạy kiểm tra trạng thái Git trước khi thao tác.

- Xác định những file đã thay đổi.
- Không ghi đè các thay đổi chưa commit của người dùng.
- Không thực hiện git reset --hard.
- Không chạy git clean.
- Không xóa dữ liệu không xác định được mục đích.
- Không tự ý commit hoặc push.

Nếu phát hiện có những thay đổi chưa được bảo vệ, phải giữ nguyên chúng.

### 4.4. Tạo Audit Report

Trước khi tái cấu trúc, tạo báo cáo:

- Cấu trúc hiện tại.
- Application Root.
- Công nghệ thực tế.
- Các thư mục trùng lặp.
- Những file cần giữ.
- Những file có thể di chuyển.
- Những file cần lưu trữ.
- Các rủi ro có thể phát sinh.

Sau đó tiếp tục triển khai dựa trên những gì đã xác minh.

---

# 5. PHASE 2 – ESTABLISH A CANONICAL APPLICATION ROOT

Mục tiêu là có một Application Root thống nhất.

Cấu trúc ưu tiên là đặt ứng dụng chính tại PROJECT_ROOT thay vì tiếp tục để source code nằm trong Design/UI-final.

Tuy nhiên, chỉ thực hiện di chuyển khi đã xác minh:
- Design/UI-final là ứng dụng chính.
- Không có một ứng dụng khác đang chạy tại Root.
- Không tồn tại cấu hình gây xung đột.
- Có thể chuyển package manifests và các file cấu hình một cách an toàn.

Khi chuyển:
- Giữ nguyên package versions.
- Giữ lại lockfile.
- Cập nhật đường dẫn import.
- Cập nhật đường dẫn static assets.
- Cập nhật vite.config.
- Cập nhật TypeScript configuration.
- Cập nhật npm scripts.
- Không di chuyển node_modules.
- Không di chuyển dist.
- Không phá vỡ cấu hình hiện tại.

Nếu việc chuyển Application Root gây rủi ro lớn, hãy giữ Application Root hiện tại và chuẩn hóa các thư mục còn lại xoay quanh nó.

Không cố gắng thay đổi cấu trúc chỉ để đạt một cây thư mục đẹp.

---

# 6. PHASE 3 – TARGET DIRECTORY STRUCTURE

Ưu tiên tổ chức theo cấu trúc sau:

```text
NetWiz/
│
├── README.md
├── PROJECT_PROGRESS.md
├── package.json
├── package-lock.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── db.json
├── .gitignore
├── .env.example
│
├── public/
│   └── images/
│
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── router/
│   │   └── providers/
│   │
│   ├── components/
│   │   ├── ui/
│   │   └── layout/
│   │
│   ├── features/
│   │   ├── guest/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   └── services/
│   │   │
│   │   ├── student/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   └── services/
│   │   │
│   │   ├── lecturer/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   └── services/
│   │   │
│   │   └── admin/
│   │       ├── pages/
│   │       ├── components/
│   │       └── services/
│   │
│   ├── services/
│   │   └── api/
│   │       ├── apiClient.ts
│   │       └── apiConfig.ts
│   │
│   ├── data/
│   │   └── constants/
│   │
│   ├── store/
│   │
│   ├── types/
│   │
│   ├── styles/
│   │
│   └── utils/
│
├── docs/
│   ├── README.md
│   │
│   ├── requirements/
│   │   ├── project-overview.md
│   │   ├── business-requirements.md
│   │   ├── user-flows.md
│   │   ├── screen-inventory.md
│   │   └── acceptance-criteria.md
│   │
│   ├── design/
│   │   ├── design-system.md
│   │   ├── ui-guidelines.md
│   │   └── responsive-guidelines.md
│   │
│   ├── technical-knowledge/
│   │   ├── README.md
│   │   ├── architecture.md
│   │   ├── data-model.md
│   │   ├── mock-api.md
│   │   ├── tech-stack.md
│   │   └── component-architecture.md
│   │
│   ├── project-experience/
│   │   ├── README.md
│   │   ├── lessons-learned.md
│   │   ├── bug-and-fix-log.md
│   │   ├── implementation-guidelines.md
│   │   └── error-prevention-checklist.md
│   │
│   ├── quality/
│   │   ├── test-plan.md
│   │   └── testing-checklist.md
│   │
│   └── prompts/
│
├── Design/
│   └── Style/
│
└── legacy/
```

Đây là cấu trúc mục tiêu, không phải yêu cầu phải tạo tất cả file rỗng.

Quy tắc:

- Chỉ tạo file khi có nội dung phù hợp.
- Không tạo duplicate module.
- Không di chuyển code nếu chưa kiểm tra quan hệ phụ thuộc.
- Không giữ hai phiên bản khác nhau của cùng một source code mà không có lý do.

---

# 7. PHASE 4 – SOURCE CODE ORGANIZATION

## 7.1. Components

Phân chia hai loại:

### Shared Components

Các component dùng chung:
- Button.
- Input.
- Modal.
- Dropdown.
- Table.
- Card.
- Badge.
- Toast.
- Loading.
- Empty State.

### Feature Components

Các component chỉ dùng cho một module:

- TopologyCanvas.
- NetworkDeviceNode.
- PacketAnimation.
- SubnetCalculator.
- Flashcard.
- GradingPanel.

Không đặt mọi component vào một thư mục chung.

Không tạo component mới nếu đã tồn tại component có chức năng tương tự.

## 7.2. Features

Mỗi vai trò phải có khu vực riêng.

Tổ chức Page, Component và Service phù hợp với nghiệp vụ.

Không tạo toàn bộ màn hình trong một file App.tsx.

Không đặt logic nghiệp vụ phức tạp trực tiếp bên trong JSX.

## 7.3. Services

Các thành phần giao tiếp API cần được tổ chức tập trung.

Ví dụ:
- courseService.
- userService.
- exerciseService.
- submissionService.
- topologyService.

Các component không được tự tạo URL API tùy tiện.

Sử dụng API Client chung để:
- Tập trung Base URL.
- Xử lý HTTP Request.
- Xử lý Response.
- Xử lý Error.
- Quản lý Headers nếu cần.

## 7.4. Types

Định nghĩa TypeScript Types/Interfaces cho dữ liệu dùng chung.

Ví dụ:
- User.
- Course.
- Chapter.
- Lesson.
- Device.
- Topology.
- Protocol.
- Exercise.
- Submission.

Không sử dụng any tùy tiện.

Không khai báo cùng một kiểu dữ liệu ở nhiều nơi mà không có lý do.

## 7.5. Store

Kiểm tra giải pháp State Management hiện có.

Phân biệt:
- UI State.
- Session/Demo User State.
- API Data State.
- Persistent Mock Data.

Không đưa toàn bộ dữ liệu từ API vào một Global Store nếu không thực sự cần thiết.

---

# 8. PHASE 5 – MOCK DATA & MOCK API

Đây là yêu cầu bắt buộc của dự án.

## 8.1. Centralized Mock Database

Sử dụng:

```text
db.json
```

Là nguồn dữ liệu nghiệp vụ chính cho JSON Server.

Các nhóm dữ liệu cần xem xét:

- users
- courses
- chapters
- lessons
- topologies
- devices
- protocols
- exercises
- submissions
- aiTutorLogs (optional)

Các entity khác chỉ bổ sung khi nghiệp vụ hoặc màn hình thực tế yêu cầu.

Không tự ý mở rộng hệ thống dữ liệu ngoài phạm vi mà không có lý do.

## 8.2. API Layer

Frontend phải gọi dữ liệu qua Mock API thay vì hardcode dữ liệu trong từng component.

Thiết lập:
- Base API URL.
- GET.
- POST.
- PUT/PATCH.
- DELETE.

Sử dụng fetch hoặc thư viện hiện có.

Phải xử lý:
- Loading.
- Success.
- Empty.
- Error.
- Invalid Response.

## 8.3. JSON Server

Kiểm tra JSON Server đã được cài chưa.

Nếu chưa có:
- Xem xét thêm dependency phù hợp.
- Sử dụng phiên bản tương thích với môi trường hiện tại.
- Tạo script chạy Mock API.
- Hướng dẫn chạy API.

Đề xuất các npm scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "mock-api": "json-server db.json --port 3000"
  }
}
```

Đây là cấu hình tham khảo. Hãy giữ nguyên các scripts cần thiết hiện có và điều chỉnh theo phiên bản công cụ thực tế.

Cách chạy nên được mô tả rõ:

Terminal 1:

```bash
npm run mock-api
```

Terminal 2:

```bash
npm run dev
```

Không bắt buộc phải cài thêm công cụ chạy song song hai server nếu chưa cần thiết.

## 8.4. Mock Data Rules

- Dữ liệu mẫu phải nhất quán.
- ID và Foreign Key tham chiếu phải hợp lệ.
- Không sử dụng các bản ghi trùng lặp vô lý.
- Có nhiều trạng thái để kiểm thử giao diện.
- Có dữ liệu phục vụ Search/Filter.
- Có dữ liệu mẫu cho cả 4 vai trò.
- Có thể reset dữ liệu để demo lại từ đầu.

Dữ liệu nghiệp vụ không được nhân bản không kiểm soát giữa db.json và src/data.

Chỉ dùng src/data cho constants, lựa chọn tĩnh hoặc dữ liệu giao diện không thuộc phạm vi API.

---

# 9. PHASE 6 – DOCUMENTATION CLEANUP

Duy trì hai thư mục tài liệu cốt lõi:

### project-experience/

Lưu kinh nghiệm phát triển:
- Lỗi từng gặp.
- Nguyên nhân.
- Cách sửa.
- Bài học.
- Phương pháp triển khai hiệu quả.
- Checklist tránh lỗi.

### technical-knowledge/

Lưu kiến thức kỹ thuật:
- Kiến trúc.
- Data Model.
- Mock API.
- Tech Stack.
- Component Architecture.

Bổ sung các nhóm tài liệu:
- requirements/.
- design/.
- quality/.
- prompts/.

Tạo hoặc cập nhật:
- docs/README.md.
- README.md.
- PROJECT_PROGRESS.md.

Đối với thư mục docs/Prompt hiện tại:
- Kiểm tra toàn bộ file.
- Không mất các prompt đã được tạo.
- Chuẩn hóa tên thư mục thành docs/prompts nếu không gây lỗi liên kết.
- Cập nhật các đường dẫn liên quan.

Tất cả tài liệu phải phản ánh trạng thái thực tế.

Không ghi tính năng chưa triển khai thành đã hoàn thành.

---

# 10. PHASE 7 – ASSET & LEGACY CLEANUP

## Assets

Kiểm tra:
- assets/images.
- public/images.
- các thư mục hình ảnh khác.
- các đường dẫn được sử dụng trong source code.

Quyết định:
- Ảnh được import trong module có thể đặt trong src/assets.
- Ảnh được sử dụng bằng đường dẫn tĩnh có thể đặt trong public/images.

Không giữ nhiều bản sao của cùng một tài nguyên nếu không cần thiết.

Không xóa hình ảnh chưa xác định được nơi sử dụng.

## Legacy

Đối với js/, Pages/ và style/:

1. Tìm file đang được tham chiếu.
2. Kiểm tra code có thể tái sử dụng.
3. Phân loại code cũ và code hiện hành.
4. Chuyển những thành phần có giá trị vào kiến trúc mới nếu phù hợp.
5. Những file không còn sử dụng nhưng có giá trị lịch sử có thể chuyển vào legacy/.

Không để một màn hình có hai phiên bản code độc lập cùng được xem là phiên bản chính thức.

Không xóa legacy cho đến khi xác minh không còn phụ thuộc.

---

# 11. PHASE 8 – CONFIGURATION & GIT HYGIENE

Kiểm tra và cập nhật:

## .gitignore

Đảm bảo có các mục phù hợp:
- node_modules/
- dist/
- build/
- .env
- log files
- temporary files.

Không đưa các file cấu hình cần thiết cho người khác chạy dự án vào danh sách ignore.

## .env.example

Nếu có cấu hình môi trường:
- Tạo file mẫu.
- Không ghi API key hoặc secret thật.
- Cấu hình API URL theo môi trường.

## Package Scripts

Kiểm tra:
- dev.
- mock-api.
- build.
- preview.
- typecheck nếu có TypeScript.
- lint/test nếu đã được cấu hình.

Không tạo script chỉ để có tên mà không hoạt động.

---

# 12. PHASE 9 – VALIDATION & REGRESSION TEST

Sau khi chỉnh sửa:

### Structure Validation
- Không có thư mục source chính trùng lặp.
- Application Root rõ ràng.
- Các đường dẫn import hợp lệ.
- Các file cấu hình đúng vị trí.
- Dependencies được quản lý đúng.

### Application Validation
- Chạy được Vite.
- Build thành công.
- Các route hoạt động.
- Các component vẫn hoạt động.
- Static Assets tải được.
- Không xuất hiện lỗi TypeScript nghiêm trọng.

### Mock API Validation
- JSON Server khởi động.
- GET hoạt động.
- POST hoạt động.
- PUT/PATCH hoạt động.
- DELETE hoạt động.
- Dữ liệu được cập nhật đúng.

### Documentation Validation
- README chính xác.
- PROJECT_PROGRESS chính xác.
- Đường dẫn tài liệu không bị hỏng.
- Hướng dẫn chạy đúng với cấu hình mới.

### Regression Validation
Kiểm tra các chức năng đã tồn tại trước khi tái cấu trúc để đảm bảo không bị hỏng.

Không tuyên bố hoàn thành nếu chưa thực sự chạy kiểm tra.

Nếu không thể thực hiện một bài test, ghi rõ lý do và trạng thái UNKNOWN.

---

# 13. EXECUTION RULES

Trong quá trình thực hiện:

1. Không chỉ trả về kế hoạch. Hãy thực hiện chỉnh sửa.
2. Không viết lại các module đang hoạt động mà không có lý do.
3. Không cài thêm hàng loạt thư viện khi chưa kiểm tra dependencies.
4. Không tự ý chuyển JavaScript sang TypeScript toàn bộ nếu không cần thiết.
5. Không đưa Backend thật vào dự án.
6. Không thay đổi nghiệp vụ chỉ vì muốn code dễ hơn.
7. Không tạo duplicate source code.
8. Không xóa dữ liệu chưa xác minh.
9. Không giấu lỗi build hoặc lỗi test.
10. Mỗi lần di chuyển code phải kiểm tra các import và references liên quan.
11. Các thay đổi lớn phải được chia thành từng bước nhỏ để dễ kiểm soát và khôi phục.

Nếu phát hiện cấu trúc mục tiêu không phù hợp với code thực tế, hãy điều chỉnh có căn cứ và ghi lại lý do.

---

# 14. PROJECT PROGRESS UPDATE

Sau khi hoàn thành:

Cập nhật PROJECT_PROGRESS.md với:

- Cấu trúc cũ.
- Cấu trúc mới.
- Các file đã di chuyển.
- Các file đã tạo.
- Các file đã chỉnh sửa.
- Các phần được giữ lại.
- Những phần còn tồn đọng.
- Kết quả build.
- Kết quả kiểm thử.
- Công việc tiếp theo.

Cập nhật docs/technical-knowledge/architecture.md và docs/technical-knowledge/tech-stack.md theo kiến trúc thực tế mới.

Nếu gặp lỗi có giá trị tái sử dụng, ghi vào:
- bug-and-fix-log.md.
- lessons-learned.md.

---

# 15. FINAL REPORT

Sau khi hoàn thành, hãy cung cấp báo cáo gồm:

## A. Repository Audit
Những vấn đề tìm được trong cấu trúc cũ.

## B. New Architecture
Cấu trúc mới và chức năng của từng thư mục.

## C. File Changes
Danh sách file đã tạo, sửa, di chuyển và lưu trữ.

## D. Mock API
Các Entity, Endpoint và cách chạy Mock API.

## E. Configuration
Những thay đổi ở package.json, Vite, TypeScript và Git.

## F. Verification
Các lệnh đã chạy và kết quả thực tế.

## G. Remaining Issues
Những việc chưa hoàn thành và nguyên nhân.

## H. Next Steps
Thứ tự công việc tiếp theo của dự án.

---

# FINAL OBJECTIVE

Sau nhiệm vụ này, repository NetWiz phải có:

- Một Application Root rõ ràng.
- Một cấu trúc Source Code thống nhất.
- Các module được phân chia theo vai trò và chức năng.
- Một hệ thống API Service dùng chung.
- Một nguồn Mock Data thống nhất.
- Một Mock API có thể chạy.
- Một hệ thống Documentation rõ ràng.
- Một quy trình phát triển dễ tiếp nhận đối với Agent mới và các thành viên trong nhóm.

**Ưu tiên tính ổn định, khả năng bảo trì và khả năng hiểu được code hơn việc tạo ra một cấu trúc thư mục phức tạp hoặc quá nhiều abstraction.**
