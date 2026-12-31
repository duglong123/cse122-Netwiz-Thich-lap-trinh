import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Shield,
  Sparkles,
  StickyNote,
  Swords,
  X,
} from 'lucide-react';
import { CHAPTER_THEMES } from '../../../../constants/inspectorData';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Input, Textarea } from '../../../../components/ui/FormControls/FormControls';
import { Panel, PanelContent } from '../../../../components/ui/Panel/Panel';
import { ProgressBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import { MissionPanel } from '../../components/MissionPanel/MissionPanel';
import { NetworkInspector } from '../../components/NetworkInspector/NetworkInspector';
import './LearningInterface.layout.css';

export const LearningInterface = () => {
  const { state, navigate, toggleLessonComplete, createNote, updateNote, addToast } = useApp();
  const course = state.courses.find((c) => c.id === state.activeCourseId) ?? state.courses[0];
  const activeChapter = course.chapters.find((ch) => ch.id === state.activeChapterId) ?? course.chapters[0];
  const theme = CHAPTER_THEMES[activeChapter.id] ?? CHAPTER_THEMES['ch-1'];

  const isMissionMode = state.activeLessonId === `mission:${activeChapter.id}`;
  const publishedLessons = activeChapter.lessons.filter((l) => l.status === 'published');
  const activeLesson =
    publishedLessons.find((l) => l.id === state.activeLessonId) ?? publishedLessons[0];

  const [focusReading, setFocusReading] = useState(false);
  const [notesSideOpen, setNotesSideOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const chapterTotal = activeChapter.lessons.length + 2;
  const lessonsDone = activeChapter.lessons.filter((l) => state.completedLessonIds.includes(l.id)).length;
  const missionDone = state.completedMissionIds.includes(activeChapter.mission.id);
  const bossDone = state.bossProgress[activeChapter.id]?.defeated ?? false;
  const chPct = Math.round(((lessonsDone + (missionDone ? 1 : 0) + (bossDone ? 1 : 0)) / chapterTotal) * 100);
  const chapterNotes = state.notes.filter((n) => n.scope === 'chapter' && n.chapterId === activeChapter.id);

  const currentLessonIdx = publishedLessons.findIndex((l) => l.id === activeLesson?.id);
  const hasPrev = isMissionMode ? publishedLessons.length > 0 : currentLessonIdx > 0;
  const nextLabel = isMissionMode
    ? 'Vào Boss Arena'
    : currentLessonIdx >= 0 && currentLessonIdx < publishedLessons.length - 1
      ? 'Bài học tiếp theo'
      : 'Vào nhiệm vụ chương';

  const handlePrev = () => {
    if (isMissionMode && publishedLessons.length > 0) {
      navigate('learning', {
        courseId: course.id,
        chapterId: activeChapter.id,
        lessonId: publishedLessons[publishedLessons.length - 1].id,
      });
      return;
    }
    if (currentLessonIdx > 0) {
      navigate('learning', {
        courseId: course.id,
        chapterId: activeChapter.id,
        lessonId: publishedLessons[currentLessonIdx - 1].id,
      });
    }
  };

  const handleNext = () => {
    if (isMissionMode) {
      navigate('boss-battle', { chapterId: activeChapter.id });
      return;
    }
    if (currentLessonIdx >= 0 && currentLessonIdx < publishedLessons.length - 1) {
      navigate('learning', {
        courseId: course.id,
        chapterId: activeChapter.id,
        lessonId: publishedLessons[currentLessonIdx + 1].id,
      });
    } else {
      navigate('learning', {
        courseId: course.id,
        chapterId: activeChapter.id,
        lessonId: `mission:${activeChapter.id}`,
      });
    }
  };

  const mainColumnsClass =
    focusReading && notesSideOpen
      ? 'li-main-grid--focus-notes'
      : focusReading
        ? 'li-main-grid--focus'
        : notesSideOpen
          ? 'li-main-grid--notes'
          : 'li-main-grid--default';

  return (
    <div className="li-page">
      {/* Chapter Progress & Ergonomic Controls */}
      <Panel>
        <PanelContent className="li-topbar">
          <div className="li-topbar-progress">
            <div className="li-topbar-meta">
              <Badge tone="yellow">{course.code}</Badge>
              <span className="mono li-chapter-label">
                CHƯƠNG {activeChapter.order}: {activeChapter.title}
              </span>
            </div>
            <ProgressBar value={chPct} label={`Tiến độ Chương ${activeChapter.order}`} color={theme.color} size="sm" />
          </div>
          <div className="li-topbar-actions">
            <Button
              size="sm"
              variant="ghost"
              leftIcon={focusReading ? <PanelLeftOpen className="li-icon-sm" /> : <PanelLeftClose className="li-icon-sm" />}
              onClick={() => setFocusReading((v) => !v)}
            >
              {focusReading ? 'Hiện mục lục' : 'Thu gọn mục lục'}
            </Button>
            <Button
              size="sm"
              variant={notesSideOpen ? 'outline' : 'secondary'}
              leftIcon={<StickyNote className="li-icon-sm" />}
              onClick={() => setNotesSideOpen((v) => !v)}
            >
              Ghi chú song song ({chapterNotes.length})
            </Button>
            <Button size="sm" rightIcon={<ArrowRight className="li-icon-sm" />} onClick={handleNext}>
              {nextLabel}
            </Button>
          </div>
        </PanelContent>
      </Panel>

      {/* Main Split Grid with Collapsible Sidebar & Non-blocking Side Notes */}
      <div className={`li-main-grid ${mainColumnsClass}`}>
        {!focusReading && (
          <Panel>
            <PanelContent className="li-toc-content">
              <div className="li-toc-heading">Mục lục chương</div>
              {course.chapters.map((ch) => {
                const isCh = ch.id === activeChapter.id;
                const cTheme = CHAPTER_THEMES[ch.id] ?? CHAPTER_THEMES['ch-1'];
                return (
                  <div
                    key={ch.id}
                    className="li-toc-chapter"
                    style={{
                      background: isCh ? 'var(--panel-deep)' : 'var(--panel)',
                      borderColor: isCh ? cTheme.color : 'var(--line)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => navigate('learning', { courseId: course.id, chapterId: ch.id, lessonId: ch.lessons[0]?.id })}
                      className="li-toc-chapter-btn"
                    >
                      <span>{cTheme.number}. {ch.title}</span>
                      {state.bossProgress[ch.id]?.defeated && <CheckCircle2 className="li-icon-sm li-icon-green" />}
                    </button>
                    <div className="li-toc-lessons">
                      {ch.lessons.filter((l) => l.status === 'published').map((les, idx) => {
                        const active = !isMissionMode && activeLesson?.id === les.id && isCh;
                        const done = state.completedLessonIds.includes(les.id);
                        return (
                          <button
                            key={les.id}
                            type="button"
                            title={les.title}
                            onClick={() => navigate('learning', { courseId: course.id, chapterId: ch.id, lessonId: les.id })}
                            className={`li-toc-item ${active ? 'li-toc-item-active' : ''}`.trim()}
                          >
                            <span className="li-toc-item-label">
                              <BookOpen className="li-icon-xs" />
                              <span className="li-truncate">{ch.order}.{idx + 1} {les.title}</span>
                            </span>
                            {les.moderation.status === 'locked' ? (
                              <Lock className="li-icon-xs li-icon-red" />
                            ) : done ? (
                              <CheckCircle2 className="li-icon-xs li-icon-green" />
                            ) : null}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => navigate('learning', { courseId: course.id, chapterId: ch.id, lessonId: `mission:${ch.id}` })}
                        className={`li-toc-mission ${isMissionMode && isCh ? 'li-toc-mission-active' : ''}`.trim()}
                      >
                        <Sparkles className="li-icon-xs" />
                        <span className="li-truncate">Nhiệm vụ: {ch.mission.title}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('boss-battle', { chapterId: ch.id })}
                        className="li-toc-boss"
                      >
                        <Swords className="li-icon-xs" />
                        <span className="li-truncate">Boss: {ch.boss.name}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </PanelContent>
          </Panel>
        )}

        {/* Primary Lesson Reading / Mission Column */}
        <div className="li-lesson-col">
          {isMissionMode ? (
            <MissionPanel mission={activeChapter.mission} onGoToBoss={() => navigate('boss-battle', { chapterId: activeChapter.id })} />
          ) : activeLesson ? (
            <article
              className="li-article"
              style={{
                borderColor: `rgba(${theme.rgb}, 0.28)`,
                background: `linear-gradient(180deg, rgba(${theme.rgb}, 0.03), transparent 28%), var(--reading-bg)`,
              }}
            >
              <header
                className="li-article-header"
                style={{
                  borderColor: `rgba(${theme.rgb}, 0.24)`,
                  background: `linear-gradient(110deg, rgba(${theme.rgb}, 0.11), transparent 70%)`,
                }}
              >
                <div
                  className="li-article-emblem"
                  style={{ color: theme.color, borderColor: `rgba(${theme.rgb}, 0.35)` }}
                >
                  <Shield className="li-icon-shield" />
                </div>
                <div>
                  <span className="li-article-kicker" style={{ color: theme.color }}>
                    Mission {theme.number} // {theme.alias}
                  </span>
                  <h1 className="display-font li-article-title">{activeLesson.title}</h1>
                  <p className="li-article-summary">{activeLesson.summary}</p>
                </div>
                <span className="display-font li-article-num" style={{ color: `rgba(${theme.rgb}, 0.24)` }}>
                  {theme.number}
                </span>
              </header>

              <div className="li-article-body">
                {activeLesson.moderation.status === 'locked' ? (
                  <div className="li-locked-box">
                    <div className="li-locked-title">
                      <Lock className="li-icon-lg" /> Nội dung này đang bị Quản trị viên tạm khóa
                    </div>
                    <p className="li-locked-reason">Lý do: <strong>{activeLesson.moderation.reason}</strong></p>
                    <p className="mono li-locked-meta">
                      {activeLesson.moderation.lockedBy} · {activeLesson.moderation.lockedAt}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Comfortable 68ch Reading Column */}
                    <div className="li-reading-stack">
                      <div className="li-reading-prose">{activeLesson.content}</div>

                      <aside className="li-takeaways">
                        <h3 className="li-takeaways-title">Năng lực mở khóa</h3>
                        <ul className="li-takeaways-list">
                          {activeLesson.keyTakeaways.map((kt, idx) => (
                            <li key={idx} className="li-takeaways-item">
                              <span className="li-takeaways-check" style={{ color: theme.color }}>✓</span>
                              <span>{kt}</span>
                            </li>
                          ))}
                        </ul>
                      </aside>
                    </div>

                    {/* Interactive 4-Layer Network Inspector */}
                    <NetworkInspector chapterId={activeChapter.id} />

                    <div className="li-article-footer">
                      <div className="li-article-footer-left">
                        {hasPrev && (
                          <Button variant="ghost" leftIcon={<ArrowLeft className="li-icon-md" />} onClick={handlePrev}>
                            Bài trước
                          </Button>
                        )}
                        <Button
                          variant={state.completedLessonIds.includes(activeLesson.id) ? 'success' : 'secondary'}
                          leftIcon={<CheckCircle2 className="li-icon-md" />}
                          onClick={() => {
                            const done = state.completedLessonIds.includes(activeLesson.id);
                            toggleLessonComplete(activeLesson.id);
                            if (!done) addToast({ type: 'success', title: 'Hoàn thành bài học (+25 XP)' });
                          }}
                        >
                          {state.completedLessonIds.includes(activeLesson.id) ? 'Đã hoàn thành' : 'Hoàn thành bài (+25 XP)'}
                        </Button>
                      </div>
                      <Button rightIcon={<ArrowRight className="li-icon-md" />} onClick={handleNext}>
                        {nextLabel}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </article>
          ) : null}
        </div>

        {/* Non-blocking Side-by-Side Chapter Notes Panel */}
        {notesSideOpen && (
          <Panel accent="var(--yellow)" className="li-notes-panel">
            <PanelContent className="li-notes-panel-body">
              <div className="li-notes-head">
                <div>
                  <div className="li-notes-title">Ghi chú Chương {activeChapter.order}</div>
                  <div className="li-notes-sub">Mặc định Riêng tư · Đọc &amp; ghi song song</div>
                </div>
                <button
                  type="button"
                  onClick={() => setNotesSideOpen(false)}
                  aria-label="Đóng ghi chú"
                  className="li-notes-close"
                >
                  <X className="li-icon-md" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newTitle.trim() || !newContent.trim()) return;
                  createNote({
                    scope: 'chapter',
                    courseId: course.id,
                    chapterId: activeChapter.id,
                    title: newTitle.trim(),
                    content: newContent.trim(),
                    tags: [`Chương ${activeChapter.order}`],
                    visibility: 'private',
                  });
                  setNewTitle('');
                  setNewContent('');
                }}
                className="li-notes-form"
              >
                <div className="li-notes-form-title">
                  <Plus className="li-icon-sm" /> Thêm ghi chú mới
                </div>
                <Input placeholder="Tiêu đề..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                <Textarea rows={3} placeholder="Nội dung ghi nhớ..." value={newContent} onChange={(e) => setNewContent(e.target.value)} />
                <Button type="submit" size="sm" className="li-full-width">Lưu ghi chú (Riêng tư)</Button>
              </form>

              <div className="li-notes-list">
                {chapterNotes.map((note) => (
                  <div key={note.id} className="li-note-card">
                    <div className="li-note-card-head">
                      <strong className="li-note-card-title">{note.title}</strong>
                      <Badge tone={note.visibility === 'public' ? 'green' : 'muted'}>
                        {note.visibility === 'public' ? 'Công khai' : 'Riêng tư'}
                      </Badge>
                    </div>
                    <Textarea rows={3} value={note.content} onChange={(e) => updateNote(note.id, { content: e.target.value })} />
                  </div>
                ))}
              </div>
            </PanelContent>
          </Panel>
        )}
      </div>
    </div>
  );
};
