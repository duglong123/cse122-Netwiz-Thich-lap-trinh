import { useMemo, useState } from 'react';
import { Eye, History, Lock, MessageSquareWarning, Search, Unlock } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Input, Select, Textarea } from '../../../../components/ui/FormControls/FormControls';
import { ConfirmDialog, Modal } from '../../../../components/ui/Modal/Modal';
import { Eyebrow, Panel, PanelContent } from '../../../../components/ui/Panel/Panel';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { Tabs } from '../../../../components/ui/Tabs/Tabs';
import './ContentModeration.layout.css';

export const ContentModeration = () => {
  const { state, sendModerationWarning, lockLessonContent, unlockLessonContent } = useApp();
  const [tab, setTab] = useState('content');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [inspectRow, setInspectRow] = useState(null);
  const [warnRow, setWarnRow] = useState(null);
  const [warnType, setWarnType] = useState('warning');
  const [warnReason, setWarnReason] = useState('');
  const [lockRow, setLockRow] = useState(null);
  const [lockReason, setLockReason] = useState('');
  const [unlockRow, setUnlockRow] = useState(null);

  const rows = useMemo(
    () => state.courses.flatMap((course) => course.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ course, chapter, lesson })))),
    [state.courses],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(({ course, chapter, lesson }) => {
      const mQ = !q || lesson.title.toLowerCase().includes(q) || course.title.toLowerCase().includes(q) || chapter.title.toLowerCase().includes(q);
      const mS = statusFilter === 'all' || lesson.moderation.status === statusFilter;
      return mQ && mS;
    });
  }, [rows, search, statusFilter]);

  return (
    <div className="mod-page">
      <div>
        <Eyebrow color="var(--blue-fg)">Read-Only Knowledge Policy</Eyebrow>
        <h1 className="display-font mod-title">Kiểm duyệt nội dung</h1>
      </div>

      <Tabs
        activeTab={tab}
        onChange={(t) => setTab(t)}
        tabs={[
          { id: 'content', label: 'Học liệu', badge: rows.length },
          { id: 'history', label: 'Lịch sử xử lý', icon: <History className="mod-icon-xs" />, badge: state.moderationLogs.length },
        ]}
      />

      {tab === 'content' ? (
        <div className="mod-content-section">
          <div className="mod-filters">
            <div className="mod-search-wrap">
              <Input aria-label="Tìm học liệu" placeholder="Tìm bài học hoặc khóa học..." value={search} onChange={(e) => setSearch(e.target.value)} className="mod-search-input" />
              <Search className="mod-search-icon" />
            </div>
            <div>
              <Select aria-label="Trạng thái kiểm duyệt" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">Tất cả trạng thái</option>
                <option value="normal">Bình thường</option>
                <option value="warned">Đang cảnh báo</option>
                <option value="locked">Đã khóa</option>
              </Select>
            </div>
          </div>

          <div className="mod-rows">
            {rows.length === 0 && (
              <EmptyState icon={<Search />} title="Chưa có học liệu để kiểm duyệt" />
            )}
            {rows.length > 0 && filtered.length === 0 && (
              <EmptyState
                icon={<Search />}
                title="Không tìm thấy học liệu"
                description="Thử đổi từ khóa hoặc bộ lọc trạng thái."
                action={
                  <Button variant="secondary" onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}>
                    Xóa bộ lọc
                  </Button>
                }
              />
            )}
            {filtered.map((row) => {
              const { course, chapter, lesson } = row;
              const mod = lesson.moderation;
              return (
                <Panel key={lesson.id} accent={mod.status === 'locked' ? 'var(--red)' : mod.status === 'warned' ? 'var(--yellow)' : undefined}>
                  <PanelContent className="mod-row-content">
                    <div className="mod-row-info">
                      <div className="mod-badges">
                        <Badge tone="blue">{course.code} · Ch.{chapter.order}</Badge>
                        <Badge tone="muted">v{lesson.version}</Badge>
                        <Badge tone={mod.status === 'locked' ? 'red' : mod.status === 'warned' ? 'yellow' : 'green'}>
                          {mod.status === 'locked' ? 'Đã khóa' : mod.status === 'warned' ? 'Đang cảnh báo' : 'Bình thường'}
                        </Badge>
                      </div>
                      <div className="mod-row-title">{lesson.title}</div>
                      {mod.status === 'locked' && (
                        <div className="mod-locked-reason">Lý do: {mod.reason} · {mod.lockedBy} · {mod.lockedAt}</div>
                      )}
                    </div>
                    <div className="mod-actions">
                      <Button size="sm" variant="ghost" leftIcon={<Eye className="mod-icon-xs" />} onClick={() => setInspectRow(row)}>Xem (Chỉ đọc)</Button>
                      <Button size="sm" variant="secondary" leftIcon={<MessageSquareWarning className="mod-icon-xs" />} onClick={() => { setWarnRow(row); setWarnReason(''); }}>Cảnh báo</Button>
                      {mod.status === 'locked' ? (
                        <Button size="sm" variant="success" leftIcon={<Unlock className="mod-icon-xs" />} onClick={() => setUnlockRow(row)}>Mở khóa</Button>
                      ) : (
                        <Button size="sm" variant="danger" leftIcon={<Lock className="mod-icon-xs" />} onClick={() => { setLockRow(row); setLockReason(''); }}>Khóa</Button>
                      )}
                    </div>
                  </PanelContent>
                </Panel>
              );
            })}
          </div>
        </div>
      ) : (
        <Panel>
          <PanelContent className="mod-history-list">
            {state.moderationLogs.length === 0 && <EmptyState icon={<History />} title="Chưa có lần kiểm duyệt nào" />}
            {state.moderationLogs.map((log) => (
              <div key={log.id} className="mod-history-row">
                <div className="mod-history-main">
                  <div className="mod-history-top">
                    <Badge tone={log.action === 'lock' ? 'red' : log.action === 'unlock' ? 'green' : 'yellow'}>{log.action.toUpperCase()}</Badge>
                    <span className="mod-history-target">{log.targetLabel}</span>
                  </div>
                  <div className="mod-history-reason">{log.reason} · {log.actorName}</div>
                </div>
                <span className="mono mod-history-time">{log.timestamp}</span>
              </div>
            ))}
          </PanelContent>
        </Panel>
      )}

      <Modal open={Boolean(inspectRow)} onClose={() => setInspectRow(null)} title={inspectRow ? `Chỉ đọc: ${inspectRow.lesson.title}` : ''} size="lg">
        {inspectRow && (
          <div className="mod-inspect-body">
            <div className="mod-inspect-content">{inspectRow.lesson.content}</div>
            <div className="mod-version-list">
              <div className="mod-version-heading">Lịch sử phiên bản được bảo toàn ({inspectRow.lesson.versionHistory.length})</div>
              {inspectRow.lesson.versionHistory.map((v) => (
                <div key={v.version} className="mod-version-item">
                  <strong className="mono mod-version-tag">v{v.version}</strong> · {v.updatedBy} · {v.updatedAt} — {v.summary}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(warnRow)} onClose={() => setWarnRow(null)} title="Gửi cảnh báo / nhắc nhở">
        <form onSubmit={(e) => { e.preventDefault(); if (!warnRow || !warnReason.trim()) return; sendModerationWarning({ courseId: warnRow.course.id, chapterId: warnRow.chapter.id, lessonId: warnRow.lesson.id, type: warnType, reason: warnReason.trim() }); setWarnRow(null); }} className="mod-form">
          <Select label="Loại" value={warnType} onChange={(e) => setWarnType(e.target.value)}><option value="warning">Cảnh báo</option><option value="reminder">Nhắc nhở</option></Select>
          <Textarea label="Nội dung" rows={4} value={warnReason} onChange={(e) => setWarnReason(e.target.value)} required />
          <div className="mod-form-actions"><Button variant="ghost" onClick={() => setWarnRow(null)}>Hủy</Button><Button type="submit">Gửi</Button></div>
        </form>
      </Modal>

      <Modal open={Boolean(lockRow)} onClose={() => setLockRow(null)} title="Khóa kiến thức">
        <form onSubmit={(e) => { e.preventDefault(); if (!lockRow || !lockReason.trim()) return; lockLessonContent({ courseId: lockRow.course.id, chapterId: lockRow.chapter.id, lessonId: lockRow.lesson.id, reason: lockReason.trim() }); setLockRow(null); }} className="mod-form">
          <Textarea label="Lý do khóa (bắt buộc)" rows={4} value={lockReason} onChange={(e) => setLockReason(e.target.value)} required />
          <div className="mod-form-actions"><Button variant="ghost" onClick={() => setLockRow(null)}>Hủy</Button><Button type="submit" variant="danger">Khóa nội dung</Button></div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(unlockRow)}
        onClose={() => setUnlockRow(null)}
        onConfirm={() => { if (unlockRow) unlockLessonContent({ courseId: unlockRow.course.id, chapterId: unlockRow.chapter.id, lessonId: unlockRow.lesson.id, reason: 'Admin mở khóa sau khi xác minh.' }); }}
        title="Mở khóa nội dung?"
        message={`Mở khóa lại "${unlockRow?.lesson.title ?? ''}"?`}
        confirmLabel="Mở khóa"
        tone="primary"
      />
    </div>
  );
};
