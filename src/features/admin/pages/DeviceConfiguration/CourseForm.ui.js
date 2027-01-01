import { checkCourse, lecturers, saveCourse } from './CourseForm.logic.js';
import { openEditor } from '../editor.ui.js';
import { levelOptions } from './DeviceConfiguration.logic.js';

export async function openCourseForm(actions, course = {}) {
  const choices = [];
  if (!course.id) {
    try {
      const eligible = await lecturers();
      if (!eligible.length) return openEditor({ title: 'Chưa có giảng viên đang hoạt động', fields: [] });
      choices.push({ name: 'lecturer', label: 'Giảng viên phụ trách', value: eligible[0].id,
        options: Object.fromEntries(eligible.map(user => [user.id, user.name + ' · ' + user.code])) });
    } catch {
      return openEditor({ title: 'Không tải được giảng viên. Vui lòng thử lại.', fields: [] });
    }
  }
  openEditor({
    title: course.id ? 'Sửa khóa học' : 'Tạo khóa học',
    submit: data => course.id ? checkCourse(data, course.id) : saveCourse(data, actions),
    confirm: course.id ? 'Kiểm tra' : 'Lưu',
    fields: [
      { name: 'code', label: 'Mã khóa học', value: course.code },
      { name: 'title', label: 'Tên khóa học', value: course.title },
      { name: 'subtitle', label: 'Mô tả ngắn', value: course.subtitle },
      { name: 'level', label: 'Cấp độ', options: levelOptions, value: course.level ?? 'Cơ bản' },
      ...choices,
    ],
  });
}
