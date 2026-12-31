import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';
import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';

function renderBinaryRows(binaryRows) {
  return h(
    'div',
    { className: 'snc-binary-rows' },
    binaryRows.map((row) =>
      h('div', { className: 'snc-binary-row' }, [
        h('div', { className: 'snc-binary-row-label' }, [
          h('span', {}, row.label),
          h('span', { className: 'mono' }, row.decimalValue),
        ]),
        h(
          'div',
          { className: 'snc-binary-strip', role: 'region', 'aria-label': row.label },
          row.octets.flatMap((bits, octetIdx) => [
            octetIdx > 0 ? h('span', { className: 'snc-octet-sep' }, '.') : null,
            h(
              'span',
              { className: 'snc-octet' },
              bits.map((b) =>
                h(
                  'span',
                  {
                    className: `snc-bit ${b.role === 'network' ? 'snc-bit--net' : 'snc-bit--host'}`,
                  },
                  b.bit,
                ),
              ),
            ),
          ]),
        ),
      ]),
    ),
  );
}

export function mountNetworkCalculationUI(rootEl, actions) {
  const tabsHost = h('div');
  const tabsWidget = createTabs(tabsHost, { items: [], activeId: 'exercises' }, {
    onTabSelect: (id) => actions.setTab(id),
  });

  const focusBtn = h('button', {
    type: 'button',
    className: 'nw-btn nw-btn-outline nw-btn-sm',
    onClick: actions.toggleFocusMode,
  });

  const navToggleBtn = h('button', {
    type: 'button',
    className: 'nw-btn nw-btn-ghost nw-btn-sm',
    onClick: actions.toggleNavCollapsed,
  });

  const exercisesRoot = h('div');
  const calcRoot = h('div', { className: 'snc-calc-stack' });

  // Stable calculator inputs to preserve focus while typing.
  const calcIpInput = h('input', {
    type: 'text',
    className: 'nw-input',
    placeholder: 'Ví dụ: 192.168.10.45',
    onInput: (e) => actions.setIpInput(e.target.value),
  });
  const calcIpError = h('span', { className: 'nw-field-error', hidden: true });
  const calcPrefixSelect = h(
    'select',
    {
      className: 'nw-select',
      onChange: (e) => actions.setPrefixInput(e.target.value),
    },
    Array.from({ length: 33 }, (_, cidr) => h('option', { value: String(cidr) }, `/${cidr}`)),
  );
  const calcPresetsSlot = h('div', { className: 'snc-presets' });
  const calcResultSlot = h('div', { className: 'snc-calc-stack' });

  clearAndMount(calcRoot, [
    h('div', { className: 'nw-panel', style: { 'border-color': 'var(--blue)' } }, [
      h('div', { className: 'nw-panel-header' }, [
        h('h2', { className: 'nw-panel-title' }, 'Nhập địa chỉ IPv4 & Prefix CIDR'),
      ]),
      h('div', { className: 'nw-panel-content section-stack' }, [
        h('div', { className: 'snc-calc-inputs' }, [
          h('label', { className: 'nw-field' }, [
            h('span', { className: 'nw-label' }, 'Địa chỉ IPv4'),
            calcIpInput,
            calcIpError,
          ]),
          h('label', { className: 'nw-field' }, [
            h('span', { className: 'nw-label' }, 'Prefix CIDR (/0 – /32)'),
            calcPrefixSelect,
          ]),
        ]),
        calcPresetsSlot,
      ]),
    ]),
    calcResultSlot,
  ]);

  // Persistent exercise form references per exercise id so typing never loses focus.
  let mountedExerciseId = '';
  let exerciseInputMap = new Map();
  let exerciseErrorMap = new Map();
  let exerciseFeedbackSlot = null;
  let exerciseHintsSlot = null;
  let exerciseHintBtn = null;
  let exerciseNavSlot = null;
  let exerciseHeaderSlot = null;
  let exerciseWorkspaceEl = null;

  function ensureExerciseShell(vm) {
    const ex = vm.selectedExercise;
    if (mountedExerciseId === ex.id && exerciseWorkspaceEl) return;
    mountedExerciseId = ex.id;
    exerciseInputMap = new Map();
    exerciseErrorMap = new Map();

    exerciseNavSlot = h('div');
    exerciseHeaderSlot = h('div', { className: 'nw-panel-header' });
    exerciseHintsSlot = h('div');
    exerciseFeedbackSlot = h('div');

    exerciseHintBtn = h('button', {
      type: 'button',
      className: 'nw-btn nw-btn-outline nw-btn-sm',
      onClick: actions.revealHint,
    });

    const fieldsGrid = h(
      'div',
      {
        className: `snc-form-fields ${ex.fields.length > 1 ? 'snc-form-fields--two' : ''}`,
      },
      ex.fields.map((field) => {
        const inputEl = h('input', {
          type: 'text',
          className: 'nw-input mono',
          placeholder: field.placeholder,
          value: vm.answers[field.key] ?? '',
          onInput: (e) => actions.setAnswer(field.key, e.target.value),
        });
        const errorEl = h('span', { className: 'nw-field-error', hidden: true });
        exerciseInputMap.set(field.key, inputEl);
        exerciseErrorMap.set(field.key, errorEl);
        return h('label', { className: 'nw-field' }, [
          h('span', { className: 'nw-label' }, field.label),
          inputEl,
          errorEl,
        ]);
      }),
    );

    const problemCard = h(
      'div',
      { className: 'nw-panel snc-problem-card', style: { 'border-color': 'var(--yellow)' } },
      [
        exerciseHeaderSlot,
        h('div', { className: 'nw-panel-content section-stack' }, [
          h('p', { className: 'snc-problem-prompt' }, ex.prompt),
          h(
            'div',
            { className: 'snc-given-grid' },
            ex.givenEntries.map(([k, v]) =>
              h('div', { className: 'snc-given-item' }, [
                h('span', { className: 'snc-given-key' }, `${k}:`),
                h('span', { className: 'snc-given-val' }, v),
              ]),
            ),
          ),
          h(
            'form',
            {
              className: 'section-stack',
              novalidate: true,
              onSubmit: (e) => {
                e.preventDefault();
                actions.submitExercise();
              },
            },
            [
              fieldsGrid,
              h('div', { className: 'snc-actions-row' }, [
                h('div', { className: 'snc-actions-group' }, [
                  exerciseHintBtn,
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'nw-btn nw-btn-ghost nw-btn-sm',
                      onClick: actions.resetExercise,
                    },
                    [createIcon('RotateCcw', { size: 15 }), 'Làm lại'],
                  ),
                ]),
                h('div', { className: 'snc-actions-group' }, [
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'nw-btn nw-btn-secondary nw-btn-sm',
                      onClick: actions.saveDraft,
                    },
                    [createIcon('Save', { size: 15 }), 'Lưu nháp'],
                  ),
                  h(
                    'button',
                    { type: 'submit', className: 'nw-btn nw-btn-primary nw-btn-sm' },
                    [createIcon('Send', { size: 15 }), 'Nộp bài'],
                  ),
                ]),
              ]),
            ],
          ),
          exerciseHintsSlot,
          exerciseFeedbackSlot,
        ]),
      ],
    );

    exerciseWorkspaceEl = h('div', { className: 'snc-workspace' }, [
      exerciseNavSlot,
      h('div', { className: 'snc-problem-shell' }, problemCard),
    ]);
    clearAndMount(exercisesRoot, exerciseWorkspaceEl);
  }

  clearAndMount(
    rootEl,
    h('div', { className: 'snc-page' }, [
      h('header', { className: 'snc-header' }, [
        h('div', { className: 'snc-header-copy' }, [
          h('span', { className: 'eyebrow', style: { color: 'var(--yellow-fg)' } }, 'Thực hành chia mạng & nhị phân'),
          h('h1', { className: 'display-font snc-title' }, 'Tính toán Mạng & Subnetting'),
          h(
            'p',
            { className: 'snc-subtitle' },
            'Rèn luyện kỹ năng chia subnet IPv4, xác định dải host khả dụng và quan sát trực quan 32 bit mạng/host trong không gian học tập yên tĩnh.',
          ),
        ]),
        h('div', { className: 'snc-header-actions' }, focusBtn),
      ]),
      h('div', { className: 'snc-toolbar' }, [tabsHost, navToggleBtn]),
      exercisesRoot,
      calcRoot,
    ]),
  );

  function update(vm) {
    tabsWidget.update({ items: vm.tabs, activeId: vm.activeTab });

    focusBtn.className = `nw-btn nw-btn-${vm.focusMode ? 'secondary' : 'outline'} nw-btn-sm`;
    focusBtn.replaceChildren(
      createIcon(vm.focusMode ? 'EyeOff' : 'Eye', { size: 16 }),
      vm.focusMode ? 'Thoát chế độ Tập trung' : 'Chế độ Tập trung',
    );

    navToggleBtn.hidden = vm.activeTab !== 'exercises' || vm.focusMode;
    navToggleBtn.replaceChildren(
      createIcon(vm.navCollapsed ? 'PanelLeftOpen' : 'PanelLeftClose', { size: 16 }),
      vm.navCollapsed ? 'Hiện danh sách bài' : 'Thu gọn danh sách',
    );

    exercisesRoot.hidden = vm.activeTab !== 'exercises';
    calcRoot.hidden = vm.activeTab !== 'calculator';

    if (vm.activeTab === 'exercises') {
      ensureExerciseShell(vm);
      exerciseWorkspaceEl.className = `snc-workspace ${
        vm.showNavigator ? 'snc-workspace--with-nav' : 'snc-workspace--zen'
      }`;

      exerciseNavSlot.hidden = !vm.showNavigator;
      if (vm.showNavigator) {
        clearAndMount(
          exerciseNavSlot,
          h('div', { className: 'nw-panel snc-nav-panel' }, [
            h('div', { className: 'nw-panel-header' }, [
              h('h2', { className: 'nw-panel-title' }, 'Danh sách bài tập'),
              h('div', { className: 'nw-progress' }, [
                h('div', { className: 'nw-progress-label-row' }, [
                  h('span', {}, 'Tiến độ đạt'),
                  h('span', { className: 'nw-progress-label-value' }, `${vm.progressPct}%`),
                ]),
                h('div', { className: 'nw-progress-track nw-progress-track-sm' }, [
                  h('div', {
                    className: 'nw-progress-fill nw-hero-hp',
                    style: { '--progress-pct': `${vm.progressPct}%` },
                  }),
                ]),
              ]),
            ]),
            h('div', { className: 'nw-panel-content' }, [
              h(
                'div',
                { className: 'snc-nav-filters', role: 'group', 'aria-label': 'Lọc theo độ khó' },
                vm.difficulties.map((diff) =>
                  h(
                    'button',
                    {
                      type: 'button',
                      className: `snc-filter-chip ${vm.difficultyFilter === diff ? 'snc-filter-chip--active' : ''}`,
                      onClick: () => actions.setDifficultyFilter(diff),
                    },
                    diff,
                  ),
                ),
              ),
              vm.exerciseList.length === 0
                ? renderFeedbackState({
                    status: 'empty',
                    title: 'Không có bài tập',
                    message: 'Hãy chọn mức độ khó khác để tiếp tục luyện tập.',
                  })
                : h(
                    'div',
                    { className: 'snc-nav-list' },
                    vm.exerciseList.map((ex) =>
                      h(
                        'button',
                        {
                          type: 'button',
                          className: `snc-nav-item ${ex.active ? 'snc-nav-item--active' : ''}`,
                          onClick: () => actions.selectExercise(ex.id),
                        },
                        [
                          h('div', { className: 'snc-nav-item-main' }, [
                            h('span', { className: 'snc-nav-item-title' }, ex.title),
                            h('span', { className: 'snc-nav-item-meta' }, `${ex.difficulty} · ${ex.category}`),
                          ]),
                          createIcon(ex.statusMeta.icon, {
                            size: 16,
                            className: `snc-nav-status-icon ${ex.statusMeta.iconClass}`,
                          }),
                        ],
                      ),
                    ),
                  ),
            ]),
          ]),
        );
      }

      const ex = vm.selectedExercise;
      exerciseHeaderSlot.parentElement.style.setProperty(
        'border-color',
        ex.statusMeta.tone === 'green' ? 'var(--green)' : 'var(--yellow)',
      );
      clearAndMount(exerciseHeaderSlot, [
        h('div', { className: 'row-between' }, [
          h('div', { className: 'snc-problem-meta' }, [
            h('span', { className: `nw-badge nw-badge-${ex.difficultyTone}` }, ex.difficulty),
            h('span', { className: 'nw-badge nw-badge-blue' }, ex.category),
            h('span', { className: `nw-badge nw-badge-${ex.statusMeta.tone}` }, ex.statusMeta.label),
          ]),
          h('span', { className: 'mono', style: { 'font-size': '0.8125rem', color: 'var(--muted)' } }, `Bài ${ex.index + 1}/${vm.totalExercises}`),
        ]),
        h('h2', { className: 'nw-panel-title' }, ex.title),
      ]);

      ex.fields.forEach((f) => {
        const inputEl = exerciseInputMap.get(f.key);
        const errorEl = exerciseErrorMap.get(f.key);
        if (inputEl && document.activeElement !== inputEl) {
          inputEl.value = vm.answers[f.key] ?? '';
        }
        const msg = vm.fieldErrors[f.key] || '';
        if (inputEl) inputEl.classList.toggle('is-invalid', Boolean(msg));
        if (errorEl) {
          errorEl.hidden = !msg;
          errorEl.textContent = msg;
        }
      });

      const hintsDone = vm.hintLevel >= ex.hints.length;
      exerciseHintBtn.disabled = hintsDone;
      exerciseHintBtn.replaceChildren(
        createIcon('HelpCircle', { size: 15 }),
        vm.hintLevel === 0
          ? 'Gợi ý từng bước'
          : !hintsDone
            ? `Xem gợi ý ${vm.hintLevel + 1}/${ex.hints.length}`
            : 'Đã mở hết gợi ý',
      );

      if (vm.revealedHints.length > 0) {
        clearAndMount(
          exerciseHintsSlot,
          h('div', { className: 'snc-hints-box', 'aria-live': 'polite' }, [
            h('span', { className: 'eyebrow', style: { color: 'var(--blue-fg)' } }, 'Gợi ý từng bước'),
            ...vm.revealedHints.map((text, idx) =>
              h('p', { className: 'snc-hint-item' }, [h('strong', {}, `Bước ${idx + 1}: `), text]),
            ),
          ]),
        );
      } else {
        exerciseHintsSlot.replaceChildren();
      }

      if (vm.currentResult) {
        const res = vm.currentResult;
        clearAndMount(
          exerciseFeedbackSlot,
          h(
            'div',
            {
              className: `snc-feedback-box ${res.passed ? 'snc-feedback-box--pass' : 'snc-feedback-box--fail'}`,
              'aria-live': 'polite',
            },
            [
              h('div', { className: 'snc-feedback-header' }, [
                h('span', { className: 'snc-feedback-title' }, [
                  createIcon(res.passed ? 'CheckCircle2' : 'AlertCircle', {
                    size: 18,
                    className: res.passed ? 'snc-status--passed' : 'snc-status--retry',
                  }),
                  res.passed
                    ? 'Kết quả chính xác (100%)'
                    : `Chưa chính xác (${res.score}%) — Hãy kiểm tra lại`,
                ]),
                vm.nextExerciseId && res.passed
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'nw-btn nw-btn-outline nw-btn-sm',
                        onClick: () => actions.selectExercise(vm.nextExerciseId),
                      },
                      ['Bài tiếp theo', createIcon('ChevronRight', { size: 15 })],
                    )
                  : null,
              ]),
              h(
                'div',
                { className: 'snc-field-checks' },
                ex.fields.map((field) => {
                  const fr = res.fieldResults[field.key];
                  if (!fr) return null;
                  return h('div', { className: 'snc-field-check-row' }, [
                    h('span', {}, [
                      h('strong', {}, `${field.label}: `),
                      h('span', { className: 'mono' }, fr.actual || '—'),
                    ]),
                    fr.valid
                      ? h('span', { className: 'nw-badge nw-badge-green' }, 'Đúng')
                      : h('span', { className: 'nw-badge nw-badge-red' }, `Đáp án: ${fr.expected}`),
                  ]);
                }),
              ),
              h('div', {}, [
                h('span', { className: 'eyebrow', style: { color: 'var(--muted)' } }, 'Giải thích từng bước'),
                h(
                  'ol',
                  { className: 'snc-steps-list' },
                  ex.solutionSteps.map((step) => h('li', {}, step)),
                ),
              ]),
            ],
          ),
        );
      } else {
        exerciseFeedbackSlot.replaceChildren();
      }
      return;
    }

    const { calculator } = vm;
    if (document.activeElement !== calcIpInput) calcIpInput.value = calculator.ipInput;
    if (document.activeElement !== calcPrefixSelect) calcPrefixSelect.value = String(calculator.prefixInput);

    const ipErr = calculator.result.valid ? '' : calculator.result.error;
    calcIpInput.classList.toggle('is-invalid', Boolean(ipErr));
    calcIpError.hidden = !ipErr;
    calcIpError.textContent = ipErr || '';

    clearAndMount(calcPresetsSlot, [
      h('span', { className: 'snc-presets-label' }, 'Chọn nhanh:'),
      ...calculator.presets.map((preset) =>
        h(
          'button',
          {
            type: 'button',
            className: `nw-btn nw-btn-${calculator.prefixInput === preset ? 'secondary' : 'outline'} nw-btn-sm`,
            onClick: () => actions.setPrefixInput(preset),
          },
          `/${preset}`,
        ),
      ),
    ]);

    if (!calculator.result.valid) {
      calcResultSlot.replaceChildren();
      return;
    }

    const r = calculator.result;
    const stats = [
      ['Network Address', r.network],
      ['Broadcast Address', r.broadcast],
      ['Subnet Mask', r.mask],
      ['Wildcard Mask', r.wildcard],
      ['Dải Host khả dụng', `${r.firstHost} → ${r.lastHost}`],
      ['Số Host khả dụng', `${r.usableHosts.toLocaleString('vi-VN')} / ${r.totalAddresses.toLocaleString('vi-VN')}`],
      ['Lớp IP', `Class ${r.ipClass}`],
      ['Phạm vi địa chỉ', r.isPrivate ? 'Private (RFC 1918)' : 'Public'],
    ];

    clearAndMount(calcResultSlot, [
      h(
        'div',
        { className: 'snc-summary-grid' },
        stats.map(([label, value]) =>
          h('div', { className: 'snc-stat-card' }, [
            h('span', { className: 'snc-stat-label' }, label),
            h('span', { className: 'snc-stat-value' }, value),
          ]),
        ),
      ),
      h('div', { className: 'nw-panel' }, [
        h('div', { className: 'nw-panel-header' }, [
          h('h2', { className: 'nw-panel-title' }, 'Biểu diễn 32-bit Nhị phân (Network vs Host)'),
        ]),
        h('div', { className: 'nw-panel-content' }, [
          h('div', { className: 'snc-binary-legend' }, [
            h('span', {}, [
              h('span', { className: 'snc-legend-dot snc-legend-dot--net' }),
              `${r.prefix} bit Network`,
            ]),
            h('span', {}, [
              h('span', { className: 'snc-legend-dot snc-legend-dot--host' }),
              `${32 - r.prefix} bit Host`,
            ]),
          ]),
          renderBinaryRows(calculator.binaryRows),
        ]),
      ]),
      h('div', { className: 'nw-panel' }, [
        h('div', { className: 'nw-panel-header' }, [
          h('div', { className: 'row-between' }, [
            h('h2', { className: 'nw-panel-title' }, 'Giải thích từng bước & Bảng tra nhanh Subnet'),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-ghost nw-btn-sm',
                onClick: actions.toggleCheatsheet,
              },
              [
                createIcon(calculator.showCheatsheet ? 'ChevronDown' : 'ChevronRight', { size: 16 }),
                calculator.showCheatsheet ? 'Ẩn bảng tra' : 'Mở bảng tra nhanh',
              ],
            ),
          ]),
        ]),
        h('div', { className: 'nw-panel-content section-stack' }, [
          h(
            'ol',
            { className: 'snc-steps-list' },
            r.steps.map((step) => h('li', {}, step)),
          ),
          calculator.showCheatsheet
            ? h('div', { className: 'snc-cheatsheet-wrap' }, [
                h('table', { className: 'snc-cheatsheet-table' }, [
                  h('thead', {}, [
                    h('tr', {}, [
                      h('th', {}, 'CIDR'),
                      h('th', {}, 'Subnet Mask'),
                      h('th', {}, 'Block Size'),
                      h('th', {}, 'Usable Hosts'),
                    ]),
                  ]),
                  h(
                    'tbody',
                    {},
                    calculator.cheatsheetRows.map((row) =>
                      h('tr', {}, [
                        h('td', {}, row.cidr),
                        h('td', {}, row.mask),
                        h('td', {}, row.block),
                        h('td', {}, row.hosts),
                      ]),
                    ),
                  ),
                ]),
              ])
            : null,
        ]),
      ]),
    ]);
  }

  return {
    update,
    destroy() {
      tabsWidget.destroy();
      rootEl.replaceChildren();
    },
  };
}
