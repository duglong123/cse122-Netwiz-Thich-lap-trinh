import { CHAPTER_THEMES } from '../../../../constants/inspectorData.js';
import {
  extractLayerInspectData,
  getStepAt,
  stepBackward,
  stepForward,
} from '../../../../domain/packetFlow.js';

function initialOrderList(mission) {
  const items = mission?.orderItems ?? [];
  return items.length <= 1 ? [...items] : [...items].sort((a, b) => a.id.localeCompare(b.id)).reverse();
}

export function createLearningInterfaceLogic({ store, query = {}, navigateTo }) {
  const course0 =
    store.state.courses.find((c) => c.id === (query.courseId || store.state.activeCourseId)) ||
    store.state.courses[0];
  let selectedCourseId = course0?.id || '';
  const initialChapter =
    course0?.chapters.find((ch) => ch.id === (query.chapterId || store.state.activeChapterId)) ||
    course0?.chapters[0];
  let selectedChapterId = initialChapter?.id || '';

  const published0 = (initialChapter?.lessons || []).filter((l) => l.status === 'published');
  let selectedLessonId = '';
  if (query.lessonId) {
    selectedLessonId = String(query.lessonId);
  } else if (
    store.state.activeLessonId &&
    (store.state.activeLessonId === `mission:${selectedChapterId}` ||
      published0.some((l) => l.id === store.state.activeLessonId))
  ) {
    selectedLessonId = store.state.activeLessonId;
  } else {
    const firstIncomplete = published0.find((l) => !store.state.completedLessonIds.includes(l.id));
    selectedLessonId = (firstIncomplete || published0[0])?.id || `mission:${selectedChapterId}`;
  }

  store.setActiveSelection({
    courseId: selectedCourseId,
    chapterId: selectedChapterId,
    lessonId: selectedLessonId,
  });

  let focusReading = false;
  let notesSideOpen = false;
  let noteFormSeq = 0;

  let inspectorIndex = 0;
  let inspectorPlaying = false;

  // Interactive mission runner state for the active chapter.
  let missionSelectedLeftId = null;
  let matchSelections = {};
  let orderList = initialOrderList(initialChapter?.mission);
  let scenarioAnswers = {};
  let missionFeedback = null;
  let rewardModal = { isOpen: false, sessionKey: 0 };
  const listeners = new Set();

  function getContext() {
    const { state } = store;
    const course = state.courses.find((c) => c.id === selectedCourseId) || state.courses[0];
    const activeChapter = course?.chapters.find((ch) => ch.id === selectedChapterId) || course?.chapters[0];
    const publishedLessons = (activeChapter?.lessons || []).filter((l) => l.status === 'published');
    const isMissionMode = selectedLessonId === `mission:${activeChapter?.id}`;
    const activeLesson = isMissionMode
      ? null
      : publishedLessons.find((l) => l.id === selectedLessonId) || publishedLessons[0] || null;
    return { course, activeChapter, publishedLessons, isMissionMode, activeLesson };
  }

  function resetMissionStateForChapter(ch) {
    missionSelectedLeftId = null;
    matchSelections = {};
    orderList = initialOrderList(ch?.mission);
    scenarioAnswers = {};
    missionFeedback = null;
    rewardModal = { isOpen: false, sessionKey: rewardModal.sessionKey };
  }

  function getViewModel() {
    const { state } = store;
    const { course, activeChapter, publishedLessons, isMissionMode, activeLesson } = getContext();
    const theme = CHAPTER_THEMES[activeChapter?.id] ?? CHAPTER_THEMES['ch-1'];

    const chLessons = activeChapter?.lessons || [];
    const chapterTotal = chLessons.length + 2;
    const lessonsDone = chLessons.filter((l) => state.completedLessonIds.includes(l.id)).length;
    const missionDone = state.completedMissionIds.includes(activeChapter?.mission?.id);
    const bossDone = Boolean(state.bossProgress[activeChapter?.id]?.defeated);
    const chapterPct = chapterTotal
      ? Math.round(((lessonsDone + (missionDone ? 1 : 0) + (bossDone ? 1 : 0)) / chapterTotal) * 100)
      : 0;

    const currentLessonIdx = publishedLessons.findIndex((l) => l.id === activeLesson?.id);
    const hasPrev = isMissionMode ? publishedLessons.length > 0 : currentLessonIdx > 0;
    const nextLabel = isMissionMode
      ? 'Vào Boss Arena'
      : currentLessonIdx >= 0 && currentLessonIdx < publishedLessons.length - 1
        ? 'Bài học tiếp theo'
        : 'Vào nhiệm vụ chương';

    const toc = (course?.chapters || []).map((ch) => {
      const cTheme = CHAPTER_THEMES[ch.id] ?? CHAPTER_THEMES['ch-1'];
      const isCurrentCh = ch.id === activeChapter?.id;
      return {
        id: ch.id,
        number: cTheme.number,
        color: cTheme.color,
        title: ch.title,
        isCurrent: isCurrentCh,
        bossDefeated: Boolean(state.bossProgress[ch.id]?.defeated),
        firstLessonId: ch.lessons?.[0]?.id || '',
        missionTitle: ch.mission?.title || '',
        missionActive: isMissionMode && isCurrentCh,
        bossName: ch.boss?.name || '',
        lessons: (ch.lessons || [])
          .filter((l) => l.status === 'published')
          .map((les, idx) => ({
            id: les.id,
            code: `${ch.order}.${idx + 1}`,
            title: les.title,
            active: !isMissionMode && isCurrentCh && activeLesson?.id === les.id,
            done: state.completedLessonIds.includes(les.id),
            locked: les.moderation?.status === 'locked',
          })),
      };
    });

    const inspectorLayers = theme.layers || [];
    const safeInspIdx = inspectorLayers.length > 0 ? Math.min(inspectorIndex, inspectorLayers.length - 1) : 0;
    const activeLayer = getStepAt(inspectorLayers, safeInspIdx);

    const missions = (course?.chapters || []).map((ch) => {
      const reward = (state.inventoryCatalog || []).find((i) => i.id === ch.mission?.rewardItemId);
      return {
        id: ch.id,
        title: ch.mission?.title || `Nhiệm vụ Chương ${ch.order}`,
        description: ch.mission?.description || '',
        reward: reward?.name || '',
        completed: state.completedMissionIds.includes(ch.mission?.id),
        disabled: false,
      };
    });

    const activeMission = activeChapter?.mission || null;
    const activeRewardItem = activeMission
      ? (state.inventoryCatalog || []).find((i) => i.id === activeMission.rewardItemId) || null
      : null;
    const shuffledRights = [...(activeMission?.matchPairs || [])].sort((a, b) =>
      a.right.localeCompare(b.right),
    );

    const chapterNotes = (state.notes || []).filter(
      (n) => n.scope === 'chapter' && n.chapterId === activeChapter?.id,
    );

    return {
      course: course ? { id: course.id, code: course.code, title: course.title } : null,
      activeChapter: activeChapter
        ? {
            id: activeChapter.id,
            order: activeChapter.order,
            title: activeChapter.title,
          }
        : null,
      theme: {
        number: theme.number,
        alias: theme.alias,
        color: theme.color,
        rgb: theme.rgb,
      },
      chapterPct,
      focusReading,
      notesSideOpen,
      noteFormSeq,
      isMissionMode,
      activeLesson: activeLesson
        ? {
            id: activeLesson.id,
            title: activeLesson.title,
            summary: activeLesson.summary,
            content: activeLesson.content,
            keyTakeaways: activeLesson.keyTakeaways || [],
            completed: state.completedLessonIds.includes(activeLesson.id),
            locked: activeLesson.moderation?.status === 'locked',
            moderation: activeLesson.moderation,
          }
        : null,
      hasPrev,
      nextLabel,
      toc,
      chapterNotes,
      figureProps: activeChapter?.boss
        ? {
            src: activeChapter.boss.avatar,
            alt: `Minh họa ${activeChapter.boss.name}`,
            caption: `Mục tiêu Chương ${activeChapter.order}: ${activeChapter.boss.name} — ${activeChapter.boss.trait}`,
          }
        : null,
      inspectorProps: {
        title: theme.inspectorTitle,
        stations: inspectorLayers.map((layer, idx) => ({
          label: layer.shortTag,
          active: idx === safeInspIdx,
        })),
        layers: inspectorLayers.map((layer, idx) => ({
          id: layer.id,
          label: `${idx + 1}. ${layer.shortTag}`,
          active: idx === safeInspIdx,
        })),
        inspect: extractLayerInspectData(activeLayer, activeLayer?.id),
        isPlaying: inspectorPlaying,
        intervalMs: store.calmMode ? 2400 : 1500,
        atStart: safeInspIdx === 0,
        atEnd: safeInspIdx >= inspectorLayers.length - 1,
      },
      missionPanelProps: {
        missions,
      },
      missionRunner: activeMission
        ? {
            id: activeMission.id,
            type: activeMission.type,
            title: activeMission.title,
            description: activeMission.description,
            completed: missionDone,
            rewardName: activeRewardItem?.name || '',
            rewardDescription: activeRewardItem?.description || '',
            matchPairs: activeMission.matchPairs || [],
            shuffledRights,
            selectedLeftId: missionSelectedLeftId,
            matchSelections,
            orderList,
            scenarioItems: activeMission.scenarioItems || [],
            scenarioAnswers,
            feedback: missionFeedback,
            rewardModal,
          }
        : null,
    };
  }

  function notify() {
    const vm = getViewModel();
    listeners.forEach((fn) => fn(vm));
  }

  const unsubState = store.subscribeEvent('change:state', notify);
  const unsubDisplay = store.subscribeEvent('change:display', notify);

  function selectTarget(chapterId, lessonId) {
    const { course } = getContext();
    const ch = course?.chapters.find((c) => c.id === chapterId);
    if (!ch) return;
    const chapterChanged = ch.id !== selectedChapterId;
    selectedChapterId = ch.id;
    selectedLessonId = lessonId || ch.lessons?.[0]?.id || `mission:${ch.id}`;
    if (chapterChanged) {
      inspectorIndex = 0;
      inspectorPlaying = false;
      resetMissionStateForChapter(ch);
    }
    store.setActiveSelection({
      courseId: course.id,
      chapterId: ch.id,
      lessonId: selectedLessonId,
    });
    notify();
  }

  return {
    getViewModel,
    subscribe(fn) {
      listeners.add(fn);
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      selectChapter(chapterId) {
        const { course } = getContext();
        const ch = course?.chapters.find((c) => c.id === chapterId);
        if (!ch) return;
        const firstPub = (ch.lessons || []).find((l) => l.status === 'published');
        selectTarget(ch.id, firstPub?.id || `mission:${ch.id}`);
      },
      selectLesson(chapterId, lessonId) {
        selectTarget(chapterId, lessonId);
      },
      selectMission(chapterId) {
        selectTarget(chapterId, `mission:${chapterId}`);
      },
      openBoss(chapterId) {
        const id = chapterId || selectedChapterId;
        store.setActiveSelection({ chapterId: id });
        navigateTo('boss-battle', { chapterId: id });
      },
      toggleFocusReading() {
        focusReading = !focusReading;
        notify();
      },
      toggleNotesSide() {
        notesSideOpen = !notesSideOpen;
        notify();
      },
      goPrev() {
        const { activeChapter, publishedLessons, isMissionMode, activeLesson } = getContext();
        if (!activeChapter) return;
        if (isMissionMode && publishedLessons.length > 0) {
          selectTarget(activeChapter.id, publishedLessons[publishedLessons.length - 1].id);
          return;
        }
        const idx = publishedLessons.findIndex((l) => l.id === activeLesson?.id);
        if (idx > 0) {
          selectTarget(activeChapter.id, publishedLessons[idx - 1].id);
        }
      },
      goNext() {
        const { activeChapter, publishedLessons, isMissionMode, activeLesson } = getContext();
        if (!activeChapter) return;
        if (isMissionMode) {
          store.setActiveSelection({ chapterId: activeChapter.id });
          navigateTo('boss-battle', { chapterId: activeChapter.id });
          return;
        }
        const idx = publishedLessons.findIndex((l) => l.id === activeLesson?.id);
        if (idx >= 0 && idx < publishedLessons.length - 1) {
          selectTarget(activeChapter.id, publishedLessons[idx + 1].id);
        } else {
          selectTarget(activeChapter.id, `mission:${activeChapter.id}`);
        }
      },
      toggleCompleteActiveLesson() {
        const { activeLesson } = getContext();
        if (!activeLesson) return;
        const already = store.state.completedLessonIds.includes(activeLesson.id);
        store.toggleLessonComplete(activeLesson.id);
        if (!already) {
          store.addToast({ type: 'success', title: 'Hoàn thành bài học (+25 XP)' });
        }
      },
      createQuickNote({ title, content } = {}) {
        const { course, activeChapter } = getContext();
        const t = String(title ?? '').trim();
        const c = String(content ?? '').trim();
        if (!t || !c || !course || !activeChapter) return false;
        store.createNote({
          scope: 'chapter',
          courseId: course.id,
          chapterId: activeChapter.id,
          title: t,
          content: c,
          tags: [`Chương ${activeChapter.order}`],
          visibility: 'private',
        });
        noteFormSeq += 1;
        notify();
        return true;
      },
      updateQuickNote(noteId, content) {
        store.updateNote(noteId, { content: String(content ?? '') });
      },
      inspectorPrev() {
        const layers = (CHAPTER_THEMES[selectedChapterId] ?? CHAPTER_THEMES['ch-1']).layers || [];
        inspectorPlaying = false;
        inspectorIndex = stepBackward(layers, inspectorIndex);
        notify();
      },
      inspectorNext() {
        const layers = (CHAPTER_THEMES[selectedChapterId] ?? CHAPTER_THEMES['ch-1']).layers || [];
        inspectorPlaying = false;
        inspectorIndex = stepForward(layers, inspectorIndex);
        notify();
      },
      inspectorTogglePlay() {
        const layers = (CHAPTER_THEMES[selectedChapterId] ?? CHAPTER_THEMES['ch-1']).layers || [];
        if (layers.length <= 1) return;
        if (!inspectorPlaying && inspectorIndex >= layers.length - 1) inspectorIndex = 0;
        inspectorPlaying = !inspectorPlaying;
        notify();
      },
      inspectorTick() {
        const layers = (CHAPTER_THEMES[selectedChapterId] ?? CHAPTER_THEMES['ch-1']).layers || [];
        if (!inspectorPlaying || layers.length <= 1) return;
        if (inspectorIndex >= layers.length - 1) {
          inspectorPlaying = false;
        } else {
          inspectorIndex = stepForward(layers, inspectorIndex);
        }
        notify();
      },
      inspectorSelectLayer(layerId) {
        const layers = (CHAPTER_THEMES[selectedChapterId] ?? CHAPTER_THEMES['ch-1']).layers || [];
        const idx = layers.findIndex((l) => l.id === layerId);
        if (idx < 0) return;
        inspectorPlaying = false;
        inspectorIndex = idx;
        notify();
      },
      selectMatchLeft(leftId) {
        missionSelectedLeftId = leftId;
        notify();
      },
      pickMatchRight(rightText) {
        if (!missionSelectedLeftId) return;
        matchSelections = { ...matchSelections, [missionSelectedLeftId]: rightText };
        missionSelectedLeftId = null;
        notify();
      },
      moveOrderItem(idx, delta) {
        const target = idx + delta;
        if (target < 0 || target >= orderList.length) return;
        const next = [...orderList];
        const [moved] = next.splice(idx, 1);
        next.splice(target, 0, moved);
        orderList = next;
        notify();
      },
      pickScenarioOption(scenarioId, option) {
        scenarioAnswers = { ...scenarioAnswers, [scenarioId]: option };
        notify();
      },
      resetMission() {
        const { activeChapter } = getContext();
        resetMissionStateForChapter(activeChapter);
        notify();
      },
      verifyMission() {
        const { activeChapter } = getContext();
        const mission = activeChapter?.mission;
        if (!mission) return false;

        if (mission.type === 'match') {
          const pairs = mission.matchPairs || [];
          if (Object.keys(matchSelections).length < pairs.length) {
            missionFeedback = { ok: false, text: 'Hãy ghép đủ tất cả các cặp trước khi kiểm tra.' };
            notify();
            return false;
          }
          if (!pairs.every((p) => matchSelections[p.id] === p.right)) {
            missionFeedback = { ok: false, text: 'Có cặp ghép chưa chính xác. Hãy kiểm tra lại.' };
            notify();
            return false;
          }
        } else if (mission.type === 'order') {
          if (!orderList.every((item, idx) => item.correctPosition === idx + 1)) {
            missionFeedback = { ok: false, text: 'Thứ tự các tầng/bước chưa chính xác.' };
            notify();
            return false;
          }
        } else if (mission.type === 'scenario') {
          const scenarios = mission.scenarioItems || [];
          if (Object.keys(scenarioAnswers).length < scenarios.length) {
            missionFeedback = { ok: false, text: 'Vui lòng chọn đáp án cho tất cả tình huống.' };
            notify();
            return false;
          }
          const wrong = scenarios.find((sc) => scenarioAnswers[sc.id] !== sc.correctOption);
          if (wrong) {
            missionFeedback = { ok: false, text: `Chưa đúng. Gợi ý: ${wrong.explanation}` };
            notify();
            return false;
          }
        }

        missionFeedback = {
          ok: true,
          text: 'Hoàn tất nhiệm vụ! Vật phẩm đã được chuyển vào Inventory.',
        };
        store.completeMission(mission.id, mission.rewardItemId, mission.title);
        const reward = (store.state.inventoryCatalog || []).find(
          (i) => i.id === mission.rewardItemId,
        );
        rewardModal = { isOpen: true, sessionKey: rewardModal.sessionKey + 1 };
        store.addToast({
          type: 'success',
          title: 'Nhiệm vụ hoàn thành!',
          message: reward?.name,
        });
        notify();
        return true;
      },
      closeRewardModal() {
        rewardModal = { ...rewardModal, isOpen: false };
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
