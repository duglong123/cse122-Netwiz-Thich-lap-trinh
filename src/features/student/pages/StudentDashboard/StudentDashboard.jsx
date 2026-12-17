import React from 'react';
import { AlertCircle, ArrowRight, Backpack, Clock, FileText, Swords } from 'lucide-react';
import { CHAPTER_THEMES } from '../../../../constants/inspectorData';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../components/ui/Panel/Panel';
import { HeroHealthBar, ProgressBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import './StudentDashboard.layout.css';

export const StudentDashboard = () => {
  const { state, navigate } = useApp();
  const course = state.courses.find((c) => c.id === state.activeCourseId) ?? state.courses[0];
  const currentChapter = course.chapters.find((ch) => ch.id === state.activeChapterId) ?? course.chapters[0];
  const allLessons = course.chapters.flatMap((ch) => ch.lessons);
  const completedCount = allLessons.filter((l) => state.completedLessonIds.includes(l.id)).length;
  const pct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

  const ownedItems = state.inventoryCatalog.filter((item) => state.hero.inventoryItemIds.includes(item.id));
  const needsReviewWrong = state.wrongAnswers.filter((w) => w.status === 'needs_review');

  return (
    <div className="sd-page">
      {/* Hero & Course Banner */}
      <Panel accent="var(--yellow)">
        <PanelContent className="sd-hero-grid">
          <div className="sd-hero-main">
            <Eyebrow>Học viên {state.demoStudent.name} // {course.code}</Eyebrow>
            <h1 className="display-font sd-hero-title">{course.title}</h1>
            <p className="sd-hero-subtitle">
              Đang học <strong className="sd-hero-highlight">Chương {currentChapter.order}: {currentChapter.title}</strong> — hoàn thành bài học &amp; Network Inspector để mở khóa toàn bộ sức mạnh trước khi vào Boss Arena.
            </p>
            <ProgressBar value={pct} label={`Tiến độ khóa học (${completedCount}/${allLessons.length} bài)`} color="var(--yellow-fg)" />
            <div className="sd-hero-actions">
              <Button
                rightIcon={<ArrowRight className="sd-icon-md" />}
                onClick={() => navigate('learning', { courseId: course.id, chapterId: currentChapter.id, lessonId: currentChapter.lessons[0]?.id })}
              >
                Vào Chương {currentChapter.order}
              </Button>
              <Button variant="danger" leftIcon={<Swords className="sd-icon-md" />} onClick={() => navigate('boss-battle', { chapterId: currentChapter.id })}>
                Đánh Boss {currentChapter.boss.name}
              </Button>
              <Button variant="secondary" leftIcon={<FileText className="sd-icon-md" />} onClick={() => navigate('notes')}>
                Global Notes
              </Button>
            </div>
          </div>

          {/* Single Hero Status Panel */}
          <div className="sd-status-card">
            <div className="sd-status-top">
              <img src={state.hero.avatar} alt={state.hero.name} className="sd-hero-avatar hex-avatar" />
              <div className="sd-status-meta">
                <div className="sd-status-row">
                  <span className="display-font sd-hero-name">{state.hero.name}</span>
                  <Badge tone="yellow">LV.{state.hero.level}</Badge>
                </div>
                <HeroHealthBar current={state.hero.hp} max={state.hero.maxHp} />
              </div>
            </div>

            <div className="sd-stats-grid">
              <div className="sd-stat-box">
                <div className="sd-stat-label">ATK</div>
                <div className="mono sd-stat-val-atk">{state.hero.attack}</div>
              </div>
              <div className="sd-stat-box">
                <div className="sd-stat-label">DEF</div>
                <div className="mono sd-stat-val-def">{state.hero.defense}</div>
              </div>
              <div className="sd-stat-box">
                <div className="sd-stat-label">XP</div>
                <div className="mono sd-stat-val-xp">{state.hero.xp}</div>
              </div>
            </div>
          </div>
        </PanelContent>
      </Panel>

      {/* 5-Chapter DC Mission Map */}
      <section className="sd-section">
        <div className="sd-section-head">
          <h2 className="display-font sd-section-title">Bản đồ 5 nhiệm vụ chương</h2>
          <span className="sd-section-hint">Chọn bất kỳ chương nào để học, làm nhiệm vụ hoặc tái đấu Boss</span>
        </div>

        <div className="sd-mission-grid">
          {course.chapters.map((ch) => {
            const theme = CHAPTER_THEMES[ch.id] ?? CHAPTER_THEMES['ch-1'];
            const bossDone = state.bossProgress[ch.id]?.defeated;
            const missionDone = state.completedMissionIds.includes(ch.mission.id);
            const isCurrent = ch.id === currentChapter.id;

            return (
              <div
                key={ch.id}
                className="mission-card sd-mission-card"
                style={{ '--hero': theme.color, '--hero-rgb': theme.rgb, borderColor: isCurrent ? theme.color : undefined }}
              >
                <span className="display-font sd-mission-num" style={{ color: `rgba(${theme.rgb}, 0.14)` }}>
                  {theme.number}
                </span>
                <div className="sd-mission-body">
                  <span className="sd-mission-kicker" style={{ color: theme.color }}>
                    Mission {theme.number}
                  </span>
                  <h3 className="display-font sd-mission-title">{ch.title}</h3>
                  <div className="sd-mission-status">
                    {missionDone ? '✓ Đã xong nhiệm vụ' : '• Chưa làm nhiệm vụ'}
                  </div>
                </div>
                <div className="sd-mission-foot">
                  <div className="sd-boss-status-row">
                    <span className={bossDone ? 'sd-boss-done' : 'sd-boss-pending'}>
                      {bossDone ? '✓ Boss đã hạ' : `Boss: ${ch.boss.name}`}
                    </span>
                  </div>
                  <div className="sd-mission-btns">
                    <button
                      type="button"
                      onClick={() => navigate('learning', { courseId: course.id, chapterId: ch.id, lessonId: ch.lessons[0]?.id })}
                      className="sd-btn-learn"
                    >
                      Học bài
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('boss-battle', { chapterId: ch.id })}
                      className="sd-btn-boss"
                    >
                      Boss
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom 3-panel summary: Inventory, Wrong Answers, Learning History */}
      <div className="sd-bottom-grid">
        <Panel>
          <PanelHeader className="sd-panel-header-row">
            <PanelTitle className="sd-panel-title-row">
              <Backpack className="sd-icon-md sd-icon-yellow" /> Túi đồ ({ownedItems.length})
            </PanelTitle>
          </PanelHeader>
          <PanelContent className="sd-stack-sm">
            {ownedItems.map((item) => (
              <div key={item.id} className="sd-item-card">
                <div className="sd-item-top">
                  <span className="sd-item-name">{item.name}</span>
                  <Badge tone={item.rarity === 'epic' ? 'yellow' : item.rarity === 'rare' ? 'blue' : 'muted'}>{item.rarity}</Badge>
                </div>
                <p className="sd-item-desc">{item.description}</p>
              </div>
            ))}
          </PanelContent>
        </Panel>

        <Panel>
          <PanelHeader className="sd-panel-header-row">
            <PanelTitle className="sd-panel-title-row">
              <AlertCircle className="sd-icon-md sd-icon-red" /> Câu sai ({needsReviewWrong.length})
            </PanelTitle>
          </PanelHeader>
          <PanelContent className="sd-stack-md">
            {needsReviewWrong.slice(0, 2).map((wa) => {
              const q = state.questions.find((item) => item.id === wa.questionId);
              return q ? (
                <div key={wa.id} className="sd-wrong-card">
                  <div className="mono sd-wrong-obj">{q.knowledgeObjective}</div>
                  <div className="sd-wrong-prompt">{q.prompt}</div>
                </div>
              ) : null;
            })}
            <Button size="sm" variant="outline" className="sd-full-width" onClick={() => navigate('notes')}>
              Xem Wrong Answers &amp; Giải thích
            </Button>
          </PanelContent>
        </Panel>

        <Panel>
          <PanelHeader>
            <PanelTitle className="sd-panel-title-row">
              <Clock className="sd-icon-md sd-icon-blue" /> Nhật ký chiến đấu &amp; học tập
            </PanelTitle>
          </PanelHeader>
          <PanelContent className="sd-stack-sm">
            {state.studentHistory.slice(0, 4).map((h) => (
              <div key={h.id} className="sd-history-card">
                <div>
                  <div className="sd-history-action">{h.action}</div>
                  <div className="sd-history-detail">{h.detail}</div>
                </div>
                <span className="mono sd-history-time">{h.timestamp}</span>
              </div>
            ))}
          </PanelContent>
        </Panel>
      </div>
    </div>
  );
};
