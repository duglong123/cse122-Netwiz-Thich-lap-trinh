import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';

const CONFETTI_COLORS = ['var(--ch-1)', 'var(--ch-2)', 'var(--ch-5)', 'var(--ch-4)', 'var(--ch-3)'];

function resolveAsset(path) {
  if (!path) return '';
  if (/^(https?:|data:|\/)/.test(path)) return path;
  const root = document.documentElement.dataset.root || '.';
  return root.replace(/\/$/, '') + '/' + path.replace(/^\.?\//, '');
}

function renderHpBar({ label, current, max, pct, variant }) {
  return h('div', { className: 'nw-progress' }, [
    h(
      'div',
      {
        className:
          variant === 'boss' ? 'nw-progress-boss-label-row' : 'nw-progress-label-row',
      },
      [
        h('span', {}, label),
        h(
          'span',
          {
            className:
              variant === 'boss' ? 'nw-progress-boss-value' : 'nw-progress-label-value',
          },
          `${current}/${max}`,
        ),
      ],
    ),
    h('div', { className: 'nw-progress-track nw-progress-track-md' }, [
      h('div', {
        className: `nw-progress-fill ${variant === 'boss' ? 'nw-boss-hp' : 'nw-hero-hp'}`,
        style: { '--progress-pct': `${pct}%` },
      }),
    ]),
  ]);
}

export function mountBossBattleUI(rootEl, actions) {
  let bossAnim = 'idle';
  let arenaShake = false;
  let arenaFlash = 'none';
  let damagePopup = null;
  let heroPopup = null;
  let lastEffectId = 0;
  let timers = [];
  let latestVm = null;

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
  }

  function triggerEffect(ev, calmMode) {
    if (!ev || calmMode) {
      bossAnim = 'idle';
      arenaShake = false;
      arenaFlash = 'none';
      damagePopup = null;
      heroPopup = null;
      return;
    }
    if (ev.kind === 'hit') {
      bossAnim = 'hit';
      arenaFlash = 'yellow';
      damagePopup = ev.label;
      later(() => {
        bossAnim = 'idle';
        arenaFlash = 'none';
        if (latestVm) draw(latestVm);
      }, 450);
      later(() => {
        damagePopup = null;
        if (latestVm) draw(latestVm);
      }, 860);
    } else if (ev.kind === 'hurt') {
      bossAnim = 'attack';
      arenaShake = true;
      arenaFlash = 'red';
      heroPopup = { label: ev.label, tone: 'hurt' };
      later(() => {
        bossAnim = 'idle';
        arenaShake = false;
        arenaFlash = 'none';
        if (latestVm) draw(latestVm);
      }, 480);
      later(() => {
        heroPopup = null;
        if (latestVm) draw(latestVm);
      }, 900);
    } else if (ev.kind === 'heal') {
      heroPopup = { label: ev.label, tone: 'heal' };
      later(() => {
        heroPopup = null;
        if (latestVm) draw(latestVm);
      }, 900);
    }
  }

  function draw(vm) {
    if (vm.empty) {
      clearAndMount(
        rootEl,
        renderFeedbackState({
          status: 'empty',
          title: 'Chưa có dữ liệu Boss Arena',
          message: 'Hãy quay lại bản đồ học viên để chọn chương học.',
          actionLabel: 'Về bản đồ học viên',
          onAction: actions.goDashboard,
        }),
      );
      return;
    }

    const { boss, hero } = vm;
    const chapterSelect = h(
      'select',
      {
        className: 'nw-select',
        'aria-label': 'Chọn Boss chương',
        onChange: (e) => actions.selectChapter(e.target.value),
      },
      vm.chapters.map((ch) =>
        h('option', { value: ch.id, selected: ch.id === vm.chapterId }, ch.label),
      ),
    );

    const header = h('div', { className: 'boss-header' }, [
      h('div', {}, [
        h(
          'span',
          {
            className: 'eyebrow',
            style: { color: vm.isFinalBoss ? 'var(--purple)' : 'var(--red-fg)' },
          },
          vm.isFinalBoss ? 'Final Mission // Cyber Citadel' : `Chapter ${vm.chapterOrder} Boss Arena`,
        ),
        h('h1', { className: 'display-font boss-title' }, `Đối đầu ${boss.name}`),
        h(
          'p',
          { className: 'boss-subtitle' },
          vm.isFinalBoss
            ? 'Trùm cuối học phần Computer Networking — vượt qua để hoàn thành toàn bộ khóa học CN-101.'
            : `Kiến thức chuẩn xác là vũ khí duy nhất xuyên phá ${boss.title}.`,
        ),
      ]),
      h('div', { className: 'boss-chapter-select-wrap' }, chapterSelect),
    ]);

    const confetti =
      vm.phase === 'victory' && !vm.calmMode
        ? h(
            'div',
            { className: 'boss-confetti-layer' },
            Array.from({ length: 42 }, (_, idx) =>
              h('i', {
                className: 'confetti-piece',
                style: {
                  left: `${(idx * 37) % 100}%`,
                  background: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                  'animation-delay': `${(idx % 9) * 0.11}s`,
                  transform: `rotate(${idx * 23}deg)`,
                },
              }),
            ),
          )
        : null;

    const bossPortraitCls = [
      'boss-portrait-img',
      vm.isFinalBoss ? 'boss-portrait-img-final' : '',
      vm.phase === 'victory'
        ? 'boss-portrait-defeated'
        : !vm.calmMode && bossAnim === 'hit'
          ? 'boss-portrait-hit'
          : !vm.calmMode && bossAnim === 'attack'
            ? 'boss-portrait-attack'
            : '',
    ]
      .filter(Boolean)
      .join(' ');

    const bossSide = h('div', { className: `boss-side boss-side-panel ${boss.isEnraged ? 'is-enraged' : ''}` }, [
      !vm.calmMode && arenaFlash !== 'none'
        ? h('div', { className: `boss-flash-overlay arena-flash ${arenaFlash}` })
        : null,
      h('div', { className: 'boss-phase-tag-wrap' }, [
        h(
          'span',
          { className: 'boss-phase-tag' },
          boss.isEnraged
            ? 'PHASE 2 ENRAGED (+25% ATK)'
            : vm.isFinalBoss
              ? 'FINAL BOSS // CYBER CITADEL'
              : `Chapter ${vm.chapterOrder} Boss`,
        ),
      ]),
      h('div', { className: 'boss-portrait-stage' }, [
        h('div', { className: `boss-ring-outer ${boss.isEnraged && !vm.calmMode ? 'enrage-ring' : ''}` }, [
          h('div', { className: 'boss-ring-inner' }, [
            h('img', {
              src: resolveAsset(boss.avatar),
              alt: boss.name,
              className: bossPortraitCls,
            }),
          ]),
        ]),
        !vm.calmMode && damagePopup
          ? h('span', { className: 'display-font boss-damage-popup damage-float' }, damagePopup)
          : null,
      ]),
      h('div', { className: 'boss-identity' }, [
        h('div', {}, [
          h('h2', { className: 'display-font boss-name' }, boss.name),
          h('p', { className: 'boss-trait' }, `${boss.trait} · ATK ${boss.effectiveAtk}`),
        ]),
        renderHpBar({ label: 'BOSS HP', current: boss.hp, max: boss.maxHp, pct: boss.hpPct, variant: 'boss' }),
      ]),
    ]);

    const playerBar = h('div', { className: 'boss-player-bar' }, [
      h('div', { className: 'boss-hero-meta' }, [
        h('img', {
          src: resolveAsset(hero.avatar),
          alt: hero.name,
          className: 'boss-hero-avatar hex-avatar',
        }),
        h('div', {}, [
          h('div', { className: 'boss-hero-title-row' }, [
            h('strong', { className: 'boss-hero-name' }, hero.name),
            vm.combo >= 2
              ? h('span', { className: `${vm.calmMode ? '' : 'combo-pop '}boss-combo-wrap` }, [
                  h('span', { className: 'nw-badge nw-badge-yellow' }, [
                    createIcon('Flame', { size: 12, className: 'boss-icon-xs' }),
                    `Combo ×${vm.combo} (+${6 * (vm.combo - 1)} ATK)`,
                  ]),
                ])
              : null,
          ]),
          h(
            'small',
            { className: 'boss-hero-stats' },
            `ATK ${hero.effectiveAttack} · ${vm.phase === 'fighting' ? `Câu ${vm.questionIdx + 1}/${vm.deckLength}` : 'Sẵn sàng'}`,
          ),
        ]),
      ]),
      h('div', { className: 'boss-hero-hp-wrap' }, [
        renderHpBar({ label: 'HERO HP', current: hero.hp, max: hero.maxHp, pct: hero.hpPct, variant: 'hero' }),
        !vm.calmMode && heroPopup
          ? h(
              'span',
              {
                className: `display-font boss-hero-popup damage-float ${
                  heroPopup.tone === 'heal' ? 'boss-hero-popup-heal' : 'boss-hero-popup-hurt'
                }`,
              },
              heroPopup.label,
            )
          : null,
      ]),
    ]);

    let centerContent;
    if (vm.phase === 'intro') {
      centerContent = h('div', { className: 'boss-intro' }, [
        createIcon('Swords', { size: 40, className: 'boss-intro-icon' }),
        h(
          'h3',
          { className: 'display-font boss-intro-heading' },
          vm.isFinalBoss ? 'Trận quyết chiến cuối cùng' : `Bạn đã sẵn sàng đối đầu ${boss.name}?`,
        ),
        h('p', { className: 'boss-intro-desc' }, boss.description),
        vm.progress.attempts > 0
          ? h('div', { className: 'boss-rematch-banner' }, [
              h('strong', {}, `Chế độ Tái đấu (#${vm.progress.attempts + 1}): `),
              vm.progress.wrongQuestionIds.length > 0
                ? `Giữ lại ${vm.progress.wrongQuestionIds.length} câu từng sai để khắc phục; các câu đã vượt qua được thay bằng câu mới cùng mục tiêu kiến thức.`
                : 'Các câu đã vượt qua được thay bằng bộ câu hỏi biến thể mới cùng mục tiêu kiến thức.',
            ])
          : null,
        h('div', { className: 'boss-stats-grid' }, [
          h('div', { className: 'boss-stat-card' }, [
            h('strong', { className: 'display-font boss-stat-value' }, String(vm.deckLength)),
            h('span', { className: 'boss-stat-label' }, 'Câu hỏi'),
          ]),
          h('div', { className: 'boss-stat-card' }, [
            h('strong', { className: 'display-font boss-stat-value boss-stat-value-yellow' }, String(hero.attack)),
            h('span', { className: 'boss-stat-label' }, 'Sát thương'),
          ]),
          h('div', { className: 'boss-stat-card' }, [
            h('strong', { className: 'display-font boss-stat-value boss-stat-value-green' }, String(vm.ownedItems.length)),
            h('span', { className: 'boss-stat-label' }, 'Vật phẩm'),
          ]),
        ]),
        h(
          'button',
          {
            type: 'button',
            className: 'nw-btn nw-btn-primary nw-btn-lg',
            disabled: vm.deckLength === 0,
            onClick: actions.startBattle,
          },
          vm.deckLength === 0 ? 'Chưa có câu hỏi cho chương này' : 'Bắt đầu trận đấu →',
        ),
      ]);
    } else if (vm.phase === 'fighting') {
      if (!vm.currentEntry) {
        centerContent = h('div', { className: 'boss-empty-state' }, [
          h('p', { className: 'boss-empty-text' }, 'Chưa có câu hỏi nào trong ngân hàng đề cho chương này.'),
          h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-secondary nw-btn-md',
              onClick: actions.goDashboard,
            },
            'Quay lại Dashboard',
          ),
        ]);
      } else {
        const { question, sourceTag } = vm.currentEntry;
        centerContent = h('div', { className: 'boss-fight-stack' }, [
          h('div', { className: 'boss-question-meta' }, [
            h('div', { className: 'boss-objective-row' }, [
              h('span', { className: 'boss-objective-label' }, `Mục tiêu: ${question.knowledgeObjective}`),
              sourceTag === 'retained_wrong'
                ? h('span', { className: 'nw-badge nw-badge-red' }, [
                    createIcon('AlertCircle', { size: 12, className: 'boss-icon-xs' }),
                    'Câu sai trước đó',
                  ])
                : null,
              sourceTag === 'swapped_objective'
                ? h('span', { className: 'nw-badge nw-badge-green' }, [
                    createIcon('Sparkles', { size: 12, className: 'boss-icon-xs' }),
                    'Câu mới cùng mục tiêu',
                  ])
                : null,
            ]),
            h(
              'span',
              { className: 'mono boss-round-counter' },
              `ROUND ${String(vm.questionIdx + 1).padStart(2, '0')} / ${String(vm.deckLength).padStart(2, '0')}`,
            ),
          ]),
          h('h3', { className: 'boss-question-prompt' }, question.prompt),
          h('div', { className: 'boss-items-row' }, [
            h('span', { className: 'boss-items-label' }, [
              createIcon('Backpack', { size: 14, className: 'boss-items-icon' }),
              ' Vật phẩm:',
            ]),
            ...vm.ownedItems.map((item) =>
              h(
                'button',
                {
                  type: 'button',
                  className: `boss-item-btn ${item.used ? 'boss-item-btn-used' : ''}`,
                  title: item.description,
                  disabled: item.used || vm.submitted,
                  onClick: () => actions.useItem(item.id),
                },
                item.name,
              ),
            ),
          ]),
          h(
            'div',
            { className: 'boss-options-grid' },
            question.options.map((opt, idx) => {
              const isEliminated = vm.eliminatedOptions.includes(idx);
              const isCorrect = idx === question.correctIndex;
              const isChosen = vm.selectedOption === idx;
              let cardCls = '';
              let badgeCls = '';
              if (isEliminated) cardCls = 'boss-option-eliminated';
              else if (vm.submitted) {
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
              return h(
                'button',
                {
                  type: 'button',
                  disabled: vm.submitted || isEliminated,
                  className: `boss-option-btn ${!vm.submitted && !isEliminated ? 'boss-option-interactive' : ''} ${cardCls}`,
                  onClick: () => actions.submitAnswer(idx),
                },
                [
                  h('span', { className: `boss-option-badge mono ${badgeCls}` }, String.fromCharCode(65 + idx)),
                  h('span', { className: 'boss-option-text' }, opt),
                ],
              );
            }),
          ),
          vm.submitted
            ? h(
                'div',
                {
                  className: `boss-feedback-box ${
                    vm.selectedOption === question.correctIndex
                      ? 'boss-feedback-correct'
                      : 'boss-feedback-wrong'
                  }`,
                },
                [
                  h('div', { className: 'boss-feedback-body' }, [
                    h(
                      'strong',
                      {
                        className: `boss-feedback-title ${
                          vm.selectedOption === question.correctIndex
                            ? 'boss-feedback-title-correct'
                            : 'boss-feedback-title-wrong'
                        }`,
                      },
                      vm.selectedOption === question.correctIndex
                        ? `Chính xác! ${vm.lastHpImpact}`
                        : `Sai rồi! ${vm.lastHpImpact} · Đã lưu vào Wrong Answers`,
                    ),
                    h('p', { className: 'boss-feedback-explain' }, [
                      h('strong', {}, 'Giải thích: '),
                      question.explanation,
                    ]),
                  ]),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'nw-btn nw-btn-secondary nw-btn-sm boss-next-btn',
                      onClick: actions.nextStep,
                    },
                    boss.hp <= 0 || hero.hp <= 0 || vm.questionIdx + 1 >= vm.deckLength
                      ? 'Xem kết quả →'
                      : 'Câu tiếp theo →',
                  ),
                ],
              )
            : null,
        ]);
      }
    } else {
      const won = vm.phase === 'victory';
      centerContent = h('div', { className: 'boss-result' }, [
        h(
          'div',
          {
            className: 'boss-result-emblem hex-avatar',
            style: {
              color: won ? vm.rankInfo.tone : 'var(--red-fg)',
              'border-color': won ? vm.rankInfo.tone : 'var(--red-border)',
              background: won ? 'var(--yellow-soft)' : 'var(--red-soft)',
            },
          },
          createIcon(won ? 'Trophy' : 'XCircle', { size: 34, className: 'boss-result-icon' }),
        ),
        won
          ? h(
              'span',
              {
                className: 'boss-rank-pill',
                style: { 'border-color': vm.rankInfo.tone, color: vm.rankInfo.tone },
              },
              vm.rankInfo.label,
            )
          : null,
        h(
          'h3',
          { className: 'display-font boss-result-title' },
          won
            ? vm.isFinalBoss
              ? 'Hoàn Tất Học Phần CN-101!'
              : `${boss.name} Đã Bị Hạ!`
            : 'HP Đã Về 0 — Tạm Dừng',
        ),
        h(
          'p',
          { className: 'boss-result-desc' },
          won
            ? vm.isFinalBoss
              ? 'Bạn đã đánh bại Trùm cuối Zero-Day Phantom và hoàn thành trọn vẹn lộ trình Computer Networking.'
              : `Chương ${vm.chapterOrder} đã được giải cứu hoàn toàn bằng kiến thức mạng chuẩn xác.`
            : 'Các câu trả lời sai đã được lưu vào Wrong Answers kèm giải thích để bạn luyện tập trước khi tái đấu.',
        ),
        h('div', { className: 'boss-stats-grid' }, [
          h('div', { className: 'boss-stat-card' }, [
            h('strong', { className: 'display-font boss-result-stat-value boss-stat-value-green' }, `${vm.runAccuracy}%`),
            h('span', { className: 'boss-stat-label' }, 'Độ chính xác'),
          ]),
          h('div', { className: 'boss-stat-card' }, [
            h('strong', { className: 'display-font boss-result-stat-value boss-stat-value-yellow' }, String(hero.hp)),
            h('span', { className: 'boss-stat-label' }, 'HP còn lại'),
          ]),
          h('div', { className: 'boss-stat-card' }, [
            h('strong', { className: 'display-font boss-result-stat-value boss-stat-value-red' }, String(vm.damageDealt)),
            h('span', { className: 'boss-stat-label' }, 'Sát thương'),
          ]),
        ]),
        h('div', { className: 'boss-result-actions' }, [
          h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-secondary nw-btn-md',
              onClick: actions.goNotes,
            },
            [createIcon('BookOpen', { size: 15, className: 'boss-icon-sm' }), 'Xem Wrong Answers'],
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-primary nw-btn-md',
              onClick: actions.rematch,
            },
            [
              createIcon('RotateCcw', { size: 15, className: 'boss-icon-sm' }),
              won ? 'Đánh lại (Câu mới)' : 'Đánh Boss lại (Rematch)',
            ],
          ),
        ]),
      ]);
    }

    const arena = h(
      'div',
      {
        className: `boss-arena boss-arena-grid ${vm.isFinalBoss ? 'boss-arena-final' : ''} ${
          !vm.calmMode && arenaShake ? 'shake' : ''
        }`,
      },
      [confetti, bossSide, h('div', { className: 'boss-battle-panel' }, [playerBar, h('div', { className: 'boss-center-content' }, centerContent)])],
    );

    clearAndMount(rootEl, h('div', { className: 'boss-page' }, [header, arena]));
  }

  function update(vm) {
    latestVm = vm;
    const ev = vm.effectEvent;
    if (ev && ev.id !== lastEffectId) {
      lastEffectId = ev.id;
      triggerEffect(ev, vm.calmMode);
    } else if (!ev) {
      bossAnim = 'idle';
      arenaShake = false;
      arenaFlash = 'none';
      damagePopup = null;
      heroPopup = null;
    }
    draw(vm);
  }

  return {
    update,
    destroy() {
      clearTimers();
      rootEl.replaceChildren();
    },
  };
}
