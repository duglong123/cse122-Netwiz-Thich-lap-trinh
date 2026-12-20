import React, { useMemo, useState } from 'react';
import { Archive, BookOpen, Edit3, FolderPlus, HelpCircle, Lock, Plus, Swords, Trash2 } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Input, Select, Textarea } from '../../../../components/ui/FormControls/FormControls';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../components/ui/Panel/Panel';
import { Tabs } from '../../../../components/ui/Tabs/Tabs';
import { SortableList } from '../../../../components/ui/SortableList/SortableList';
import './LecturerKnowledgeManagement.layout.css';

export const LecturerKnowledgeManagement = () => {
  const {
    state,
    navigate,
    createCourse,
    addChapter,
    saveLessonOrPropose,
    reorderLesson,
    moveLessonToChapter,
    archiveOrDeleteLesson,
    upsertQuestion,
    deleteQuestion,
    updateBossConfig,
  } = useApp();

  const [selectedCourseId, setSelectedCourseId] = useState(state.courses[0]?.id ?? '');
  const [subTab, setSubTab] = useState('structure');
  const course = state.courses.find((c) => c.id === selectedCourseId) ?? state.courses[0];
  const isSharedCourse = course.collaboratorIds.length > 1;

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [cCode, setCCode] = useState('');
  const [cTitle, setCTitle] = useState('');
  const [cSubtitle, setCSubtitle] = useState('');
  const [cLevel, setCLevel] = useState('Cơ bản');

  const [chapterModalOpen, setChapterModalOpen] = useState(false);
  const [chTitle, setChTitle] = useState('');
  const [chSummary, setChSummary] = useState('');

  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [targetChapterId, setTargetChapterId] = useState('');
  const [editingLesson, setEditingLesson] = useState(null);
  const [lTitle, setLTitle] = useState('');
  const [lDuration, setLDuration] = useState(15);
  const [lSummary, setLSummary] = useState('');
  const [lContent, setLContent] = useState('');
  const [lTakeaways, setLTakeaways] = useState('');
  const [proposalReason, setProposalReason] = useState('');

  const [qChapterFilter, setQChapterFilter] = useState('all');
  const [qModalOpen, setQModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [qChapterId, setQChapterId] = useState(course.chapters[0]?.id ?? '');
  const [qObjective, setQObjective] = useState('osi-pdu');
  const [qPrompt, setQPrompt] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrectIdx, setQCorrectIdx] = useState(0);
  const [qExplanation, setQExplanation] = useState('');

  const [bossChapterId, setBossChapterId] = useState(null);
  const [bName, setBName] = useState('');
  const [bHp, setBHp] = useState(100);
  const [bAtk, setBAtk] = useState(30);
  const [bTrait, setBTrait] = useState('');

  const courseQuestions = useMemo(
    () => state.questions.filter((q) => q.courseId === course.id && (qChapterFilter === 'all' || q.chapterId === qChapterFilter)),
    [state.questions, course.id, qChapterFilter],
  );

  const openNewLesson = (chapterId) => {
    setTargetChapterId(chapterId);
    setEditingLesson(null);
    setLTitle('');
    setLDuration(15);
    setLSummary('');
    setLContent('');
    setLTakeaways('');
    setProposalReason('');
    setLessonModalOpen(true);
  };

  const openEditLesson = (chapterId, les) => {
    setTargetChapterId(chapterId);
    setEditingLesson(les);
    setLTitle(les.title);
    setLDuration(les.durationMinutes);
    setLSummary(les.summary);
    setLContent(les.content);
    setLTakeaways(les.keyTakeaways.join('\n'));
    setProposalReason('');
    setLessonModalOpen(true);
  };

  const handleSaveLesson = (e, asDraft) => {
    e.preventDefault();
    if (!lTitle.trim() || !lContent.trim()) return;
    const res = saveLessonOrPropose({
      courseId: course.id,
      chapterId: targetChapterId,
      lessonId: editingLesson?.id,
      title: lTitle.trim(),
      durationMinutes: Number(lDuration) || 15,
      summary: lSummary.trim(),
      content: lContent.trim(),
      keyTakeaways: lTakeaways
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
      status: asDraft ? 'draft' : 'published',
      proposalSummary: proposalReason,
    });
    setLessonModalOpen(false);
    if (res.mode === 'proposed') navigate('proposals');
  };

  return (
    <div className="km-page">
      <div className="km-header">
        <div>
          <Eyebrow color="var(--green-fg)">Knowledge Authoring</Eyebrow>
          <h1 className="display-font km-title">Quản lý kiến thức &amp; Ngân hàng đề</h1>
        </div>
        <div className="km-header-controls">
          <Select value={course.id} onChange={(e) => setSelectedCourseId(e.target.value)} className="km-select-fixed">
            {state.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} – {c.title}
              </option>
            ))}
          </Select>
          <Button size="sm" variant="secondary" leftIcon={<Plus className="km-icon-sm" />} onClick={() => setCourseModalOpen(true)}>
            Tạo khóa
          </Button>
        </div>
      </div>

      {isSharedCourse && (
        <div className="km-shared-banner">
          <span>
            <strong>Khóa học chung ({course.collaboratorIds.length} GV):</strong> Sửa bài đã công bố sẽ tạo Đề xuất đồng thuận 100%.
          </span>
          <Button size="sm" variant="outline" onClick={() => navigate('proposals')}>
            Xem biểu quyết
          </Button>
        </div>
      )}

      <Tabs
        activeTab={subTab}
        onChange={(t) => setSubTab(t)}
        tabs={[
          { id: 'structure', label: 'Chương & Bài học', icon: <BookOpen className="km-icon-btn" /> },
          { id: 'questions', label: 'Ngân hàng câu hỏi', icon: <HelpCircle className="km-icon-btn" />, badge: courseQuestions.length },
          { id: 'boss', label: 'Cấu hình Boss', icon: <Swords className="km-icon-btn" /> },
        ]}
      />

      {subTab === 'structure' && (
        <div className="km-tab-stack">
          <div className="km-row-end">
            <Button size="sm" leftIcon={<FolderPlus className="km-icon-btn" />} onClick={() => setChapterModalOpen(true)}>
              Thêm chương
            </Button>
          </div>
          {course.chapters.map((ch) => (
            <Panel key={ch.id}>
              <PanelHeader className="km-chapter-header">
                <div>
                  <div className="mono km-chapter-kicker">CHƯƠNG {ch.order}</div>
                  <PanelTitle>{ch.title}</PanelTitle>
                </div>
                <Button size="sm" leftIcon={<Plus className="km-icon-btn" />} onClick={() => openNewLesson(ch.id)}>
                  Thêm kiến thức
                </Button>
              </PanelHeader>
              <PanelContent className="km-lessons-list">
                <SortableList
                  items={ch.lessons.map((les) => ({ ...les, label: les.title }))}
                  showIndex
                  showFallbackControls
                  enableShiftSwap={false}
                  onReorder={(next, meta) => {
                    if (meta && typeof meta.fromIndex === 'number' && typeof meta.toIndex === 'number' && meta.item?.id) {
                      const steps = Math.abs(meta.toIndex - meta.fromIndex);
                      const direction = meta.toIndex < meta.fromIndex ? 'up' : 'down';
                      for (let i = 0; i < steps; i += 1) {
                        reorderLesson(course.id, ch.id, meta.item.id, direction);
                      }
                      return;
                    }
                    const firstDiff = next.findIndex((lesson, idx) => lesson.id !== ch.lessons[idx]?.id);
                    if (firstDiff < 0) return;
                    const candA = next[firstDiff];
                    const oldIdxA = ch.lessons.findIndex((l) => l.id === candA.id);
                    const candB = ch.lessons[firstDiff];
                    const newIdxB = next.findIndex((l) => l.id === candB.id);
                    const movedDown = newIdxB - firstDiff > oldIdxA - firstDiff;
                    const movedId = movedDown ? candB.id : candA.id;
                    const steps = movedDown ? newIdxB - firstDiff : oldIdxA - firstDiff;
                    const direction = movedDown ? 'down' : 'up';
                    for (let i = 0; i < steps; i += 1) {
                      reorderLesson(course.id, ch.id, movedId, direction);
                    }
                  }}
                  renderItem={(les, { index }) => (
                  <div className="km-lesson-item">
                    <div className="km-lesson-info">
                      <div className="km-lesson-title-row">
                        <span className="km-lesson-title">
                          {ch.order}.{index + 1} {les.title}
                        </span>
                        <Badge tone={les.status === 'published' ? 'green' : les.status === 'draft' ? 'yellow' : 'muted'}>
                          {les.status === 'published' ? `v${les.version}` : les.status}
                        </Badge>
                        {les.moderation.status === 'locked' && (
                          <Badge tone="red" icon={<Lock className="km-icon-xs" />}>
                            Đã khóa
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="km-lesson-actions">
                      {course.chapters.length > 1 && (
                        <select
                          aria-label="Chuyển chương"
                          value={ch.id}
                          onChange={(e) => moveLessonToChapter(course.id, ch.id, les.id, e.target.value)}
                          className="km-move-select"
                        >
                          {course.chapters.map((tc) => (
                            <option key={tc.id} value={tc.id}>
                              → Ch.{tc.order}
                            </option>
                          ))}
                        </select>
                      )}
                      <Button size="sm" variant="secondary" leftIcon={<Edit3 className="km-icon-btn" />} onClick={() => openEditLesson(ch.id, les)}>
                        {isSharedCourse && les.status === 'published' ? 'Đề xuất' : 'Sửa'}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => archiveOrDeleteLesson(course.id, ch.id, les.id, 'archive')}>
                        <Archive className="km-icon-btn km-icon-yellow" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => archiveOrDeleteLesson(course.id, ch.id, les.id, 'delete')}>
                        <Trash2 className="km-icon-btn km-icon-red" />
                      </Button>
                    </div>
                  </div>
                  )}
                />
              </PanelContent>
            </Panel>
          ))}
        </div>
      )}

      {subTab === 'questions' && (
        <div className="km-tab-stack">
          <div className="km-questions-toolbar">
            <Select value={qChapterFilter} onChange={(e) => setQChapterFilter(e.target.value)} className="km-select-fixed">
              <option value="all">Tất cả chương</option>
              {course.chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Chương {ch.order}
                </option>
              ))}
            </Select>
            <Button
              leftIcon={<Plus className="km-icon-sm" />}
              onClick={() => {
                setEditingQuestion(null);
                setQChapterId(course.chapters[0]?.id ?? '');
                setQPrompt('');
                setQOptA('');
                setQOptB('');
                setQOptC('');
                setQOptD('');
                setQExplanation('');
                setQModalOpen(true);
              }}
            >
              Tạo câu hỏi
            </Button>
          </div>
          {courseQuestions.map((q) => (
            <Panel key={q.id}>
              <PanelContent className="km-question-card-body">
                <div className="km-question-top">
                  <div className="km-question-badges">
                    <Badge tone="yellow">{q.knowledgeObjective}</Badge>
                    <Badge tone="muted">{q.difficulty}</Badge>
                  </div>
                  <div className="km-question-actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditingQuestion(q);
                        setQChapterId(q.chapterId);
                        setQObjective(q.knowledgeObjective);
                        setQPrompt(q.prompt);
                        setQOptA(q.options[0] ?? '');
                        setQOptB(q.options[1] ?? '');
                        setQOptC(q.options[2] ?? '');
                        setQOptD(q.options[3] ?? '');
                        setQCorrectIdx(q.correctIndex);
                        setQExplanation(q.explanation);
                        setQModalOpen(true);
                      }}
                    >
                      Sửa
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteQuestion(q.id)}>
                      <Trash2 className="km-icon-btn km-icon-red" />
                    </Button>
                  </div>
                </div>
                <div className="km-question-prompt">{q.prompt}</div>
                <div className="km-question-answer">Đúng: {q.options[q.correctIndex]}</div>
              </PanelContent>
            </Panel>
          ))}
        </div>
      )}

      {subTab === 'boss' && (
        <div className="km-boss-grid">
          {course.chapters.map((ch) => (
            <Panel key={ch.id}>
              <PanelContent className="km-boss-card-body">
                <div className="km-boss-info">
                  <img src={ch.boss.avatar} alt={ch.boss.name} className="km-boss-avatar" />
                  <div>
                    <div className="km-boss-kicker">BOSS CH.{ch.order}</div>
                    <div className="km-boss-name">{ch.boss.name}</div>
                    <div className="km-boss-stats">
                      HP {ch.boss.maxHp} · ATK {ch.boss.attackPower}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setBossChapterId(ch.id);
                    setBName(ch.boss.name);
                    setBHp(ch.boss.maxHp);
                    setBAtk(ch.boss.attackPower);
                    setBTrait(ch.boss.trait);
                  }}
                >
                  Chỉnh Boss
                </Button>
              </PanelContent>
            </Panel>
          ))}
        </div>
      )}

      <Modal open={courseModalOpen} onClose={() => setCourseModalOpen(false)} title="Tạo khóa học mới">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!cCode.trim() || !cTitle.trim()) return;
            createCourse({
              code: cCode.trim(),
              title: cTitle.trim(),
              subtitle: cSubtitle.trim() || 'Khóa học mới.',
              category: 'Mạng máy tính',
              level: cLevel,
              isPublic: true,
            });
            setCourseModalOpen(false);
          }}
          className="km-form"
        >
          <Input label="Mã khóa học" value={cCode} onChange={(e) => setCCode(e.target.value)} required />
          <Input label="Tên khóa học" value={cTitle} onChange={(e) => setCTitle(e.target.value)} required />
          <Textarea label="Mô tả" rows={2} value={cSubtitle} onChange={(e) => setCSubtitle(e.target.value)} />
          <Select label="Cấp độ" value={cLevel} onChange={(e) => setCLevel(e.target.value)}>
            <option value="Cơ bản">Cơ bản</option>
            <option value="Trung cấp">Trung cấp</option>
            <option value="Nâng cao">Nâng cao</option>
          </Select>
          <div className="km-form-actions">
            <Button variant="ghost" onClick={() => setCourseModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit">Tạo</Button>
          </div>
        </form>
      </Modal>

      <Modal open={chapterModalOpen} onClose={() => setChapterModalOpen(false)} title="Thêm chương mới">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!chTitle.trim()) return;
            addChapter(course.id, chTitle.trim(), chSummary.trim());
            setChTitle('');
            setChSummary('');
            setChapterModalOpen(false);
          }}
          className="km-form"
        >
          <Input label="Tên chương" value={chTitle} onChange={(e) => setChTitle(e.target.value)} required />
          <Textarea label="Tóm tắt" rows={3} value={chSummary} onChange={(e) => setChSummary(e.target.value)} />
          <div className="km-form-actions">
            <Button variant="ghost" onClick={() => setChapterModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit">Thêm</Button>
          </div>
        </form>
      </Modal>

      <Modal open={lessonModalOpen} onClose={() => setLessonModalOpen(false)} title={editingLesson ? 'Cập nhật bài học' : 'Thêm kiến thức'} size="lg">
        <form onSubmit={(e) => handleSaveLesson(e)} className="km-form">
          <Input label="Tiêu đề" value={lTitle} onChange={(e) => setLTitle(e.target.value)} required />
          <Input label="Tóm tắt" value={lSummary} onChange={(e) => setLSummary(e.target.value)} />
          <Textarea label="Nội dung kiến thức" rows={6} value={lContent} onChange={(e) => setLContent(e.target.value)} required />
          <Textarea label="Điểm cốt lõi" rows={2} value={lTakeaways} onChange={(e) => setLTakeaways(e.target.value)} />
          {isSharedCourse && editingLesson?.status === 'published' && (
            <Input label="Lý do đề xuất thay đổi" value={proposalReason} onChange={(e) => setProposalReason(e.target.value)} required />
          )}
          <div className="km-form-actions">
            <Button variant="ghost" onClick={() => setLessonModalOpen(false)}>
              Hủy
            </Button>
            <Button type="button" variant="secondary" onClick={(e) => handleSaveLesson(e, true)}>
              Lưu nháp
            </Button>
            <Button type="submit">{isSharedCourse && editingLesson?.status === 'published' ? 'Gửi đề xuất 100%' : 'Công bố'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={qModalOpen} onClose={() => setQModalOpen(false)} title="Câu hỏi Ngân hàng đề" size="lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!qPrompt.trim() || !qOptA.trim() || !qOptB.trim() || !qExplanation.trim()) return;
            upsertQuestion({
              id: editingQuestion?.id,
              courseId: course.id,
              chapterId: qChapterId,
              knowledgeObjective: qObjective,
              prompt: qPrompt,
              options: [qOptA, qOptB, qOptC, qOptD].filter(Boolean),
              correctIndex: qCorrectIdx,
              explanation: qExplanation,
              difficulty: 'basic',
            });
            setQModalOpen(false);
          }}
          className="km-form-compact"
        >
          <div className="km-form-grid-2">
            <Select label="Chương" value={qChapterId} onChange={(e) => setQChapterId(e.target.value)}>
              {course.chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Chương {ch.order}
                </option>
              ))}
            </Select>
            <Input label="Mục tiêu kiến thức" value={qObjective} onChange={(e) => setQObjective(e.target.value)} />
          </div>
          <Textarea label="Câu hỏi" rows={2} value={qPrompt} onChange={(e) => setQPrompt(e.target.value)} required />
          <div className="km-form-grid-2-tight">
            <Input label="A" value={qOptA} onChange={(e) => setQOptA(e.target.value)} required />
            <Input label="B" value={qOptB} onChange={(e) => setQOptB(e.target.value)} required />
            <Input label="C" value={qOptC} onChange={(e) => setQOptC(e.target.value)} required />
            <Input label="D" value={qOptD} onChange={(e) => setQOptD(e.target.value)} required />
          </div>
          <Select label="Đáp án đúng" value={qCorrectIdx} onChange={(e) => setQCorrectIdx(Number(e.target.value))}>
            <option value={0}>A</option>
            <option value={1}>B</option>
            <option value={2}>C</option>
            <option value={3}>D</option>
          </Select>
          <Textarea label="Giải thích" rows={2} value={qExplanation} onChange={(e) => setQExplanation(e.target.value)} required />
          <div className="km-form-actions">
            <Button variant="ghost" onClick={() => setQModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit">Lưu</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(bossChapterId)} onClose={() => setBossChapterId(null)} title="Cấu hình Boss">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!bossChapterId) return;
            updateBossConfig(course.id, bossChapterId, {
              name: bName,
              maxHp: Number(bHp),
              attackPower: Number(bAtk),
              trait: bTrait,
            });
            setBossChapterId(null);
          }}
          className="km-form"
        >
          <Input label="Tên Boss" value={bName} onChange={(e) => setBName(e.target.value)} required />
          <div className="km-form-grid-2">
            <Input label="Max HP" type="number" value={bHp} onChange={(e) => setBHp(Number(e.target.value))} />
            <Input label="ATK" type="number" value={bAtk} onChange={(e) => setBAtk(Number(e.target.value))} />
          </div>
          <Input label="Đặc điểm" value={bTrait} onChange={(e) => setBTrait(e.target.value)} />
          <div className="km-form-actions">
            <Button variant="ghost" onClick={() => setBossChapterId(null)}>
              Hủy
            </Button>
            <Button type="submit">Lưu</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};


