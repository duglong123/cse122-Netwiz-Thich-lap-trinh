import React, { useEffect, useRef, useState } from 'react';
import { Eye, LogIn, LogOut, Menu, Moon, RotateCcw, Shield, Sparkles, Sun, X } from 'lucide-react';
import { useApp } from '../../../store/AppContext';
import { Badge } from '../../ui/Badge/Badge';
import { Button } from '../../ui/Button/Button';
import { Dropdown } from '../../ui/Dropdown/Dropdown';
import { ConfirmDialog } from '../../ui/Modal/Modal';
import styles from './AcademyShell.module.css';

const ROLE_META = {
  guest: { label: 'Khách', tone: 'muted' },
  student: { label: 'Sinh viên', tone: 'yellow' },
  lecturer: { label: 'Giảng viên', tone: 'green' },
  admin: { label: 'Admin', tone: 'blue' },
};

export const AcademyShell = ({ children }) => {
  const {
    state,
    apiStatus,
    syncFromApi,
    theme,
    toggleTheme,
    calmMode,
    toggleCalmMode,
    page,
    currentUser,
    navigate,
    loginAs,
    logout,
    switchActiveLecturer,
    resetDemoData,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);
  const displayRef = useRef(null);
  const mobileMenuButtonRef = useRef(null);

  useEffect(() => {
    if (!displayOpen) return;
    const onDocClick = (e) => {
      if (displayRef.current && !displayRef.current.contains(e.target)) setDisplayOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setDisplayOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, [displayOpen]);

  const mainCourse = state.courses[0];
  const defeatedCount = Object.values(state.bossProgress).filter((b) => b.defeated).length;
  const totalChapters = mainCourse?.chapters?.length ?? 0;
  const headerPct = totalChapters > 0 ? Math.round((defeatedCount / totalChapters) * 100) : 0;

  const pendingProposalsCount = state.proposals.filter((p) => p.status === 'pending').length;
  const needsReviewWrongCount = state.wrongAnswers.filter((w) => w.status === 'needs_review').length;
  const flaggedCount = state.courses.reduce(
    (acc, c) => acc + c.chapters.reduce((ca, ch) => ca + ch.lessons.filter((l) => l.moderation.status !== 'normal').length, 0),
    0,
  );

  const navByRole = {
    guest: [
      { id: 'landing', label: 'Học viện' },
      { id: 'discovery', label: 'Khóa học', matchIds: ['discovery', 'course-preview'] },
      { id: 'packet-preview', label: 'Mô phỏng' },
      { id: 'shared-note', label: 'Ghi chú' },
      { id: 'topic-feedback', label: 'Góp ý' },
    ],
    student: [
      { id: 'student-dashboard', label: 'Bản đồ' },
      { id: 'learning', label: 'Học bài' },
      {
        id: 'student-practice',
        label: 'Thực hành',
        children: [
          {
            id: 'topology-editor',
            label: 'Vẽ Tô pô mạng',
            description: 'Kéo thả thiết bị, nối dây & kiểm tra lỗi IP',
          },
          {
            id: 'packet-sim',
            label: 'Mô phỏng Gói tin',
            description: 'Diễn hoạt luồng gói tin & tạo kịch bản',
          },
          {
            id: 'network-calc',
            label: 'Tính toán Subnet',
            description: 'Bài tập IP/CIDR & máy tính 32-bit',
          },
          {
            id: 'protocol-flashcards',
            label: 'Thẻ Giao thức',
            description: 'Flashcard số cổng/giao thức & đố nhanh',
          },
        ],
      },
      { id: 'boss-battle', label: 'Trận Boss' },
      { id: 'notes', label: 'Sổ tay', badge: needsReviewWrongCount || undefined },
    ],
    lecturer: [
      { id: 'lecturer-dashboard', label: 'Tổng quan' },
      {
        id: 'lecturer-class-grading',
        label: 'Lớp & Chấm',
        children: [
          {
            id: 'classrooms',
            label: 'Quản lý lớp học',
            description: 'Danh sách lớp, mã tham gia & tiến độ SV',
          },
          {
            id: 'teacher-grading',
            label: 'Chấm bài',
            description: 'Đọc bài nộp, chấm điểm & phản hồi',
          },
        ],
      },
      {
        id: 'lecturer-content',
        label: 'Học liệu',
        children: [
          {
            id: 'knowledge',
            label: 'Kiến thức & Ngân hàng đề',
            description: 'Khóa học, chương, bài học kéo thả & Boss',
          },
          {
            id: 'teacher-topology-builder',
            label: 'Xây tô pô mẫu',
            description: 'Dựng sơ đồ mạng chuẩn cho học liệu',
          },
          {
            id: 'teacher-exercise-build',
            label: 'Xây bài tập',
            description: 'Tạo bài tập subnet, tô pô & gói tin',
          },
        ],
      },
      { id: 'proposals', label: 'Đồng thuận', badge: pendingProposalsCount || undefined },
      { id: 'analytics', label: 'Thống kê' },
    ],
    admin: [
      { id: 'admin-dashboard', label: 'Giám sát' },
      { id: 'moderation', label: 'Kiểm duyệt', badge: flaggedCount || undefined },
      { id: 'admin-user-management', label: 'Người dùng' },
      { id: 'admin-device-config', label: 'Thiết bị mẫu' },
      { id: 'discovery', label: 'Khóa học', matchIds: ['discovery', 'course-preview'] },
    ],
  };

  const activeNav = navByRole[state.role] ?? navByRole.guest;

  const isNavItemActive = (item) => {
    if (item.children) {
      return item.children.some((child) => child.id === page);
    }
    if (item.matchIds) {
      return item.matchIds.includes(page);
    }
    return page === item.id;
  };

  const handleNav = (target) => {
    if (target === 'shared-note') {
      const pub = state.notes.find((n) => n.visibility === 'public');
      navigate('shared-note', { noteId: pub?.id ?? state.notes[0]?.id });
    } else {
      navigate(target);
    }
    setMobileMenuOpen(false);
  };

  const showProgressMeter = state.role === 'guest' || state.role === 'student';

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          {/* Slanted Brand Mark */}
          <button
            type="button"
            onClick={() => handleNav(activeNav[0].id)}
            className={styles.brandBtn}
          >
            <span className={`brand-mark-slanted ${styles.brandMark}`}>
              <Shield className={styles.brandIcon} />
            </span>
            <span className={styles.brandText}>
              NETWIZ<span className={styles.brandSlash}>//</span>HERO
              <small className={styles.brandSub}>UI FINAL</small>
            </span>
          </button>

          {/* Framed Top Navigation Links */}
          <nav className={styles.desktopNav} aria-label="Điều hướng chính">
            {activeNav.map((item) => {
              const active = isNavItemActive(item);
              if (item.children) {
                return (
                  <div
                    key={item.id}
                    className={`${styles.navDropdown} ${active ? styles.navDropdownActive : ''}`.trim()}
                  >
                    <Dropdown
                      align="left"
                      trigger={
                        <span className={styles.navDropdownLabel}>{item.label}</span>
                      }
                      items={item.children.map((child) => ({
                        id: child.id,
                        label: child.label,
                        description: child.description,
                        onClick: () => handleNav(child.id),
                      }))}
                    />
                  </div>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`${styles.navBtn} ${active ? styles.navBtnActive : ''}`.trim()}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className={`mono ${styles.navBadge} ${active ? styles.navBadgeActive : ''}`.trim()}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Header Course Progress Meter */}
          {showProgressMeter && (
            <div className={styles.progressMeter} aria-label="Tiến độ Boss">
              <div className={styles.progressHeader}>
                <span>Boss</span>
                <strong className={`mono ${styles.progressCount}`}>
                  {defeatedCount} / {totalChapters}
                </strong>
              </div>
              <div className={styles.progressTrack}>
                <div className={styles.progressFill} style={{ width: `${headerPct}%` }} />
              </div>
            </div>
          )}

          {/* Right Controls: Unified Icon Display Control + Role Switch + Auth */}
          <div className={styles.rightControls}>
            <div ref={displayRef} className={styles.displayWrap}>
              <button
                type="button"
                onClick={() => setDisplayOpen((o) => !o)}
                title="Tùy chỉnh hiển thị (Sáng/Tối & Dịu mắt)"
                aria-label="Tùy chỉnh hiển thị (Sáng/Tối và Dịu mắt)"
                aria-expanded={displayOpen}
                className={`${styles.displayBtn} ${displayOpen || calmMode ? styles.displayBtnActive : ''}`.trim()}
              >
                {theme === 'dark' ? (
                  <Sun className={`${styles.iconSm} ${styles.iconSun}`} />
                ) : (
                  <Moon className={`${styles.iconSm} ${styles.iconMoon}`} />
                )}
                {calmMode && <span className={styles.calmDot} aria-hidden="true" />}
              </button>

              {displayOpen && (
                <div className={styles.displayPopover}>
                  <div className={styles.popoverHeading}>Hiển thị & Thị lực</div>
                  <button
                    type="button"
                    onClick={() => toggleTheme()}
                    className={styles.popoverItem}
                  >
                    <span className={styles.popoverItemLeft}>
                      {theme === 'dark' ? (
                        <Sun className={`${styles.iconSm} ${styles.iconSun}`} />
                      ) : (
                        <Moon className={`${styles.iconSm} ${styles.iconMoon}`} />
                      )}
                      <span>Giao diện</span>
                    </span>
                    <span className={`mono ${styles.popoverPill}`}>
                      {theme === 'dark' ? 'Tối' : 'Sáng'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCalmMode()}
                    className={styles.popoverItem}
                  >
                    <span className={styles.popoverItemLeft}>
                      {calmMode ? (
                        <Eye className={`${styles.iconSm} ${styles.iconEye}`} />
                      ) : (
                        <Sparkles className={`${styles.iconSm} ${styles.iconSun}`} />
                      )}
                      <span>Chế độ đọc</span>
                    </span>
                    <span className={`mono ${styles.popoverPill} ${calmMode ? styles.popoverPillActive : ''}`.trim()}>
                      {calmMode ? 'Dịu mắt' : 'Hiệu ứng'}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {state.role === 'lecturer' && (
              <div className={styles.lecturerDropdownWrap}>
                <Dropdown
                  trigger={
                    <span className={styles.lecturerTrigger}>
                      {currentUser?.name.split(' ').slice(-2).join(' ')}
                    </span>
                  }
                  items={state.lecturers.map((lec) => ({
                    id: lec.id,
                    label: lec.name,
                    description: lec.title,
                    onClick: () => switchActiveLecturer(lec.id),
                  }))}
                />
              </div>
            )}

            <div className={styles.roleDropdownWrap}>
              <Dropdown
                trigger={
                  <span className={styles.roleTrigger}>
                    <Badge tone={ROLE_META[state.role].tone}>{ROLE_META[state.role].label}</Badge>
                  </span>
                }
                items={[
                  { id: 'g', label: 'Guest – Khách', description: 'Landing, Khóa học, Ghi chú công khai', onClick: () => logout() },
                  { id: 's', label: 'Student – Nguyễn Minh Anh', description: 'Hero Aegis-01, Inspector, Boss Arena', onClick: () => loginAs('student', state.demoStudent.id) },
                  { id: 'l', label: 'Lecturer – TS. Nguyễn Minh Quân', description: 'Lớp học, Kiến thức, Đồng thuận 100%', onClick: () => loginAs('lecturer', state.lecturers[0].id) },
                  { id: 'a', label: 'Admin – Phạm Quốc Bảo', description: 'Kiểm duyệt chỉ đọc, Cảnh báo & Khóa', onClick: () => loginAs('admin', state.demoAdmin.id) },
                  { id: 'r', label: 'Đặt lại dữ liệu UI Final', description: 'Khôi phục LocalStorage về mặc định', icon: <RotateCcw className={styles.iconXs} />, onClick: () => setResetOpen(true) },
                ]}
              />
            </div>

            {state.role === 'guest' ? (
              <Button size="sm" className={styles.authBtn} leftIcon={<LogIn className={styles.iconXs} />} onClick={() => { navigate('login'); setMobileMenuOpen(false); }}>
                <span className={styles.authLabel}>Đăng nhập</span>
              </Button>
            ) : (
              <Button size="sm" variant="ghost" className={styles.authBtn} leftIcon={<LogOut className={styles.iconXs} />} onClick={logout}>
                <span className={styles.authLabel}>Thoát</span>
              </Button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              ref={mobileMenuButtonRef}
              className={styles.mobileMenuBtn}
              aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls={mobileMenuOpen ? 'academy-mobile-nav' : undefined}
            >
              {mobileMenuOpen ? <X className={styles.iconMd} /> : <Menu className={styles.iconMd} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <nav
            id="academy-mobile-nav"
            className={styles.mobileNav}
            aria-label="Điều hướng di động"
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return;
              setMobileMenuOpen(false);
              mobileMenuButtonRef.current?.focus();
            }}
          >
            {activeNav.map((item) => {
              if (item.children) {
                return (
                  <div key={item.id} className={styles.mobileNavGroup}>
                    <div className={styles.mobileNavGroupLabel}>{item.label}</div>
                    {item.children.map((child) => {
                      const childActive = page === child.id;
                      return (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => handleNav(child.id)}
                          className={`${styles.mobileNavBtn} ${styles.mobileNavChildBtn} ${childActive ? styles.mobileNavBtnActive : ''}`.trim()}
                        >
                          <span className={styles.mobileNavChildText}>
                            <span className={styles.mobileNavChildLabel}>{child.label}</span>
                            {child.description && (
                              <span
                                className={`${styles.mobileNavChildDesc} ${childActive ? styles.mobileNavChildDescActive : ''}`.trim()}
                              >
                                {child.description}
                              </span>
                            )}
                          </span>
                          {child.badge !== undefined && <Badge tone="red">{child.badge}</Badge>}
                        </button>
                      );
                    })}
                  </div>
                );
              }
              const active = isNavItemActive(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`${styles.mobileNavBtn} ${active ? styles.mobileNavBtnActive : ''}`.trim()}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && <Badge tone="red">{item.badge}</Badge>}
                </button>
              );
            })}
            {state.role === 'lecturer' && (
              <div className={styles.mobileNavGroup}>
                <div className={styles.mobileNavGroupLabel}>Chuyển giảng viên</div>
                {state.lecturers.map((lec) => {
                  const isActiveLec = currentUser?.id === lec.id;
                  return (
                    <button
                      key={lec.id}
                      type="button"
                      onClick={() => {
                        switchActiveLecturer(lec.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`${styles.mobileNavBtn} ${styles.mobileNavChildBtn} ${isActiveLec ? styles.mobileNavBtnActive : ''}`.trim()}
                    >
                      <span className={styles.mobileNavChildText}>
                        <span className={styles.mobileNavChildLabel}>{lec.name}</span>
                        {lec.title && (
                          <span
                            className={`${styles.mobileNavChildDesc} ${isActiveLec ? styles.mobileNavChildDescActive : ''}`.trim()}
                          >
                            {lec.title}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </nav>
        )}
      </header>

      {/* Main Container */}
      <main className={styles.main}>{children}</main>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLeft}>
            <span>
              NETWIZ<span className={styles.brandSlash}>//</span>SUPERHERO ACADEMY
            </span>
            <button
              type="button"
              onClick={() => void syncFromApi()}
              title="Nhấp để đồng bộ lại với Mock API (JSON Server)"
              className={`mono ${styles.apiBtn} ${
                apiStatus === 'connected'
                  ? styles.apiBtnConnected
                  : apiStatus === 'loading'
                    ? styles.apiBtnLoading
                    : ''
              }`.trim()}
            >
              API: {apiStatus === 'connected' ? 'JSON Server' : apiStatus === 'loading' ? 'Syncing...' : 'Offline (Local)'}
            </button>
          </div>
          <p className={styles.footerNote}>
            Phong cách Cyber Academy · Chủ đề Computer Networking (5 Chương, 5 Boss) · Hỗ trợ Sáng/Tối & Dịu mắt.
          </p>
        </div>
      </footer>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
        title="Khôi phục dữ liệu UI Final?"
        message="Toàn bộ tiến độ Boss, vật phẩm, ghi chú, biểu quyết và kiểm duyệt trong UI Final sẽ trở về mặc định."
        confirmLabel="Khôi phục"
        tone="primary"
      />
    </div>
  );
};
