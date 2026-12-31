import { lecturerId, lecturerPage, ownCourses } from '../lecturer.logic.js';

const tabs = [
  { id: 'pending', label: 'Chờ duyệt' },
  { id: 'approved', label: 'Đã thông qua' },
  { id: 'rejected', label: 'Đã từ chối' },
];

export function createLogic({ store }) {
  let tab = 'pending';
  let term = '';
  function proposals() {
    const { state } = store;
    const id = lecturerId(state);
    return state.proposals.flatMap((proposal) => {
      const course = state.courses.find((item) => item.id === proposal.courseId);
      const collaborators = [...new Set(course?.collaboratorIds ?? [])];
      if (!collaborators.includes(id)) return [];
      const lesson = course.chapters.find((chapter) => chapter.id === proposal.chapterId)?.lessons.find((item) => item.id === proposal.lessonId);
      const voters = collaborators.map((voterId) => ({
        name: state.lecturers.find((person) => person.id === voterId)?.name ?? voterId,
        vote: proposal.votes?.[voterId],
      }));
      return [{
        ...proposal, voters, course: course.title,
        approvedCount: voters.filter((item) => item.vote?.decision === 'approved').length,
        totalLecturers: collaborators.length,
        canVote: proposal.status === 'pending' && !proposal.votes?.[id] && !!lesson &&
          lesson.moderation?.status !== 'locked' && lesson.status === 'published',
      }];
    });
  }

  function targets() {
    return ownCourses(store.state).filter((course) => course.collaboratorIds.length > 1)
      .flatMap((course) => course.chapters.flatMap((chapter) => chapter.lessons
        .filter((lesson) => lesson.status === 'published' && lesson.moderation?.status !== 'locked')
        .map((lesson) => ({ courseId: course.id, chapterId: chapter.id, label: course.title + ' · ' + lesson.title, lesson }))));
  }
  const page = lecturerPage(store, () => ({
    tabs, tab, targets: targets(),
    items: proposals().filter((item) => item.status === tab &&
      [item.lessonTitle, item.summary, item.course].join(' ').toLocaleLowerCase('vi').includes(term)),
  }), {
    setTab(id) { tab = id; page.refresh(); },
    search(value) { term = value.trim().toLocaleLowerCase('vi'); page.refresh(); },
    propose(id, fields) {
      const target = targets().find((item) => item.lesson.id === id);
      if (!target) return 'Bài học không còn khả dụng để sửa.';
      const content = fields.content.trim();
      if (!content || content === target.lesson.content.trim()) return 'Nhập nội dung có thay đổi.';
      store.saveLessonOrPropose({
        ...target.lesson, courseId: target.courseId, chapterId: target.chapterId, lessonId: id,
        content, proposalSummary: fields.reason,
      });
    },
    castVote(id, decision, comment) {
      if (!proposals().find((item) => item.id === id)?.canVote) return 'Bạn không thể biểu quyết đề xuất này.';
      if (!['approve', 'reject'].includes(decision)) return 'Chọn một cách biểu quyết.';
      if (decision === 'reject' && !comment.trim()) return 'Nhập lý do từ chối.';
      store.voteProposal(id, decision === 'reject' ? 'rejected' : 'approved', comment);
    },
  });
  return page;
}
