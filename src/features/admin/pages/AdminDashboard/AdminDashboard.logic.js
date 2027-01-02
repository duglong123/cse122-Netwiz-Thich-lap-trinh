import { userService } from '../../../../services/api/userService.js';
import { courseService } from '../../../../services/api/courseService.js';

export function dashboard(state) {
  const accounts = state.demoAccounts ?? [
    state.demoStudent, ...state.lecturers, state.demoAdmin,
  ].filter(Boolean);
  const count = role => accounts.filter(user => user.role === role).length;
  const chapters = state.courses.flatMap(course => course.chapters);
  const lessons = chapters.flatMap(chapter => chapter.lessons);
  const total = (...statuses) => lessons.filter(l => statuses.includes(l.moderation?.status)).length;
  return {
    metrics: [
      ['Tổng tài khoản', accounts.length],
      ['Đã vô hiệu hóa', accounts.filter(user => user.disabled).length],
      ['Sinh viên', count('student')], ['Giảng viên', count('lecturer')],
      ['Quản trị viên', count('admin')], ['Khóa học', state.courses.length],
      ['Chương', chapters.length], ['Bài học', lessons.length],
      ['Đang cảnh báo', total('warned', 'flagged')], ['Đã khóa', total('locked')],
    ],
    events: state.moderationLogs.slice(0, 5).map(({ action, timestamp, targetLabel, reason }) =>
      ({ action, timestamp, targetLabel, reason })),
  };
}

export function createLogic({ store, navigateTo }) {
  return {
    actions: {
      review: () => navigateTo('moderation'),
      users: () => navigateTo('admin-user-management'),
      devices: () => navigateTo('admin-device-config'),
    },
    subscribe(render) {
      let active = true;
      let accounts, courses;
      function refresh() {
        const state = store.state;
        // Preserve local lessons and moderation. Include newly created API courses only here.
        const known = new Set(state.courses.map(course => course.id));
        render(dashboard({
          ...state,
          demoAccounts: accounts ?? state.demoAccounts,
          courses: courses ? [...state.courses, ...courses.filter(c => !known.has(c.id))] : state.courses,
        }));
      }
      refresh();
      const stop = store.subscribeEvent('change:state', refresh);
      Promise.allSettled([userService.getUsers(), courseService.getCourses()]).then(([users, catalog]) => {
        if (!active) return;
        if (Array.isArray(users.value)) accounts = users.value;
        if (Array.isArray(catalog.value)) courses = catalog.value;
        refresh();
      });
      return () => { active = false; stop(); };
    },
  };
}
