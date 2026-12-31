import { reorderItems } from '../../../../domain/listReorder.js';
import { chapterOptions, createPageLogic, fail } from '../../lecturerData.logic.js';

export function createLogic({ store }) {
  let chapterKey;
  let tab = 'lessons';
  function selection(state) {
    const chapters = chapterOptions(state);
    const selected = chapters.find(({ id }) => id === chapterKey) ?? chapters[0];
    const course = state.courses.find(({ id }) => id === selected?.courseId);
    const chapter = course?.chapters.find(({ id }) => id === selected.chapterId);
    return { chapters, selected, course, chapter };
  }
  return createPageLogic(store, (state) => {
    const { chapters, selected, course, chapter } = selection(state);
    return {
      chapters, selected, tab,
      shared: course?.collaboratorIds.length > 1,
      lessons: chapter?.lessons ?? [],
      questions: state.questions.filter((item) => item.courseId === course?.id && item.chapterId === chapter?.id),
    };
  }, (refresh) => ({
    selectChapter(id) {
      chapterKey = id;
      refresh();
    },
    selectTab(id) {
      tab = id;
      refresh();
    },
    saveLesson(chapterId, lessonId, values, status) {
      const { selected, course, chapter } = selection(store.state);
      if (selected?.id !== chapterId || !chapter) return false;
      const lesson = chapter.lessons.find(({ id }) => id === lessonId);
      if (lessonId && (!lesson || lesson.status === 'archived' || lesson.moderation?.status === 'locked')) return false;
      const title = values.title.trim();
      const summary = values.summary.trim();
      const content = values.content.trim();
      const durationMinutes = Number(values.durationMinutes);
      if (!title || !content || !Number.isInteger(durationMinutes) || durationMinutes < 1) {
        return fail(store, 'Hãy nhập tiêu đề, nội dung và thời lượng hợp lệ');
      }
      const sharedPublished = course.collaboratorIds.length > 1 && lesson?.status === 'published';
      if (sharedPublished && status !== 'published') return fail(store, 'Hãy gửi đề xuất cho bài học chung');
      if (sharedPublished && store.state.proposals.some((item) => item.lessonId === lessonId && item.status === 'pending')) {
        return fail(store, 'Bài học đang có đề xuất chờ xử lý');
      }
      store.saveLessonOrPropose({
        courseId: course.id,
        chapterId: chapter.id,
        lessonId, title, summary, content, durationMinutes, status,
        keyTakeaways: values.keyTakeaways.split('\n').map((line) => line.trim()).filter(Boolean),
        proposalSummary: values.proposalSummary,
      });
      return true;
    },
    archive(chapterId, lessonId) {
      const { selected, course, chapter } = selection(store.state);
      const lesson = chapter?.lessons.find(({ id }) => id === lessonId);
      if (selected?.id !== chapterId || !lesson || lesson.moderation?.status === 'locked') return;
      if (store.state.proposals.some((item) => item.lessonId === lessonId && item.status === 'pending')) {
        return fail(store, 'Bài học đang có đề xuất chờ xử lý');
      }
      store.archiveOrDeleteLesson(course.id, chapter.id, lessonId, 'archive');
    },
    moveLesson({ fromIndex, toIndex, shiftKey }) {
      const { course, chapter } = selection(store.state);
      if (!chapter || !Number.isInteger(fromIndex) || !Number.isInteger(toIndex)) return;
      const lessons = reorderItems(chapter.lessons, fromIndex, toIndex, shiftKey ? 'swap' : 'insert');
      if (lessons.every((lesson, index) => lesson === chapter.lessons[index])) return;
      store.updateState((state) => ({
        ...state,
        courses: state.courses.map((item) => item.id === course.id ? {
          ...item,
          chapters: item.chapters.map((entry) => entry.id === chapter.id ? { ...entry, lessons } : entry),
        } : item),
      }));
    },
  }));
}
