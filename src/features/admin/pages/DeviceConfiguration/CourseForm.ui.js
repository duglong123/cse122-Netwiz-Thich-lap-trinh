import { openEditor } from '../editor.ui.js';
import { levelOptions } from './DeviceConfiguration.logic.js';

export function openCourseForm(actions, course = {}) {
  openEditor({
    title: course.id ? 'Sửa khóa học' : 'Tạo khóa học',
    fields: [
      { name: 'code', label: 'Mã khóa học', value: course.code },
      { name: 'title', label: 'Tên khóa học', value: course.title },
      { name: 'subtitle', label: 'Mô tả ngắn', value: course.subtitle },
      { name: 'level', label: 'Cấp độ', options: levelOptions, value: course.level ?? 'Cơ bản' },
    ],
  });
}
