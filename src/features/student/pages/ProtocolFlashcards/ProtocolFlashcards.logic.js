import { PROTOCOL_DECK } from '../../../../constants/protocolDeck.js';

const FLASHCARDS_STORAGE_KEY = 'netwiz_student_flashcards_v1';

export const LAYER_FILTERS = [
  { id: 'all', label: 'Tất cả tầng' },
  { id: 'L7', label: 'Application (L7)' },
  { id: 'L4', label: 'Transport (L4)' },
  { id: 'L2L3', label: 'Network / L2-L3' },
  { id: 'L5L6', label: 'Session / TLS' },
];

export const MASTERY_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'review', label: 'Cần ôn' },
  { id: 'known', label: 'Đã thuộc' },
];

function loadMastery() {
  try {
    const raw = globalThis.localStorage?.getItem(FLASHCARDS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveMastery(mastery) {
  try {
    globalThis.localStorage?.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(mastery));
  } catch {
    /* ignore storage errors */
  }
}

function matchesLayerFilter(card, layerFilter) {
  if (layerFilter === 'all') return true;
  if (layerFilter === 'L7') return card.layer.includes('Application');
  if (layerFilter === 'L4') return card.layer.includes('Transport');
  if (layerFilter === 'L2L3') return card.layer.includes('Network') || card.layer.includes('Data Link');
  if (layerFilter === 'L5L6') return card.layer.includes('Session') || card.layer.includes('Presentation');
  return true;
}

function buildQuizQuestions(sourceCards, count = 6) {
  const pool = [...sourceCards];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const selected = pool.slice(0, Math.min(count, pool.length));

  return selected.map((card, idx) => {
    const askPort = idx % 2 === 0 && card.port !== 'N/A';
    const distractors = PROTOCOL_DECK.filter((c) => c.id !== card.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    if (askPort) {
      const options = [card.port, ...distractors.map((d) => d.port)]
        .filter((v, i, arr) => arr.indexOf(v) === i)
        .slice(0, 4);
      while (options.length < 4) {
        options.push(`${100 + options.length * 11}`);
      }
      options.sort(() => Math.random() - 0.5);
      return {
        id: card.id,
        card,
        prompt: `Giao thức ${card.protocol} (${card.layer}) sử dụng cổng mặc định nào?`,
        options,
        correctAnswer: card.port,
      };
    }

    const options = [card.protocol, ...distractors.map((d) => d.protocol)].sort(
      () => Math.random() - 0.5,
    );
    return {
      id: card.id,
      card,
      prompt: `Giao thức nào sau đây phù hợp với mô tả: "${card.shortDesc}"`,
      options,
      correctAnswer: card.protocol,
    };
  });
}

export function createProtocolFlashcardsLogic({ store }) {
  const cardById = new Map(PROTOCOL_DECK.map((c) => [c.id, c]));

  let activeTab = 'flashcards';
  let focusMode = false;
  let mastery = loadMastery();
  let layerFilter = 'all';
  let masteryFilter = 'all';
  let direction = 'proto-to-port';
  let deckOrder = PROTOCOL_DECK.map((c) => c.id);
  let currentIndex = 0;

  let quizQuestions = buildQuizQuestions(PROTOCOL_DECK, 6);
  let quizIndex = 0;
  let quizAnswers = {};
  let quizFinished = false;
  let streak = 0;
  let bestStreak = 0;
  const listeners = new Set();

  function getFilteredCards() {
    return deckOrder
      .map((id) => cardById.get(id))
      .filter(Boolean)
      .filter((card) => matchesLayerFilter(card, layerFilter))
      .filter((card) => {
        const st = mastery[card.id] || 'unseen';
        if (masteryFilter === 'known') return st === 'known';
        if (masteryFilter === 'review') return st !== 'known';
        return true;
      });
  }

  function getViewModel() {
    const filteredCards = getFilteredCards();
    const safeIndex = filteredCards.length > 0 ? Math.min(currentIndex, filteredCards.length - 1) : 0;
    const activeCard = filteredCards[safeIndex] || null;
    const knownCount = PROTOCOL_DECK.filter((c) => mastery[c.id] === 'known').length;
    const progressPct = Math.round((knownCount / PROTOCOL_DECK.length) * 100);

    const missedCards = quizQuestions
      .filter((q) => quizAnswers[q.id] !== q.correctAnswer)
      .map((q) => q.card);
    const currentQuizQ = quizQuestions[quizIndex] || null;
    const selectedQuizOption = currentQuizQ ? quizAnswers[currentQuizQ.id] : undefined;

    return {
      activeTab,
      focusMode,
      layerFilter,
      masteryFilter,
      layerFilters: LAYER_FILTERS,
      masteryFilters: MASTERY_FILTERS,
      direction,
      knownCount,
      totalDeck: PROTOCOL_DECK.length,
      progressPct,
      tabs: [
        { id: 'flashcards', label: `Lật thẻ (${knownCount}/${PROTOCOL_DECK.length})` },
        { id: 'quiz', label: 'Đố nhanh (Quick Quiz)' },
      ],
      filteredCount: filteredCards.length,
      currentIndex: safeIndex,
      activeCard,
      activeMasteryStatus: activeCard ? mastery[activeCard.id] || 'unseen' : 'unseen',
      quiz: {
        questions: quizQuestions,
        index: quizIndex,
        current: currentQuizQ,
        selectedOption: selectedQuizOption,
        answers: quizAnswers,
        finished: quizFinished,
        missedCount: missedCards.length,
        score: quizQuestions.length - missedCards.length,
        streak,
        bestStreak,
      },
    };
  }

  function notify() {
    const vm = getViewModel();
    listeners.forEach((fn) => fn(vm));
  }

  return {
    getViewModel,
    subscribe(fn) {
      listeners.add(fn);
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      setTab(tab) {
        activeTab = tab === 'quiz' ? 'quiz' : 'flashcards';
        notify();
      },
      toggleFocusMode() {
        focusMode = !focusMode;
        notify();
      },
      setLayerFilter(val) {
        layerFilter = val;
        currentIndex = 0;
        notify();
      },
      setMasteryFilter(val) {
        masteryFilter = val;
        currentIndex = 0;
        notify();
      },
      resetFilters() {
        layerFilter = 'all';
        masteryFilter = 'all';
        currentIndex = 0;
        notify();
      },
      toggleDirection() {
        direction = direction === 'proto-to-port' ? 'port-to-proto' : 'proto-to-port';
        notify();
      },
      prevCard() {
        const list = getFilteredCards();
        if (list.length === 0) return;
        currentIndex = (currentIndex - 1 + list.length) % list.length;
        notify();
      },
      nextCard() {
        const list = getFilteredCards();
        if (list.length === 0) return;
        currentIndex = (currentIndex + 1) % list.length;
        notify();
      },
      markCard(status) {
        const list = getFilteredCards();
        const safeIdx = list.length > 0 ? Math.min(currentIndex, list.length - 1) : 0;
        const card = list[safeIdx];
        if (!card) return;
        mastery = { ...mastery, [card.id]: status };
        saveMastery(mastery);
        if (list.length > 1) {
          currentIndex = (safeIdx + 1) % list.length;
        }
        notify();
      },
      shuffleDeck() {
        const next = [...deckOrder];
        for (let i = next.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [next[i], next[j]] = [next[j], next[i]];
        }
        deckOrder = next;
        currentIndex = 0;
        store.addToast({ type: 'info', title: 'Đã xáo trộn bộ thẻ' });
        notify();
      },
      resetProgress() {
        mastery = {};
        saveMastery(mastery);
        currentIndex = 0;
        store.addToast({ type: 'info', title: 'Đã đặt lại tiến độ ghi nhớ' });
        notify();
      },
      selectQuizOption(option) {
        const q = quizQuestions[quizIndex];
        if (!q || quizAnswers[q.id] !== undefined) return;
        quizAnswers = { ...quizAnswers, [q.id]: option };
        if (option === q.correctAnswer) {
          streak += 1;
          bestStreak = Math.max(bestStreak, streak);
        } else {
          streak = 0;
        }
        notify();
      },
      nextQuizQuestion() {
        if (quizIndex < quizQuestions.length - 1) {
          quizIndex += 1;
        } else {
          quizFinished = true;
        }
        notify();
      },
      startNewQuiz(onlyMissed = false) {
        const source = onlyMissed
          ? quizQuestions.filter((q) => quizAnswers[q.id] !== q.correctAnswer).map((q) => q.card)
          : PROTOCOL_DECK;
        quizQuestions = buildQuizQuestions(source.length > 0 ? source : PROTOCOL_DECK, 6);
        quizIndex = 0;
        quizAnswers = {};
        quizFinished = false;
        streak = 0;
        notify();
      },
    },
    destroy() {
      listeners.clear();
    },
  };
}
