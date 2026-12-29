import { useEffect, useState } from 'react';
import { userService } from '../../../../services/api/userService';

export function UserManagement() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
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

  return name.includes(keyword) || email.includes(keyword);
});
  return (
    <section>
      <h1>Quản lý người dùng</h1>
      <label htmlFor="user-search">Tìm tài khoản</label>
      <input
        id="user-search"
        type="search"
        placeholder="Nhập họ tên hoặc email"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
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
    </section>
  );
}