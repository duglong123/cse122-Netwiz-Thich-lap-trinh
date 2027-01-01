import { button } from '../../../../components/ui/widget.ui.js';
import { openCourseForm } from './CourseForm.ui.js';
import { openDeviceForm } from './DeviceForm.ui.js';
import { types, levelOptions } from './DeviceConfiguration.logic.js';
import { mountCatalog, selectField, searchField } from '../catalog.ui.js';

import { h } from '../../../../utils/dom.js';

export function mountUI(root, { devices: actions, courses }) {
  const top = h('section');
  const bottom = h('section', { className: 'course-catalog' });
  root.replaceChildren(top, bottom);
  const curriculum = mountCatalog(bottom, courses, {
    title: 'Danh mục chương trình học', heading: 'h2',
    buttons: [button('Tạo khóa học', () => openCourseForm(courses), 'btn nw-btn-primary nw-btn-md')],
    filters: [searchField(courses, 'Tìm tên hoặc mã khóa học'),
      selectField(courses, 'level', 'Cấp độ', levelOptions)],
    columns: ['Mã khóa học', 'Tên khóa học', 'Cấp độ', 'Số chương', 'Thao tác'],
    cells: course => [course.code, course.title, course.level, course.chapters.length,
      button('Sửa khóa học', () => openCourseForm(courses, course))],
    failure: 'Không thể tải chương trình học.',
  });
  const devices = mountCatalog(top, actions, {
    title: 'Cấu hình thiết bị mẫu',
    buttons: [button('Thêm thiết bị', () => openDeviceForm(actions), 'btn nw-btn-primary nw-btn-md')],
    empty: 'Chưa có thiết bị mẫu. Hãy thêm thiết bị đầu tiên.',
    failure: 'Không tải được danh mục thiết bị. Kiểm tra Mock API /devices rồi thử lại.',
    filters: [searchField(actions, 'Tìm tên hoặc IPv4'),
      selectField(actions, 'type', 'Loại thiết bị', types)],
    summarize: rows => Object.keys(types).map(type =>
      type + ' ' + rows.filter(row => row.type === type).length).join(' · '),
    columns: ['Tên mẫu', 'Loại', 'IPv4 mặc định', 'Thao tác'],
    cells: device => [device.name, device.type, device.ip || '—',
      button('Sửa', () => openDeviceForm(actions, device))],
  });
  return {
    update(vm) {
      if (vm.devices) devices.update(vm.devices);
      if (vm.courses) curriculum.update(vm.courses);
    },
  };
}
