import { ROUTE_TABLE, defaultRouteForRole } from '../../../mpa/routes.js';
export const ROLE_META = {
  guest: 'Khách',
  student: 'Sinh viên',
  lecturer: 'Giảng viên',
  admin: 'Quản trị viên',
};
export const NAV_BY_ROLE = {
  guest: ['landing', 'discovery', 'packet-preview', 'shared-note', 'topic-feedback'],
  student: [
    'student-dashboard',
    'learning',
    ['topology-editor', 'packet-sim', 'network-calc', 'protocol-flashcards'],
    'boss-battle',
    'notes',
  ],
  lecturer: [
    'lecturer-dashboard',
    'classrooms',
    'teacher-grading',
    ['knowledge', 'teacher-topology-builder', 'teacher-exercise-build'],
    'proposals',
    'analytics',
  ],
  admin: ['admin-dashboard', 'moderation', 'admin-device-config', 'admin-user-management'],
};
const labels = {
  landing: 'Học viện',
  discovery: 'Khóa học',
  'packet-preview': 'Mô phỏng',
  'shared-note': 'Ghi chú',
  'topic-feedback': 'Góp ý',
  'student-dashboard': 'Bản đồ',
  'lecturer-dashboard': 'Tổng quan',
  'admin-dashboard': 'Tổng quan',
  'teacher-grading': 'Chấm bài',
  notes: 'Sổ tay',
};
export function computeShellViewModel({
  state,
  apiStatus,
  theme,
  calmMode,
  activeRouteId,
  resolveUrl = (id) => ROUTE_TABLE[id].path,
}) {
  const role = Object.hasOwn(ROLE_META, state.role) ? state.role : 'guest';
  const total = state.courses[0]?.chapters.length ?? 0;
  const won = Object.values(state.bossProgress).filter((b) => b.defeated).length;
  const headerPct = total ? Math.min(100, Math.round((100 * won) / total)) : 0;
  const pendingProposalsCount = state.proposals.filter((p) => p.status === 'pending').length;
  const needsReviewWrongCount = state.wrongAnswers.filter((w) => w.status === 'needs_review').length;
  const flaggedLessonsCount = state.courses
    .flatMap((c) => c.chapters)
    .flatMap((ch) => ch.lessons)
    .filter((l) => l.moderation?.status && l.moderation.status !== 'normal').length;
  const badges = {
    proposals: pendingProposalsCount,
    notes: needsReviewWrongCount,
    moderation: flaggedLessonsCount,
    knowledge: flaggedLessonsCount,
  };
  function item(id) {
    if (Array.isArray(id)) {
      const children = id.map(item);
      return {
        label: role === 'student' ? 'Thực hành' : 'Biên soạn',
        children,
        isActive: children.some((c) => c.isActive),
        badge: children.reduce((n, c) => n + (c.badge ?? 0), 0),
      };
    }
    return {
      id,
      label: labels[id] ?? ROUTE_TABLE[id].title,
      url: resolveUrl(id),
      badge: badges[id],
      isActive: id === activeRouteId || (id === 'discovery' && activeRouteId === 'course-preview'),
    };
  }
  return {
    menu: NAV_BY_ROLE[role].map(item),
    headerPct,
    pendingProposalsCount,
    needsReviewWrongCount,
    flaggedLessonsCount,
    roleLabel: ROLE_META[role],
    roles: Object.entries(ROLE_META).map(([id, label]) => ({ id, label, active: id === role })),
    lecturers: role === 'lecturer' ? state.lecturers : [],
    userId: state.currentUserId,
    home: resolveUrl(defaultRouteForRole(role)),
    login: role === 'guest' ? resolveUrl('login') : null,
    apiStatus,
    theme,
    calmMode,
    showProgress: role === 'student',
  };
}
