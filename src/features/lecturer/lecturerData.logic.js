export const ownedClasses = (state) =>
  state.classrooms.filter((item) => item.lecturerId === state.currentUserId);

export const teachingCourses = (state) =>
  state.courses.filter((course) => course.collaboratorIds.includes(state.currentUserId));

const demoSubmissions = [
  {
    id: 'demo-cls-1',
    classroomId: 'cls-1',
    studentId: 'stu-01',
    exercise: 'Chia subnet cho phòng thực hành',
    answer: 'Chia mạng 192.168.10.0/24 thành bốn subnet /26.',
    maxScore: 30,
    status: 'pending',
    comment: '',
  },
  {
    id: 'demo-cls-1-topology',
    classroomId: 'cls-1',
    studentId: 'stu-02',
    exercise: 'Thiết kế mạng phòng thực hành',
    answer: 'Máy trạm kết nối vào switch của phòng thực hành.',
    maxScore: 30,
    status: 'pending',
    comment: '',
    topology: {
      nodes: [
        { id: 'pc', type: 'PC', label: 'PC-01', ip: '192.168.1.10', x: 24, y: 32 },
        { id: 'sw', type: 'Switch', label: 'SW-01', x: 206, y: 96 },
      ],
      links: [{ id: 'link', from: 'pc', to: 'sw' }],
    },
  },
];

export function submissions(state) {
  return state.lecturerSubmissions ?? demoSubmissions.filter((item) =>
    state.classrooms.some((room) =>
      room.id === item.classroomId && room.students.some(({ id }) => id === item.studentId),
    ),
  );
}

export function createPageLogic(store, getViewModel, actions) {
  const listeners = new Set();
  const refresh = () => {
    const viewModel = getViewModel(store.state);
    for (const listener of listeners) listener(viewModel);
  };
  const stop = store.subscribeEvent('change:state', refresh);
  return {
    actions: actions(refresh),
    subscribe(listener) {
      listeners.add(listener);
      listener(getViewModel(store.state));
      return () => listeners.delete(listener);
    },
    destroy() {
      stop();
      listeners.clear();
    },
  };
}

export function fail(store, title) {
  store.addToast({ type: 'error', title });
  return false;
}

export function proposalProgress(proposal, course, actorId) {
  const ids = [...new Set(course?.collaboratorIds ?? [])];
  return {
    ids,
    approved: ids.filter((id) => proposal.votes[id]?.decision === 'approved').length,
    canVote: proposal.status === 'pending' && ids.includes(actorId) && !proposal.votes[actorId],
  };
}

export const chapterOptions = (state) => teachingCourses(state).flatMap((course) =>
  course.chapters.map((chapter) => ({
    id: course.id + '/' + chapter.id,
    courseId: course.id,
    chapterId: chapter.id,
    label: course.title + ' · ' + chapter.title,
  })),
);

export const percent = (numerator, denominator) =>
  denominator ? Math.round(100 * numerator / denominator) : 0;
