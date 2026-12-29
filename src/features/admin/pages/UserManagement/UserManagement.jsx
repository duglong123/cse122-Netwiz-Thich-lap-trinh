import { Button } from '../../../../components/ui/Button/Button';
import { Input } from '../../../../components/ui/FormControls/FormControls';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { useEffect, useState } from 'react';
import { userService } from '../../../../services/api/userService';

export function UserManagement() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentCode, setStudentCode] = useState('');
  function openAddStudent() {
    setStudentName('');
    setStudentEmail('');
    setStudentCode('');
    setIsAddStudentOpen(true);
  }
  useEffect(() => {
    let ignore = false;

    async function loadUsers() {
      try {
        const accounts = await userService.getUsers();
        if (!ignore) setUsers(accounts);
      } catch {
        if (!ignore) setError('Không thể tải danh sách tài khoản.');
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    loadUsers();

    return () => {
      ignore = true;
    };
  }, []);
const keyword = search.trim().toLowerCase();

const filteredUsers = users.filter((user) => {
  const name = user.name.toLowerCase();
  const email = user.email.toLowerCase();

  const matchesSearch = name.includes(keyword) || email.includes(keyword);
  const matchesRole = roleFilter === 'all' || user.role === roleFilter;

  return matchesSearch && matchesRole;
});
  return (
    <section>
      <h1>Quản lý người dùng</h1>
      <label htmlFor="user-search">Tìm tài khoản</label>
      <Button onClick={openAddStudent}>Thêm sinh viên</Button>
      <input
        id="user-search"
        type="search"
        placeholder="Nhập họ tên hoặc email"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <label htmlFor="user-role-filter">Vai trò</label>
      <select
        id="user-role-filter"
        value={roleFilter}
        onChange={(event) => setRoleFilter(event.target.value)}
      >
        <option value="all">Mọi vai trò</option>
        <option value="student">Sinh viên</option>
        <option value="lecturer">Giảng viên</option>
        <option value="admin">Quản trị viên</option>
      </select>
      {isLoading && <p role="status">Đang tải tài khoản…</p>}
      {error && <p role="alert">{error}</p>}

      {!isLoading && !error && (
        users.length === 0 ? (
          <p>Chưa có tài khoản nào.</p>
        ) : filteredUsers.length === 0 ? (
            <p>Không tìm thấy tài khoản phù hợp.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Họ tên</th>
                <th scope="col">Email</th>
                <th scope="col">Vai trò</th>
                <th scope="col">Mã</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{user.code}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
      <Modal
        open={isAddStudentOpen}
        onClose={() => setIsAddStudentOpen(false)}
        title="Thêm sinh viên"
        footer={
          <Button variant="ghost" onClick={() => setIsAddStudentOpen(false)}>
              Hủy
          </Button>
      }
  >
      <Input
        label="Họ tên"
        value={studentName}
        onChange={(event) => setStudentName(event.target.value)}
      />
      <Input
        label="Email"
        type="email"
        value={studentEmail}
        onChange={(event) => setStudentEmail(event.target.value)}
      />
      <Input
        label="Mã sinh viên"
        value={studentCode}
        onChange={(event) => setStudentCode(event.target.value)}
      />
    </Modal>
    </section>
  );
}