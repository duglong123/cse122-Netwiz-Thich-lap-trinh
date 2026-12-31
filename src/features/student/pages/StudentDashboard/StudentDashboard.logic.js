import { CHAPTER_THEMES } from '../../../../constants/inspectorData.js';

const NETWORK_LAB_ITEMS = [
  {
    id: 'topology-editor',
    title: 'Topology Editor',
    badge: 'Lab 01',
    tone: 'yellow',
    accent: 'var(--yellow)',
    icon: 'Network',
    description: 'Vẽ sơ đồ LAN, nối cáp và kiểm tra tính hợp lệ của mạng.',
    cta: 'Mở Topology',
  },
  {
    id: 'packet-sim',
    title: 'Packet Simulation',
    badge: 'Lab 02',
    tone: 'blue',
    accent: 'var(--blue)',
    icon: 'Route',
    description: 'Theo dấu gói tin qua từng tầng OSI và hop định tuyến.',
    cta: 'Mô phỏng gói tin',
  },
  {
    id: 'network-calc',
    title: 'Tính toán Subnet',
    badge: 'Lab 03',
    tone: 'green',
    accent: 'var(--green)',
    icon: 'Calculator',
    description: 'Luyện chia subnet CIDR, network, broadcast và dải host.',
    cta: 'Tính Subnet',
  },
  {
    id: 'protocol-flashcards',
    title: 'Thẻ Giao thức',
    badge: 'Lab 04',
    tone: 'red',
    accent: 'var(--red)',
    icon: 'Layers',
    description: 'Ôn nhanh port, giao thức cốt lõi và thử sức đố nhanh.',
    cta: 'Ôn thẻ giao thức',
  },
];

export function createStudentDashboardLogic({ store, navigateTo }) {
  const listeners = new Set();

  function getViewModel() {
    const { state } = store;
    const course = state.courses.find((c) => c.id === state.activeCourseId) ?? state.courses[0];
    const currentChapter =
      course?.chapters.find((ch) => ch.id === state.activeChapterId) ?? course?.chapters[0];
    const allLessons = (course?.chapters || []).flatMap((ch) => ch.lessons || []);
    const completedCount = allLessons.filter((l) => state.completedLessonIds.includes(l.id)).length;
    const progressPct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

    const heroMaxHp = Math.max(1, state.hero?.maxHp ?? 100);
    const heroHp = Math.max(0, state.hero?.hp ?? heroMaxHp);
    const heroHpPct = Math.min(100, Math.round((heroHp / heroMaxHp) * 100));

    const chapters = (course?.chapters || []).map((ch) => {
      const theme = CHAPTER_THEMES[ch.id] ?? CHAPTER_THEMES['ch-1'];
      const chLessons = ch.lessons || [];
      const chDone = chLessons.filter((l) => state.completedLessonIds.includes(l.id)).length;
      const chPct = chLessons.length > 0 ? Math.round((chDone / chLessons.length) * 100) : 0;
      return {
        id: ch.id,
        order: ch.order,
        title: ch.title,
        firstLessonId: chLessons[0]?.id || '',
        bossName: ch.boss?.name || '',
        bossDone: Boolean(state.bossProgress[ch.id]?.defeated),
        missionDone: state.completedMissionIds.includes(ch.mission?.id),
        isCurrent: ch.id === currentChapter?.id,
        progressPct: chPct,
        number: theme.number,
        color: theme.color,
        rgb: theme.rgb,
      };
    });

    const ownedItems = (state.inventoryCatalog || []).filter((item) =>
      (state.hero?.inventoryItemIds || []).includes(item.id),
    );

    const needsReviewWrong = (state.wrongAnswers || []).filter((w) => w.status === 'needs_review');
    const wrongPreview = needsReviewWrong
      .slice(0, 2)
      .map((wa) => {
        const q = (state.questions || []).find((item) => item.id === wa.questionId);
        return q
          ? { id: wa.id, objective: q.knowledgeObjective, prompt: q.prompt }
          : null;
      })
      .filter(Boolean);

    return {
      studentName: state.demoStudent?.name || 'Học viên',
      course: course
        ? { id: course.id, code: course.code, title: course.title }
        : { id: '', code: 'CN-101', title: 'Computer Networking' },
      currentChapter: currentChapter
        ? {
            id: currentChapter.id,
            order: currentChapter.order,
            title: currentChapter.title,
            firstLessonId: currentChapter.lessons?.[0]?.id || '',
            bossName: currentChapter.boss?.name || '',
          }
        : null,
      completedCount,
      totalLessons: allLessons.length,
      progressPct,
      hero: {
        name: state.hero?.name || 'Aegis-01',
        avatar: state.hero?.avatar || 'images/hero-sentinel.jpg',
        level: state.hero?.level ?? 1,
        hp: heroHp,
        maxHp: heroMaxHp,
        hpPct: heroHpPct,
        attack: state.hero?.attack ?? 0,
        defense: state.hero?.defense ?? 0,
        xp: state.hero?.xp ?? 0,
      },
      chapters,
      labs: NETWORK_LAB_ITEMS,
      ownedItems,
      wrongCount: needsReviewWrong.length,
      wrongPreview,
      history: (state.studentHistory || []).slice(0, 4),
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
      openLearning(courseId, chapterId, lessonId) {
        store.setActiveSelection({ courseId, chapterId, lessonId: lessonId || undefined });
        navigateTo('learning', {
          courseId,
          chapterId,
          ...(lessonId ? { lessonId } : {}),
        });
      },
      openBoss(chapterId) {
        store.setActiveSelection({ chapterId });
        navigateTo('boss-battle', { chapterId });
      },
      openNotes() {
        navigateTo('notes');
      },
      openLab(routeId) {
        navigateTo(routeId);
      },
    },
    destroy() {
      unsub();
      listeners.clear();
    },
  };
}
