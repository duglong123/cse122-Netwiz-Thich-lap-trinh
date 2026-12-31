import { h, svgEl, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';
import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';

export function mountPacketSimulationUI(rootEl, actions) {
  let playTimer = null;
  let activeIntervalMs = null;
  let presetsPopulated = false;
  let lastResetSeq = 0;

  function stopTimer() {
    if (playTimer !== null) {
      clearInterval(playTimer);
      playTimer = null;
      activeIntervalMs = null;
    }
  }

  function syncTimer(isPlaying, intervalMs) {
    if (!isPlaying) return stopTimer();
    if (playTimer !== null && activeIntervalMs === intervalMs) return;
    stopTimer();
    activeIntervalMs = intervalMs;
    playTimer = setInterval(() => actions.tickStep(), intervalMs);
  }

  const tabsHost = h('div');
  const tabsWidget = createTabs(tabsHost, { items: [], activeId: 'explain' }, {
    onTabSelect: (id) => actions.setTab(id),
  });

  // Stable custom scenario form so typing never loses focus.
  const srcIpInput = h('input', {
    type: 'text',
    className: 'nw-input mono',
    value: '192.168.10.15',
    placeholder: '192.168.10.15',
  });
  const srcIpError = h('span', { className: 'nw-field-error', hidden: true });

  const dstIpInput = h('input', {
    type: 'text',
    className: 'nw-input mono',
    value: '10.20.30.40',
    placeholder: '10.20.30.40',
  });
  const dstIpError = h('span', { className: 'nw-field-error', hidden: true });

  const protoSelect = h('select', {
    className: 'nw-select',
    onChange: (e) => {
      const nextDefault = actions.getDefaultPayload(e.target.value);
      if (nextDefault) payloadInput.value = nextDefault;
    },
  });

  const payloadInput = h('input', {
    type: 'text',
    className: 'nw-input mono',
    value: 'GET /api/status HTTP/1.1',
    placeholder: 'GET /api/status HTTP/1.1',
  });
  const payloadError = h('span', { className: 'nw-field-error', hidden: true });

  const customFormPanel = h('div', { className: 'nw-panel', style: { 'border-color': 'var(--blue)' } }, [
    h('div', { className: 'nw-panel-header' }, [
      h('h2', { className: 'nw-panel-title' }, 'Tạo kịch bản tùy chỉnh'),
      h('span', { className: 'nw-badge nw-badge-blue' }, 'IPv4 · TCP/UDP'),
    ]),
    h('div', { className: 'nw-panel-content' }, [
      h(
        'form',
        {
          className: 'sps-custom-form',
          novalidate: true,
          onSubmit: (e) => {
            e.preventDefault();
            actions.createCustomScenario({
              srcIp: srcIpInput.value,
              dstIp: dstIpInput.value,
              protocol: protoSelect.value,
              payload: payloadInput.value,
            });
          },
        },
        [
          h('label', { className: 'nw-field' }, [
            h('span', { className: 'nw-label' }, 'Địa chỉ IPv4 nguồn'),
            srcIpInput,
            srcIpError,
          ]),
          h('label', { className: 'nw-field' }, [
            h('span', { className: 'nw-label' }, 'Địa chỉ IPv4 đích'),
            dstIpInput,
            dstIpError,
          ]),
          h('label', { className: 'nw-field' }, [
            h('span', { className: 'nw-label' }, 'Giao thức ứng dụng'),
            protoSelect,
          ]),
          h('label', { className: 'nw-field' }, [
            h('span', { className: 'nw-label' }, 'Nội dung thông điệp (Payload)'),
            payloadInput,
            payloadError,
          ]),
          h('div', { className: 'sps-form-actions' }, [
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-ghost nw-btn-sm',
                onClick: actions.toggleCustomForm,
              },
              'Hủy',
            ),
            h('button', { type: 'submit', className: 'nw-btn nw-btn-primary nw-btn-sm' }, [
              createIcon('Plus', { size: 15 }),
              'Lưu & Mô phỏng ngay',
            ]),
          ]),
        ],
      ),
    ]),
  ]);

  const customToggleBtn = h('button', {
    type: 'button',
    className: 'nw-btn nw-btn-outline nw-btn-sm',
    onClick: actions.toggleCustomForm,
  });
  const focusBtn = h('button', {
    type: 'button',
    className: 'nw-btn nw-btn-outline nw-btn-sm',
    onClick: actions.toggleFocusMode,
  });
  const scenariosSlot = h('div', { className: 'sps-scenario-grid' });
  const librarySection = h('section', { className: 'sps-library-section', 'aria-label': 'Thư viện kịch bản và tạo mới' }, [
    customFormPanel,
    scenariosSlot,
  ]);
  const splitSlot = h('div');

  clearAndMount(
    rootEl,
    h('div', { className: 'sps-page' }, [
      h('header', { className: 'sps-topbar' }, [
        h('div', { className: 'sps-topbar-left' }, [
          h('span', { className: 'eyebrow', style: { color: 'var(--yellow)' } }, 'Phòng Lab Gói Tin · Sinh viên'),
          h('h1', { className: 'display-font sps-title' }, 'Mô phỏng truyền gói tin & Đóng gói TCP/IP'),
        ]),
        h('div', { className: 'sps-topbar-actions' }, [customToggleBtn, focusBtn]),
      ]),
      librarySection,
      splitSlot,
    ]),
  );

  function setErr(input, errEl, msg) {
    input.classList.toggle('is-invalid', Boolean(msg));
    errEl.hidden = !msg;
    errEl.textContent = msg || '';
  }

  function buildStageSvg(scenario, currentStep, calmMode) {
    const nodes = scenario.nodes;
    const activeNodeIdx = Math.min(currentStep.activeNodeIndex, nodes.length - 1);
    const svgWidth = 580;
    const startX = 76;
    const endX = svgWidth - 76;
    const stepX = nodes.length > 1 ? (endX - startX) / (nodes.length - 1) : 0;
    const activeNodeX = startX + activeNodeIdx * stepX;

    const links = nodes.slice(0, -1).map((node, idx) => {
      const x1 = startX + idx * stepX + 48;
      const x2 = startX + (idx + 1) * stepX - 48;
      const isLinkActive =
        (currentStep.direction === 'forward' && idx === activeNodeIdx - 1) ||
        (currentStep.direction === 'return' && idx === activeNodeIdx) ||
        idx === activeNodeIdx;

      return svgEl('line', {
        x1,
        y1: 78,
        x2,
        y2: 78,
        stroke: isLinkActive ? 'var(--yellow)' : 'var(--line-strong)',
        'stroke-width': isLinkActive ? 3 : 2,
        className: isLinkActive && !calmMode ? 'net-flow-dash' : null,
      });
    });

    const nodeGroups = nodes.map((node, idx) => {
      const cx = startX + idx * stepX;
      const isActive = idx === activeNodeIdx;
      return svgEl('g', {}, [
        svgEl('rect', {
          x: cx - 50,
          y: 44,
          width: 100,
          height: 68,
          rx: 10,
          fill: isActive ? 'var(--yellow-soft)' : 'var(--stage-node)',
          stroke: isActive ? 'var(--yellow)' : 'var(--line-strong)',
          'stroke-width': isActive ? 2.2 : 1.3,
        }),
        svgEl(
          'text',
          { x: cx, y: 67, 'text-anchor': 'middle', fill: 'var(--text)', 'font-size': 10.5, 'font-weight': 700 },
          node.label,
        ),
        svgEl(
          'text',
          {
            x: cx,
            y: 84,
            'text-anchor': 'middle',
            fill: 'var(--muted)',
            'font-size': 8.6,
            'font-family': 'JetBrains Mono, monospace',
          },
          node.ip,
        ),
        svgEl(
          'text',
          { x: cx, y: 100, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 8 },
          node.role,
        ),
      ]);
    });

    const pill = svgEl(
      'g',
      {
        className: 'sps-packet-pill',
        style: { transform: `translate(${activeNodeX}px, 12px)` },
      },
      [
        svgEl('rect', { x: -42, y: 0, width: 84, height: 24, rx: 6, fill: 'var(--blue)' }),
        svgEl(
          'text',
          {
            x: 0,
            y: 16,
            'text-anchor': 'middle',
            fill: 'var(--on-accent)',
            'font-size': 9.5,
            'font-weight': 700,
            'font-family': 'JetBrains Mono, monospace',
          },
          currentStep.pdu,
        ),
      ],
    );

    const footer = svgEl(
      'text',
      {
        x: svgWidth / 2,
        y: 144,
        'text-anchor': 'middle',
        fill: 'var(--muted)',
        'font-size': 9.5,
        'font-family': 'JetBrains Mono, monospace',
      },
      `${currentStep.direction === 'return' ? 'Chiều phản hồi (Return)' : 'Chiều gửi đi (Forward)'} · ${currentStep.layer}`,
    );

    return svgEl(
      'svg',
      {
        viewBox: `0 0 ${svgWidth} 164`,
        className: 'sps-svg',
        role: 'img',
        'aria-label': `Sơ đồ truyền gói tin ${scenario.title}`,
      },
      [...links, ...nodeGroups, pill, footer],
    );
  }

  function copyCli(snippet) {
    if (!snippet) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(snippet)
        .then(() => actions.notifyCopied())
        .catch(() => actions.notifyCopyFailed());
    } else {
      actions.notifyCopyFailed();
    }
  }

  function update(vm) {
    syncTimer(vm.isPlaying, vm.intervalMs);

    if (!presetsPopulated) {
      clearAndMount(
        protoSelect,
        vm.protocolPresets.map((p) => h('option', { value: p.id }, p.label)),
      );
      presetsPopulated = true;
    }

    if (vm.formResetSeq !== lastResetSeq) {
      lastResetSeq = vm.formResetSeq;
      payloadInput.value = actions.getDefaultPayload(protoSelect.value) || 'GET /api/status HTTP/1.1';
    }

    setErr(srcIpInput, srcIpError, vm.formErrors.srcIp);
    setErr(dstIpInput, dstIpError, vm.formErrors.dstIp);
    setErr(payloadInput, payloadError, vm.formErrors.payload);

    customToggleBtn.hidden = vm.focusMode;
    customToggleBtn.className = `nw-btn nw-btn-${vm.showCustomForm ? 'secondary' : 'outline'} nw-btn-sm`;
    customToggleBtn.replaceChildren(createIcon('Plus', { size: 15 }), 'Tạo kịch bản tùy chỉnh');

    focusBtn.className = `nw-btn nw-btn-${vm.focusMode ? 'primary' : 'outline'} nw-btn-sm`;
    focusBtn.replaceChildren(
      createIcon(vm.focusMode ? 'Eye' : 'EyeOff', { size: 15 }),
      vm.focusMode ? 'Thoát chế độ tập trung' : 'Chế độ tập trung',
    );

    librarySection.hidden = vm.focusMode;
    customFormPanel.hidden = !vm.showCustomForm;

    clearAndMount(
      scenariosSlot,
      vm.scenarios.map((item) =>
        h('div', { className: `sps-scenario-card ${item.selected ? 'is-active' : ''}` }, [
          h('div', { className: 'sps-scenario-head' }, [
            h(
              'button',
              {
                type: 'button',
                className: 'sps-scenario-select',
                onClick: () => actions.selectScenario(item.id),
              },
              [
                h('span', { className: 'sps-scenario-title' }, item.title),
                h('p', { className: 'sps-scenario-summary' }, item.summary),
              ],
            ),
            item.isCustom
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'sps-delete-btn',
                    'aria-label': `Xóa kịch bản ${item.title}`,
                    title: 'Xóa kịch bản tùy chỉnh',
                    onClick: () => actions.deleteCustomScenario(item.id),
                  },
                  createIcon('Trash2', { size: 14 }),
                )
              : null,
          ]),
          h('div', { className: 'sps-scenario-meta' }, [
            h('span', { className: `nw-badge nw-badge-${item.selected ? 'yellow' : 'muted'}` }, item.level),
            h('span', { className: 'nw-badge nw-badge-blue' }, item.protocol),
            h('span', { className: 'mono', style: { 'font-size': '0.76rem', color: 'var(--muted)' } }, `${item.stepCount} bước`),
          ]),
        ]),
      ),
    );

    if (vm.isEmpty) {
      clearAndMount(
        splitSlot,
        renderFeedbackState({
          status: 'empty',
          title: 'Chưa có kịch bản mô phỏng',
          message: 'Hãy tạo một kịch bản mới hoặc khôi phục danh sách mặc định.',
        }),
      );
      return;
    }

    const { scenario, currentStep, inspect } = vm;
    tabsWidget.update({ items: vm.inspectorTabs, activeId: vm.activeTab });

    const tabContent =
      vm.activeTab === 'explain'
        ? h('div', { className: 'sps-reading-measure' }, [
            h('div', { className: 'sps-scenario-meta' }, [
              h('span', { className: 'nw-badge nw-badge-blue' }, currentStep.layer),
              h(
                'span',
                { className: 'nw-badge nw-badge-muted' },
                currentStep.direction === 'return' ? 'Chiều phản hồi' : 'Chiều gửi đi',
              ),
            ]),
            h('h2', { className: 'sps-step-title' }, currentStep.title),
            h('p', { className: 'sps-explain-text' }, inspect?.explanation || currentStep.explanation),
            h(
              'div',
              { className: 'sps-header-table', 'aria-label': 'Chi tiết Header' },
              (inspect?.headers || []).map((row) =>
                h('div', { className: 'sps-header-row mono' }, [
                  h('span', { className: 'sps-header-key' }, row.key),
                  h('span', { className: 'sps-header-val' }, row.value),
                ]),
              ),
            ),
            h('div', { className: 'sps-takeaway-box' }, [
              h('strong', {}, 'Điểm cần nhớ: '),
              currentStep.takeaway,
            ]),
          ])
        : vm.activeTab === 'cli'
          ? h('div', { className: 'sps-cli-box' }, [
              h('p', { className: 'sps-explain-text' }, 'Lệnh kiểm tra hoặc bắt gói tin thực tế tương ứng với bước hiện tại:'),
              h('pre', { className: 'mono sps-cli-pre' }, h('code', {}, currentStep.cliSnippet)),
              h('div', {}, [
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-outline nw-btn-sm',
                    onClick: () => copyCli(currentStep.cliSnippet),
                  },
                  [createIcon('Copy', { size: 15 }), 'Sao chép lệnh CLI'],
                ),
              ]),
            ])
          : h(
              'div',
              { className: 'sps-layer-compare' },
              vm.layerStates.map((layer) =>
                h('div', { className: `sps-compare-item ${layer.active ? 'is-active' : ''}` }, [
                  h('div', { className: 'sps-compare-top' }, [
                    h('strong', { style: { color: 'var(--text)' } }, layer.shortLabel),
                    h('span', { className: `nw-badge nw-badge-${layer.active ? 'yellow' : 'muted'}` }, layer.pdu),
                  ]),
                  h('p', { className: 'sps-compare-desc' }, layer.description),
                ]),
              ),
            );

    clearAndMount(
      splitSlot,
      h('div', { className: 'sps-split' }, [
        h('div', { className: 'nw-panel sps-stage-panel' }, [
          h('div', { className: 'nw-panel-header' }, [
            h('h2', { className: 'nw-panel-title' }, scenario.title),
            h('span', { className: 'nw-badge nw-badge-blue' }, `${scenario.protocol} · Port ${scenario.port}`),
          ]),
          h('div', { className: 'nw-panel-content sps-stage-body' }, [
            h('div', { className: 'sps-svg-scroll' }, buildStageSvg(scenario, currentStep, vm.calmMode)),
            h(
              'div',
              { className: 'sps-layer-bar', role: 'group', 'aria-label': 'Tầng đóng gói và mở gói' },
              vm.layerStates.map((layer) =>
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'sps-layer-btn',
                    'aria-pressed': String(layer.active),
                    disabled: !layer.enabled,
                    onClick: () => actions.selectLayer(layer.id),
                  },
                  [
                    h('span', { className: 'mono sps-layer-pdu', style: { color: layer.colorVar } }, layer.pdu),
                    h('span', { className: 'sps-layer-name' }, layer.shortLabel),
                  ],
                ),
              ),
            ),
            h('div', { className: 'sps-playback' }, [
              h('div', { className: 'sps-playback-row' }, [
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-outline nw-btn-sm',
                    disabled: vm.atStart,
                    onClick: actions.prevStep,
                  },
                  [createIcon('ArrowLeft', { size: 15 }), 'Bước trước'],
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: `nw-btn nw-btn-${vm.isPlaying ? 'secondary' : 'primary'} nw-btn-sm`,
                    'aria-pressed': String(vm.isPlaying),
                    onClick: actions.togglePlay,
                  },
                  [
                    createIcon(vm.isPlaying ? 'Pause' : 'Play', { size: 15 }),
                    vm.isPlaying ? 'Tạm dừng' : 'Phát',
                  ],
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-outline nw-btn-sm',
                    disabled: vm.atEnd,
                    onClick: actions.nextStep,
                  },
                  ['Bước tiếp', createIcon('ArrowRight', { size: 15 })],
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-ghost nw-btn-sm',
                    onClick: actions.resetSteps,
                  },
                  [createIcon('RotateCcw', { size: 15 }), 'Đặt lại'],
                ),
                h(
                  'div',
                  { className: 'sps-speed-group', role: 'group', 'aria-label': 'Tốc độ phát' },
                  vm.speedOptions.map((opt) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'mono sps-speed-btn',
                        'aria-pressed': String(vm.speed === opt),
                        onClick: () => actions.setSpeed(opt),
                      },
                      `${opt}x`,
                    ),
                  ),
                ),
              ]),
              h('div', { className: 'nw-progress' }, [
                h('div', { className: 'nw-progress-label-row' }, [
                  h('span', {}, `Bước ${vm.stepIndex + 1} / ${vm.totalSteps}`),
                  h('span', { className: 'nw-progress-label-value' }, `${vm.progressPct}%`),
                ]),
                h('div', { className: 'nw-progress-track nw-progress-track-sm' }, [
                  h('div', {
                    className: 'nw-progress-fill',
                    style: { '--progress-pct': `${vm.progressPct}%` },
                  }),
                ]),
              ]),
            ]),
          ]),
        ]),
        h(
          'div',
          { className: 'nw-panel sps-inspector-panel sps-inspector-card', style: { 'border-color': 'var(--blue)' } },
          [
            h('div', { className: 'nw-panel-header' }, [
              h('h2', { className: 'nw-panel-title' }, 'Trình kiểm tra gói tin'),
              h('span', { className: 'nw-badge nw-badge-green' }, currentStep.pdu),
            ]),
            h('div', { className: 'nw-panel-content sps-inspector-body' }, [
              h('div', { className: 'sps-checkpoint-bar' }, [
                h('span', { style: { display: 'inline-flex', 'align-items': 'center', gap: '6px' } }, [
                  createIcon('CheckCircle2', { size: 14 }),
                  'Đã xem ',
                  h('strong', { className: 'mono' }, `${vm.visitedCount}/${vm.totalSteps}`),
                  ' bước',
                ]),
                h(
                  'span',
                  { className: `nw-badge nw-badge-${vm.visitedCount === vm.totalSteps ? 'green' : 'muted'}` },
                  vm.visitedCount === vm.totalSteps ? 'Hoàn thành kịch bản' : 'Đang khám phá',
                ),
              ]),
              tabsHost,
              tabContent,
            ]),
          ],
        ),
      ]),
    );
  }

  return {
    update,
    destroy() {
      stopTimer();
      tabsWidget.destroy();
      rootEl.replaceChildren();
    },
  };
}
