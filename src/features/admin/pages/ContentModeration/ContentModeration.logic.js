import { loadAdminLearningData } from '../adminData.js';
import { governanceService } from '../../../../services/api/governanceService.js';
import { nowFormatted } from '../../../../utils/date.js';

// Each decision affects one target only.
async function moderate(store, { courses }, row, action, input) {
  if (store.state.role !== 'admin') return 'Cần quyền quản trị.';
  const { courseId, chapterId, lessonId } = row;
  const course = courses.find(c => c.id === courseId);
  const chapter = course?.chapters.find(c => c.id === chapterId);
  const lesson = chapter?.lessons.find(l => l.id === lessonId);
  const whole = row.scope === 'course';
  const target = whole ? course : lesson;
  const previous = target?.moderation ?? {};
  const status = previous.status === 'warned' ? 'flagged' : previous.status ?? 'normal';
  const allowed = { normal: ['warning', 'lock'], flagged: ['lock', 'unlock'], locked: ['unlock'] };
  if (!target || status !== row.status || !allowed[status]?.includes(action))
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
    scope: whole ? 'course' : 'lesson',
    targetLabel: whole ? 'Khóa học · ' + course.title : course.title + ' › Chương ' + chapter.order + ' › ' + lesson.title, moderation,
  };
  await governanceService.createModerationLog(entry);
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

export function selectCourses({ courses }, filter = 'all', query = '') {
  const term = query.trim().toLocaleLowerCase('vi');
  const matches = text => text?.toLocaleLowerCase('vi').includes(term);
  return courses.flatMap(course => {
    const mod = course.moderation ?? {};
    const status = mod.status === 'warned' ? 'flagged' : mod.status ?? 'normal';
    const lessons = selectLessons({ courses: [course] });
    const ownMatch = !term || matches(course.title) || matches(course.code);
    const chapters = course.chapters.map(chapter => ({
      title: 'Chương ' + chapter.order + ' · ' + chapter.title,
      lessons: lessons.filter(row => row.chapterId === chapter.id),
    }));
    const direct = ownMatch && (filter === 'all' || status === filter);
    const visible = direct ? chapters : chapters.flatMap(chapter => {
      const chapterMatch = ownMatch || matches(chapter.title);
      const hits = chapter.lessons.filter(row =>
        (chapterMatch || matches(row.title)) && (filter === 'all' || filter === row.status));
      return hits.length || (chapterMatch && filter === 'all') ? [{ ...chapter, lessons: hits }] : [];
    });
    if (!direct && !visible.length) return [];
    return [{
      scope: 'course', courseId: course.id, title: course.title, status,
      reason: status === 'normal' ? '' : mod.reason ?? mod.warnings?.[0]?.message,
      context: [course.code, course.level, chapters.length + ' chương', lessons.length + ' bài'].filter(Boolean).join(' · '),
      subtitle: course.subtitle, chapters: visible, expand: !direct,
      summary: ['flagged', 'locked'].map((key, i) => {
        const count = lessons.filter(row => row.status === key).length;
        return count ? count + (i ? ' bài đã khóa' : ' bài cảnh báo') : '';
      }).filter(Boolean).join(' · '),
    }];
  });
}

export function createLogic({ store }) {
  let query = '', filter = 'all', render, data, loading = false, error = '', busy = false;
  const refresh = () => render?.({
    filter, rows: data ? selectCourses(data, filter, query) : [], loading, error,
  });
  async function load() {
    loading = true;
    error = '';
    refresh();
    try {
      data = await loadAdminLearningData();
    } catch {
      error = 'Không thể tải học liệu và nhật ký từ Mock API.';
    } finally {
      loading = false;
      refresh();
    }
  }
  return {
    actions: {
      load,
      async moderate(row, action, reason) {
        if (busy || loading || error || !data) return 'Vui lòng tải lại học liệu.';
        busy = true;
        try {
          const current = await loadAdminLearningData();
          const message = await moderate(store, current, row, action, reason);
          await load();
          return message;
        } catch {
          return 'Không thể xác nhận đã lưu kiểm duyệt. Hãy tải lại trước khi thử lại.';
        } finally {
          busy = false;
        }
      },
      search(value) { query = value; refresh(); },
      filter(value) { filter = value; refresh(); },
    },
    subscribe(listener) {
      render = listener;
      void load();
      return () => { render = undefined; };
    },
  };
}
