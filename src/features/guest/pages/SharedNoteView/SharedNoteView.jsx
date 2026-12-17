import { ArrowLeft, Copy, Globe, Lock } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { Eyebrow, Panel, PanelContent } from '../../../../components/ui/Panel/Panel';
import './SharedNoteView.layout.css';

export const SharedNoteView = () => {
  const { state, sharedNoteId, navigate, addToast } = useApp();
  const publicNotes = state.notes.filter((n) => n.visibility === 'public');
  const note = state.notes.find((n) => n.id === sharedNoteId) ?? publicNotes[0];
  const shareUrl = note ? `${window.location.origin}${window.location.pathname}#/shared-note/${note.id}` : '';

  return (
    <div className="shared-note-page">
      <div className="shared-note-topbar">
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<ArrowLeft className="shared-note-icon-sm" />}
          onClick={() => navigate(state.role === 'student' ? 'notes' : 'landing')}
        >
          {state.role === 'student' ? 'Quay lại Sổ tay' : 'Về trang chủ'}
        </Button>

        {publicNotes.length > 1 && (
          <div className="shared-note-switcher">
            {publicNotes.map((pn) => (
              <button
                key={pn.id}
                type="button"
                onClick={() => navigate('shared-note', { noteId: pn.id })}
                className={`shared-note-tab ${note?.id === pn.id ? 'shared-note-tab--active' : ''}`}
              >
                {pn.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {!note || note.visibility !== 'public' ? (
        <EmptyState
          icon={<Lock className="shared-note-icon-lg" />}
          title="Ghi chú đang ở chế độ Riêng tư"
          description="Chủ sở hữu chưa công khai ghi chú này hoặc đã chuyển lại thành Private."
          action={<Button onClick={() => navigate('landing')}>Về trang chủ</Button>}
        />
      ) : (
        <Panel accent="var(--green)" className="shared-note-panel">
          <PanelContent className="shared-note-card">
            <div className="shared-note-head">
              <div className="shared-note-meta">
                <Eyebrow color="var(--green-fg)">Public Community Note</Eyebrow>
                <div className="shared-note-badges">
                  <Badge tone="green" icon={<Globe className="shared-note-icon-2xs" />}>Công khai</Badge>
                  <Badge tone="blue">{note.scope === 'global' ? 'Global Notes' : 'Chapter Notes'}</Badge>
                </div>
                <h1 className="display-font shared-note-title">{note.title}</h1>
                <div className="shared-note-author">
                  Tác giả: <strong className="shared-note-author-name">{note.authorName}</strong> · {note.updatedAt}
                </div>
              </div>

              <Button
                size="sm"
                variant="outline"
                leftIcon={<Copy className="shared-note-icon-xs" />}
                onClick={() => {
                  navigator.clipboard?.writeText(shareUrl).catch(() => {});
                  addToast({ type: 'success', title: 'Đã sao chép link chia sẻ' });
                }}
              >
                Sao chép link
              </Button>
            </div>

            <div className="shared-note-body">
              {note.content}
            </div>
          </PanelContent>
        </Panel>
      )}
    </div>
  );
};
