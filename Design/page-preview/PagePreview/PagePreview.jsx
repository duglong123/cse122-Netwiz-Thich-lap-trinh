import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Layout, Monitor, Moon, Smartphone, Sparkles, Sun, Tablet } from 'lucide-react';
import { AcademyShell } from '../../../src/components/layout/AcademyShell/AcademyShell';
import { ToastContainer } from '../../../src/components/ui/DataFeedback/DataFeedback';
import { AdminDashboard } from '../../../src/features/admin/pages/AdminDashboard/AdminDashboard';
import { ContentModeration } from '../../../src/features/admin/pages/ContentModeration/ContentModeration';
import { LoginModal } from '../../../src/features/guest/components/LoginModal/LoginModal';
import { CourseDiscovery } from '../../../src/features/guest/pages/CourseDiscovery/CourseDiscovery';
import { CoursePreview } from '../../../src/features/guest/pages/CoursePreview/CoursePreview';
import { LandingPage } from '../../../src/features/guest/pages/LandingPage/LandingPage';
import { PacketPreview } from '../../../src/features/guest/pages/PacketPreview/PacketPreview';
import { SharedNoteView } from '../../../src/features/guest/pages/SharedNoteView/SharedNoteView';
import { TopicFeedback } from '../../../src/features/guest/pages/TopicFeedback/TopicFeedback';
import { ClassroomManagement } from '../../../src/features/lecturer/pages/ClassroomManagement/ClassroomManagement';
import { LearningAnalytics } from '../../../src/features/lecturer/pages/LearningAnalytics/LearningAnalytics';
import { LecturerDashboard } from '../../../src/features/lecturer/pages/LecturerDashboard/LecturerDashboard';
import { LecturerTopologyBuilder } from '../draft/LecturerTopologyBuilder/LecturerTopologyBuilder';
import { LecturerExerciseBuild } from '../draft/LecturerExerciseBuild/LecturerExerciseBuild';
import { LecturerGrading } from '../draft/LecturerGrading/LecturerGrading';
import { LecturerKnowledgeManagement } from '../draft/LecturerKnowledgeManagement/LecturerKnowledgeManagement';
import { LecturerSharedProposals } from '../draft/LecturerSharedProposals/LecturerSharedProposals';
import { BossBattle } from '../../../src/features/student/pages/BossBattle/BossBattle';
import { LearningInterface } from '../../../src/features/student/pages/LearningInterface/LearningInterface';
import { NetworkCalculation } from '../../../src/features/student/pages/NetworkCalculation/NetworkCalculation';
import { NotesHub } from '../../../src/features/student/pages/NotesHub/NotesHub';
import { PacketSimulation } from '../../../src/features/student/pages/PacketSimulation/PacketSimulation';
import { ProtocolFlashcards } from '../../../src/features/student/pages/ProtocolFlashcards/ProtocolFlashcards';
import { StudentDashboard } from '../../../src/features/student/pages/StudentDashboard/StudentDashboard';
import { TopologyEditor } from '../../../src/features/student/pages/TopologyEditor/TopologyEditor';
import { useApp } from '../../../src/store/AppContext';
import { DraftPage } from '../draft/DraftPage/DraftPage';
import { ForbiddenPage } from '../draft/ForbiddenPage/ForbiddenPage';
import { LoginPage } from '../draft/LoginPage/LoginPage';
import { NotFoundPage } from '../draft/NotFoundPage/NotFoundPage';
import { RegisterPage } from '../draft/RegisterPage/RegisterPage';
import styles from './PagePreview.module.css';

