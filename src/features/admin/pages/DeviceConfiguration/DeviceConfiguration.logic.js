import { deviceService } from '../../../../services/api/deviceService.js';
import { courseService } from '../../../../services/api/courseService.js';
import { createCatalog } from '../catalog.logic.js';

export const types = { PC: 'PC', Switch: 'Switch', Router: 'Router', Hub: 'Hub' };
export function matchesDevice(device, { type, status, query = '' }) {
  if (status && Boolean(device.disabled) !== (status === 'disabled')) return false;
  const term = query.trim().toLowerCase();
  if (![device.name, device.ip].some(text => (text || '').toLowerCase().includes(term))) return false;
  return !type || device.type === type;
}
export const levels = ['Cơ bản', 'Trung cấp', 'Nâng cao'];
export const levelOptions = Object.fromEntries(levels.map(level => [level, level]));
export function matchesCourse(course, { query = '', level }) {
  if (level && course.level !== level) return false;
  return [course.code, course.title].some(text => text.toLowerCase().includes(query.trim().toLowerCase()));
}

export function createLogic() {
  const courses = createCatalog(courseService.getCourses, matchesCourse, 10);
  const catalog = createCatalog(deviceService.getDevices, matchesDevice, 10);
  return {
    actions: { devices: catalog.actions, courses: courses.actions },
    subscribe(render) {
      let failed = false;
      const retry = () => { if (failed) catalog.actions.load(); };
      window.addEventListener('online', retry);
      const stop = catalog.subscribe(vm => { failed = !!vm.error; render({ devices: vm }); });
      const stopCourses = courses.subscribe(vm => render({ courses: vm }));
      return () => { window.removeEventListener('online', retry); stop(); stopCourses(); };
    },
  };
}
