import { CHAPTER_THEMES } from '../../../../constants/inspectorData.js';
import { defaultRouteForRole } from '../../../../mpa/routes.js';

const TICKER_ITEMS = [
  'Packet Switching',
  'Bandwidth & Delay',
  'Star & Spine-Leaf',
  'OSI 7 Layers',
  'MAC vs IP Routing',
  'TCP 3-Way Handshake',
  'IPv4 CIDR Subnetting',
  'CIA Triad & TLS',
  'Boss Battle Arena',
];

export function createLandingPageLogic({ store, navigateTo }) {
  const listeners = new Set();

  function getViewModel() {
    const { state } = store;
    const role = state.role || 'guest';
    const mainCourse = state.courses[0] || null;
    const publicNotes = (state.notes || []).filter(
      (n) => n.visibility === 'public' || n.isShared === true,
    );
    const chapters = (mainCourse?.chapters || []).map((ch) => {
      const theme = CHAPTER_THEMES[ch.id] ?? CHAPTER_THEMES['ch-1'];
      return {
        id: ch.id,
        title: ch.title,
        summary: ch.summary,
        lessonCount: (ch.lessons || []).length,
        bossName: ch.boss?.name || '',
        number: theme.number,
        sector: theme.sector,
        color: theme.color,
        rgb: theme.rgb,
      };
    });

    const primaryLabel =
      role === 'guest'
        ? 'Bắt đầu nhiệm vụ'
        : role === 'student'
          ? 'Vào bản đồ học viên'
          : role === 'lecturer'
            ? 'Vào bảng giảng viên'
            : 'Vào bảng quản trị';

    return {
      role,
      primaryLabel,
      courseCode: mainCourse?.code || 'CN-101',
      chapterCount: chapters.length,
      hero: {
        name: state.hero?.name || 'Aegis-01',
        avatar: state.hero?.avatar || 'images/hero-sentinel.jpg',
      },
      tickerItems: [...TICKER_ITEMS, ...TICKER_ITEMS],
      chapters,
      featuredPublicNote: publicNotes[0]
        ? {
            id: publicNotes[0].id,
            title: publicNotes[0].title,
            authorName: publicNotes[0].authorName,
          }
        : null,
      studentId: state.demoStudent?.id,
      lecturerId: state.lecturers?.[0]?.id,
      adminId: state.demoAdmin?.id,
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
      startPrimary() {
        const role = store.state.role || 'guest';
        if (role === 'guest') {
          navigateTo('login');
        } else {
          navigateTo(defaultRouteForRole(role));
        }
      },
      openDiscovery() {
        navigateTo('discovery');
      },
      openPacketPreview() {
        navigateTo('packet-preview');
      },
      openTopicFeedback() {
        navigateTo('topic-feedback');
      },
      openSharedNote(noteId) {
        navigateTo('shared-note', noteId ? { noteId } : {});
      },
      enterAsRole(role, userId) {
        if (store.loginAs(role, userId) === false) return false;
        navigateTo(defaultRouteForRole(role));
      },
      openChapterAsStudent(chapterId) {
        const { state } = store;
        const course = state.courses[0];
        const chapter = course?.chapters?.find((c) => c.id === chapterId) || course?.chapters?.[0];
        const lessonId = chapter?.lessons?.[0]?.id;
        if (state.role !== 'student') {
          if (store.loginAs('student', state.demoStudent?.id) === false) return false;
        }
        store.setActiveSelection({
          courseId: course?.id,
          chapterId: chapter?.id,
          lessonId,
        });
        navigateTo('learning', {
          courseId: course?.id || '',
          chapterId: chapter?.id || '',
          ...(lessonId ? { lessonId } : {}),
        });
      },
    },
    destroy() {
      unsub();
      listeners.clear();
    },
  };
}
