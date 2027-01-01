export function createCoursePreviewLogic({ store, query = {}, navigateTo }) {
  const requestedId = query.courseId ? String(query.courseId) : '';
  const initialCourse = requestedId
    ? store.state.courses.find((c) => c.id === requestedId) || null
    : store.state.courses.find((c) => c.id === store.state.activeCourseId) ||
      store.state.courses[0] ||
      null;

  const expandedIds = new Set();
  if (initialCourse?.chapters?.[0]?.id) {
    expandedIds.add(initialCourse.chapters[0].id);
  }
  const listeners = new Set();

  function getCurrentCourse() {
    if (requestedId) {
      return store.state.courses.find((c) => c.id === requestedId) || null;
    }
    return (
      store.state.courses.find((c) => c.id === store.state.activeCourseId) ||
      store.state.courses[0] ||
      null
    );
  }

  function getViewModel() {
    const course = getCurrentCourse();
    if (!course) {
      return {
        notFound: true,
        requestedId,
        course: null,
        isStudent: store.state.role === 'student',
      };
    }

    const lecturers = (store.state.lecturers || [])
      .filter((l) => (course.collaboratorIds || []).includes(l.id))
      .map((l) => ({ id: l.id, name: l.name }));

    const chapters = (course.chapters || []).map((ch) => ({
      id: ch.id,
      order: ch.order,
      title: ch.title,
      summary: ch.summary,
      expanded: expandedIds.has(ch.id),
      lessons: (ch.lessons || []).map((l, idx) => ({
        id: l.id,
        code: `${ch.order}.${idx + 1}`,
        title: l.title,
        durationMinutes: l.durationMinutes,
      })),
      boss: ch.boss
        ? {
            name: ch.boss.name,
            trait: ch.boss.trait,
            avatar: ch.boss.avatar,
          }
        : null,
    }));

    return {
      notFound: false,
      isStudent: store.state.role === 'student',
      course: {
        id: course.id,
        code: course.code,
        category: course.category,
        title: course.title,
        subtitle: course.subtitle,
        level: course.level,
        lecturers,
        chapters,
      },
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
      toggleChapter(chapterId) {
        if (expandedIds.has(chapterId)) {
          expandedIds.delete(chapterId);
        } else {
          expandedIds.add(chapterId);
        }
        notify();
      },
      backToDiscovery() {
        navigateTo('discovery');
      },
      startLearning() {
        const course = getCurrentCourse();
        if (!course) return navigateTo('discovery');
        const firstCh = course.chapters?.[0];
        const firstLes = firstCh?.lessons?.[0];
        if (store.state.role === 'student') {
          store.setActiveSelection({
            courseId: course.id,
            chapterId: firstCh?.id,
            lessonId: firstLes?.id,
          });
          navigateTo('learning', {
            courseId: course.id,
            ...(firstCh?.id ? { chapterId: firstCh.id } : {}),
            ...(firstLes?.id ? { lessonId: firstLes.id } : {}),
          });
        } else {
          navigateTo('login', { redirect: 'learning' });
        }
      },
      tryAsStudent() {
        const course = getCurrentCourse();
        if (store.loginAs('student', store.state.demoStudent?.id) === false) return false;
        if (!course) return navigateTo('student-dashboard');
        const firstCh = course.chapters?.[0];
        const firstLes = firstCh?.lessons?.[0];
        store.setActiveSelection({
          courseId: course.id,
          chapterId: firstCh?.id,
          lessonId: firstLes?.id,
        });
        navigateTo('learning', {
          courseId: course.id,
          ...(firstCh?.id ? { chapterId: firstCh.id } : {}),
          ...(firstLes?.id ? { lessonId: firstLes.id } : {}),
        });
      },
    },
    destroy() {
      unsub();
      listeners.clear();
    },
  };
}
