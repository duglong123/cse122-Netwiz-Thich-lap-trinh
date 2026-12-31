import test from 'node:test';
import assert from 'node:assert/strict';

const storageData = new Map();
globalThis.localStorage = {
  getItem: (k) => (storageData.has(k) ? storageData.get(k) : null),
  setItem: (k, v) => storageData.set(k, String(v)),
  removeItem: (k) => storageData.delete(k),
  clear: () => storageData.clear(),
};

const { appStore } = await import('../src/store/appStore.js');
const { createLandingPageLogic } = await import('../src/features/guest/pages/LandingPage/LandingPage.logic.js');
const { createCourseDiscoveryLogic } = await import('../src/features/guest/pages/CourseDiscovery/CourseDiscovery.logic.js');
const { createCoursePreviewLogic } = await import('../src/features/guest/pages/CoursePreview/CoursePreview.logic.js');
const { createPacketPreviewLogic } = await import('../src/features/guest/pages/PacketPreview/PacketPreview.logic.js');
const { createSharedNoteViewLogic } = await import('../src/features/guest/pages/SharedNoteView/SharedNoteView.logic.js');
const { createTopicFeedbackLogic, validateFeedbackForm } = await import(
  '../src/features/guest/pages/TopicFeedback/TopicFeedback.logic.js'
);
const { createLoginPageLogic } = await import('../src/features/guest/pages/LoginPage/LoginPage.logic.js');
const { createRegisterPageLogic } = await import('../src/features/guest/pages/RegisterPage/RegisterPage.logic.js');
const { createStudentDashboardLogic } = await import(
  '../src/features/student/pages/StudentDashboard/StudentDashboard.logic.js'
);
const { createNotesHubLogic } = await import('../src/features/student/pages/NotesHub/NotesHub.logic.js');
const { createProtocolFlashcardsLogic } = await import(
  '../src/features/student/pages/ProtocolFlashcards/ProtocolFlashcards.logic.js'
);
const { createNetworkCalculationLogic } = await import(
  '../src/features/student/pages/NetworkCalculation/NetworkCalculation.logic.js'
);
const { createLearningInterfaceLogic } = await import(
  '../src/features/student/pages/LearningInterface/LearningInterface.logic.js'
);
const { createPacketSimulationLogic } = await import(
  '../src/features/student/pages/PacketSimulation/PacketSimulation.logic.js'
);
const { createTopologyEditorLogic } = await import(
  '../src/features/student/pages/TopologyEditor/TopologyEditor.logic.js'
);
const { createBossBattleLogic, buildBattleDeck } = await import(
  '../src/features/student/pages/BossBattle/BossBattle.logic.js'
);

function resetAll() {
  storageData.clear();
  appStore.resetDemoData();
}

test('LandingPage returns chapters and routes role launch', () => {
  resetAll();
  const calls = [];
  const logic = createLandingPageLogic({
    store: appStore,
    query: {},
    navigateTo: (route, q) => calls.push([route, q]),
  });
  const vm = logic.getViewModel();
  assert.equal(vm.chapters.length, 5);
  assert.equal(vm.role, 'guest');
  logic.actions.startPrimary();
  assert.equal(calls.at(-1)[0], 'login');
  logic.actions.enterAsRole('student', vm.studentId);
  assert.equal(appStore.state.role, 'student');
  assert.equal(calls.at(-1)[0], 'student-dashboard');
  logic.destroy();
});

test('CourseDiscovery filters public courses and supports empty state', () => {
  resetAll();
  const logic = createCourseDiscoveryLogic({
    store: appStore,
    query: { q: 'CN-101', level: 'all' },
    navigateTo: () => {},
  });
  assert.equal(logic.getViewModel().courses.length, 1);
  logic.actions.setKeyword('no-such-course');
  assert.equal(logic.getViewModel().isEmpty, true);
  logic.actions.resetFilters();
  assert.equal(logic.getViewModel().isEmpty, false);
  logic.destroy();
});

