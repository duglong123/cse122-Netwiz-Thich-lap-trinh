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
      const refresh = () => render(dashboard(store.state));
      refresh();
      return store.subscribeEvent('change:state', refresh);
    },
  };
}
