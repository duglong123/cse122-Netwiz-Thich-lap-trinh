import { useState } from 'react';
import { useApp } from '../../../../store/AppContext';
import { Button } from '../../../../components/ui/Button/Button';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { Input, Select } from '../../../../components/ui/FormControls/FormControls';
import { courseService } from '../../../../services/api/courseService';

export function CourseForm({ course, onClose }) {
  const { state, createCatalogCourse, editCatalogCourse } = useApp();
  const lecturers = state.lecturers.filter((user) => !user.disabled);
  const [draft, setDraft] = useState({
    code: course.code ?? '',
    title: course.title ?? '',
    subtitle: course.subtitle ?? '',
    level: course.level ?? 'Cơ bản',
  });
  const [lecturer, setLecturer] = useState(lecturers[0]?.id ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function field(key) {
    return {
      value: draft[key],
      disabled: saving,
      onChange: (event) => setDraft({ ...draft, [key]: event.target.value }),
    };
  }

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    const code = draft.code.trim().toUpperCase();
    const title = draft.title.trim();
    if (!code || !title) return setError('Hãy nhập mã và tên khóa học.');
    setSaving(true);
    try {
      const courses = await courseService.getCourses();
      if (courses.some((item) => item.id !== course.id && item.code.trim().toUpperCase() === code)) {
        setError('Mã khóa học đã tồn tại.');
        return;
      }
      const details = { code, title, subtitle: draft.subtitle.trim(), level: draft.level };
      if (course.id) {
        await editCatalogCourse(course.id, details);
      } else {
        await createCatalogCourse({ ...details, category: 'Mạng máy tính', isPublic: false }, lecturer);
      }
      onClose();
    } catch {
      setError('Không thể lưu khóa học. Kiểm tra Mock API rồi thử lại.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open title={course.id ? 'Sửa khóa học' : 'Tạo khóa học'} onClose={() => !saving && onClose()}>
      <form className="device-configuration-form" onSubmit={save}>
        <Input label="Mã khóa học" required autoFocus {...field('code')} />
        <Input label="Tên khóa học" required {...field('title')} />
        <Input label="Mô tả ngắn" {...field('subtitle')} />
        <Select label="Cấp độ" {...field('level')}>
          {['Cơ bản', 'Trung cấp', 'Nâng cao'].map((level) => <option key={level}>{level}</option>)}
        </Select>
        {!course.id && <Select label="Giảng viên phụ trách" value={lecturer} onChange={(event) => setLecturer(event.target.value)} disabled={saving} required>
          {lecturers.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
        </Select>}
        {!course.id && !lecturers.length && <p role="alert">Cần một giảng viên đang hoạt động để tạo khóa học.</p>}
        {error && <p role="alert">{error}</p>}
        <div className="device-configuration-form-actions">
          <Button variant="ghost" disabled={saving} onClick={onClose}>Hủy</Button>
          <Button type="submit" disabled={saving || (!course.id && !lecturer)}>Lưu</Button>
        </div>
      </form>
    </Modal>
  );
}
