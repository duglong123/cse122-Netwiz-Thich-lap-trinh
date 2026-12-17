import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Backpack,
  BookOpen,
  Flame,
  RotateCcw,
  Sparkles,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Select } from '../../../../components/ui/FormControls/FormControls';
import { Eyebrow } from '../../../../components/ui/Panel/Panel';
import { BossHealthBar, HeroHealthBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import './BossBattle.layout.css';

function buildBattleDeck(allQuestions, chapterId, passedIds, wrongIds, isFinalBoss) {
  const chapterQuestions = allQuestions.filter((q) => q.chapterId === chapterId);
  const targetSize = isFinalBoss ? Math.min(6, chapterQuestions.length) : Math.min(5, chapterQuestions.length);
  const deck = [];
  const usedIds = new Set();

  for (const wId of wrongIds) {
    const found = chapterQuestions.find((q) => q.id === wId);
    if (found && !usedIds.has(found.id)) {
      deck.push({ question: found, sourceTag: 'retained_wrong' });
      usedIds.add(found.id);
    }
  }

  for (const pId of passedIds) {
    const oldQ = chapterQuestions.find((q) => q.id === pId);
    if (!oldQ) continue;
    const freshSameObjective = chapterQuestions.find(
      (q) =>
        q.knowledgeObjective === oldQ.knowledgeObjective &&
        q.id !== oldQ.id &&
        !usedIds.has(q.id) &&
        !passedIds.includes(q.id),
    );
    if (freshSameObjective) {
      deck.push({ question: freshSameObjective, sourceTag: 'swapped_objective' });
      usedIds.add(freshSameObjective.id);
    }
  }

  for (const q of chapterQuestions) {
    if (deck.length >= targetSize) break;
    if (!usedIds.has(q.id) && !passedIds.includes(q.id)) {
      deck.push({ question: q, sourceTag: 'new_challenge' });
      usedIds.add(q.id);
    }
  }

  for (const q of chapterQuestions) {
    if (deck.length >= Math.min(targetSize, chapterQuestions.length)) break;
    if (!usedIds.has(q.id)) {
      deck.push({ question: q, sourceTag: 'swapped_objective' });
      usedIds.add(q.id);
    }
  }

  return deck;
}

const CONFETTI_COLORS = ['var(--ch-1)', 'var(--ch-2)', 'var(--ch-5)', 'var(--ch-4)', 'var(--ch-3)'];

export const BossBattle = () => {
  const { state, navigate, recordBossAttemptResult, addToast } = useApp();
  const course = state.courses.find((c) => c.id === state.activeCourseId) ?? state.courses[0];
  const chapter = course.chapters.find((ch) => ch.id === state.activeChapterId) ?? course.chapters[0];
  const boss = chapter.boss;
  const isFinalBoss = chapter.order === 5;
  const chapterProgress = state.bossProgress[chapter.id] ?? {
    chapterId: chapter.id,
    defeated: false,
    attempts: 0,
    passedQuestionIds: [],
    wrongQuestionIds: [],
    bestAccuracy: 0,
  };

  const [battleSeed, setBattleSeed] = useState(0);
  const deck = useMemo(
    () =>
      buildBattleDeck(
        state.questions,
        chapter.id,
        chapterProgress.passedQuestionIds,
        chapterProgress.wrongQuestionIds,
        isFinalBoss,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapter.id, battleSeed, state.questions, isFinalBoss],
  );

  const [phase, setPhase] = useState('intro');
  const [heroHp, setHeroHp] = useState(state.hero.maxHp);
  const [bossHp, setBossHp] = useState(boss.maxHp);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [combo, setCombo] = useState(0);
  const [attackBoost, setAttackBoost] = useState(0);
  const [eliminatedOptions, setEliminatedOptions] = useState([]);
  const [usedItemIds, setUsedItemIds] = useState([]);
  const [passedIdsThisRun, setPassedIdsThisRun] = useState([]);
  const [wrongEntriesThisRun, setWrongEntriesThisRun] = useState([]);
  const [lastHpImpact, setLastHpImpact] = useState('');

  const [bossAnim, setBossAnim] = useState('idle');
  const [arenaShake, setArenaShake] = useState(false);
  const [arenaFlash, setArenaFlash] = useState('none');
  const [damagePopup, setDamagePopup] = useState(null);
  const [heroPopup, setHeroPopup] = useState(null);

  const timersRef = useRef([]);
  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };
  const scheduleTimer = (fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => () => clearAllTimers(), []);

  const resetBattle = (nextChapterId, startImmediately = false) => {
    clearAllTimers();
    const targetCh = nextChapterId ? course.chapters.find((c) => c.id === nextChapterId) ?? chapter : chapter;
    setHeroHp(state.hero.maxHp);
    setBossHp(targetCh.boss.maxHp);
    setQuestionIdx(0);
    setSelectedOption(null);
    setSubmitted(false);
    setCombo(0);
    setAttackBoost(0);
    setEliminatedOptions([]);
    setUsedItemIds([]);
    setPassedIdsThisRun([]);
    setWrongEntriesThisRun([]);
    setLastHpImpact('');
    setBossAnim('idle');
    setArenaShake(false);
    setArenaFlash('none');
    setDamagePopup(null);
    setHeroPopup(null);
    setPhase(startImmediately ? 'fighting' : 'intro');
    setBattleSeed((s) => s + 1);
  };

  const currentEntry = deck[questionIdx];
  const ownedItems = state.inventoryCatalog.filter((item) => state.hero.inventoryItemIds.includes(item.id));
  const isBossEnraged = bossHp > 0 && bossHp <= boss.maxHp * 0.5;
  const effectiveBossAtk = isBossEnraged ? Math.round(boss.attackPower * 1.25) : boss.attackPower;

  const triggerHitEffects = (dmgLabel) => {
    setBossAnim('hit');
    setArenaFlash('yellow');
    setDamagePopup({ key: Date.now(), label: dmgLabel });
    scheduleTimer(() => {
      setBossAnim('idle');
      setArenaFlash('none');
    }, 450);
    scheduleTimer(() => setDamagePopup(null), 860);
  };

  const triggerCounterEffects = (dmgToHero) => {
    setBossAnim('attack');
    setArenaShake(true);
    setArenaFlash('red');
    setHeroPopup({ key: Date.now(), label: `-${dmgToHero} HP`, tone: 'hurt' });
    scheduleTimer(() => {
      setBossAnim('idle');
      setArenaShake(false);
      setArenaFlash('none');
    }, 480);
    scheduleTimer(() => setHeroPopup(null), 900);
  };

  const handleUseItem = (itemId) => {
    if (phase !== 'fighting' || submitted || usedItemIds.includes(itemId)) return;
    const item = ownedItems.find((i) => i.id === itemId);
    if (!item) return;

    setUsedItemIds((prev) => [...prev, itemId]);

    if (item.effectType === 'heal') {
      setHeroHp((hp) => Math.min(state.hero.maxHp, hp + item.effectValue));
      setHeroPopup({ key: Date.now(), label: `+${item.effectValue} HP`, tone: 'heal' });
      scheduleTimer(() => setHeroPopup(null), 900);
      addToast({ type: 'success', title: `Dùng ${item.name}`, message: `Hồi phục +${item.effectValue} HP` });
    } else if (item.effectType === 'boost') {
      setAttackBoost((b) => b + item.effectValue);
      addToast({ type: 'warning', title: `Nạp ${item.name}`, message: `+${item.effectValue} sát thương đòn kế tiếp!` });
    } else if (item.effectType === 'hint' && currentEntry) {
      const wrongs = currentEntry.question.options.map((_, idx) => idx).filter((idx) => idx !== currentEntry.question.correctIndex);
      setEliminatedOptions(wrongs.slice(0, item.effectValue));
      addToast({ type: 'info', title: `Quét ${item.name}`, message: `Đã vô hiệu hóa ${item.effectValue} đáp án nhiễu` });
    }
  };

  const handleConfirm = (optionIdx) => {
    if (!currentEntry || submitted || phase !== 'fighting') return;
    setSelectedOption(optionIdx);
    setSubmitted(true);
    const q = currentEntry.question;

    if (optionIdx === q.correctIndex) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const comboBonus = nextCombo >= 2 ? 6 * (nextCombo - 1) : 0;
      const dmg = state.hero.attack + attackBoost + comboBonus;
      setAttackBoost(0);
      const nextBossHp = Math.max(0, bossHp - dmg);
      setBossHp(nextBossHp);
      setLastHpImpact(`Gây ${dmg} sát thương${nextCombo >= 2 ? ` (Combo ×${nextCombo})` : ''}`);
      triggerHitEffects(nextCombo >= 2 ? `CRIT -${dmg}!` : `-${dmg}`);

      const nextPassed = [...passedIdsThisRun, q.id];
      setPassedIdsThisRun(nextPassed);

      if (nextBossHp <= 0) {
        const total = nextPassed.length + wrongEntriesThisRun.length;
        const acc = total > 0 ? Math.round((nextPassed.length / total) * 100) : 100;
        recordBossAttemptResult({
          chapterId: chapter.id,
          defeated: true,
          passedIds: nextPassed,
          wrongEntries: wrongEntriesThisRun,
          accuracy: acc,
          xpEarned: isFinalBoss ? 180 : 130,
        });
      }
    } else {
      setCombo(0);
      const dmgToHero = Math.max(34, effectiveBossAtk);
      const nextHeroHp = Math.max(0, heroHp - dmgToHero);
      setHeroHp(nextHeroHp);
      setLastHpImpact(`Mất ${dmgToHero} HP${isBossEnraged ? ' (Boss Cuồng nộ +25%)' : ''}`);
      triggerCounterEffects(dmgToHero);

      const nextWrong = [...wrongEntriesThisRun, { questionId: q.id, selectedIndex: optionIdx }];
      setWrongEntriesThisRun(nextWrong);

      if (nextHeroHp <= 0) {
        const total = passedIdsThisRun.length + nextWrong.length;
        const acc = total > 0 ? Math.round((passedIdsThisRun.length / total) * 100) : 0;
        recordBossAttemptResult({
          chapterId: chapter.id,
          defeated: false,
          passedIds: passedIdsThisRun,
          wrongEntries: nextWrong,
          accuracy: acc,
          xpEarned: 25,
        });
      }
    }
  };

  const handleNextStep = () => {
    if (bossHp <= 0) {
      setPhase('victory');
      return;
    }
    if (heroHp <= 0) {
      setPhase('defeat');
      return;
    }
    if (questionIdx + 1 >= deck.length) {
      const total = passedIdsThisRun.length + wrongEntriesThisRun.length;
      const acc = total > 0 ? Math.round((passedIdsThisRun.length / total) * 100) : 0;
      const won = passedIdsThisRun.length >= Math.ceil(deck.length * 0.6);
      setPhase(won ? 'victory' : 'defeat');
      recordBossAttemptResult({
        chapterId: chapter.id,
        defeated: won,
        passedIds: passedIdsThisRun,
        wrongEntries: wrongEntriesThisRun,
        accuracy: acc,
        xpEarned: won ? 110 : 25,
      });
      return;
    }
    setQuestionIdx((i) => i + 1);
    setSelectedOption(null);
    setSubmitted(false);
    setEliminatedOptions([]);
  };

  const totalAnswered = passedIdsThisRun.length + wrongEntriesThisRun.length;
  const runAccuracy = totalAnswered > 0 ? Math.round((passedIdsThisRun.length / totalAnswered) * 100) : 0;
  const rankInfo =
    runAccuracy === 100 && heroHp >= state.hero.maxHp * 0.75
      ? { label: 'Hạng S // Hoàn hảo', tone: 'var(--yellow-fg)' }
      : runAccuracy >= 75
        ? { label: 'Hạng A // Anh hùng', tone: 'var(--blue-fg)' }
        : { label: 'Hạng B // Sinh tồn', tone: 'var(--green-fg)' };

  return (
    <div className="boss-page">
      <div className="boss-header">
        <div>
          <Eyebrow color={isFinalBoss ? 'var(--purple)' : 'var(--red-fg)'}>
            {isFinalBoss ? 'Final Mission // Cyber Citadel' : `Chapter ${chapter.order} Boss Arena`}
          </Eyebrow>
          <h1 className="display-font boss-title">
            Đối đầu {boss.name}
          </h1>
          <p className="boss-subtitle">
            {isFinalBoss
              ? 'Trùm cuối học phần Computer Networking — vượt qua để hoàn thành toàn bộ khóa học CN-101.'
              : `Kiến thức chuẩn xác là vũ khí duy nhất xuyên phá ${boss.title}.`}
          </p>
        </div>

        <div className="boss-chapter-select-wrap">
          <Select
            value={chapter.id}
            onChange={(e) => {
              navigate('boss-battle', { chapterId: e.target.value });
              resetBattle(e.target.value, false);
            }}
          >
            {course.chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Chương {ch.order}: {ch.boss.name} {state.bossProgress[ch.id]?.defeated ? '(Đã hạ)' : ''}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Asymmetric Boss Arena */}
      <div
        className={`boss-arena boss-arena-grid ${isFinalBoss ? 'boss-arena-final' : ''} ${arenaShake ? 'shake' : ''}`}
      >
        {/* Victory Confetti */}
        {phase === 'victory' && (
          <div className="boss-confetti-layer">
            {Array.from({ length: 42 }, (_, idx) => (
              <i
                key={idx}
                className="confetti-piece"
                style={{
                  left: `${(idx * 37) % 100}%`,
                  background: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                  animationDelay: `${(idx % 9) * 0.11}s`,
                  transform: `rotate(${idx * 23}deg)`,
                }}
              />
            ))}
          </div>
        )}

        {/* Left Boss Side (flash scoped to Boss Side so quiz & explanation text stays crystal clear!) */}
        <div
          className={`boss-side boss-side-panel ${isBossEnraged ? 'is-enraged' : ''}`}
        >
          {arenaFlash !== 'none' && <div className={`boss-flash-overlay arena-flash ${arenaFlash}`} />}

          <div className="boss-phase-tag-wrap">
            <span className="boss-phase-tag">
              {isBossEnraged
                ? '⚡ PHASE 2 ENRAGED (+25% ATK)'
                : isFinalBoss
                  ? 'FINAL BOSS // CYBER CITADEL'
                  : `Chapter ${chapter.order} Boss`}
            </span>
          </div>

          <div className="boss-portrait-stage">
            <div className={`boss-ring-outer ${isBossEnraged ? 'enrage-ring' : ''}`}>
              <div className="boss-ring-inner">
                <img
                  src={boss.avatar}
                  alt={boss.name}
                  className={`boss-portrait-img ${isFinalBoss ? 'boss-portrait-img-final' : ''} ${
                    phase === 'victory'
                      ? 'boss-portrait-defeated'
                      : bossAnim === 'hit'
                        ? 'boss-portrait-hit'
                        : bossAnim === 'attack'
                          ? 'boss-portrait-attack'
                          : ''
                  }`}
                />
              </div>
            </div>

            {damagePopup && (
              <span key={damagePopup.key} className="display-font boss-damage-popup damage-float">
                {damagePopup.label}
              </span>
            )}
          </div>

          <div className="boss-identity">
            <div>
              <h2 className="display-font boss-name">{boss.name}</h2>
              <p className="boss-trait">
                {boss.trait} · ATK {effectiveBossAtk}
              </p>
            </div>
            <BossHealthBar current={bossHp} max={boss.maxHp} />
          </div>
        </div>

        {/* Right Battle Panel */}
        <div className="boss-battle-panel">
          {/* Player Bar */}
          <div className="boss-player-bar">
            <div className="boss-hero-meta">
              <img src={state.hero.avatar} alt={state.hero.name} className="boss-hero-avatar hex-avatar" />
              <div>
                <div className="boss-hero-title-row">
                  <strong className="boss-hero-name">{state.hero.name}</strong>
                  {combo >= 2 && (
                    <span key={combo} className="combo-pop boss-combo-wrap">
                      <Badge tone="yellow" icon={<Flame className="boss-icon-xs" />}>
                        Combo ×{combo} (+{6 * (combo - 1)} ATK)
                      </Badge>
                    </span>
                  )}
                </div>
                <small className="boss-hero-stats">
                  ATK {state.hero.attack + attackBoost} · {phase === 'fighting' ? `Câu ${questionIdx + 1}/${deck.length}` : 'Sẵn sàng'}
                </small>
              </div>
            </div>

            <div className="boss-hero-hp-wrap">
              <HeroHealthBar current={heroHp} max={state.hero.maxHp} />
              {heroPopup && (
                <span
                  key={heroPopup.key}
                  className={`display-font boss-hero-popup damage-float ${
                    heroPopup.tone === 'heal' ? 'boss-hero-popup-heal' : 'boss-hero-popup-hurt'
                  }`}
                >
                  {heroPopup.label}
                </span>
              )}
            </div>
          </div>

          {/* Center Battle Content */}
          <div className="boss-center-content">
            {phase === 'intro' && (
              <div className="boss-intro">
                <Swords className="boss-intro-icon" />
                <h3 className="display-font boss-intro-heading">
                  {isFinalBoss ? 'Trận quyết chiến cuối cùng' : `Bạn đã sẵn sàng đối đầu ${boss.name}?`}
                </h3>
                <p className="boss-intro-desc">{boss.description}</p>

                {chapterProgress.attempts > 0 && (
                  <div className="boss-rematch-banner">
                    <strong>Chế độ Tái đấu (#{chapterProgress.attempts + 1}):</strong>{' '}
                    {chapterProgress.wrongQuestionIds.length > 0
                      ? `Giữ lại ${chapterProgress.wrongQuestionIds.length} câu từng sai để khắc phục; các câu đã vượt qua được thay bằng câu mới cùng mục tiêu kiến thức.`
                      : 'Các câu đã vượt qua được thay bằng bộ câu hỏi biến thể mới cùng mục tiêu kiến thức.'}
                  </div>
                )}

                <div className="boss-stats-grid">
                  <div className="boss-stat-card">
                    <strong className="display-font boss-stat-value">{deck.length}</strong>
                    <span className="boss-stat-label">Câu hỏi</span>
                  </div>
                  <div className="boss-stat-card">
                    <strong className="display-font boss-stat-value boss-stat-value-yellow">{state.hero.attack}</strong>
                    <span className="boss-stat-label">Sát thương</span>
                  </div>
                  <div className="boss-stat-card">
                    <strong className="display-font boss-stat-value boss-stat-value-green">{ownedItems.length}</strong>
                    <span className="boss-stat-label">Vật phẩm</span>
                  </div>
                </div>

                <Button size="lg" disabled={deck.length === 0} onClick={() => setPhase('fighting')}>
                  {deck.length === 0 ? 'Chưa có câu hỏi cho chương này' : 'Bắt đầu trận đấu →'}
                </Button>
              </div>
            )}

            {phase === 'fighting' && !currentEntry && (
              <div className="boss-empty-state">
                <p className="boss-empty-text">Chưa có câu hỏi nào trong ngân hàng đề cho chương này.</p>
                <Button variant="secondary" onClick={() => navigate('student-dashboard')}>Quay lại Dashboard</Button>
              </div>
            )}

            {phase === 'fighting' && currentEntry && (
              <div className="boss-fight-stack">
                <div className="boss-question-meta">
                  <div className="boss-objective-row">
                    <span className="boss-objective-label">Mục tiêu: {currentEntry.question.knowledgeObjective}</span>
                    {currentEntry.sourceTag === 'retained_wrong' && (
                      <Badge tone="red" icon={<AlertCircle className="boss-icon-xs" />}>Câu sai trước đó</Badge>
                    )}
                    {currentEntry.sourceTag === 'swapped_objective' && (
                      <Badge tone="green" icon={<Sparkles className="boss-icon-xs" />}>Câu mới cùng mục tiêu</Badge>
                    )}
                  </div>
                  <span className="mono boss-round-counter">
                    ROUND {String(questionIdx + 1).padStart(2, '0')} / {String(deck.length).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="boss-question-prompt">
                  {currentEntry.question.prompt}
                </h3>

                <div className="boss-items-row">
                  <span className="boss-items-label">
                    <Backpack className="boss-items-icon" /> Vật phẩm:
                  </span>
                  {ownedItems.map((item) => {
                    const used = usedItemIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={used || submitted}
                        onClick={() => handleUseItem(item.id)}
                        title={item.description}
                        className={`boss-item-btn ${used ? 'boss-item-btn-used' : ''}`}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>

                <div className="boss-options-grid">
                  {currentEntry.question.options.map((opt, idx) => {
                    const isEliminated = eliminatedOptions.includes(idx);
                    const isCorrect = idx === currentEntry.question.correctIndex;
                    const isChosen = selectedOption === idx;

                    let cardCls = '';
                    let badgeCls = '';
                    if (isEliminated) {
                      cardCls = 'boss-option-eliminated';
                    } else if (submitted) {
                      if (isCorrect) {
                        cardCls = 'boss-option-correct';
                        badgeCls = 'boss-option-badge-correct';
                      } else if (isChosen) {
                        cardCls = 'boss-option-wrong';
                        badgeCls = 'boss-option-badge-wrong';
                      } else {
                        cardCls = 'boss-option-dimmed';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={submitted || isEliminated}
                        onClick={() => handleConfirm(idx)}
                        className={`boss-option-btn ${!submitted && !isEliminated ? 'boss-option-interactive' : ''} ${cardCls}`}
                      >
                        <span className={`boss-option-badge mono ${badgeCls}`}>
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="boss-option-text">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div
                    className={`boss-feedback-box ${
                      selectedOption === currentEntry.question.correctIndex
                        ? 'boss-feedback-correct'
                        : 'boss-feedback-wrong'
                    }`}
                  >
                    <div className="boss-feedback-body">
                      <strong
                        className={`boss-feedback-title ${
                          selectedOption === currentEntry.question.correctIndex
                            ? 'boss-feedback-title-correct'
                            : 'boss-feedback-title-wrong'
                        }`}
                      >
                        {selectedOption === currentEntry.question.correctIndex
                          ? `Chính xác! ${lastHpImpact}`
                          : `Sai rồi! ${lastHpImpact} · Đã lưu vào Wrong Answers`}
                      </strong>
                      <p className="boss-feedback-explain">
                        <strong>Giải thích:</strong> {currentEntry.question.explanation}
                      </p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={handleNextStep} className="boss-next-btn">
                      {bossHp <= 0 || heroHp <= 0 || questionIdx + 1 >= deck.length ? 'Xem kết quả →' : 'Câu tiếp theo →'}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {(phase === 'victory' || phase === 'defeat') && (
              <div className="boss-result">
                <div
                  className="boss-result-emblem hex-avatar"
                  style={{
                    color: phase === 'victory' ? rankInfo.tone : 'var(--red-fg)',
                    borderColor: phase === 'victory' ? rankInfo.tone : 'var(--red-border)',
                    background: phase === 'victory' ? 'var(--yellow-soft)' : 'var(--red-soft)',
                  }}
                >
                  {phase === 'victory' ? <Trophy className="boss-result-icon" /> : <XCircle className="boss-result-icon" />}
                </div>

                {phase === 'victory' && (
                  <span
                    className="boss-rank-pill"
                    style={{ borderColor: rankInfo.tone, color: rankInfo.tone }}
                  >
                    {rankInfo.label}
                  </span>
                )}

                <h3 className="display-font boss-result-title">
                  {phase === 'victory'
                    ? isFinalBoss
                      ? 'Hoàn Tất Học Phần CN-101!'
                      : `${boss.name} Đã Bị Hạ!`
                    : 'HP Đã Về 0 — Tạm Dừng'}
                </h3>

                <p className="boss-result-desc">
                  {phase === 'victory'
                    ? isFinalBoss
                      ? 'Bạn đã đánh bại Trùm cuối Zero-Day Phantom và hoàn thành trọn vẹn lộ trình Computer Networking.'
                      : `Chương ${chapter.order} đã được giải cứu hoàn toàn bằng kiến thức mạng chuẩn xác.`
                    : 'Các câu trả lời sai đã được lưu vào Wrong Answers kèm giải thích để bạn luyện tập trước khi tái đấu.'}
                </p>

                <div className="boss-stats-grid">
                  <div className="boss-stat-card">
                    <strong className="display-font boss-result-stat-value boss-stat-value-green">{runAccuracy}%</strong>
                    <span className="boss-stat-label">Độ chính xác</span>
                  </div>
                  <div className="boss-stat-card">
                    <strong className="display-font boss-result-stat-value boss-stat-value-yellow">{heroHp}</strong>
                    <span className="boss-stat-label">HP còn lại</span>
                  </div>
                  <div className="boss-stat-card">
                    <strong className="display-font boss-result-stat-value boss-stat-value-red">{boss.maxHp - bossHp}</strong>
                    <span className="boss-stat-label">Sát thương</span>
                  </div>
                </div>

                <div className="boss-result-actions">
                  <Button variant="secondary" leftIcon={<BookOpen className="boss-icon-sm" />} onClick={() => navigate('notes')}>
                    Xem Wrong Answers
                  </Button>
                  <Button leftIcon={<RotateCcw className="boss-icon-sm" />} onClick={() => resetBattle(undefined, true)}>
                    {phase === 'victory' ? 'Đánh lại (Câu mới)' : 'Đánh Boss lại (Rematch)'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
