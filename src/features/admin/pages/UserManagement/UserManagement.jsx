import { Button } from '../../../../components/ui/Button/Button';
import { Input, Select } from '../../../../components/ui/FormControls/FormControls';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { useEffect, useState } from 'react';
import { courseService } from '../../../../services/api/courseService';
import { userService } from '../../../../services/api/userService';
import { useApp } from '../../../../store/AppContext';
import './UserManagement.layout.css';

function canManageAccount(user) {
  return user.role === 'student' || user.role === 'lecturer';
}

async function getRoleChangeBlockReason(user) {
  const classrooms = await userService.getClassrooms();

  if (user.role === 'student') {
    const enrolled = classrooms.some((classroom) =>
      classroom.students.some((student) => student.id === user.id)
    );
    return enrolled ? 'Sinh viên đang thuộc lớp nên chưa thể đổi vai trò.' : '';
  }

  if (classrooms.some((classroom) => classroom.lecturerId === user.id)) {
    return 'Giảng viên đang phụ trách lớp nên chưa thể đổi vai trò.';
  }

  const courses = await courseService.getCourses();
  return courses.some((course) => course.collaboratorIds.includes(user.id))
    ? 'Giảng viên đang cộng tác khóa học nên chưa thể đổi vai trò.'
    : '';
}

