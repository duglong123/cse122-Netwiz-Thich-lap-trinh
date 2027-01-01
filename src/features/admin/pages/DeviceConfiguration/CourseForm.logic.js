import { courseService } from '../../../../services/api/courseService.js';
import { userService } from '../../../../services/api/userService.js';
import { levels } from './DeviceConfiguration.logic.js';

export async function checkCourse(data, id) {
  if (!data.code.trim() || !data.title.trim()) return 'Cần nhập mã và tên khóa học.';
  if (!levels.includes(data.level)) return 'Cấp độ không hợp lệ.';
  const courses = await courseService.getCourses();
  if (courses.some(row => row.id !== id && row.code.trim().toUpperCase() === data.code.toUpperCase()))
    return 'Mã khóa học đã tồn tại.';
  return '';
}

export async function lecturers() {
  return (await userService.getUsers()).filter(user => user.role === 'lecturer' && !user.disabled);
}

export async function saveCourse(data, actions, id) {
  const error = await checkCourse(data, id);
  if (error) return error;
  const metadata = {
    code: data.code.toUpperCase(), title: data.title, subtitle: data.subtitle,
    level: data.level, updatedAt: new Date().toISOString(),
  };
  if (id) {
    await courseService.patchCourse(id, metadata);
    await actions.load();
    return;
  }
  if (!(await lecturers()).some(row => row.id === data.lecturer)) return 'Giảng viên không còn hợp lệ.';
  await courseService.createCourse({
    ...metadata, collaboratorIds: [data.lecturer], category: 'Mạng máy tính',
    isPublic: false, enrolledCount: 0, chapters: [],
  });
  await actions.load();
}
