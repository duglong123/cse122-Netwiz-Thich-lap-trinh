export function validateUser({ name, email, code }) {
  if (!name?.trim()) return 'Vui lòng nhập họ tên.';
  if (!email?.trim()) return 'Vui lòng nhập email.';
  if (!code?.trim()) return 'Vui lòng nhập mã tài khoản.';
  return '';
}