export function UserManagement() {
  const { syncDemoAccountStatus } = useApp();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editedRole, setEditedRole] = useState('student');
  const [newUserRole, setNewUserRole] = useState('student');
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [updatingStatusUserId, setUpdatingStatusUserId] = useState(null);
  const [statusError, setStatusError] = useState('');
  function openAddUser(role) {
    setEditingUser(null);
    setNewUserRole(role);
    setStudentName('');
    setStudentEmail('');
    setStudentCode('');
    setSaveError('');
    setIsAddStudentOpen(true);
  }
  function openEditUser(user) {
    setEditingUser(user);
    setEditedRole(user.role);
    setStudentName(user.name);
    setStudentEmail(user.email);
    setStudentCode(user.code);
    setSaveError('');
    setIsAddStudentOpen(true);
  }

  async function saveAccount(event) {
    event.preventDefault();
    if (isSaving) return;

    const name = studentName.trim();
    const email = studentEmail.trim().toLowerCase();
    const code = studentCode.trim();
    const role = editingUser ? editedRole : newUserRole;

    setSaveError('');

    if (!name || !email || !code) {
      setSaveError('Vui lòng nhập họ tên, email và mã tài khoản.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSaveError('Email chưa đúng định dạng.');
      return;
    }

    const emailAlreadyUsed = users.some((user) =>
      user.id !== editingUser?.id &&
      user.email.trim().toLowerCase() === email
    );
    if (emailAlreadyUsed) {
      setSaveError('Email này đã được sử dụng.');
      return;
    }

    if (!canManageAccount({ role }) || (editingUser && !canManageAccount(editingUser))) {
      setSaveError('Chỉ có thể quản lý tài khoản Sinh viên và Giảng viên.');
      return;
    }

    setIsSaving(true);

    try {
      const title = role === 'lecturer' ? 'Giảng viên' : 'Sinh viên';

      if (editingUser) {
        const roleChanged = editingUser.role !== role;
        if (roleChanged) {
          const blockReason = await getRoleChangeBlockReason(editingUser);
          if (blockReason) {
            setSaveError(blockReason);
            return;
          }
        }

        const updatedUser = await userService.updateUser(editingUser.id, {
          ...editingUser,
          name,
          email,
          code,
          role,
          title: roleChanged ? title : editingUser.title,
        });

        syncDemoAccountStatus(updatedUser);
        setUsers((previousUsers) =>
          previousUsers.map((user) =>
            user.id === updatedUser.id ? updatedUser : user
          )
        );
      } else {
        const createdUser = await userService.createUser({ name, email, code, role, title });
        syncDemoAccountStatus(createdUser);
        setUsers((previousUsers) => [...previousUsers, createdUser]);
      }

      setSearch('');
      setRoleFilter('all');
      setIsAddStudentOpen(false);
    } catch {
      setSaveError('Không thể lưu tài khoản. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  }

async function changeAccountStatus(user, disabled) {
  if (!canManageAccount(user) || updatingStatusUserId !== null) return;

  const action = disabled ? 'vô hiệu hóa' : 'kích hoạt lại';
  const confirmed = window.confirm(
    `Bạn có muốn ${action} tài khoản của ${user.name}?`,
  );
  if (!confirmed) return;

  setStatusError('');
  setUpdatingStatusUserId(user.id);

  try {
    const updatedUser = await userService.setUserDisabled(user.id, disabled);
    syncDemoAccountStatus(updatedUser);

    setUsers((previousUsers) =>
      previousUsers.map((account) =>
        account.id === updatedUser.id ? updatedUser : account
      )
    );
  } catch {
    setStatusError(`Không thể ${action} tài khoản. Vui lòng thử lại.`);
  } finally {
    setUpdatingStatusUserId(null);
  }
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
  }, [loadAttempt]);

  function retryLoadUsers() {
    setError('');
    setIsLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }
const keyword = search.trim().toLowerCase();

const filteredUsers = users.filter((user) => {
  const name = user.name.toLowerCase();
  const email = user.email.toLowerCase();

  const matchesSearch = name.includes(keyword) || email.includes(keyword);
  const matchesRole = roleFilter === 'all' || user.role === roleFilter;

  const userStatus = user.disabled ? 'disabled' : 'active';
  const matchesStatus = statusFilter === 'all' || userStatus === statusFilter;

  return matchesSearch && matchesRole && matchesStatus;
});

  const formRole = editingUser ? editedRole : newUserRole;
  const roleLabel = formRole === 'lecturer' ? 'giảng viên' : 'sinh viên';

  return (
    <section>
      <h1>Quản lý người dùng</h1>
      <div className="user-management-add-actions">
        <Button onClick={() => openAddUser('student')}>Thêm sinh viên</Button>
        <Button variant="secondary" onClick={() => openAddUser('lecturer')}>
          Thêm giảng viên
        </Button>
      </div>
      <div className="user-management-filters">
        <Input
          id="user-search"
          label="Tìm tài khoản"
          type="search"
          placeholder="Nhập họ tên hoặc email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Select
          id="user-role-filter"
          label="Vai trò"
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
        >
          <option value="all">Mọi vai trò</option>
          <option value="student">Sinh viên</option>
          <option value="lecturer">Giảng viên</option>
          <option value="admin">Quản trị viên</option>
        </Select>
        <Select
          id="user-status-filter"
          label="Trạng thái"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">Mọi trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="disabled">Đã vô hiệu hóa</option>
        </Select>
      </div>
      {isLoading && <p role="status">Đang tải tài khoản…</p>}
      {error && (
        <div>
          <p role="alert">{error}</p>
          <Button variant="secondary" onClick={retryLoadUsers}>
            Thử lại
          </Button>
        </div>
      )}
      {statusError && <p role="alert">{statusError}</p>}

      {!isLoading && !error && (
        users.length === 0 ? (
          <p>Chưa có tài khoản nào.</p>
        ) : filteredUsers.length === 0 ? (
            <p>Không tìm thấy tài khoản phù hợp.</p>
        ) : (
          <div className="user-management-table-wrap">
            <table className="user-management-table">
              <thead>
                <tr>
                  <th scope="col">Họ tên</th>
                  <th scope="col">Email</th>
                  <th scope="col">Vai trò</th>
                  <th scope="col">Mã</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.code}</td>
                    <td>{user.disabled ? 'Đã vô hiệu hóa' : 'Đang hoạt động'}</td>
                    <td>
                      {canManageAccount(user) && (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={updatingStatusUserId !== null}
                          onClick={() => openEditUser(user)}
                        >
                          Sửa
                        </Button>
                      )}
                      {canManageAccount(user) && (
                        <Button
                          variant={user.disabled ? 'success' : 'danger'}
                          size="sm"
                          disabled={updatingStatusUserId !== null}
                          onClick={() => changeAccountStatus(user, !user.disabled)}
                        >
                          {updatingStatusUserId === user.id
                            ? 'Đang xử lý…'
                            : user.disabled ? 'Kích hoạt lại' : 'Vô hiệu hóa'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
      <Modal
  open={isAddStudentOpen}
  onClose={() => {
    if (!isSaving) setIsAddStudentOpen(false);
  }}
  title={editingUser ? `Sửa thông tin ${roleLabel}` : `Thêm ${roleLabel}`}
  footer={
    <>
      <Button
        variant="ghost"
        disabled={isSaving}
        onClick={() => setIsAddStudentOpen(false)}
      >
        Hủy
      </Button>
      <Button
        type="submit"
        form="add-student-form"
        disabled={isSaving}
      >
        {isSaving ? 'Đang lưu…' : 'Lưu'}
      </Button>
    </>
  }
>
  <form id="add-student-form" onSubmit={saveAccount} noValidate>
    <Input
      label="Họ tên"
      value={studentName}
      onChange={(event) => setStudentName(event.target.value)}
      disabled={isSaving}
    />
    <Input
      label="Email"
      type="email"
      value={studentEmail}
      onChange={(event) => setStudentEmail(event.target.value)}
      disabled={isSaving}
    />
    <Input
      label={`Mã ${roleLabel}`}
      value={studentCode}
      onChange={(event) => setStudentCode(event.target.value)}
      disabled={isSaving}
    />

    {editingUser && (
      <Select
        label="Vai trò"
        value={editedRole}
        onChange={(event) => setEditedRole(event.target.value)}
        disabled={isSaving}
      >
        <option value="student">Sinh viên</option>
        <option value="lecturer">Giảng viên</option>
      </Select>
    )}

    {saveError && <p role="alert">{saveError}</p>}
  </form>
</Modal>
    </section>
  );
}