test('CoursePreview detects unknown courseId and toggles chapter accordion', () => {
  resetAll();
  const missing = createCoursePreviewLogic({
    store: appStore,
    query: { courseId: 'does-not-exist' },
    navigateTo: () => {},
  });
  assert.equal(missing.getViewModel().notFound, true);
  missing.destroy();

  const ok = createCoursePreviewLogic({ store: appStore, query: {}, navigateTo: () => {} });
  const firstCh = ok.getViewModel().course.chapters[0];
  assert.equal(firstCh.expanded, true);
  ok.actions.toggleChapter(firstCh.id);
  assert.equal(ok.getViewModel().course.chapters[0].expanded, false);
  ok.destroy();
});

test('PacketPreview moves forward/backward and stops playback at last step', () => {
  resetAll();
  const logic = createPacketPreviewLogic({ store: appStore, navigateTo: () => {} });
  assert.equal(logic.getViewModel().stepIndex, 0);
  logic.actions.togglePlay();
  assert.equal(logic.getViewModel().isPlaying, true);
  for (let i = 0; i < 20; i += 1) logic.actions.tickStep();
  assert.equal(logic.getViewModel().isPlaying, false);
  assert.equal(logic.getViewModel().atEnd, true);
  logic.actions.prevStep();
  assert.equal(logic.getViewModel().atEnd, false);
  logic.destroy();
});

test('SharedNoteView never leaks private notes', () => {
  resetAll();
  const priv = appStore.state.notes.find((n) => n.visibility === 'private');
  const pub = appStore.state.notes.find((n) => n.visibility === 'public');
  assert.ok(priv && pub);

  const denied = createSharedNoteViewLogic({
    store: appStore,
    query: { noteId: priv.id },
    navigateTo: () => {},
  });
  assert.equal(denied.getViewModel().selectedNote, null);
  assert.equal(denied.getViewModel().accessDeniedOrMissing, true);
  assert.equal(JSON.stringify(denied.getViewModel()).includes(priv.content), false);
  denied.destroy();

  const allowed = createSharedNoteViewLogic({
    store: appStore,
    query: { noteId: pub.id },
    navigateTo: () => {},
  });
  assert.equal(allowed.getViewModel().selectedNote.id, pub.id);
  assert.equal(allowed.getViewModel().accessDeniedOrMissing, false);
  allowed.destroy();
});

test('TopicFeedback validates input, saves proposal, and toggles vote', () => {
  resetAll();
  assert.equal(validateFeedbackForm({ title: 'ab', description: 'short' }).valid, false);
  const logic = createTopicFeedbackLogic({ store: appStore, navigateTo: () => {} });
  const initialCount = logic.getViewModel().totalCount;
  const created = logic.actions.submitFeedback({
    title: 'Phân tích OSPF Area 0',
    category: 'Tô pô mạng',
    priority: 'Cần thiết',
    description: 'Cần mô phỏng quá trình trao đổi gói Hello và bầu chọn DR/BDR.',
    author: 'Tester',
  });
  assert.equal(created, true);
  const vm = logic.getViewModel();
  assert.equal(vm.totalCount, initialCount + 1);
  const addedId = vm.topics[0].id;
  logic.actions.toggleVote(addedId);
  assert.equal(logic.getViewModel().topics[0].votes, 0);
  logic.destroy();
});

