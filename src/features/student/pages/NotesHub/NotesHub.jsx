import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { Input, Select, Textarea } from '../../../../components/ui/FormControls/FormControls';
import { ConfirmDialog, Modal } from '../../../../components/ui/Modal/Modal';
import { Eyebrow, Panel, PanelContent } from '../../../../components/ui/Panel/Panel';
import { Tabs } from '../../../../components/ui/Tabs/Tabs';
import './NotesHub.layout.css';

export const NotesHub = () => {
  const { state, navigate, createNote, updateNote, deleteNote, resolveWrongAnswer, addToast } = useApp();
  const [activeTab, setActiveTab] = useState('chapter');
  const [chapterFilter, setChapterFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [wrongStatusFilter, setWrongStatusFilter] = useState('all');

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formChapterId, setFormChapterId] = useState('ch-3');
  const [formTags, setFormTags] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const [practicing, setPracticing] = useState(null);
  const [choice, setChoice] = useState(null);
  const [checked, setChecked] = useState(false);

  const mainCourse = state.courses[0];
  const qLower = searchQuery.trim().toLowerCase();

  const chapterNotes = useMemo(
    () =>
      state.notes.filter(
        (n) =>
          n.scope === 'chapter' &&
          (chapterFilter === 'all' || n.chapterId === chapterFilter) &&
          (!qLower || n.title.toLowerCase().includes(qLower) || n.content.toLowerCase().includes(qLower)),
      ),
    [state.notes, chapterFilter, qLower],
  );
  const globalNotes = useMemo(
    () =>
      state.notes.filter(
        (n) =>
          n.scope === 'global' &&
          (!qLower || n.title.toLowerCase().includes(qLower) || n.content.toLowerCase().includes(qLower)),
      ),
    [state.notes, qLower],
  );
  const wrongAnswers = useMemo(
    () =>
      state.wrongAnswers.filter(
        (w) =>
          (chapterFilter === 'all' || w.chapterId === chapterFilter) &&
          (wrongStatusFilter === 'all' || w.status === wrongStatusFilter),
      ),
    [state.wrongAnswers, chapterFilter, wrongStatusFilter],
  );

  const openNew = () => {
    setEditingNote(null);
    setFormTitle('');
    setFormContent('');
    setFormChapterId(state.activeChapterId || 'ch-3');
    setFormTags(activeTab === 'global' ? 'Global' : 'Chương học');
    setNoteModalOpen(true);
  };

  const openEdit = (note) => {
    setEditingNote(note);
    setFormTitle(note.title);
    setFormContent(note.content);
    setFormChapterId(note.chapterId ?? 'ch-3');
    setFormTags(note.tags.join(', '));
    setNoteModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) return;
    const tags = formTags.split(',').map((t) => t.trim()).filter(Boolean);
    if (editingNote) {
      updateNote(editingNote.id, { title: formTitle.trim(), content: formContent.trim(), tags });
      addToast({ type: 'success', title: 'Đã cập nhật ghi chú' });
    } else {
      createNote({
        scope: activeTab === 'global' ? 'global' : 'chapter',
        courseId: activeTab === 'global' ? undefined : mainCourse.id,
        chapterId: activeTab === 'global' ? undefined : formChapterId,
        title: formTitle.trim(),
        content: formContent.trim(),
        tags,
        visibility: 'private',
      });
    }
    setNoteModalOpen(false);
  };

  const toggleVis = (note) => {
    const next = note.visibility === 'private' ? 'public' : 'private';
    updateNote(note.id, { visibility: next });
    addToast({ type: next === 'public' ? 'success' : 'info', title: next === 'public' ? 'Đã công khai ghi chú' : 'Đã đặt về Riêng tư' });
  };

  const renderNotes = (list) => {
    if (list.length === 0) {
      return (
        <EmptyState
          icon={<FileText className="nh-icon-lg" />}
          title="Chưa có ghi chú phù hợp"
          description="Ghi chú mặc định ở chế độ Riêng tư."
          action={<Button onClick={openNew}>Tạo ghi chú</Button>}
        />
      );
    }
    return (
      <div className="nh-notes-grid">
        {list.map((note) => {
          const ch = mainCourse.chapters.find((c) => c.id === note.chapterId);
          return (
            <Panel key={note.id} className="nh-note-panel">
              <PanelContent className="nh-note-content">
                <div className="nh-note-top">
                  <div className="nh-note-badges">
                    <Badge
                      tone={note.visibility === 'public' ? 'green' : 'muted'}
                      icon={note.visibility === 'public' ? <Globe className="nh-icon-xs" /> : <Lock className="nh-icon-xs" />}
                    >
                      {note.visibility === 'public' ? 'Công khai' : 'Riêng tư'}
                    </Badge>
                    {ch && <Badge tone="yellow">Ch.{ch.order}</Badge>}
                  </div>
                  <span className="mono nh-note-date">{note.updatedAt}</span>
                </div>
                <h3 className="nh-note-title">{note.title}</h3>
                <p className="nh-note-body">{note.content}</p>
                <div className="nh-note-footer">
                  <div className="nh-note-actions-left">
                    <Button size="sm" variant="secondary" onClick={() => openEdit(note)}>Sửa</Button>
                    <Button size="sm" variant="outline" onClick={() => toggleVis(note)}>
                      {note.visibility === 'private' ? 'Công khai' : 'Riêng tư'}
                    </Button>
                  </div>
                  <div className="nh-note-actions-right">
                    {note.visibility === 'public' && (
                      <Button size="sm" variant="ghost" leftIcon={<ExternalLink className="nh-icon-sm" />} onClick={() => navigate('shared-note', { noteId: note.id })}>
                        Chia sẻ
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => setDeleteId(note.id)} aria-label="Xóa">
                      <Trash2 className="nh-icon-sm nh-icon-red" />
                    </Button>
                  </div>
                </div>
              </PanelContent>
            </Panel>
          );
        })}
      </div>
    );
  };

  const practiceQ = practicing ? state.questions.find((q) => q.id === practicing.questionId) : null;

  return (
    <div className="nh-page">
      <div className="nh-header">
        <div>
          <Eyebrow>Knowledge Vault // Privacy Protected</Eyebrow>
          <h1 className="display-font nh-title">Sổ tay &amp; Câu hỏi sai</h1>
        </div>
        {activeTab !== 'wrong' && (
          <Button leftIcon={<Plus className="nh-icon-md" />} onClick={openNew}>
            {activeTab === 'global' ? 'Thêm Global Note' : 'Thêm Chapter Note'}
          </Button>
        )}
      </div>

      <div className="nh-toolbar">
        <Tabs
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'chapter', label: 'Chapter Notes', badge: state.notes.filter((n) => n.scope === 'chapter').length },
            { id: 'global', label: 'Global Notes', badge: state.notes.filter((n) => n.scope === 'global').length },
            { id: 'wrong', label: 'Wrong Answers', badge: state.wrongAnswers.filter((w) => w.status === 'needs_review').length },
          ]}
        />

        <div className="nh-filters">
          {activeTab !== 'wrong' && (
            <div className="nh-search-wrap">
              <Input
                placeholder="Tìm trong ghi chú..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="nh-search-input"
              />
              <Search className="nh-search-icon" />
            </div>
          )}
          {activeTab !== 'global' && (
            <Select value={chapterFilter} onChange={(e) => setChapterFilter(e.target.value)} className="nh-select-chapter">
              <option value="all">Tất cả chương</option>
              {mainCourse.chapters.map((ch) => <option key={ch.id} value={ch.id}>Chương {ch.order}: {ch.title}</option>)}
            </Select>
          )}
          {activeTab === 'wrong' && (
            <Select value={wrongStatusFilter} onChange={(e) => setWrongStatusFilter(e.target.value)} className="nh-select-status">
              <option value="all">Mọi trạng thái</option>
              <option value="needs_review">Cần ôn lại</option>
              <option value="resolved">Đã khắc phục</option>
            </Select>
          )}
        </div>
      </div>

      {activeTab === 'chapter' && renderNotes(chapterNotes)}
      {activeTab === 'global' && renderNotes(globalNotes)}

      {activeTab === 'wrong' && (
        <div className="nh-wrong-list">
          {wrongAnswers.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="nh-icon-lg nh-icon-green" />}
              title="Không có câu sai ở bộ lọc này"
              description="Các câu trả lời sai trong Boss Battle sẽ được lưu tại đây kèm lời giải thích."
            />
          ) : (
            wrongAnswers.map((wa) => {
              const q = state.questions.find((item) => item.id === wa.questionId);
              const ch = mainCourse.chapters.find((c) => c.id === wa.chapterId);
              if (!q) return null;
              return (
                <Panel key={wa.id} accent={wa.status === 'resolved' ? 'var(--green)' : 'var(--red)'}>
                  <PanelContent className="nh-wrong-content">
                    <div className="nh-wrong-top">
                      <div className="nh-wrong-badges">
                        {ch && <Badge tone="yellow">Chương {ch.order}</Badge>}
                        <Badge
                          tone={wa.status === 'resolved' ? 'green' : 'red'}
                          icon={wa.status === 'resolved' ? <CheckCircle2 className="nh-icon-xs" /> : <AlertCircle className="nh-icon-xs" />}
                        >
                          {wa.status === 'resolved' ? 'Đã khắc phục' : 'Cần ôn lại'}
                        </Badge>
                      </div>
                      <span className="mono nh-wrong-time">{wa.lastAttemptAt}</span>
                    </div>
                    <div className="nh-wrong-prompt">{q.prompt}</div>
                    <div className="nh-wrong-compare">
                      <div className="nh-wrong-chosen">
                        <strong>Bạn chọn sai:</strong> {q.options[wa.selectedIndex]}
                      </div>
                      <div className="nh-wrong-correct">
                        <strong>Đáp án đúng:</strong> {q.options[q.correctIndex]}
                      </div>
                    </div>
                    <div className="nh-wrong-explain">
                      <strong className="nh-explain-label">Giải thích:</strong> {q.explanation}
                    </div>
                    <div className="nh-wrong-actions">
                      <Button size="sm" variant="secondary" leftIcon={<RotateCcw className="nh-icon-sm" />} onClick={() => { setPracticing(wa); setChoice(null); setChecked(false); }}>
                        Luyện tập khắc phục
                      </Button>
                    </div>
                  </PanelContent>
                </Panel>
              );
            })
          )}
        </div>
      )}

      <Modal open={noteModalOpen} onClose={() => setNoteModalOpen(false)} title={editingNote ? 'Sửa ghi chú' : 'Ghi chú mới'}>
        <form onSubmit={handleSave} className="nh-modal-form">
          {!editingNote && activeTab === 'chapter' && (
            <Select label="Chương" value={formChapterId} onChange={(e) => setFormChapterId(e.target.value)}>
              {mainCourse.chapters.map((ch) => <option key={ch.id} value={ch.id}>Chương {ch.order}: {ch.title}</option>)}
            </Select>
          )}
          <Input label="Tiêu đề" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} required />
          <Textarea label="Nội dung" rows={5} value={formContent} onChange={(e) => setFormContent(e.target.value)} required />
          <Input label="Tags" value={formTags} onChange={(e) => setFormTags(e.target.value)} />
          <div className="nh-modal-footer">
            <Button variant="ghost" onClick={() => setNoteModalOpen(false)}>Hủy</Button>
            <Button type="submit">Lưu</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(practicing && practiceQ)} onClose={() => setPracticing(null)} title="Khắc phục câu sai" size="lg">
        {practicing && practiceQ && (
          <div className="nh-practice-body">
            <div className="nh-wrong-prompt">{practiceQ.prompt}</div>
            <div className="nh-practice-options">
              {practiceQ.options.map((opt, idx) => {
                let stateClass = '';
                if (checked && idx === practiceQ.correctIndex) {
                  stateClass = 'nh-practice-opt-correct';
                } else if (checked && choice === idx) {
                  stateClass = 'nh-practice-opt-wrong';
                } else if (choice === idx) {
                  stateClass = 'nh-practice-opt-selected';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={checked}
                    onClick={() => setChoice(idx)}
                    className={`nh-practice-opt ${stateClass}`.trim()}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {checked && (
              <div className="nh-wrong-explain">
                <strong>Giải thích:</strong> {practiceQ.explanation}
              </div>
            )}
            <div className="nh-modal-footer">
              <Button variant="ghost" onClick={() => setPracticing(null)}>Đóng</Button>
              {!checked ? (
                <Button disabled={choice === null} onClick={() => { setChecked(true); if (choice === practiceQ.correctIndex) resolveWrongAnswer(practicing.id); }}>Kiểm tra</Button>
              ) : (
                <Button onClick={() => setPracticing(null)}>Hoàn tất</Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) deleteNote(deleteId); }}
        title="Xóa ghi chú?"
        message="Bạn có chắc chắn muốn xóa ghi chú này?"
        confirmLabel="Xóa"
      />
    </div>
  );
};
