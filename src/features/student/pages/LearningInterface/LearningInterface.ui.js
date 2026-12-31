import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { createImageFigure } from '../../../../components/ui/ImageFigure/ImageFigure.ui.js';
import { createModal } from '../../../../components/ui/Modal/Modal.ui.js';
import { createMissionPanel } from '../../components/MissionPanel/MissionPanel.ui.js';
import { createNetworkInspector } from '../../components/NetworkInspector/NetworkInspector.ui.js';

function resolveAsset(path) {
  if (!path) return '';
  if (/^(https?:|data:|\/)/.test(path)) return path;
  const root = document.documentElement.dataset.root || '.';
  return root.replace(/\/$/, '') + '/' + path.replace(/^\.?\//, '');
}

export function mountLearningInterfaceUI(rootEl, actions) {
  const figureHost = h('div');
  const inspectorHost = h('div');
  const missionPanelHost = h('div');
  const rewardModalHost = h('div');

  const figureWidget = createImageFigure(figureHost, { src: '', alt: '', caption: '' });
  const inspectorWidget = createNetworkInspector(
    inspectorHost,
    { title: '', stations: [], layers: [], inspect: null, isPlaying: false, atStart: true, atEnd: true },
    {
      onPrevious: actions.inspectorPrev,
      onNext: actions.inspectorNext,
      onTogglePlay: actions.inspectorTogglePlay,
      onTickNext: actions.inspectorTick,
      onSelectLayer: actions.inspectorSelectLayer,
    },
  );
  const missionPanelWidget = createMissionPanel(
    missionPanelHost,
    { missions: [] },
    {
      onSelectMission: (chapterId) => actions.selectMission(chapterId),
    },
  );
  const rewardModalWidget = createModal(rewardModalHost, { isOpen: false }, {
    onClose: actions.closeRewardModal,
  });

  // Stable side-notes form so typing never loses focus.
  const quickTitleInput = h('input', {
    type: 'text',
    className: 'nw-input',
    placeholder: 'Tiêu đề...',
  });
  const quickContentInput = h('textarea', {
    className: 'nw-textarea',
    rows: 3,
    placeholder: 'Nội dung ghi nhớ...',
  });
  const quickNoteForm = h(
    'form',
    {
      className: 'li-notes-form',
      onSubmit: (e) => {
        e.preventDefault();
        actions.createQuickNote({
          title: quickTitleInput.value,
          content: quickContentInput.value,
        });
      },
    },
    [
      h('div', { className: 'li-notes-form-title' }, [
        createIcon('Plus', { size: 14, className: 'li-icon-sm' }),
        ' Thêm ghi chú mới',
      ]),
      quickTitleInput,
      quickContentInput,
      h('button', { type: 'submit', className: 'nw-btn nw-btn-primary nw-btn-sm li-full-width' }, 'Lưu ghi chú (Riêng tư)'),
    ],
  );
  const notesHeadingEl = h('div', { className: 'li-notes-title' });
  const notesListSlot = h('div', { className: 'li-notes-list' });
  const notesPanelEl = h('div', { className: 'nw-panel li-notes-panel', style: { 'border-color': 'var(--yellow)' } }, [
    h('div', { className: 'nw-panel-content li-notes-panel-body' }, [
      h('div', { className: 'li-notes-head' }, [
        h('div', {}, [
          notesHeadingEl,
          h('div', { className: 'li-notes-sub' }, 'Mặc định Riêng tư · Đọc & ghi song song'),
        ]),
        h(
          'button',
          {
            type: 'button',
            className: 'li-notes-close',
            'aria-label': 'Đóng ghi chú',
            onClick: actions.toggleNotesSide,
          },
          createIcon('X', { size: 16, className: 'li-icon-md' }),
        ),
      ]),
      quickNoteForm,
      notesListSlot,
    ]),
  ]);

  const topbarSlot = h('div');
  const tocSlot = h('div');
  const mainColSlot = h('div', { className: 'li-lesson-col' });
  const mainGridEl = h('div', { className: 'li-main-grid' }, [tocSlot, mainColSlot, notesPanelEl]);

  clearAndMount(rootEl, h('div', { className: 'li-page' }, [topbarSlot, mainGridEl, rewardModalHost]));

  let lastFigureKey = '';
  let lastRewardKey = '';
  let lastNoteFormSeq = 0;

  function renderMissionRunner(mr, chapterId) {
    if (!mr) return null;
    const interactive =
      mr.type === 'match'
        ? h('div', { className: 'nw-mission-match-grid' }, [
            h(
              'div',
              { className: 'nw-mission-stack-sm' },
              mr.matchPairs.map((pair) => {
                const isSelected = mr.selectedLeftId === pair.id;
                const isMatched = Boolean(mr.matchSelections[pair.id]);
                return h(
                  'button',
                  {
                    type: 'button',
                    className: `nw-mission-match-left-btn ${
                      isSelected
                        ? 'nw-mission-match-left-btn-selected'
                        : isMatched
                          ? 'nw-mission-match-left-btn-matched'
                          : ''
                    }`.trim(),
                    onClick: () => actions.selectMatchLeft(pair.id),
                  },
                  [
                    h('div', { className: 'nw-mission-match-left-title' }, pair.left),
                    h(
                      'div',
                      { className: 'nw-mission-match-left-sub' },
                      mr.matchSelections[pair.id] ? `→ ${mr.matchSelections[pair.id]}` : 'Chọn để ghép',
                    ),
                  ],
                );
              }),
            ),
            h(
              'div',
              { className: 'nw-mission-stack-sm' },
              mr.shuffledRights.map((item) =>
                h(
                  'button',
                  {
                    type: 'button',
                    className: `nw-mission-match-right-btn ${
                      mr.selectedLeftId ? 'nw-mission-match-right-btn-active' : ''
                    }`.trim(),
                    disabled: !mr.selectedLeftId,
                    onClick: () => actions.pickMatchRight(item.right),
                  },
                  item.right,
                ),
              ),
            ),
          ])
        : mr.type === 'order'
          ? h(
              'div',
              { className: 'nw-mission-stack-sm' },
              mr.orderList.map((item, idx) =>
                h('div', { className: 'nw-mission-order-row' }, [
                  h('div', { className: 'nw-mission-order-info' }, [
                    h('span', { className: 'mono nw-mission-order-index' }, `#${idx + 1}`),
                    h('div', { className: 'nw-mission-order-text-wrap' }, [
                      h('div', { className: 'nw-mission-order-label' }, item.label),
                      h('div', { className: 'nw-mission-order-detail' }, item.detail),
                    ]),
                  ]),
                  h('div', { className: 'nw-mission-order-actions' }, [
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'nw-btn nw-btn-secondary nw-btn-sm',
                        disabled: idx === 0,
                        'aria-label': 'Lên',
                        onClick: () => actions.moveOrderItem(idx, -1),
                      },
                      createIcon('ArrowUp', { size: 14 }),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'nw-btn nw-btn-secondary nw-btn-sm',
                        disabled: idx === mr.orderList.length - 1,
                        'aria-label': 'Xuống',
                        onClick: () => actions.moveOrderItem(idx, 1),
                      },
                      createIcon('ArrowDown', { size: 14 }),
                    ),
                  ]),
                ]),
              ),
            )
          : mr.type === 'scenario'
            ? h(
                'div',
                { className: 'nw-mission-stack-md' },
                mr.scenarioItems.map((sc, idx) =>
                  h('div', { className: 'nw-mission-scenario-card' }, [
                    h('div', { className: 'nw-mission-scenario-prompt' }, `Tình huống ${idx + 1}: ${sc.prompt}`),
                    h(
                      'div',
                      { className: 'nw-mission-scenario-options' },
                      sc.options.map((opt) =>
                        h(
                          'button',
                          {
                            type: 'button',
                            className: `nw-mission-scenario-option ${
                              mr.scenarioAnswers[sc.id] === opt ? 'nw-mission-scenario-option-selected' : ''
                            }`.trim(),
                            onClick: () => actions.pickScenarioOption(sc.id, opt),
                          },
                          opt,
                        ),
                      ),
                    ),
                  ]),
                ),
              )
            : null;

    return h('div', { className: 'nw-panel', style: { 'border-color': 'var(--yellow)' } }, [
      h('div', { className: 'nw-panel-content nw-mission-content' }, [
        h('div', { className: 'nw-mission-header' }, [
          h('div', { className: 'nw-mission-header-meta' }, [
            h('div', { className: 'nw-mission-badges' }, [
              h('span', { className: 'nw-badge nw-badge-yellow' }, [
                createIcon('Sparkles', { size: 12 }),
                'Nhiệm vụ giữa chương',
              ]),
              mr.completed
                ? h('span', { className: 'nw-badge nw-badge-green' }, [
                    createIcon('CheckCircle2', { size: 12 }),
                    'Đã xong',
                  ])
                : null,
            ]),
            h('h2', { className: 'display-font nw-mission-title' }, mr.title),
            h('p', { className: 'nw-mission-description' }, mr.description),
          ]),
          mr.rewardName
            ? h('div', { className: 'nw-mission-reward-pill' }, [
                createIcon('Gift', { size: 14 }),
                ` Thưởng: ${mr.rewardName}`,
              ])
            : null,
        ]),
        interactive,
        mr.feedback
          ? h(
              'div',
              {
                className: `nw-mission-feedback ${mr.feedback.ok ? 'nw-mission-feedback-ok' : 'nw-mission-feedback-err'}`,
              },
              mr.feedback.text,
            )
          : null,
        h('div', { className: 'nw-mission-footer' }, [
          h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-ghost nw-btn-sm',
              onClick: actions.resetMission,
            },
            [createIcon('RotateCcw', { size: 14 }), 'Làm lại'],
          ),
          h('div', { className: 'nw-mission-footer-actions' }, [
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-primary nw-btn-md',
                onClick: actions.verifyMission,
              },
              'Kiểm tra & Nhận vật phẩm',
            ),
            mr.completed
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-danger nw-btn-md',
                    onClick: () => actions.openBoss(chapterId),
                  },
                  'Đánh Boss chương →',
                )
              : null,
          ]),
        ]),
      ]),
    ]);
  }

  function update(vm) {
    if (!vm.course || !vm.activeChapter) return;
    const { course, activeChapter, theme } = vm;

    if (vm.noteFormSeq !== lastNoteFormSeq) {
      lastNoteFormSeq = vm.noteFormSeq;
      quickTitleInput.value = '';
      quickContentInput.value = '';
    }

    clearAndMount(
      topbarSlot,
      h('div', { className: 'nw-panel' }, [
        h('div', { className: 'nw-panel-content li-topbar' }, [
          h('div', { className: 'li-topbar-progress' }, [
            h('div', { className: 'li-topbar-meta' }, [
              h('span', { className: 'nw-badge nw-badge-yellow' }, course.code),
              h('span', { className: 'mono li-chapter-label' }, `CHƯƠNG ${activeChapter.order}: ${activeChapter.title}`),
            ]),
            h('div', { className: 'nw-progress' }, [
              h('div', { className: 'nw-progress-label-row' }, [
                h('span', {}, `Tiến độ Chương ${activeChapter.order}`),
                h('span', { className: 'nw-progress-label-value' }, `${vm.chapterPct}%`),
              ]),
              h('div', { className: 'nw-progress-track nw-progress-track-sm' }, [
                h('div', {
                  className: 'nw-progress-fill',
                  style: { '--progress-pct': `${vm.chapterPct}%`, background: theme.color },
                }),
              ]),
            ]),
          ]),
          h('div', { className: 'li-topbar-actions' }, [
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-ghost nw-btn-sm',
                onClick: actions.toggleFocusReading,
              },
              [
                createIcon(vm.focusReading ? 'PanelLeftOpen' : 'PanelLeftClose', {
                  size: 14,
                  className: 'li-icon-sm',
                }),
                vm.focusReading ? 'Hiện mục lục' : 'Thu gọn mục lục',
              ],
            ),
            h(
              'button',
              {
                type: 'button',
                className: `nw-btn nw-btn-${vm.notesSideOpen ? 'outline' : 'secondary'} nw-btn-sm`,
                onClick: actions.toggleNotesSide,
              },
              [
                createIcon('StickyNote', { size: 14, className: 'li-icon-sm' }),
                `Ghi chú song song (${vm.chapterNotes.length})`,
              ],
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-primary nw-btn-sm',
                onClick: actions.goNext,
              },
              [vm.nextLabel, createIcon('ArrowRight', { size: 14, className: 'li-icon-sm' })],
            ),
          ]),
        ]),
      ]),
    );

    const colsClass =
      vm.focusReading && vm.notesSideOpen
        ? 'li-main-grid--focus-notes'
        : vm.focusReading
          ? 'li-main-grid--focus'
          : vm.notesSideOpen
            ? 'li-main-grid--notes'
            : 'li-main-grid--default';
    mainGridEl.className = `li-main-grid ${colsClass}`;

    tocSlot.hidden = vm.focusReading;
    if (!vm.focusReading) {
      clearAndMount(
        tocSlot,
        h('div', { className: 'nw-panel' }, [
          h('div', { className: 'nw-panel-content li-toc-content' }, [
            h('div', { className: 'li-toc-heading' }, 'Mục lục chương'),
            ...vm.toc.map((ch) =>
              h(
                'div',
                {
                  className: 'li-toc-chapter',
                  style: {
                    background: ch.isCurrent ? 'var(--panel-deep)' : 'var(--panel)',
                    'border-color': ch.isCurrent ? ch.color : 'var(--line)',
                  },
                },
                [
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'li-toc-chapter-btn',
                      onClick: () => actions.selectChapter(ch.id),
                    },
                    [
                      h('span', {}, `${ch.number}. ${ch.title}`),
                      ch.bossDefeated
                        ? createIcon('CheckCircle2', { size: 14, className: 'li-icon-sm li-icon-green' })
                        : null,
                    ],
                  ),
                  h('div', { className: 'li-toc-lessons' }, [
                    ...ch.lessons.map((les) =>
                      h(
                        'button',
                        {
                          type: 'button',
                          title: les.title,
                          className: `li-toc-item ${les.active ? 'li-toc-item-active' : ''}`.trim(),
                          onClick: () => actions.selectLesson(ch.id, les.id),
                        },
                        [
                          h('span', { className: 'li-toc-item-label' }, [
                            createIcon('BookOpen', { size: 12, className: 'li-icon-xs' }),
                            h('span', { className: 'li-truncate' }, `${les.code} ${les.title}`),
                          ]),
                          les.locked
                            ? createIcon('Lock', { size: 12, className: 'li-icon-xs li-icon-red' })
                            : les.done
                              ? createIcon('CheckCircle2', { size: 12, className: 'li-icon-xs li-icon-green' })
                              : null,
                        ],
                      ),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: `li-toc-mission ${ch.missionActive ? 'li-toc-mission-active' : ''}`.trim(),
                        onClick: () => actions.selectMission(ch.id),
                      },
                      [
                        createIcon('Sparkles', { size: 12, className: 'li-icon-xs' }),
                        h('span', { className: 'li-truncate' }, `Nhiệm vụ: ${ch.missionTitle}`),
                      ],
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'li-toc-boss',
                        onClick: () => actions.openBoss(ch.id),
                      },
                      [
                        createIcon('Swords', { size: 12, className: 'li-icon-xs' }),
                        h('span', { className: 'li-truncate' }, `Boss: ${ch.bossName}`),
                      ],
                    ),
                  ]),
                ],
              ),
            ),
          ]),
        ]),
      );
    }

    if (vm.isMissionMode) {
      missionPanelWidget.update(vm.missionPanelProps);
      clearAndMount(mainColSlot, [
        renderMissionRunner(vm.missionRunner, activeChapter.id),
        missionPanelHost,
      ]);
    } else if (vm.activeLesson) {
      const les = vm.activeLesson;
      if (vm.figureProps) {
        const resolvedSrc = resolveAsset(vm.figureProps.src);
        const fKey = `${resolvedSrc}|${vm.figureProps.caption}`;
        if (fKey !== lastFigureKey) {
          lastFigureKey = fKey;
          figureWidget.update({
            src: resolvedSrc,
            alt: vm.figureProps.alt,
            caption: vm.figureProps.caption,
          });
        }
      }
      inspectorWidget.update(vm.inspectorProps);

      clearAndMount(
        mainColSlot,
        h(
          'article',
          {
            className: 'li-article',
            style: { 'border-color': theme.color, background: 'var(--reading-bg)' },
          },
          [
            h(
              'header',
              { className: 'li-article-header', style: { 'border-color': theme.color } },
              [
                h(
                  'div',
                  { className: 'li-article-emblem', style: { color: theme.color, 'border-color': theme.color } },
                  createIcon('Shield', { size: 32, className: 'li-icon-shield' }),
                ),
                h('div', {}, [
                  h('span', { className: 'li-article-kicker', style: { color: theme.color } }, `Mission ${theme.number} // ${theme.alias}`),
                  h('h1', { className: 'display-font li-article-title' }, les.title),
                  h('p', { className: 'li-article-summary' }, les.summary),
                ]),
                h(
                  'span',
                  { className: 'display-font li-article-num', style: { color: theme.color, opacity: '0.24' } },
                  theme.number,
                ),
              ],
            ),
            h('div', { className: 'li-article-body' }, [
              les.locked
                ? h('div', { className: 'li-locked-box' }, [
                    h('div', { className: 'li-locked-title' }, [
                      createIcon('Lock', { size: 20, className: 'li-icon-lg' }),
                      ' Nội dung này đang bị Quản trị viên tạm khóa',
                    ]),
                    h('p', { className: 'li-locked-reason' }, [
                      'Lý do: ',
                      h('strong', {}, les.moderation?.reason || 'Đang rà soát nội dung.'),
                    ]),
                    h(
                      'p',
                      { className: 'mono li-locked-meta' },
                      `${les.moderation?.lockedBy || 'Admin'} · ${les.moderation?.lockedAt || ''}`,
                    ),
                  ])
                : [
                    h('div', { className: 'li-reading-stack' }, [
                      h('div', { className: 'li-reading-prose' }, les.content),
                      h('aside', { className: 'li-takeaways' }, [
                        h('h3', { className: 'li-takeaways-title' }, 'Năng lực mở khóa'),
                        h(
                          'ul',
                          { className: 'li-takeaways-list' },
                          les.keyTakeaways.map((kt) =>
                            h('li', { className: 'li-takeaways-item' }, [
                              h('span', { className: 'li-takeaways-check', style: { color: theme.color } }, '✓'),
                              h('span', {}, kt),
                            ]),
                          ),
                        ),
                      ]),
                      vm.figureProps ? figureHost : null,
                    ]),
                    inspectorHost,
                    h('div', { className: 'li-article-footer' }, [
                      h('div', { className: 'li-article-footer-left' }, [
                        vm.hasPrev
                          ? h(
                              'button',
                              {
                                type: 'button',
                                className: 'nw-btn nw-btn-ghost nw-btn-md',
                                onClick: actions.goPrev,
                              },
                              [createIcon('ArrowLeft', { size: 16, className: 'li-icon-md' }), 'Bài trước'],
                            )
                          : null,
                        h(
                          'button',
                          {
                            type: 'button',
                            className: `nw-btn nw-btn-${les.completed ? 'success' : 'secondary'} nw-btn-md`,
                            onClick: actions.toggleCompleteActiveLesson,
                          },
                          [
                            createIcon('CheckCircle2', { size: 16, className: 'li-icon-md' }),
                            les.completed ? 'Đã hoàn thành' : 'Hoàn thành bài (+25 XP)',
                          ],
                        ),
                      ]),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'nw-btn nw-btn-primary nw-btn-md',
                          onClick: actions.goNext,
                        },
                        [vm.nextLabel, createIcon('ArrowRight', { size: 16, className: 'li-icon-md' })],
                      ),
                    ]),
                  ],
            ]),
          ],
        ),
      );
    }

    notesPanelEl.hidden = !vm.notesSideOpen;
    if (vm.notesSideOpen) {
      notesHeadingEl.textContent = `Ghi chú Chương ${activeChapter.order}`;
      clearAndMount(
        notesListSlot,
        vm.chapterNotes.map((note) =>
          h('div', { className: 'li-note-card' }, [
            h('div', { className: 'li-note-card-head' }, [
              h('strong', { className: 'li-note-card-title' }, note.title),
              h(
                'span',
                { className: `nw-badge nw-badge-${note.visibility === 'public' ? 'green' : 'muted'}` },
                note.visibility === 'public' ? 'Công khai' : 'Riêng tư',
              ),
            ]),
            h(
              'textarea',
              {
                className: 'nw-textarea',
                rows: 3,
                onChange: (e) => actions.updateQuickNote(note.id, e.target.value),
              },
              note.content,
            ),
          ]),
        ),
      );
    }

    const rModal = vm.missionRunner?.rewardModal;
    const rKey = `${Boolean(rModal?.isOpen)}:${rModal?.sessionKey ?? 0}`;
    if (rKey !== lastRewardKey) {
      lastRewardKey = rKey;
      if (rModal?.isOpen) {
        rewardModalWidget.update({
          isOpen: true,
          title: 'Mở khóa vật phẩm mới!',
          size: 'sm',
          content: h('div', { className: 'nw-mission-modal-body' }, [
            h('div', { className: 'nw-mission-modal-icon-wrap' }, createIcon('Gift', { size: 28 })),
            h('div', { className: 'display-font nw-mission-modal-title' }, vm.missionRunner.rewardName),
            h('p', { className: 'nw-mission-modal-desc' }, vm.missionRunner.rewardDescription),
          ]),
          footer: h('div', { className: 'cluster' }, [
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-ghost nw-btn-sm',
                onClick: actions.closeRewardModal,
              },
              'Đóng',
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-danger nw-btn-sm',
                onClick: () => {
                  actions.closeRewardModal();
                  actions.openBoss(activeChapter.id);
                },
              },
              'Vào Boss Arena',
            ),
          ]),
        });
      } else {
        rewardModalWidget.update({ isOpen: false });
      }
    }
  }

  return {
    update,
    destroy() {
      figureWidget.destroy();
      inspectorWidget.destroy();
      missionPanelWidget.destroy();
      rewardModalWidget.destroy();
      rootEl.replaceChildren();
    },
  };
}
