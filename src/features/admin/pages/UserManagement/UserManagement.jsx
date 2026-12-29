import { useEffect, useState } from 'react';
import { userService } from '../../../../services/api/userService';

export function UserManagement() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <section>
      <h1>Quản lý người dùng</h1>

      {isLoading && <p role="status">Đang tải tài khoản…</p>}
      {error && <p role="alert">{error}</p>}

      {!isLoading && !error && (
        users.length === 0 ? (
          <p>Chưa có tài khoản nào.</p>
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
              {users.map((user) => (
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