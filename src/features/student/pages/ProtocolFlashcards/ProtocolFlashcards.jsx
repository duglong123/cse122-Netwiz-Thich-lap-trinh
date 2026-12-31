import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowLeftRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from '../../../../components/ui/Panel/Panel';
import { ProgressBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import { Tabs } from '../../../../components/ui/Tabs/Tabs';
import { PROTOCOL_DECK } from '../../../../constants/protocolDeck';
import { useApp } from '../../../../store/AppContext';
import './ProtocolFlashcards.layout.css';

const FLASHCARDS_STORAGE_KEY = 'netwiz_student_flashcards_v1';

const LAYER_FILTERS = [
  { id: 'all', label: 'Tất cả tầng' },
  { id: 'L7', label: 'Application (L7)' },
  { id: 'L4', label: 'Transport (L4)' },
  { id: 'L2L3', label: 'Network / L2-L3' },
  { id: 'L5L6', label: 'Session / TLS' },
];

const MASTERY_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'review', label: 'Cần ôn' },
  { id: 'known', label: 'Đã thuộc' },
];

function loadMastery() {
  try {
    const raw = localStorage.getItem(FLASHCARDS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function matchesLayerFilter(card, layerFilter) {
  if (layerFilter === 'all') return true;
  if (layerFilter === 'L7') return card.layer.includes('Application');
  if (layerFilter === 'L4') return card.layer.includes('Transport');
  if (layerFilter === 'L2L3') {
    return card.layer.includes('Network') || card.layer.includes('Data Link');
  }
  if (layerFilter === 'L5L6') {
    return card.layer.includes('Session') || card.layer.includes('Presentation');
  }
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

export const ProtocolFlashcards = () => {
  const { addToast } = useApp();

  const [activeTab, setActiveTab] = useState('flashcards');
  const [focusMode, setFocusMode] = useState(false);

  const [mastery, setMastery] = useState(() => loadMastery());
  const [layerFilter, setLayerFilter] = useState('all');
  const [masteryFilter, setMasteryFilter] = useState('all');
  const [direction, setDirection] = useState('proto-to-port'); // 'proto-to-port' | 'port-to-proto'
  const [deckOrder, setDeckOrder] = useState(() => PROTOCOL_DECK.map((c) => c.id));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Micro-quiz state
  const [quizQuestions, setQuizQuestions] = useState(() => buildQuizQuestions(PROTOCOL_DECK, 6));
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(mastery));
    } catch {
      // ignore storage errors
    }
  }, [mastery]);

  const cardById = useMemo(() => {
    const map = new Map();
    PROTOCOL_DECK.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const filteredCards = useMemo(() => {
    return deckOrder
      .map((id) => cardById.get(id))
      .filter(Boolean)
      .filter((card) => matchesLayerFilter(card, layerFilter))
      .filter((card) => {
        const status = mastery[card.id] || 'unseen';
        if (masteryFilter === 'known') return status === 'known';
        if (masteryFilter === 'review') return status !== 'known';
        return true;
      });
  }, [deckOrder, cardById, layerFilter, masteryFilter, mastery]);

  const safeIndex =
    filteredCards.length > 0 ? Math.min(currentIndex, filteredCards.length - 1) : 0;
  const activeCard = filteredCards[safeIndex] || null;

  const knownCount = useMemo(
    () => PROTOCOL_DECK.filter((c) => mastery[c.id] === 'known').length,
    [mastery],
  );

  const handleGoPrev = useCallback(() => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  }, [filteredCards.length]);

  const handleGoNext = useCallback(() => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  }, [filteredCards.length]);

  const handleMarkCard = useCallback(
    (status) => {
      if (!activeCard) return;
      setMastery((prev) => ({ ...prev, [activeCard.id]: status }));
      setIsFlipped(false);
      if (filteredCards.length > 1) {
        setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
      }
    },
    [activeCard, filteredCards.length],
  );

  const handleShuffle = () => {
    const next = [...deckOrder];
    for (let i = next.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setDeckOrder(next);
    setCurrentIndex(0);
    setIsFlipped(false);
    addToast({ type: 'info', title: 'Đã xáo trộn bộ thẻ' });
  };

  const handleResetProgress = () => {
    setMastery({});
    setCurrentIndex(0);
    setIsFlipped(false);
    addToast({ type: 'info', title: 'Đã đặt lại tiến độ ghi nhớ' });
  };

  // Keyboard shortcuts for Active Recall tab (ignoring inputs)
  useEffect(() => {
    if (activeTab !== 'flashcards') return undefined;

    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleGoPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleGoNext();
      } else if (e.key === '1') {
        e.preventDefault();
        handleMarkCard('review');
      } else if (e.key === '2') {
        e.preventDefault();
        handleMarkCard('known');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, handleGoPrev, handleGoNext, handleMarkCard]);

  // Micro-quiz handlers
  const currentQuizQ = quizQuestions[quizIndex];
  const selectedQuizOption = currentQuizQ ? quizAnswers[currentQuizQ.id] : undefined;

  const handleSelectQuizOption = (option) => {
    if (!currentQuizQ || selectedQuizOption !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [currentQuizQ.id]: option }));
  };

  const handleQuizNext = () => {
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex((prev) => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const handleStartNewQuiz = (sourceCards = PROTOCOL_DECK) => {
    setQuizQuestions(buildQuizQuestions(sourceCards, 6));
    setQuizIndex(0);
    setQuizAnswers({});
    setQuizFinished(false);
  };

  const missedCards = useMemo(
    () =>
      quizQuestions
        .filter((q) => quizAnswers[q.id] !== q.correctAnswer)
        .map((q) => q.card),
    [quizQuestions, quizAnswers],
  );

  const quizScore = quizQuestions.length - missedCards.length;

  const tabs = [
    {
      id: 'flashcards',
      label: 'Lật thẻ (Active Recall)',
      icon: <Layers size={16} />,
      badge: `${knownCount}/${PROTOCOL_DECK.length}`,
    },
    {
      id: 'quiz',
      label: 'Đố nhanh (Quick Quiz)',
      icon: <HelpCircle size={16} />,
    },
  ];

  const activeMasteryStatus = activeCard ? mastery[activeCard.id] || 'unseen' : 'unseen';

  return (
    <div className="spf-page">
      <header className="spf-header">
        <div className="spf-header-copy">
          <Eyebrow color="var(--teal)">Ghi nhớ chủ động · 18 giao thức cốt lõi</Eyebrow>
          <h1 className="spf-title">Thẻ ghi nhớ Giao thức &amp; Cổng mạng</h1>
          <p className="spf-subtitle">
            Luyện tập phản xạ nhận diện cổng Well-Known Port, tầng OSI và cơ chế hoạt động theo
            nhịp độ chậm rãi, không đồng hồ đếm ngược.
          </p>
        </div>

        <div className="spf-header-right">
          <div className="spf-progress-wrap">
            <ProgressBar
              value={knownCount}
              max={PROTOCOL_DECK.length}
              label={`Đã thuộc ${knownCount}/${PROTOCOL_DECK.length} thẻ`}
              color="var(--green)"
              size="sm"
            />
          </div>
          <Button
            variant={focusMode ? 'secondary' : 'outline'}
            size="sm"
            leftIcon={focusMode ? <EyeOff size={16} /> : <Eye size={16} />}
            onClick={() => setFocusMode((prev) => !prev)}
          >
            {focusMode ? 'Thoát chế độ Tập trung' : 'Chế độ Tập trung'}
          </Button>
        </div>
      </header>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'flashcards' ? (
        <>
          {!focusMode && (
            <div className="spf-filters-bar">
              <div className="spf-filters-row">
                <div className="spf-pill-group" role="group" aria-label="Lọc theo tầng OSI">
                  {LAYER_FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`spf-pill ${layerFilter === f.id ? 'spf-pill--active' : ''}`}
                      onClick={() => {
                        setLayerFilter(f.id);
                        setCurrentIndex(0);
                        setIsFlipped(false);
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="spf-pill-group" role="group" aria-label="Lọc theo trạng thái">
                  {MASTERY_FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`spf-pill ${masteryFilter === f.id ? 'spf-pill--active' : ''}`}
                      onClick={() => {
                        setMasteryFilter(f.id);
                        setCurrentIndex(0);
                        setIsFlipped(false);
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="spf-filters-row">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<ArrowLeftRight size={15} />}
                  onClick={() => {
                    setDirection((prev) =>
                      prev === 'proto-to-port' ? 'port-to-proto' : 'proto-to-port',
                    );
                    setIsFlipped(false);
                  }}
                >
                  Chiều học:{' '}
                  {direction === 'proto-to-port' ? 'Giao thức → Cổng' : 'Cổng → Giao thức'}
                </Button>

                <div className="spf-pill-group">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Shuffle size={15} />}
                    onClick={handleShuffle}
                  >
                    Xáo trộn
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<RotateCcw size={15} />}
                    onClick={handleResetProgress}
                  >
                    Đặt lại tiến độ
                  </Button>
                </div>
              </div>
            </div>
          )}

          {!activeCard ? (
            <EmptyState
              icon={<Layers size={24} />}
              title="Không có thẻ phù hợp"
              description="Không tìm thấy thẻ nào trong bộ lọc hiện tại. Hãy đổi bộ lọc để tiếp tục."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setLayerFilter('all');
                    setMasteryFilter('all');
                  }}
                >
                  Xem tất cả 18 thẻ
                </Button>
              }
            />
          ) : (
            <div className="spf-stage">
              <div className="spf-card-shell">
                <button
                  type="button"
                  className="spf-card"
                  onClick={() => setIsFlipped((prev) => !prev)}
                  aria-label="Lật thẻ ghi nhớ"
                >
                  <div className="spf-card-top">
                    <div className="spf-card-badges">
                      <Badge tone="blue">{activeCard.layer}</Badge>
                      {activeMasteryStatus === 'known' && <Badge tone="green">Đã thuộc</Badge>}
                      {activeMasteryStatus === 'review' && <Badge tone="yellow">Cần ôn lại</Badge>}
                    </div>
                    <span className="spf-card-index">
                      Thẻ {safeIndex + 1} / {filteredCards.length}
                    </span>
                  </div>

                  {!isFlipped ? (
                    <div className="spf-card-front-body">
                      <Eyebrow color="var(--muted)">
                        {direction === 'proto-to-port' ? 'Giao thức' : 'Cổng & Giao vận'}
                      </Eyebrow>
                      <h2 className="spf-card-hero">
                        {direction === 'proto-to-port'
                          ? activeCard.protocol
                          : `Port ${activeCard.port}`}
                      </h2>
                      <p className="spf-card-prompt">
                        {direction === 'proto-to-port'
                          ? `Hãy nhớ lại số cổng mặc định, giao thức tầng Transport (${activeCard.transport}) và công dụng chính của ${activeCard.protocol}.`
                          : `Giao thức nào dùng cổng ${activeCard.port} (${activeCard.transport}) ở tầng ${activeCard.layer}?`}
                      </p>
                    </div>
                  ) : (
                    <div className="spf-card-back-body">
                      <div className="spf-back-headline">
                        <span className="spf-back-protocol">{activeCard.protocol}</span>
                        <span className="spf-back-port">
                          Port {activeCard.port} · {activeCard.transport}
                        </span>
                      </div>

                      <p className="spf-back-desc">{activeCard.shortDesc}</p>
                      <p className="spf-back-detail">{activeCard.howItWorks}</p>

                      <div className="spf-back-callouts">
                        <div className="spf-callout">
                          <span className="spf-callout-label">Ví dụ thực tế</span>
                          <p className="spf-callout-text">{activeCard.example}</p>
                        </div>
                        <div className="spf-callout">
                          <span className="spf-callout-label">Mẹo ghi nhớ / Thi cử</span>
                          <p className="spf-callout-text">{activeCard.examTip}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="spf-card-footer-hint">
                    {isFlipped
                      ? 'Đánh dấu mức độ ghi nhớ bên dưới hoặc nhấn Space để úp lại'
                      : 'Nhấp vào thẻ hoặc nhấn Space để xem đáp án'}
                  </div>
                </button>
              </div>

              <div className="spf-action-bar">
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<ArrowLeft size={16} />}
                  onClick={handleGoPrev}
                >
                  Trước
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleMarkCard('review')}
                >
                  Cần ôn lại (1)
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsFlipped((prev) => !prev)}
                >
                  Lật thẻ (Space)
                </Button>

                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleMarkCard('known')}
                >
                  Đã thuộc (2)
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  rightIcon={<ArrowRight size={16} />}
                  onClick={handleGoNext}
                >
                  Tiếp
                </Button>
              </div>

              {!focusMode && (
                <div className="spf-shortcuts" aria-label="Phím tắt điều hướng">
                  <span>
                    <span className="spf-kbd">Space</span> Lật thẻ
                  </span>
                  <span>
                    <span className="spf-kbd">←</span> / <span className="spf-kbd">→</span> Chuyển
                    thẻ
                  </span>
                  <span>
                    <span className="spf-kbd">1</span> Cần ôn lại
                  </span>
                  <span>
                    <span className="spf-kbd">2</span> Đã thuộc
                  </span>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="spf-quiz-shell">
          {quizFinished ? (
            <Panel accent="var(--yellow)" className="spf-quiz-card">
              <PanelHeader>
                <div className="row-between">
                  <PanelTitle>Tổng kết Đố nhanh</PanelTitle>
                  <Badge tone={quizScore >= 5 ? 'green' : 'yellow'}>
                    {quizScore}/{quizQuestions.length} câu đúng
                  </Badge>
                </div>
              </PanelHeader>
              <PanelContent className="section-stack">
                <p className="spf-quiz-question">
                  {missedCards.length === 0
                    ? 'Tuyệt vời! Bạn đã trả lời chính xác toàn bộ các giao thức trong lượt này.'
                    : `Bạn còn ${missedCards.length} giao thức cần xem lại. Có thể ôn riêng các thẻ chưa đúng hoặc làm lượt mới.`}
                </p>

                <div className="spf-quiz-summary-list">
                  {quizQuestions.map((q) => {
                    const isRight = quizAnswers[q.id] === q.correctAnswer;
                    return (
                      <div key={q.id} className="spf-quiz-summary-row">
                        <div>
                          <strong>{q.card.protocol}</strong>{' '}
                          <span style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                            (Port {q.card.port} · {q.card.transport})
                          </span>
                        </div>
                        {isRight ? (
                          <Badge tone="green">Đúng</Badge>
                        ) : (
                          <Badge tone="red">Đáp án: {q.correctAnswer}</Badge>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="cluster">
                  {missedCards.length > 0 && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleStartNewQuiz(missedCards)}
                    >
                      Ôn lại {missedCards.length} câu sai
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<RotateCcw size={15} />}
                    onClick={() => handleStartNewQuiz(PROTOCOL_DECK)}
                  >
                    Làm lượt mới (6 câu)
                  </Button>
                </div>
              </PanelContent>
            </Panel>
          ) : (
            currentQuizQ && (
              <Panel accent="var(--blue)" className="spf-quiz-card">
                <PanelHeader>
                  <div className="row-between">
                    <Eyebrow color="var(--blue-fg)">
                      Câu {quizIndex + 1} / {quizQuestions.length}
                    </Eyebrow>
                    <Badge tone="muted">{currentQuizQ.card.layer}</Badge>
                  </div>
                  <PanelTitle>Kiểm tra nhanh giao thức</PanelTitle>
                </PanelHeader>
                <PanelContent className="section-stack">
                  <p className="spf-quiz-question">{currentQuizQ.prompt}</p>

                  <div className="spf-quiz-options">
                    {currentQuizQ.options.map((opt) => {
                      const isAnswered = selectedQuizOption !== undefined;
                      const isSelected = selectedQuizOption === opt;
                      const isCorrect = opt === currentQuizQ.correctAnswer;

                      let extraClass = '';
                      if (isAnswered) {
                        if (isCorrect) extraClass = 'spf-quiz-option--correct';
                        else if (isSelected) extraClass = 'spf-quiz-option--wrong';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelectQuizOption(opt)}
                          className={`spf-quiz-option ${extraClass}`}
                        >
                          <span className="mono">{opt}</span>
                          {isAnswered && isCorrect && <CheckCircle2 size={18} />}
                          {isAnswered && isSelected && !isCorrect && <XCircle size={18} />}
                        </button>
                      );
                    })}
                  </div>

                  {selectedQuizOption !== undefined && (
                    <div className="spf-quiz-explain" aria-live="polite">
                      <Eyebrow
                        color={
                          selectedQuizOption === currentQuizQ.correctAnswer
                            ? 'var(--green-fg)'
                            : 'var(--red-fg)'
                        }
                      >
                        {selectedQuizOption === currentQuizQ.correctAnswer
                          ? 'Chính xác'
                          : `Chưa đúng — Đáp án là ${currentQuizQ.correctAnswer}`}
                      </Eyebrow>
                      <p className="spf-quiz-explain-text">
                        <strong>{currentQuizQ.card.protocol}</strong> (Port{' '}
                        {currentQuizQ.card.port}, {currentQuizQ.card.transport}):{' '}
                        {currentQuizQ.card.shortDesc} {currentQuizQ.card.examTip}
                      </p>

                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          variant="primary"
                          size="sm"
                          rightIcon={<ArrowRight size={16} />}
                          onClick={handleQuizNext}
                        >
                          {quizIndex < quizQuestions.length - 1 ? 'Câu tiếp theo' : 'Xem tổng kết'}
                        </Button>
                      </div>
                    </div>
                  )}
                </PanelContent>
              </Panel>
            )
          )}
        </div>
      )}
    </div>
  );
};