// Thêm trang mới vào danh sách này để xem trước tại /Design/page-preview/index.html?page=<id>
const PAGES = [
  { id: 'draft', label: 'DraftPage (Trang nháp mẫu)', group: 'Nháp', Component: DraftPage },
  { id: 'login', label: 'LoginPage (Đăng nhập)', group: 'Nháp', Component: LoginPage },
  { id: 'register', label: 'RegisterPage (Đăng ký)', group: 'Nháp', Component: RegisterPage },
  { id: '403', label: 'ForbiddenPage — 403 (Nháp)', group: 'Nháp', Component: ForbiddenPage },
  { id: '404', label: 'NotFoundPage — 404 (Nháp)', group: 'Nháp', Component: NotFoundPage },
  { id: 'landing', label: 'LandingPage', group: 'Guest', Component: LandingPage },
  { id: 'discovery', label: 'CourseDiscovery', group: 'Guest', Component: CourseDiscovery },
  { id: 'course-preview', label: 'CoursePreview', group: 'Guest', Component: CoursePreview },
  { id: 'shared-note', label: 'SharedNoteView', group: 'Guest', Component: SharedNoteView },
  { id: 'packet-preview', label: 'PacketPreview (Mới)', group: 'Guest', Component: PacketPreview },
  { id: 'topic-feedback', label: 'TopicFeedback (Mới)', group: 'Guest', Component: TopicFeedback },
  { id: 'student-dashboard', label: 'StudentDashboard', group: 'Student', Component: StudentDashboard },
  { id: 'learning', label: 'LearningInterface', group: 'Student', Component: LearningInterface },
  { id: 'boss-battle', label: 'BossBattle', group: 'Student', Component: BossBattle },
  { id: 'notes', label: 'NotesHub', group: 'Student', Component: NotesHub },
  { id: 'topology-editor', label: 'TopologyEditor (Mới)', group: 'Student', Component: TopologyEditor },
  { id: 'packet-sim', label: 'PacketSimulation (Mới)', group: 'Student', Component: PacketSimulation },
  { id: 'network-calc', label: 'NetworkCalculation (Mới)', group: 'Student', Component: NetworkCalculation },
  { id: 'protocol-flashcards', label: 'ProtocolFlashcards (Mới)', group: 'Student', Component: ProtocolFlashcards },
  { id: 'lecturer-dashboard', label: 'LecturerDashboard', group: 'Lecturer', Component: LecturerDashboard },
  { id: 'classrooms', label: 'ClassroomManagement', group: 'Lecturer', Component: ClassroomManagement },
  { id: 'knowledge', label: 'KnowledgeManagement · Design drag demo', group: 'Lecturer', Component: LecturerKnowledgeManagement },
  { id: 'proposals', label: 'SharedProposals · Design review dialog', group: 'Lecturer', Component: LecturerSharedProposals },
  { id: 'analytics', label: 'LearningAnalytics', group: 'Lecturer', Component: LearningAnalytics },
  { id: 'teacher-topology-builder', label: 'Xây tô pô mẫu (Nháp Design)', group: 'Lecturer', Component: LecturerTopologyBuilder },
  { id: 'teacher-exercise-build', label: 'Xây bài tập (Nháp Design)', group: 'Lecturer', Component: LecturerExerciseBuild },
  { id: 'teacher-grading', label: 'Chấm bài (Nháp Design)', group: 'Lecturer', Component: LecturerGrading },
  { id: 'admin-dashboard', label: 'AdminDashboard', group: 'Admin', Component: AdminDashboard },
  { id: 'moderation', label: 'ContentModeration', group: 'Admin', Component: ContentModeration },
];

const PAGE_GROUPS = ['Nháp', 'Guest', 'Student', 'Lecturer', 'Admin'];
const SYNC_TYPE = 'netwiz-page-preview-sync';

function getSearchParams() {
  try {
    return new URLSearchParams(window.location.search);
  } catch {
    return new URLSearchParams();
  }
}

function readInitialPageId() {
  const param = getSearchParams().get('page');
  if (param && PAGES.some((p) => p.id === param)) return param;
  return 'draft';
}

