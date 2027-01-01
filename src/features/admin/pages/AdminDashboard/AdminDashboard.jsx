import { AlertTriangle, BookOpen, History, Lock, Shield, ShieldAlert, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../components/ui/Panel/Panel';
import { userService } from '../../../../services/api/userService';
import './AdminDashboard.layout.css';

export const AdminDashboard = () => {
  const { state, navigate } = useApp();
  const [totalUsers, setTotalUsers] = useState(null);
  const [userCountUnavailable, setUserCountUnavailable] = useState(false);

  useEffect(() => {
    let ignore = false;

    userService.getUsers()
      .then((users) => {
        if (!ignore) setTotalUsers(users.length);
      })
      .catch(() => {
        if (!ignore) setUserCountUnavailable(true);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const allLessons = state.courses.flatMap((c) => c.chapters.flatMap((ch) => ch.lessons.map((l) => ({ course: c, chapter: ch, lesson: l }))));
  const warned = allLessons.filter((x) => x.lesson.moderation.status === 'warned');
  const locked = allLessons.filter((x) => x.lesson.moderation.status === 'locked');

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <Eyebrow color="var(--blue-fg)">Admin Governance</Eyebrow>
          <h1 className="display-font admin-title">Quản trị & Giám sát</h1>
        </div>
        <div className="admin-header-actions">
          <Button leftIcon={<ShieldAlert className="admin-icon-sm" />} onClick={() => navigate('moderation')}>
            Trung tâm kiểm duyệt
          </Button>
          <Button variant="secondary" leftIcon={<Users className="admin-icon-sm" />} onClick={() => navigate('admin-user-management')}>
            Quản lý người dùng
          </Button>
          <Button variant="secondary" onClick={() => navigate('admin-device-config')}>
            Thiết bị mẫu
          </Button>
        </div>
      </div>

      <div className="admin-policy-banner">
        <Shield className="admin-policy-icon" />
        <span><strong>Phân quyền Admin:</strong> Có quyền gửi cảnh báo, nhắc nhở, khóa/mở khóa học liệu — <strong>không được trực tiếp thêm hoặc sửa kiến thức</strong>.</span>
      </div>

      <div className="grid-4">
        <Panel>
          <PanelContent className="admin-stat-content">
            <div>
              <div className="admin-stat-label">Người dùng</div>
              {totalUsers !== null ? (
                <div className="display-font admin-stat-value">{totalUsers}</div>
              ) : (
                <div role="status">
                  {userCountUnavailable ? 'Không tải được số tài khoản' : 'Đang tải…'}
                </div>
              )}
            </div>
            <Users className="admin-stat-icon admin-stat-icon--blue" />
          </PanelContent>
        </Panel>
        <Panel><PanelContent className="admin-stat-content"><div><div className="admin-stat-label">Khóa học / Lớp</div><div className="display-font admin-stat-value">{state.courses.length} / {state.classrooms.length}</div></div><BookOpen className="admin-stat-icon admin-stat-icon--green" /></PanelContent></Panel>
        <Panel><PanelContent className="admin-stat-content"><div><div className="admin-stat-label">Cảnh báo / Khóa</div><div className="display-font admin-stat-value admin-stat-value--danger">{warned.length} / {locked.length}</div></div><AlertTriangle className="admin-stat-icon admin-stat-icon--yellow" /></PanelContent></Panel>
        <Panel><PanelContent className="admin-stat-content"><div><div className="admin-stat-label">Nhật ký xử lý</div><div className="display-font admin-stat-value admin-stat-value--accent">{state.moderationLogs.length}</div></div><History className="admin-stat-icon admin-stat-icon--muted" /></PanelContent></Panel>
      </div>

      <div className="grid-2">
        <Panel>
          <PanelHeader><PanelTitle>Nội dung đang cảnh báo / khóa</PanelTitle></PanelHeader>
          <PanelContent className="admin-list">
            {locked.length === 0 && warned.length === 0 && <EmptyState icon={<Shield />} title="Không có học liệu đang cảnh báo hoặc bị khóa" />}
            {[...locked, ...warned].map(({ course, chapter, lesson }) => (
              <div key={lesson.id} className="admin-item-card">
                <div className="admin-item-top">
                  <span className="mono admin-item-meta">{course.code} · Ch.{chapter.order}</span>
                  <Badge tone={lesson.moderation.status === 'locked' ? 'red' : 'yellow'} icon={lesson.moderation.status === 'locked' ? <Lock className="admin-icon-xs" /> : undefined}>
                    {lesson.moderation.status === 'locked' ? 'Đã khóa' : 'Cảnh báo'}
                  </Badge>
                </div>
                <div className="admin-item-title">{lesson.title}</div>
                <div className="admin-item-body">{lesson.moderation.status === 'locked' ? lesson.moderation.reason : lesson.moderation.warnings[0]?.message}</div>
              </div>
            ))}
          </PanelContent>
        </Panel>

        <Panel>
          <PanelHeader><PanelTitle>Hoạt động gần đây</PanelTitle></PanelHeader>
          <PanelContent className="admin-list admin-list--compact">
            {state.moderationLogs.length === 0 && <EmptyState icon={<History />} title="Chưa có hoạt động kiểm duyệt" />}
            {state.moderationLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="admin-item-card admin-item-card--compact">
                <div className="admin-item-top">
                  <Badge tone={log.action === 'lock' ? 'red' : log.action === 'unlock' ? 'green' : 'yellow'}>{log.action.toUpperCase()}</Badge>
                  <span className="mono admin-log-time">{log.timestamp}</span>
                </div>
                <div className="admin-log-target">{log.targetLabel}</div>
                <div className="admin-log-reason">{log.reason}</div>
              </div>
            ))}
          </PanelContent>
        </Panel>
      </div>
    </div>
  );
};
