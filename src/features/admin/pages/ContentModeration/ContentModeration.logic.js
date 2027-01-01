import { governanceService } from '../../../../services/api/governanceService.js';
import { nowFormatted } from '../../../../utils/date.js';

// Keep the moderation snapshot on the log for fetchBootstrapData to replay.
export function moderate(store, row, action, input) {
  if (store.state.role !== 'admin') return 'Cần quyền quản trị.';
  const { courseId, chapterId, lessonId } = row;
  const course = store.state.courses.find(c => c.id === courseId);
  const chapter = course?.chapters.find(c => c.id === chapterId);
  const lesson = chapter?.lessons.find(l => l.id === lessonId);
  const previous = lesson?.moderation ?? {};
  const status = previous.status === 'warned' ? 'flagged' : previous.status ?? 'normal';
  const allowed = { normal: ['warning', 'lock'], flagged: ['lock', 'unlock'], locked: ['unlock'] };
  if (!lesson || status !== row.status || !allowed[status]?.includes(action))
    return 'Trạng thái đã thay đổi. Hãy đóng hộp thoại và chọn lại.';
  const reason = input.trim() || (action === 'unlock' ? 'Khôi phục học liệu' : '');
  if (!reason) return 'Vui lòng nhập lý do kiểm duyệt.';
  const timestamp = nowFormatted();
  const actorName = store.state.demoAdmin.name;
  const moderation = {
    ...previous, updatedAt: timestamp, reason,
    status: { warning: 'warned', lock: 'locked', unlock: 'normal' }[action],
  };
  if (action === 'warning') {
    moderation.warnings = [{
      id: crypto.randomUUID(), message: reason, createdAt: timestamp, type: action, actorName,
    }, ...(previous.warnings ?? [])];
  }
  if (action === 'lock') Object.assign(moderation, { lockedAt: timestamp, lockedBy: actorName });
  if (action === 'unlock') {
    delete moderation.lockedAt;
    delete moderation.lockedBy;
    delete moderation.reason;
  }
  const entry = {
    id: crypto.randomUUID(), courseId, chapterId, lessonId, actorName, timestamp, action, reason,
    targetLabel: course.title + ' › Chương ' + chapter.order + ' › ' + lesson.title, moderation,
  };
  store.updateState(state => ({
    ...state,
    courses: state.courses.map(c => c !== course ? c : {
      ...c, chapters: c.chapters.map(ch => ch !== chapter ? ch : {
        ...ch, lessons: ch.lessons.map(l => l === lesson ? { ...l, moderation } : l),
      }),
    }),
    moderationLogs: [entry, ...state.moderationLogs],
  }));
  if (store.apiStatus === 'connected') {
    void store.persistRemote(() => governanceService.createModerationLog(entry));
  } else {
    store.addToast({ type: 'warning', title: 'Đã lưu trên trình duyệt, chưa đồng bộ API.' });
  }
  return '';
}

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
      moderate: (row, action, reason) => moderate(store, row, action, reason),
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
