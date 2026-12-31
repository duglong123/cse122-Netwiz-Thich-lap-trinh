import { reorderItems } from '../../../../domain/listReorder.js';
import { lecturerPage, ownCourses } from '../lecturer.logic.js';

const tabs = [{ id: 'lessons', label: 'Bài học' }, { id: 'questions', label: 'Câu hỏi' }];

export function createLogic({ store }) {
  let courseId;
  let chapterId;
  let tab = 'lessons';
  const getViewModel = () => {
    const courses = ownCourses(store.state);
    const course = courses.find((item) => item.id === courseId) ?? courses[0];
    const chapter = course?.chapters.find((item) => item.id === chapterId) ?? course?.chapters[0];
    const lessons = (chapter?.lessons ?? []).map((lesson) => ({
      ...lesson, locked: lesson.moderation?.status === 'locked',
      sharedPublished: lesson.status === 'published' && course.collaboratorIds.length > 1,
    }));
    return {
      courses, course, chapter, lessons, tabs, tab,
      questions: store.state.questions.filter((question) => question.chapterId === chapter?.id && question.courseId === course?.id),
    };
  };
  const page = lecturerPage(store, getViewModel, {
    selectCourse(id) { courseId = id; chapterId = undefined; page.refresh(); },
    selectChapter(id) { chapterId = id; page.refresh(); },
    setTab(id) { tab = id; page.refresh(); },
    save(target, fields, status) {
      const course = ownCourses(store.state).find((item) => item.id === target.courseId);
      const chapter = course?.chapters.find((item) => item.id === target.chapterId);
      const lesson = chapter?.lessons.find((item) => item.id === target.lessonId);
      if (!chapter || (target.lessonId && !lesson) || lesson?.moderation?.status === 'locked') return 'Bài học không còn khả dụng để sửa.';
      if (!['published', 'draft'].includes(status)) return 'Chọn cách lưu bài học.';
      const title = fields.title.trim();
      const summary = fields.summary.trim();
      const content = fields.content.trim();
      const durationMinutes = Number(fields.durationMinutes);
      if (!title || !content || !Number.isInteger(durationMinutes) || durationMinutes < 1) return 'Nhập tiêu đề, nội dung và thời lượng nguyên dương.';
      if (lesson?.status === 'published' && course.collaboratorIds.length > 1 && status !== 'published') return 'Bài chung đã công bố cần gửi đề xuất.';
      store.saveLessonOrPropose({
        ...target, title, summary, content, durationMinutes, status,
        keyTakeaways: fields.takeaways.split('\n').map((item) => item.trim()).filter(Boolean),
        proposalSummary: fields.reason,
      });
    },
    moveLesson({ fromIndex, toIndex, shiftKey }) {
      const { course, chapter } = getViewModel();
      if (!chapter) return;
      const lessons = reorderItems(chapter.lessons, fromIndex, toIndex, shiftKey ? 'swap' : 'insert');
      if (lessons === chapter.lessons) return;
      store.updateState((state) => ({
        ...state,
        courses: state.courses.map((item) => item.id === course.id ? {
          ...item,
          chapters: item.chapters.map((entry) => entry.id === chapter.id ? { ...entry, lessons } : entry),
        } : item),
      }));
    },
    archive(id) {
      const { course, chapter, lessons } = getViewModel();
      const lesson = lessons.find((item) => item.id === id);
      if (lesson && !lesson.locked) store.archiveOrDeleteLesson(course.id, chapter.id, id, 'archive');
    },
  });
  return page;
}