test('RegisterPage -> logout -> LoginPage validates hashed password and RBAC redirect', async () => {
  resetAll();
  let dest = '';
  const reg = createRegisterPageLogic({ store: appStore, navigateTo: (r) => (dest = r) });
  assert.equal(
    await reg.actions.submitRegister({
      name: '',
      account: appStore.state.demoStudent.email,
      password: '123',
      confirm: '456',
    }),
    false,
  );
  assert.equal(
    await reg.actions.submitRegister({
      name: 'Nguyễn Tester',
      account: 'tester@netwiz.edu.vn',
      password: 'Password123',
      confirm: 'Password123',
    }),
    true,
  );
  assert.equal(dest, 'student-dashboard');
  reg.destroy();

  appStore.logout();
  assert.equal(appStore.state.role, 'guest');

  dest = '';
  const login = createLoginPageLogic({
    store: appStore,
    query: { redirect: 'admin-dashboard' },
    navigateTo: (r) => (dest = r),
  });
  const wrongPwd = await login.actions.submitLogin({
    account: 'tester@netwiz.edu.vn',
    password: 'WrongPassword',
  });
  assert.equal(wrongPwd, false);
  assert.ok(login.getViewModel().authError);

  const ok = await login.actions.submitLogin({
    account: 'tester@netwiz.edu.vn',
    password: 'Password123',
  });
  assert.equal(ok, true);
  // Student cannot access admin-dashboard -> falls back to student-dashboard.
  assert.equal(dest, 'student-dashboard');
  login.destroy();
});

test('StudentDashboard computes progress, chapters, labs, and owned items', () => {
  resetAll();
  const logic = createStudentDashboardLogic({ store: appStore, navigateTo: () => {} });
  const vm = logic.getViewModel();
  assert.equal(vm.chapters.length, 5);
  assert.equal(vm.labs.length, 4);
  assert.ok(vm.progressPct >= 0 && vm.progressPct <= 100);
  assert.ok(vm.ownedItems.length > 0);
  logic.destroy();
});

test('NotesHub supports create, validate, visibility toggle, and delete', () => {
  resetAll();
  const logic = createNotesHubLogic({ store: appStore, navigateTo: () => {} });
  const count0 = appStore.state.notes.length;
  logic.actions.openCreateNote();
  assert.equal(logic.actions.saveNote({ title: '', content: '' }), false);
  assert.equal(logic.actions.saveNote({ title: 'VLAN', content: '802.1Q trunking' }), true);
  assert.equal(appStore.state.notes.length, count0 + 1);
  const created = appStore.state.notes[0];
  assert.equal(created.visibility, 'private');
  logic.actions.toggleVisibility(created.id);
  assert.equal(appStore.state.notes[0].visibility, 'public');
  logic.actions.requestDelete(created.id);
  logic.actions.confirmDelete();
  assert.equal(appStore.state.notes.length, count0);
  logic.destroy();
});

test('ProtocolFlashcards tracks mastery and quiz streak', () => {
  resetAll();
  const logic = createProtocolFlashcardsLogic({ store: appStore });
  assert.equal(logic.getViewModel().totalDeck, 18);
  logic.actions.markCard('known');
  assert.equal(logic.getViewModel().knownCount, 1);
  logic.actions.setTab('quiz');
  const q = logic.getViewModel().quiz.current;
  logic.actions.selectQuizOption(q.correctAnswer);
  assert.equal(logic.getViewModel().quiz.streak, 1);
  assert.equal(logic.getViewModel().quiz.bestStreak, 1);
  logic.destroy();
});

test('NetworkCalculation calculates 32-bit binary rows and grades exercise', () => {
  resetAll();
  const logic = createNetworkCalculationLogic({ store: appStore });
  const vm = logic.getViewModel();
  assert.equal(vm.calculator.binaryRows.length, 3);
  assert.equal(vm.calculator.binaryRows[0].octets.flat().length, 32);
  logic.actions.setAnswer('network', '192.168.10.0');
  assert.equal(logic.actions.submitExercise(), true);
  assert.equal(logic.getViewModel().passedCount, 1);
  logic.actions.setPrefixInput(0);
  assert.equal(logic.getViewModel().calculator.result.prefix, 0);
  logic.destroy();
});

