export function selectLessons({ courses }, filter = 'all', query = '') {
  const term = query.trim().toLocaleLowerCase('vi');
  const rows = [];
  for (const course of courses) {
    for (const chapter of course.chapters) {
      const chapterLabel = 'Chương ' + chapter.order + ' · ' + chapter.title;
      for (const lesson of chapter.lessons) {
        const mod = lesson.moderation ?? {};
        const status = mod.status === 'warned' ? 'flagged' : mod.status ?? 'normal';
        if (filter !== 'all' && filter !== status) continue;
        if (![chapterLabel, lesson.title].some(s => s.toLocaleLowerCase('vi').includes(term))) continue;
        // Only project lesson fields. Never pass the store or notes to the UI.
        rows.push({
          courseId: course.id, chapterId: chapter.id, lessonId: lesson.id,
          context: course.title + ' · ' + chapterLabel,
          title: lesson.title, summary: lesson.summary, content: lesson.content, status,
          reason: status === 'normal' ? '' : mod.reason ?? mod.warnings?.[0]?.message,
        });
      }
    }
  }
  return rows;
}

export function createLogic({ store }) {
  let query = '', filter = 'all', render;
  const refresh = () => render({ filter, rows: selectLessons(store.state, filter, query) });
  return {
    actions: {
      search(value) { query = value; refresh(); },
      filter(value) { filter = value; refresh(); },
    },
    subscribe(listener) {
      render = listener;
      refresh();
      return store.subscribeEvent('change:state', refresh);
    },
  };
}
