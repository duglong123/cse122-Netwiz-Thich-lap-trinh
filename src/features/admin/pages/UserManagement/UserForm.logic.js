export function validateUser({ name, email, code }) {
  if (!name?.trim()) return 'Vui lòng nhập họ tên.';
  if (!email?.trim()) return 'Vui lòng nhập email.';
  if (!code?.trim()) return 'Vui lòng nhập mã tài khoản.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Email không hợp lệ.';
  if (!/^[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*$/.test(code.trim())) return 'Mã chỉ gồm chữ, số và dấu nối hoặc gạch dưới giữa các nhóm.';
  return '';
}
