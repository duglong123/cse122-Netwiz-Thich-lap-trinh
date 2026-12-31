import { createPageLogic, teachingCourses, proposalProgress, fail, percent } from '../../lecturerData.logic.js';

export function createLogic({ store }) {
  let tab = 'pending';
  let keyword = '';
  function scope(state) {
    const courses = teachingCourses(state);
    return state.proposals.flatMap((item) => {
      const course = courses.find(({ id }) => id === item.courseId);
      if (!course) return [];
      const target = course.chapters.find(({ id }) => id === item.chapterId)?.lessons.find(({ id }) => id === item.lessonId);
      const progress = proposalProgress(item, course, state.currentUserId);
      return [{
        ...item, ...progress,
        canVote: progress.canVote && !!target && target.status === 'published' && target.moderation?.status !== 'locked',
        percent: percent(progress.approved, progress.ids.length),
        voters: progress.ids.map((id) => ({
          id, name: state.lecturers.find((lecturer) => lecturer.id === id)?.name ?? id,
          vote: item.votes[id],
        })),
      }];
    });
  }
  return createPageLogic(store, (state) => ({
    tab, keyword,
    items: scope(state).filter((item) => item.status === tab &&
      (item.lessonTitle + ' ' + item.summary).toLowerCase().includes(keyword.trim().toLowerCase())),
  }), (refresh) => ({
    setTab(id) {
      tab = id;
      refresh();
    },
    search(value) {
      keyword = value;
      refresh();
    },
    castVote(id, decision, comment) {
      const item = scope(store.state).find((proposal) => proposal.id === id);
      if (!item?.canVote || !['approve', 'reject'].includes(decision)) return fail(store, 'Không thể biểu quyết đề xuất này');
      if (decision === 'reject' && !comment.trim()) return fail(store, 'Hãy nhập lý do từ chối');
      store.voteProposal(id, decision === 'approve' ? 'approved' : 'rejected', comment);
      return true;
    },
  }));
}
