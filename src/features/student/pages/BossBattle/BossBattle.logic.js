export function buildBattleDeck(allQuestions, chapterId, passedIds, wrongIds, isFinalBoss, questionCount) {
  const chapterQuestions = (allQuestions || []).filter(
    (q) => q.chapterId === chapterId && (q.status == null || q.status === 'active'),
  );
  const configured = Number.isSafeInteger(questionCount) && questionCount > 0;
  const targetSize = Math.min(configured ? questionCount : isFinalBoss ? 6 : 5, chapterQuestions.length);
  const deck = [];
  const usedIds = new Set();

  for (const wId of wrongIds || []) {
    const found = chapterQuestions.find((q) => q.id === wId);
    if (found && !usedIds.has(found.id)) {
      deck.push({ question: found, sourceTag: 'retained_wrong' });
      usedIds.add(found.id);
    }
  }

  for (const pId of passedIds || []) {
    const oldQ = chapterQuestions.find((q) => q.id === pId);
    if (!oldQ) continue;
    const freshSameObjective = chapterQuestions.find(
      (q) =>
        q.knowledgeObjective === oldQ.knowledgeObjective &&
        q.id !== oldQ.id &&
        !usedIds.has(q.id) &&
        !(passedIds || []).includes(q.id),
    );
    if (freshSameObjective) {
      deck.push({ question: freshSameObjective, sourceTag: 'swapped_objective' });
      usedIds.add(freshSameObjective.id);
    }
  }

  for (const q of chapterQuestions) {
    if (deck.length >= targetSize) break;
    if (!usedIds.has(q.id) && !(passedIds || []).includes(q.id)) {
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

  return configured ? deck.slice(0, targetSize) : deck;
}

export function createBossBattleLogic({ store, query = {}, navigateTo }) {
  const course0 =
    store.state.courses.find((c) => c.id === store.state.activeCourseId) || store.state.courses[0];
  const initialChapter =
    course0?.chapters.find((ch) => ch.id === (query.chapterId || store.state.activeChapterId)) ||
    course0?.chapters[0];

  let chapterId = initialChapter?.id || '';
  if (chapterId) {
    store.setActiveSelection({ chapterId });
  }

  let deck = [];
  let phase = 'intro';
  let heroHp = store.state.hero?.maxHp ?? 100;
  let bossHp = initialChapter?.boss?.maxHp ?? 100;
  let questionIdx = 0;
  let selectedOption = null;
  let submitted = false;
  let combo = 0;
  let attackBoost = 0;
  let eliminatedOptions = [];
  let usedItemIds = [];
  let passedIdsThisRun = [];
  let wrongEntriesThisRun = [];
  let lastHpImpact = '';
  let effectSeq = 0;
  let effectEvent = null;
  const listeners = new Set();

  function getContext() {
    const { state } = store;
    const course = state.courses.find((c) => c.id === state.activeCourseId) || state.courses[0];
    const chapter = course?.chapters.find((ch) => ch.id === chapterId) || course?.chapters[0];
    const boss = chapter?.boss;
    const isFinalBoss = chapter?.order === 5;
    const progress = state.bossProgress[chapter?.id] ?? {
      chapterId: chapter?.id,
      defeated: false,
      attempts: 0,
      passedQuestionIds: [],
      wrongQuestionIds: [],
      bestAccuracy: 0,
    };
    return { state, course, chapter, boss, isFinalBoss, progress };
  }

  function rebuildDeck() {
    const { state, chapter, boss, isFinalBoss, progress } = getContext();
    deck = buildBattleDeck(
      state.questions,
      chapter?.id,
      progress.passedQuestionIds,
      progress.wrongQuestionIds,
      isFinalBoss,
      boss?.questionCount,
    );
  }

  function resetBattle(nextChapterId, startImmediately = false) {
    if (nextChapterId) {
      chapterId = nextChapterId;
      store.setActiveSelection({ chapterId: nextChapterId });
    }
    const { state, boss } = getContext();
    rebuildDeck();
    heroHp = state.hero?.maxHp ?? 100;
    bossHp = boss?.maxHp ?? 100;
    questionIdx = 0;
    selectedOption = null;
    submitted = false;
    combo = 0;
    attackBoost = 0;
    eliminatedOptions = [];
    usedItemIds = [];
    passedIdsThisRun = [];
    wrongEntriesThisRun = [];
    lastHpImpact = '';
    effectEvent = null;
    phase = startImmediately ? 'fighting' : 'intro';
  }

  rebuildDeck();

  function emitEffect(kind, label) {
    effectSeq += 1;
    effectEvent = { id: effectSeq, kind, label };
  }

  function getViewModel() {
    const { state, course, chapter, boss, isFinalBoss, progress } = getContext();
    if (!course || !chapter || !boss) {
      return { empty: true, calmMode: Boolean(store.calmMode) };
    }

    const heroMaxHp = Math.max(1, state.hero?.maxHp ?? 100);
    const bossMaxHp = Math.max(1, boss.maxHp ?? 100);
    const isBossEnraged = bossHp > 0 && bossHp <= bossMaxHp * 0.5;
    const effectiveBossAtk = isBossEnraged
      ? Math.round(boss.attackPower * 1.25)
      : boss.attackPower;
    const ownedItems = (state.inventoryCatalog || []).filter((item) =>
      (state.hero?.inventoryItemIds || []).includes(item.id),
    );
    const totalAnswered = passedIdsThisRun.length + wrongEntriesThisRun.length;
    const runAccuracy =
      totalAnswered > 0 ? Math.round((passedIdsThisRun.length / totalAnswered) * 100) : 0;

    const rankInfo =
      runAccuracy === 100 && heroHp >= heroMaxHp * 0.75
        ? { label: 'Hạng S // Hoàn hảo', tone: 'var(--yellow-fg)' }
        : runAccuracy >= 75
          ? { label: 'Hạng A // Anh hùng', tone: 'var(--blue-fg)' }
          : { label: 'Hạng B // Sinh tồn', tone: 'var(--green-fg)' };

    return {
      empty: false,
      calmMode: Boolean(store.calmMode),
      phase,
      chapterId: chapter.id,
      chapterOrder: chapter.order,
      isFinalBoss,
      chapters: course.chapters.map((ch) => ({
        id: ch.id,
        label: `Chương ${ch.order}: ${ch.boss.name}${state.bossProgress[ch.id]?.defeated ? ' (Đã hạ)' : ''}`,
      })),
      boss: {
        name: boss.name,
        title: boss.title,
        avatar: boss.avatar,
        trait: boss.trait,
        description: boss.description,
        hp: bossHp,
        maxHp: bossMaxHp,
        hpPct: Math.min(100, Math.round((Math.max(0, bossHp) / bossMaxHp) * 100)),
        effectiveAtk: effectiveBossAtk,
        isEnraged: isBossEnraged,
      },
      hero: {
        name: state.hero?.name || 'Aegis-01',
        avatar: state.hero?.avatar || 'images/hero-sentinel.jpg',
        hp: heroHp,
        maxHp: heroMaxHp,
        hpPct: Math.min(100, Math.round((Math.max(0, heroHp) / heroMaxHp) * 100)),
        attack: state.hero?.attack ?? 30,
        effectiveAttack: (state.hero?.attack ?? 30) + attackBoost,
      },
      progress,
      deckLength: deck.length,
      questionIdx,
      currentEntry: deck[questionIdx] || null,
      selectedOption,
      submitted,
      combo,
      eliminatedOptions,
      ownedItems: ownedItems.map((item) => ({
        ...item,
        used: usedItemIds.includes(item.id),
      })),
      lastHpImpact,
      runAccuracy,
      damageDealt: Math.max(0, bossMaxHp - bossHp),
      rankInfo,
      effectEvent,
    };
  }

  function notify() {
    const vm = getViewModel();
    listeners.forEach((fn) => fn(vm));
  }

  const unsubState = store.subscribeEvent('change:state', notify);
  const unsubDisplay = store.subscribeEvent('change:display', notify);

  return {
    getViewModel,
    subscribe(fn) {
      listeners.add(fn);
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      selectChapter(nextChapterId) {
        resetBattle(nextChapterId, false);
        notify();
      },
      startBattle() {
        if (deck.length === 0) return;
        phase = 'fighting';
        notify();
      },
      rematch() {
        resetBattle(undefined, true);
        notify();
      },
      goNotes() {
        navigateTo('notes');
      },
      goDashboard() {
        navigateTo('student-dashboard');
      },
      useItem(itemId) {
        if (phase !== 'fighting' || submitted || usedItemIds.includes(itemId)) return false;
        const { state } = getContext();
        const item = (state.inventoryCatalog || []).find(
          (i) => i.id === itemId && (state.hero?.inventoryItemIds || []).includes(i.id),
        );
        if (!item) return false;
        usedItemIds = [...usedItemIds, itemId];

        if (item.effectType === 'heal') {
          heroHp = Math.min(state.hero?.maxHp ?? 100, heroHp + item.effectValue);
          emitEffect('heal', `+${item.effectValue} HP`);
          store.addToast({
            type: 'success',
            title: `Dùng ${item.name}`,
            message: `Hồi phục +${item.effectValue} HP`,
          });
        } else if (item.effectType === 'boost') {
          attackBoost += item.effectValue;
          store.addToast({
            type: 'warning',
            title: `Nạp ${item.name}`,
            message: `+${item.effectValue} sát thương đòn kế tiếp!`,
          });
        } else if (item.effectType === 'hint' && deck[questionIdx]) {
          const wrongs = deck[questionIdx].question.options
            .map((_, idx) => idx)
            .filter((idx) => idx !== deck[questionIdx].question.correctIndex);
          eliminatedOptions = wrongs.slice(0, item.effectValue);
          store.addToast({
            type: 'info',
            title: `Quét ${item.name}`,
            message: `Đã vô hiệu hóa ${item.effectValue} đáp án nhiễu`,
          });
        }
        notify();
        return true;
      },
      submitAnswer(optionIdx) {
        const entry = deck[questionIdx];
        if (!entry || submitted || phase !== 'fighting' || eliminatedOptions.includes(optionIdx)) {
          return false;
        }
        const { state, chapter, boss, isFinalBoss } = getContext();
        const isBossEnraged = bossHp > 0 && bossHp <= (boss?.maxHp ?? 100) * 0.5;
        const effectiveBossAtk = isBossEnraged
          ? Math.round(boss.attackPower * 1.25)
          : boss.attackPower;

        selectedOption = optionIdx;
        submitted = true;
        const q = entry.question;

        if (optionIdx === q.correctIndex) {
          combo += 1;
          const comboBonus = combo >= 2 ? 6 * (combo - 1) : 0;
          const dmg = (state.hero?.attack ?? 30) + attackBoost + comboBonus;
          attackBoost = 0;
          bossHp = Math.max(0, bossHp - dmg);
          lastHpImpact = `Gây ${dmg} sát thương${combo >= 2 ? ` (Combo ×${combo})` : ''}`;
          emitEffect('hit', combo >= 2 ? `CRIT -${dmg}!` : `-${dmg}`);
          passedIdsThisRun = [...passedIdsThisRun, q.id];

          if (bossHp <= 0) {
            const total = passedIdsThisRun.length + wrongEntriesThisRun.length;
            const acc = total > 0 ? Math.round((passedIdsThisRun.length / total) * 100) : 100;
            store.recordBossAttemptResult({
              chapterId: chapter.id,
              defeated: true,
              passedIds: passedIdsThisRun,
              wrongEntries: wrongEntriesThisRun,
              accuracy: acc,
              xpEarned: isFinalBoss ? 180 : 130,
            });
          }
        } else {
          combo = 0;
          const dmgToHero = Math.max(34, effectiveBossAtk);
          heroHp = Math.max(0, heroHp - dmgToHero);
          lastHpImpact = `Mất ${dmgToHero} HP${isBossEnraged ? ' (Boss Cuồng nộ +25%)' : ''}`;
          emitEffect('hurt', `-${dmgToHero} HP`);
          wrongEntriesThisRun = [...wrongEntriesThisRun, { questionId: q.id, selectedIndex: optionIdx }];

          if (heroHp <= 0) {
            const total = passedIdsThisRun.length + wrongEntriesThisRun.length;
            const acc = total > 0 ? Math.round((passedIdsThisRun.length / total) * 100) : 0;
            store.recordBossAttemptResult({
              chapterId: chapter.id,
              defeated: false,
              passedIds: passedIdsThisRun,
              wrongEntries: wrongEntriesThisRun,
              accuracy: acc,
              xpEarned: 25,
            });
          }
        }
        notify();
        return optionIdx === q.correctIndex;
      },
      nextStep() {
        const { chapter } = getContext();
        if (bossHp <= 0) {
          phase = 'victory';
          notify();
          return;
        }
        if (heroHp <= 0) {
          phase = 'defeat';
          notify();
          return;
        }
        if (questionIdx + 1 >= deck.length) {
          const total = passedIdsThisRun.length + wrongEntriesThisRun.length;
          const acc = total > 0 ? Math.round((passedIdsThisRun.length / total) * 100) : 0;
          const won = passedIdsThisRun.length >= Math.ceil(deck.length * 0.6);
          phase = won ? 'victory' : 'defeat';
          store.recordBossAttemptResult({
            chapterId: chapter.id,
            defeated: won,
            passedIds: passedIdsThisRun,
            wrongEntries: wrongEntriesThisRun,
            accuracy: acc,
            xpEarned: won ? 110 : 25,
          });
          notify();
          return;
        }
        questionIdx += 1;
        selectedOption = null;
        submitted = false;
        eliminatedOptions = [];
        notify();
      },
    },
    destroy() {
      unsubState();
      unsubDisplay();
      listeners.clear();
    },
  };
}
