import React from 'react';
import { AlertTriangle, ArrowRight, BarChart3, BookOpen, ClipboardCheck, GitPullRequest, GraduationCap, Lock, Network, PenSquare, Users } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../components/ui/Panel/Panel';
import { ProgressBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import './LecturerDashboard.layout.css';

export const LecturerDashboard = () => {
  const { state, currentUser, navigate, switchActiveLecturer } = useApp();
  const activeLecId = currentUser?.id ?? state.lecturers[0].id;
  const myCourses = state.courses.filter((c) => c.collaboratorIds.includes(activeLecId));
  const totalStudents = state.classrooms.reduce((s, cls) => s + cls.students.length, 0);
  const allStudents = state.classrooms.flatMap((c) => c.students);
  const avgProgress = allStudents.length > 0 ? Math.round(allStudents.reduce((s, st) => s + st.progressPercent, 0) / allStudents.length) : 0;
  const pendingProposals = state.proposals.filter((p) => p.status === 'pending');
  const adminAlerts = state.courses.flatMap((c) =>
    c.chapters.flatMap((ch) =>
      ch.lessons
        .filter((l) => l.moderation.status !== 'normal' || l.moderation.warnings.length > 0)
        .map((l) => ({ course: c, chapter: ch, lesson: l })),
    ),
  );

  return (
    <div className="ld-page">
      <div className="ld-header">
        <div>
          <Eyebrow color="var(--green-fg)">Lecturer Command // {currentUser?.code}</Eyebrow>
          <h1 className="display-font ld-title">{currentUser?.name}</h1>
        </div>
        <div className="ld-lecturer-switcher">
          {state.lecturers.map((lec) => (
            <button
              key={lec.id}
              type="button"
              onClick={() => switchActiveLecturer(lec.id)}
              className={`ld-lecturer-btn ${lec.id === activeLecId ? 'is-active' : ''}`}
            >
              {lec.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-4">
        <Panel>
          <PanelContent className="ld-stat-card">
            <div>
              <div className="ld-stat-label">Lớp quản lý</div>
              <div className="display-font ld-stat-value">{state.classrooms.length}</div>
            </div>
            <Users className="ld-icon-md ld-icon-blue" />
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent className="ld-stat-card">
            <div>
              <div className="ld-stat-label">Khóa học</div>
              <div className="display-font ld-stat-value">{myCourses.length}</div>
            </div>
            <BookOpen className="ld-icon-md ld-icon-green" />
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent className="ld-stat-card">
            <div>
              <div className="ld-stat-label">Sinh viên</div>
              <div className="display-font ld-stat-value">{totalStudents}</div>
            </div>
            <GraduationCap className="ld-icon-md ld-icon-yellow" />
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent className="ld-stat-card--progress">
            <ProgressBar value={avgProgress} label="Tiến độ tổng quan" color="var(--green-fg)" />
          </PanelContent>
        </Panel>
      </div>

      <div className="ld-panels-grid">
        <Panel accent="var(--yellow)">
          <PanelHeader className="ld-panel-header-row">
            <PanelTitle className="ld-panel-title-row">
              <GitPullRequest className="ld-icon-sm ld-icon-yellow" /> Biểu quyết đang chờ
            </PanelTitle>
            <Badge tone="yellow">{pendingProposals.length} Pending</Badge>
          </PanelHeader>
          <PanelContent className="ld-list-stack">
            {pendingProposals.map((prop) => {
              const course = state.courses.find((c) => c.id === prop.courseId);
              const approvedCount = Object.values(prop.votes).filter((v) => v.decision === 'approved').length;
              return (
                <div key={prop.id} className="ld-item-card">
                  <div className="ld-item-top">
                    <Badge tone="blue">{course?.code}</Badge>
                    <span className="mono ld-vote-count">
                      {approvedCount}/{course?.collaboratorIds.length} đồng ý
                    </span>
                  </div>
                  <div className="ld-item-title">{prop.lessonTitle}</div>
                  <div className="ld-item-summary">{prop.summary}</div>
                  <Button size="sm" onClick={() => navigate('proposals')}>
                    Xem &amp; Biểu quyết
                  </Button>
                </div>
              );
            })}
          </PanelContent>
        </Panel>

        <Panel accent="var(--red)">
          <PanelHeader className="ld-panel-header-row">
            <PanelTitle className="ld-panel-title-row">
              <AlertTriangle className="ld-icon-sm ld-icon-red" /> Cảnh báo từ Admin
            </PanelTitle>
            <Badge tone={adminAlerts.length > 0 ? 'red' : 'green'}>{adminAlerts.length} mục</Badge>
          </PanelHeader>
          <PanelContent className="ld-list-stack">
            {adminAlerts.map(({ course, chapter, lesson }) => (
              <div key={lesson.id} className="ld-alert-card">
                <div className="ld-item-top">
                  <span className="mono ld-alert-meta">
                    {course.code} · Ch.{chapter.order}
                  </span>
                  <Badge
                    tone={lesson.moderation.status === 'locked' ? 'red' : 'yellow'}
                    icon={lesson.moderation.status === 'locked' ? <Lock className="ld-icon-xs" /> : undefined}
                  >
                    {lesson.moderation.status === 'locked' ? 'Đã khóa' : 'Cảnh báo'}
                  </Badge>
                </div>
                <div className="ld-item-title">{lesson.title}</div>
                <p className="ld-alert-reason">
                  {lesson.moderation.status === 'locked' ? lesson.moderation.reason : lesson.moderation.warnings[0]?.message}
                </p>
              </div>
            ))}
          </PanelContent>
        </Panel>
      </div>

      <div className="ld-actions-grid">
        <Button variant="secondary" leftIcon={<Users className="ld-icon-sm" />} rightIcon={<ArrowRight className="ld-icon-sm" />} onClick={() => navigate('classrooms')}>
          Quản lý lớp học
        </Button>
        <Button variant="secondary" leftIcon={<ClipboardCheck className="ld-icon-sm" />} rightIcon={<ArrowRight className="ld-icon-sm" />} onClick={() => navigate('teacher-grading')}>
          Chấm bài sinh viên
        </Button>
        <Button variant="secondary" leftIcon={<BookOpen className="ld-icon-sm" />} rightIcon={<ArrowRight className="ld-icon-sm" />} onClick={() => navigate('knowledge')}>
          Kiến thức &amp; Đề
        </Button>
        <Button variant="secondary" leftIcon={<Network className="ld-icon-sm" />} rightIcon={<ArrowRight className="ld-icon-sm" />} onClick={() => navigate('teacher-topology-builder')}>
          Xây tô pô mẫu
        </Button>
        <Button variant="secondary" leftIcon={<PenSquare className="ld-icon-sm" />} rightIcon={<ArrowRight className="ld-icon-sm" />} onClick={() => navigate('teacher-exercise-build')}>
          Xây bài tập
        </Button>
        <Button variant="secondary" leftIcon={<BarChart3 className="ld-icon-sm" />} rightIcon={<ArrowRight className="ld-icon-sm" />} onClick={() => navigate('analytics')}>
          Thống kê
        </Button>
      </div>
    </div>
  );
};
