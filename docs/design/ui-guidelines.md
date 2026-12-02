# Hướng dẫn UI & Công thái học Học tập (UI Guidelines)

1. **Tách vùng đọc khỏi hiệu ứng Game UI:**
   - Cột đọc bài giảng (`LearningInterface.tsx`), ghi chú (`NotesHub.tsx`, `SharedNoteView.tsx`) và giải thích Boss dùng nền `--reading-bg` cùng độ rộng đọc thoải mái (`max-w-[68ch]`).
   - Hỗ trợ thu gọn mục lục (`focusReading`) và mở panel ghi chú song song (`notesSideOpen`) để không che nội dung bài học.
2. **Header đóng khung & Điều khiển hiển thị gộp (`AcademyShell.tsx`):**
   - Nhóm link điều hướng đặt trong khung bo viền (`border-[var(--line)] bg-[var(--panel-deep)] rounded-xl p-1`) với `whitespace-nowrap shrink-0` để không gãy dòng.
   - Một nút icon đơn duy nhất (không chữ) mở popover bật/tắt cả **Giao diện (Tối / Sáng)** và **Chế độ đọc (Hiệu ứng / Dịu mắt)**.
3. **Chế độ Dịu mắt (`[data-calm="true"]`) & Tiếp cận:**
   - Khi bật Dịu mắt hoặc `prefers-reduced-motion: reduce`, tắt film-grain `body::before`, dùng nền phẳng không radial glow, và dừng toàn bộ hoạt ảnh (`.ticker-track`, `.poster-float`, `.net-flow-dash`, `.arena-flash`, `.confetti-piece`, `.enrage-ring`).
4. **Quy chuẩn Boss Arena (`BossBattle.tsx`):**
   - `.boss-side` giữ nền tối kịch tính bảo toàn tương phản chân dung Boss; cột câu hỏi/giải thích dùng nền thích ứng Sáng/Tối và khoanh vùng hiệu ứng flash để không che chữ giải thích.
5. **Quy chuẩn Network Lab (`NetworkInspector.tsx`):**
   - Dùng 5 mô hình mạng chuyên biệt (`pipeline`, `topology`, `encapsulation` + Wire Frame, `handshake-cidr`, `security-perimeter`) với nút `<button>` có `aria-pressed` thay cho mô hình hộp CSS lồng nhau.
