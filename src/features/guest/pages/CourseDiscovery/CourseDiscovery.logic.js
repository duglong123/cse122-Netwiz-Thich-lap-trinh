const ALLOWED_LEVELS = new Set(['all', 'Cơ bản', 'Trung cấp', 'Nâng cao']);

export function createCourseDiscoveryLogic({ store, query = {}, navigateTo }) {
  let keyword = String(query.q ?? '');
  let level = ALLOWED_LEVELS.has(query.level) ? query.level : 'all';
  const listeners = new Set();

  function getViewModel() {
    const { courses = [], lecturers = [] } = store.state;
    const q = keyword.trim().toLowerCase();
    const publicCourses = courses.filter((c) => c.isPublic);

    const filtered = publicCourses
      .filter((c) => {
        const matchQ =
          !q ||
          String(c.title || '').toLowerCase().includes(q) ||
          String(c.code || '').toLowerCase().includes(q) ||
          String(c.subtitle || '').toLowerCase().includes(q);
        const matchL = level === 'all' || c.level === level;
        return matchQ && matchL;
      })
      .map((course) => {
        const chapters = course.chapters || [];
        const lessonsCount = chapters.reduce((sum, ch) => sum + (ch.lessons || []).length, 0);
        const lecturerNames = lecturers
          .filter((l) => (course.collaboratorIds || []).includes(l.id))
          .map((l) => l.name);
        return {
          id: course.id,
          code: course.code,
          title: course.title,
          subtitle: course.subtitle,
          level: course.level,
          levelTone:
            course.level === 'Cơ bản' ? 'green' : course.level === 'Trung cấp' ? 'blue' : 'red',
          chaptersCount: chapters.length,
          lessonsCount,
          enrolledCount: course.enrolledCount ?? 0,
          lecturerNames,
        };
      });

    return {
      keyword,
      level,
      courses: filtered,
      totalPublicCount: publicCourses.length,
      isEmpty: filtered.length === 0,
    };
  }

  function notify() {
    const vm = getViewModel();
    listeners.forEach((fn) => fn(vm));
  }

  const unsub = store.subscribeEvent('change:state', notify);

  return {
    getViewModel,
    subscribe(fn) {
      listeners.add(fn);
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      setKeyword(raw) {
        keyword = String(raw ?? '');
        notify();
      },
      setLevel(raw) {
        level = ALLOWED_LEVELS.has(raw) ? raw : 'all';
        notify();
      },
      resetFilters() {
        keyword = '';
        level = 'all';
        notify();
      },
      viewCourse(courseId) {
        store.setActiveSelection({ courseId });
        navigateTo('course-preview', { courseId });
      },
    },
    destroy() {
      unsub();
      listeners.clear();
    },
  };
}
