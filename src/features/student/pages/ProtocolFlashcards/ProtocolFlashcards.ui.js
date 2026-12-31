import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';
import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';

export function mountProtocolFlashcardsUI(rootEl, actions) {
  let isCardFlipped = false;
  let lastCardKey = '';
  let lastTab = 'flashcards';

  const tabsHost = h('div');
  const tabsWidget = createTabs(tabsHost, { items: [], activeId: 'flashcards' }, {
    onTabSelect: (id) => actions.setTab(id),
  });

  const progressSlot = h('div', { className: 'spf-progress-wrap' });
  const focusBtn = h('button', {
    type: 'button',
    className: 'nw-btn nw-btn-outline nw-btn-sm',
    onClick: actions.toggleFocusMode,
  });
  const bodySlot = h('div');

  let activeCardEl = null;

  function renderCardContent(vm) {
    if (!activeCardEl || !vm.activeCard) return;
    const card = vm.activeCard;
    activeCardEl.classList.toggle('is-flipped', isCardFlipped);
    activeCardEl.setAttribute('aria-pressed', String(isCardFlipped));

    clearAndMount(activeCardEl, [
      h('div', { className: 'spf-card-top' }, [
        h('div', { className: 'spf-card-badges' }, [
          h('span', { className: 'nw-badge nw-badge-blue' }, card.layer),
          vm.activeMasteryStatus === 'known'
            ? h('span', { className: 'nw-badge nw-badge-green' }, 'Đã thuộc')
            : null,
          vm.activeMasteryStatus === 'review'
            ? h('span', { className: 'nw-badge nw-badge-yellow' }, 'Cần ôn lại')
            : null,
        ]),
        h('span', { className: 'spf-card-index' }, `Thẻ ${vm.currentIndex + 1} / ${vm.filteredCount}`),
      ]),
      isCardFlipped
        ? h('div', { className: 'spf-card-back-body' }, [
            h('div', { className: 'spf-back-headline' }, [
              h('span', { className: 'spf-back-protocol' }, card.protocol),
              h('span', { className: 'spf-back-port' }, `Port ${card.port} · ${card.transport}`),
            ]),
            h('p', { className: 'spf-back-desc' }, card.shortDesc),
            h('p', { className: 'spf-back-detail' }, card.howItWorks),
            h('div', { className: 'spf-back-callouts' }, [
              h('div', { className: 'spf-callout' }, [
                h('span', { className: 'spf-callout-label' }, 'Ví dụ thực tế'),
                h('p', { className: 'spf-callout-text' }, card.example),
              ]),
              h('div', { className: 'spf-callout' }, [
                h('span', { className: 'spf-callout-label' }, 'Mẹo ghi nhớ / Thi cử'),
                h('p', { className: 'spf-callout-text' }, card.examTip),
              ]),
            ]),
          ])
        : h('div', { className: 'spf-card-front-body' }, [
            h(
              'span',
              { className: 'eyebrow', style: { color: 'var(--muted)' } },
              vm.direction === 'proto-to-port' ? 'Giao thức' : 'Cổng & Giao vận',
            ),
            h(
              'h2',
              { className: 'spf-card-hero' },
              vm.direction === 'proto-to-port' ? card.protocol : `Port ${card.port}`,
            ),
            h(
              'p',
              { className: 'spf-card-prompt' },
              vm.direction === 'proto-to-port'
                ? `Hãy nhớ lại số cổng mặc định, giao thức tầng Transport (${card.transport}) và công dụng chính của ${card.protocol}.`
                : `Giao thức nào dùng cổng ${card.port} (${card.transport}) ở tầng ${card.layer}?`,
            ),
          ]),
      h(
        'div',
        { className: 'spf-card-footer-hint' },
        isCardFlipped
          ? 'Đánh dấu mức độ ghi nhớ bên dưới hoặc nhấn Space để úp lại'
          : 'Nhấp vào thẻ hoặc nhấn Space để xem đáp án',
      ),
    ]);
  }

  let latestVm = null;

  function flipCard() {
    if (!latestVm || !latestVm.activeCard || latestVm.activeTab !== 'flashcards') return;
    isCardFlipped = !isCardFlipped;
    renderCardContent(latestVm);
  }

  function onKeyDown(e) {
    if (lastTab !== 'flashcards') return;
    const tag = e.target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      flipCard();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      actions.prevCard();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      actions.nextCard();
    } else if (e.key === '1') {
      e.preventDefault();
      actions.markCard('review');
    } else if (e.key === '2') {
      e.preventDefault();
      actions.markCard('known');
    }
  }

  window.addEventListener('keydown', onKeyDown);

  clearAndMount(
    rootEl,
    h('div', { className: 'spf-page' }, [
      h('header', { className: 'spf-header' }, [
        h('div', { className: 'spf-header-copy' }, [
          h('span', { className: 'eyebrow', style: { color: 'var(--teal)' } }, 'Ghi nhớ chủ động · 18 giao thức cốt lõi'),
          h('h1', { className: 'display-font spf-title' }, 'Thẻ ghi nhớ Giao thức & Cổng mạng'),
          h(
            'p',
            { className: 'spf-subtitle' },
            'Luyện tập phản xạ nhận diện cổng Well-Known Port, tầng OSI và cơ chế hoạt động theo nhịp độ chậm rãi, không đồng hồ đếm ngược.',
          ),
        ]),
        h('div', { className: 'spf-header-right' }, [progressSlot, focusBtn]),
      ]),
      tabsHost,
      bodySlot,
    ]),
  );

  function update(vm) {
    latestVm = vm;
    lastTab = vm.activeTab;

    const cardKey = `${vm.activeCard?.id || ''}:${vm.direction}:${vm.layerFilter}:${vm.masteryFilter}:${vm.currentIndex}`;
    if (cardKey !== lastCardKey) {
      isCardFlipped = false;
      lastCardKey = cardKey;
    }

    tabsWidget.update({ items: vm.tabs, activeId: vm.activeTab });

    clearAndMount(
      progressSlot,
      h('div', { className: 'nw-progress' }, [
        h('div', { className: 'nw-progress-label-row' }, [
          h('span', {}, `Đã thuộc ${vm.knownCount}/${vm.totalDeck} thẻ`),
          h('span', { className: 'nw-progress-label-value' }, `${vm.progressPct}%`),
        ]),
        h('div', { className: 'nw-progress-track nw-progress-track-sm' }, [
          h('div', {
            className: 'nw-progress-fill nw-hero-hp',
            style: { '--progress-pct': `${vm.progressPct}%` },
          }),
        ]),
      ]),
    );

    focusBtn.className = `nw-btn nw-btn-${vm.focusMode ? 'secondary' : 'outline'} nw-btn-sm`;
    focusBtn.replaceChildren(
      createIcon(vm.focusMode ? 'EyeOff' : 'Eye', { size: 16 }),
      vm.focusMode ? 'Thoát chế độ Tập trung' : 'Chế độ Tập trung',
    );

    if (vm.activeTab === 'flashcards') {
      const filtersBar = !vm.focusMode
        ? h('div', { className: 'spf-filters-bar' }, [
            h('div', { className: 'spf-filters-row' }, [
              h(
                'div',
                { className: 'spf-pill-group', role: 'group', 'aria-label': 'Lọc theo tầng OSI' },
                vm.layerFilters.map((f) =>
                  h(
                    'button',
                    {
                      type: 'button',
                      className: `spf-pill ${vm.layerFilter === f.id ? 'spf-pill--active' : ''}`,
                      onClick: () => actions.setLayerFilter(f.id),
                    },
                    f.label,
                  ),
                ),
              ),
              h(
                'div',
                { className: 'spf-pill-group', role: 'group', 'aria-label': 'Lọc theo trạng thái' },
                vm.masteryFilters.map((f) =>
                  h(
                    'button',
                    {
                      type: 'button',
                      className: `spf-pill ${vm.masteryFilter === f.id ? 'spf-pill--active' : ''}`,
                      onClick: () => actions.setMasteryFilter(f.id),
                    },
                    f.label,
                  ),
                ),
              ),
            ]),
            h('div', { className: 'spf-filters-row' }, [
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-outline nw-btn-sm',
                  onClick: actions.toggleDirection,
                },
                [
                  createIcon('ArrowLeftRight', { size: 15 }),
                  `Chiều học: ${vm.direction === 'proto-to-port' ? 'Giao thức → Cổng' : 'Cổng → Giao thức'}`,
                ],
              ),
              h('div', { className: 'spf-pill-group' }, [
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-ghost nw-btn-sm',
                    onClick: actions.shuffleDeck,
                  },
                  [createIcon('Shuffle', { size: 15 }), 'Xáo trộn'],
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-ghost nw-btn-sm',
                    onClick: actions.resetProgress,
                  },
                  [createIcon('RotateCcw', { size: 15 }), 'Đặt lại tiến độ'],
                ),
              ]),
            ]),
          ])
        : null;

      if (!vm.activeCard) {
        activeCardEl = null;
        clearAndMount(bodySlot, [
          filtersBar,
          renderFeedbackState({
            status: 'empty',
            title: 'Không có thẻ phù hợp',
            message: 'Không tìm thấy thẻ nào trong bộ lọc hiện tại. Hãy đổi bộ lọc để tiếp tục.',
            actionLabel: `Xem tất cả ${vm.totalDeck} thẻ`,
            onAction: actions.resetFilters,
          }),
        ]);
        return;
      }

      activeCardEl = h('button', {
        type: 'button',
        className: 'spf-card',
        'aria-label': 'Lật thẻ ghi nhớ',
        onClick: flipCard,
      });
      renderCardContent(vm);

      clearAndMount(bodySlot, [
        filtersBar,
        h('div', { className: 'spf-stage' }, [
          h('div', { className: 'spf-card-shell' }, activeCardEl),
          h('div', { className: 'spf-action-bar' }, [
            h(
              'button',
              { type: 'button', className: 'nw-btn nw-btn-ghost nw-btn-sm', onClick: actions.prevCard },
              [createIcon('ArrowLeft', { size: 16 }), 'Trước'],
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-outline nw-btn-sm',
                onClick: () => actions.markCard('review'),
              },
              'Cần ôn lại (1)',
            ),
            h(
              'button',
              { type: 'button', className: 'nw-btn nw-btn-secondary nw-btn-sm', onClick: flipCard },
              'Lật thẻ (Space)',
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-success nw-btn-sm',
                onClick: () => actions.markCard('known'),
              },
              'Đã thuộc (2)',
            ),
            h(
              'button',
              { type: 'button', className: 'nw-btn nw-btn-ghost nw-btn-sm', onClick: actions.nextCard },
              ['Tiếp', createIcon('ArrowRight', { size: 16 })],
            ),
          ]),
          !vm.focusMode
            ? h('div', { className: 'spf-shortcuts', 'aria-label': 'Phím tắt điều hướng' }, [
                h('span', {}, [h('span', { className: 'spf-kbd' }, 'Space'), ' Lật thẻ']),
                h('span', {}, [
                  h('span', { className: 'spf-kbd' }, '←'),
                  ' / ',
                  h('span', { className: 'spf-kbd' }, '→'),
                  ' Chuyển thẻ',
                ]),
                h('span', {}, [h('span', { className: 'spf-kbd' }, '1'), ' Cần ôn lại']),
                h('span', {}, [h('span', { className: 'spf-kbd' }, '2'), ' Đã thuộc']),
              ])
            : null,
        ]),
      ]);
      return;
    }

    activeCardEl = null;
    const { quiz } = vm;
    if (quiz.finished) {
      clearAndMount(
        bodySlot,
        h('div', { className: 'spf-quiz-shell' }, [
          h('div', { className: 'nw-panel spf-quiz-card', style: { 'border-color': 'var(--yellow)' } }, [
            h('div', { className: 'nw-panel-header' }, [
              h('div', { className: 'row-between' }, [
                h('h2', { className: 'nw-panel-title' }, 'Tổng kết Đố nhanh'),
                h('div', { className: 'cluster' }, [
                  h(
                    'span',
                    { className: `nw-badge nw-badge-${quiz.score >= 5 ? 'green' : 'yellow'}` },
                    `${quiz.score}/${quiz.questions.length} câu đúng`,
                  ),
                  h('span', { className: 'nw-badge nw-badge-blue' }, `Streak cao nhất: ${quiz.bestStreak}`),
                ]),
              ]),
            ]),
            h('div', { className: 'nw-panel-content section-stack' }, [
              h(
                'p',
                { className: 'spf-quiz-question' },
                quiz.missedCount === 0
                  ? 'Tuyệt vời! Bạn đã trả lời chính xác toàn bộ các giao thức trong lượt này.'
                  : `Bạn còn ${quiz.missedCount} giao thức cần xem lại. Có thể ôn riêng các thẻ chưa đúng hoặc làm lượt mới.`,
              ),
              h(
                'div',
                { className: 'spf-quiz-summary-list' },
                quiz.questions.map((q) => {
                  const isRight = quiz.answers[q.id] === q.correctAnswer;
                  return h('div', { className: 'spf-quiz-summary-row' }, [
                    h('div', {}, [
                      h('strong', {}, q.card.protocol),
                      h(
                        'span',
                        { style: { color: 'var(--muted)', 'font-size': '0.875rem' } },
                        ` (Port ${q.card.port} · ${q.card.transport})`,
                      ),
                    ]),
                    isRight
                      ? h('span', { className: 'nw-badge nw-badge-green' }, 'Đúng')
                      : h('span', { className: 'nw-badge nw-badge-red' }, `Đáp án: ${q.correctAnswer}`),
                  ]);
                }),
              ),
              h('div', { className: 'cluster' }, [
                quiz.missedCount > 0
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'nw-btn nw-btn-primary nw-btn-sm',
                        onClick: () => actions.startNewQuiz(true),
                      },
                      `Ôn lại ${quiz.missedCount} câu sai`,
                    )
                  : null,
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-outline nw-btn-sm',
                    onClick: () => actions.startNewQuiz(false),
                  },
                  [createIcon('RotateCcw', { size: 15 }), 'Làm lượt mới (6 câu)'],
                ),
              ]),
            ]),
          ]),
        ]),
      );
      return;
    }

    const q = quiz.current;
    if (!q) return;
    const isAnswered = quiz.selectedOption !== undefined;
    clearAndMount(
      bodySlot,
      h('div', { className: 'spf-quiz-shell' }, [
        h('div', { className: 'nw-panel spf-quiz-card', style: { 'border-color': 'var(--blue)' } }, [
          h('div', { className: 'nw-panel-header' }, [
            h('div', { className: 'row-between' }, [
              h(
                'span',
                { className: 'eyebrow', style: { color: 'var(--blue-fg)' } },
                `Câu ${quiz.index + 1} / ${quiz.questions.length}`,
              ),
              h('div', { className: 'cluster' }, [
                quiz.streak >= 2
                  ? h('span', { className: 'nw-badge nw-badge-yellow' }, `Chuỗi đúng ×${quiz.streak}`)
                  : null,
                h('span', { className: 'nw-badge nw-badge-muted' }, q.card.layer),
              ]),
            ]),
            h('h2', { className: 'nw-panel-title' }, 'Kiểm tra nhanh giao thức'),
          ]),
          h('div', { className: 'nw-panel-content section-stack' }, [
            h('p', { className: 'spf-quiz-question' }, q.prompt),
            h(
              'div',
              { className: 'spf-quiz-options' },
              q.options.map((opt) => {
                const isSelected = quiz.selectedOption === opt;
                const isCorrect = opt === q.correctAnswer;
                let extra = '';
                if (isAnswered) {
                  if (isCorrect) extra = 'spf-quiz-option--correct';
                  else if (isSelected) extra = 'spf-quiz-option--wrong';
                }
                return h(
                  'button',
                  {
                    type: 'button',
                    className: `spf-quiz-option ${extra}`.trim(),
                    disabled: isAnswered,
                    onClick: () => actions.selectQuizOption(opt),
                  },
                  [
                    h('span', { className: 'mono' }, opt),
                    isAnswered && isCorrect ? createIcon('CheckCircle2', { size: 18 }) : null,
                    isAnswered && isSelected && !isCorrect ? createIcon('XCircle', { size: 18 }) : null,
                  ],
                );
              }),
            ),
            isAnswered
              ? h('div', { className: 'spf-quiz-explain', 'aria-live': 'polite' }, [
                  h(
                    'span',
                    {
                      className: 'eyebrow',
                      style: {
                        color:
                          quiz.selectedOption === q.correctAnswer ? 'var(--green-fg)' : 'var(--red-fg)',
                      },
                    },
                    quiz.selectedOption === q.correctAnswer
                      ? 'Chính xác'
                      : `Chưa đúng — Đáp án là ${q.correctAnswer}`,
                  ),
                  h('p', { className: 'spf-quiz-explain-text' }, [
                    h('strong', {}, q.card.protocol),
                    ` (Port ${q.card.port}, ${q.card.transport}): ${q.card.shortDesc} ${q.card.examTip}`,
                  ]),
                  h('div', { style: { display: 'flex', 'justify-content': 'flex-end' } }, [
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'nw-btn nw-btn-primary nw-btn-sm',
                        onClick: actions.nextQuizQuestion,
                      },
                      [
                        quiz.index < quiz.questions.length - 1 ? 'Câu tiếp theo' : 'Xem tổng kết',
                        createIcon('ArrowRight', { size: 16 }),
                      ],
                    ),
                  ]),
                ])
              : null,
          ]),
        ]),
      ]),
    );
  }

  return {
    update,
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      tabsWidget.destroy();
      rootEl.replaceChildren();
    },
  };
}