test('LearningInterface handles locked lesson state, inspector, and mission panel props', () => {
  resetAll();
  const course = appStore.state.courses[0];
  const ch = course.chapters[0];
  const les = ch.lessons[0];
  appStore.lockLessonContent({
    courseId: course.id,
    chapterId: ch.id,
    lessonId: les.id,
    reason: 'Kiểm thử khóa học liệu',
  });
  const logic = createLearningInterfaceLogic({
    store: appStore,
    query: { courseId: course.id, chapterId: ch.id, lessonId: les.id },
    navigateTo: () => {},
  });
  const vm = logic.getViewModel();
  assert.equal(vm.activeLesson.locked, true);
  assert.equal(vm.missionPanelProps.missions.length, 5);
  assert.ok(vm.inspectorProps.inspect);
  logic.actions.inspectorNext();
  assert.equal(logic.getViewModel().inspectorProps.atStart, false);
  logic.destroy();
});

test('PacketSimulation rejects invalid/duplicate IPs and manages custom scenarios', () => {
  resetAll();
  const logic = createPacketSimulationLogic({ store: appStore });
  assert.equal(
    logic.actions.createCustomScenario({
      srcIp: '256.0.0.1',
      dstIp: '10.0.0.1',
      protocol: 'HTTP',
      payload: 'x',
    }),
    false,
  );
  assert.equal(
    logic.actions.createCustomScenario({
      srcIp: '10.0.0.1',
      dstIp: '10.0.0.1',
      protocol: 'HTTP',
      payload: 'x',
    }),
    false,
  );
  assert.equal(
    logic.actions.createCustomScenario({
      srcIp: '192.168.10.2',
      dstIp: '10.20.30.40',
      protocol: 'HTTPS',
      payload: 'GET /',
    }),
    true,
  );
  const createdId = logic.getViewModel().scenario.id;
  logic.actions.deleteCustomScenario(createdId);
  assert.notEqual(logic.getViewModel().scenario.id, createdId);
  logic.destroy();
});

test('TopologyEditor mutates graph immutably, validates, and guards dirty state', () => {
  resetAll();
  const logic = createTopologyEditorLogic({ store: appStore });
  const initialNodes = logic.getViewModel().nodeCount;
  logic.actions.onRequestAddNode({ type: 'PC', x: 100, y: 120 });
  assert.equal(logic.getViewModel().nodeCount, initialNodes + 1);
  assert.equal(logic.getViewModel().isDirty, true);
  assert.equal(logic.getViewModel().validationValid, false);

  logic.actions.requestNewBlank();
  assert.equal(logic.getViewModel().pendingConfirm.isOpen, true);
  logic.actions.cancelPending();
  assert.equal(logic.getViewModel().nodeCount, initialNodes + 1);

  logic.actions.saveTopology('saved');
  assert.equal(logic.getViewModel().isDirty, false);
  assert.equal(logic.getViewModel().savedItems.length, 1);
  logic.destroy();
});

test('BossBattle retains wrong answers on rematch and records victory', () => {
  resetAll();
  const ch1Questions = appStore.state.questions.filter((q) => q.chapterId === 'ch-1');
  const rematchDeck = buildBattleDeck(appStore.state.questions, 'ch-1', [], [ch1Questions[0].id], false);
  assert.equal(rematchDeck[0].question.id, ch1Questions[0].id);
  assert.equal(rematchDeck[0].sourceTag, 'retained_wrong');

  const logic = createBossBattleLogic({
    store: appStore,
    query: { chapterId: 'ch-1' },
    navigateTo: () => {},
  });
  logic.actions.startBattle();
  const boost = logic.getViewModel().ownedItems.find((i) => i.effectType === 'boost');
  if (boost) logic.actions.useItem(boost.id);

  // Answer every question correctly until boss falls or victory phase reached.
  for (let i = 0; i < 6; i += 1) {
    const vm = logic.getViewModel();
    if (vm.phase !== 'fighting' || !vm.currentEntry) break;
    if (!vm.submitted) {
      logic.actions.submitAnswer(vm.currentEntry.question.correctIndex);
    }
    logic.actions.nextStep();
  }
  assert.equal(logic.getViewModel().phase, 'victory');
  assert.equal(appStore.state.bossProgress['ch-1'].defeated, true);
  logic.destroy();
});