export const PagePreview = () => {
  const {
    state,
    theme,
    toggleTheme,
    calmMode,
    toggleCalmMode,
    loginAs,
    logout,
    toasts,
    dismissToast,
  } = useApp();

  const [isEmbed] = useState(() => getSearchParams().get('embed') === '1');
  const [selectedId, setSelectedId] = useState(readInitialPageId);
  const [withShell, setWithShell] = useState(() => getSearchParams().get('shell') === '1');
  const [viewport, setViewport] = useState('desktop');

  const iframeRef = useRef(null);
  const iframeSrcRef = useRef(
    `./index.html?embed=1&page=${encodeURIComponent(selectedId)}&shell=${withShell ? '1' : '0'}`,
  );

  const themeRef = useRef(theme);
  themeRef.current = theme;
  const calmRef = useRef(calmMode);
  calmRef.current = calmMode;
  const roleRef = useRef(state.role);
  roleRef.current = state.role;
  const actionsRef = useRef({ toggleTheme, toggleCalmMode, loginAs, logout });
  actionsRef.current = { toggleTheme, toggleCalmMode, loginAs, logout };

  const isFramed = !isEmbed && viewport !== 'desktop';
  if (!isEmbed && !isFramed) {
    iframeSrcRef.current = `./index.html?embed=1&page=${encodeURIComponent(selectedId)}&shell=${withShell ? '1' : '0'}`;
  }

  useEffect(() => {
    if (!isEmbed) return undefined;
    const onMessage = (e) => {
      if (e.origin !== window.location.origin) return;
      const d = e.data;
      if (!d || d.type !== SYNC_TYPE) return;

      if (typeof d.page === 'string' && PAGES.some((p) => p.id === d.page)) {
        setSelectedId(d.page);
      }
      if (typeof d.withShell === 'boolean') {
        setWithShell(d.withShell);
      }
      if (d.theme && d.theme !== themeRef.current) {
        actionsRef.current.toggleTheme();
      }
      if (typeof d.calmMode === 'boolean' && d.calmMode !== calmRef.current) {
        actionsRef.current.toggleCalmMode();
      }
      if (d.role && d.role !== roleRef.current) {
        if (d.role === 'guest') {
          actionsRef.current.logout();
        } else {
          actionsRef.current.loginAs(d.role);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isEmbed]);

  const syncIframe = useCallback(() => {
    if (!isFramed || !iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(
      {
        type: SYNC_TYPE,
        page: selectedId,
        withShell,
        role: state.role,
        theme,
        calmMode,
      },
      window.location.origin,
    );
  }, [calmMode, isFramed, selectedId, state.role, theme, withShell]);

  useEffect(() => {
    syncIframe();
  }, [syncIframe]);

  const activeEntry = PAGES.find((p) => p.id === selectedId) || PAGES[0];
  const ActivePage = activeEntry.Component;

  const handleSelectPage = (nextId) => {
    setSelectedId(nextId);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('page', nextId);
      window.history.replaceState(null, '', url.toString());
    } catch {
      // ignore
    }
  };

  const handleRoleChange = (nextRole) => {
    if (nextRole === 'guest') {
      logout();
    } else {
      loginAs(nextRole);
    }
  };

  if (isEmbed) {
    return (
      <div className={styles.embedRoot}>
        {withShell ? (
          <AcademyShell>
            <ActivePage />
          </AcademyShell>
        ) : (
          <main className={styles.isolatedMain}>
            <ActivePage />
          </main>
        )}
        <LoginModal />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <div className={styles.controlBar}>
        <div className={styles.controlInner}>
          <div className={styles.brand}>
            <span className={`display-font ${styles.brandBadge}`}>NW</span>
            <span className={`mono ${styles.brandText}`}>PAGE PREVIEW</span>
          </div>

          <div className={styles.controls}>
            <select
              aria-label="Chọn trang xem trước"
              className={styles.select}
              value={selectedId}
              onChange={(e) => handleSelectPage(e.target.value)}
            >
              {PAGE_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {PAGES.filter((p) => p.group === group).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <select
              aria-label="Chọn vai trò demo"
              className={styles.select}
              value={state.role}
              onChange={(e) => handleRoleChange(e.target.value)}
            >
              <option value="guest">Role: Guest</option>
              <option value="student">Role: Student</option>
              <option value="lecturer">Role: Lecturer</option>
              <option value="admin">Role: Admin</option>
            </select>

            <button
              type="button"
              className={`${styles.ctrlBtn} ${withShell ? styles.ctrlBtnActive : ''}`}
              onClick={() => setWithShell((v) => !v)}
              title="Bật/tắt khung Header & Footer của AcademyShell"
            >
              <Layout size={14} />
              <span>AcademyShell</span>
            </button>

            <button
              type="button"
              className={styles.ctrlBtn}
              onClick={toggleTheme}
              title="Đổi giao diện Sáng / Tối"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              <span>{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
            </button>

            <button
              type="button"
              className={`${styles.ctrlBtn} ${calmMode ? styles.ctrlBtnActive : ''}`}
              onClick={toggleCalmMode}
              title="Bật/tắt chế độ dịu mắt (Calm Mode)"
            >
              <Sparkles size={14} />
              <span>Calm</span>
            </button>

            <div className={styles.vpGroup} role="group" aria-label="Kích thước khung xem">
              <button
                type="button"
                className={`${styles.vpBtn} ${viewport === 'desktop' ? styles.vpBtnActive : ''}`}
                onClick={() => setViewport('desktop')}
                title="Desktop (100%)"
              >
                <Monitor size={14} />
              </button>
              <button
                type="button"
                className={`${styles.vpBtn} ${viewport === 'tablet' ? styles.vpBtnActive : ''}`}
                onClick={() => setViewport('tablet')}
                title="Tablet (768px)"
              >
                <Tablet size={14} />
              </button>
              <button
                type="button"
                className={`${styles.vpBtn} ${viewport === 'mobile' ? styles.vpBtnActive : ''}`}
                onClick={() => setViewport('mobile')}
                title="Mobile (390px)"
              >
                <Smartphone size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.canvas}>
        {isFramed ? (
          <div
            className={`${styles.deviceFrame} ${
              viewport === 'tablet' ? styles.deviceFrameTablet : styles.deviceFrameMobile
            }`}
          >
            <div className={`mono ${styles.deviceBar}`}>
              <span>{viewport === 'tablet' ? 'Tablet Viewport' : 'Mobile Viewport'}</span>
              <span>{viewport === 'tablet' ? '768px' : '390px'}</span>
            </div>
            <iframe
              ref={iframeRef}
              src={iframeSrcRef.current}
              title="Page Preview Viewport"
              className={styles.previewIframe}
              onLoad={syncIframe}
            />
          </div>
        ) : (
          <div className={styles.stage}>
            {withShell ? (
              <AcademyShell>
                <ActivePage />
              </AcademyShell>
            ) : (
              <main className={styles.isolatedMain}>
                <ActivePage />
              </main>
            )}
          </div>
        )}
      </div>

      {!isFramed && (
        <>
          <LoginModal />
          <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </>
      )}
    </div>
  );
};
