import { h, svgEl, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';

export function mountPacketPreviewUI(rootEl, actions) {
  let playTimer = null;
  let activeIntervalMs = null;

  function stopTimer() {
    if (playTimer !== null) {
      clearInterval(playTimer);
      playTimer = null;
      activeIntervalMs = null;
    }
  }

  function syncTimer(isPlaying, intervalMs) {
    if (!isPlaying) {
      stopTimer();
      return;
    }
    if (playTimer !== null && activeIntervalMs === intervalMs) return;
    stopTimer();
    activeIntervalMs = intervalMs;
    playTimer = setInterval(() => actions.tickStep(), intervalMs);
  }

  function buildStageSvg(scenario, currentStep, calmMode) {
    const nodes = scenario.nodes;
    const activeNodeIdx = Math.min(currentStep.activeNodeIndex, nodes.length - 1);
    const svgWidth = 560;
    const startX = 74;
    const endX = svgWidth - 74;
    const stepX = nodes.length > 1 ? (endX - startX) / (nodes.length - 1) : 0;

    const links = nodes.slice(0, -1).map((node, idx) => {
      const x1 = startX + idx * stepX + 46;
      const x2 = startX + (idx + 1) * stepX - 46;
      const isLinkActive =
        (currentStep.direction === 'forward' && idx === activeNodeIdx - 1) ||
        (currentStep.direction === 'return' && idx === activeNodeIdx) ||
        idx === activeNodeIdx;

      return svgEl('line', {
        x1,
        y1: 72,
        x2,
        y2: 72,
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
          x: cx - 48,
          y: 40,
          width: 96,
          height: 64,
          rx: 10,
          fill: isActive ? 'var(--yellow-soft)' : 'var(--stage-node)',
          stroke: isActive ? 'var(--yellow)' : 'var(--line-strong)',
          'stroke-width': isActive ? 2.2 : 1.3,
        }),
        svgEl(
          'text',
          {
            x: cx,
            y: 64,
            'text-anchor': 'middle',
            fill: 'var(--text)',
            'font-size': 10.5,
            'font-weight': 700,
          },
          node.label,
        ),
        svgEl(
          'text',
          {
            x: cx,
            y: 81,
            'text-anchor': 'middle',
            fill: 'var(--muted)',
            'font-size': 8.8,
            'font-family': 'JetBrains Mono, monospace',
          },
          node.ip,
        ),
        svgEl(
          'text',
          {
            x: cx,
            y: 95,
            'text-anchor': 'middle',
            fill: 'var(--muted)',
            'font-size': 8,
          },
          node.role,
        ),
      ]);
    });

    const badgeX = startX + activeNodeIdx * stepX;
    const pduBadge = svgEl('g', {}, [
      svgEl('rect', { x: badgeX - 36, y: 10, width: 72, height: 22, rx: 6, fill: 'var(--blue)' }),
      svgEl(
        'text',
        {
          x: badgeX,
          y: 25,
          'text-anchor': 'middle',
          fill: 'var(--on-accent)',
          'font-size': 9.5,
          'font-weight': 700,
          'font-family': 'JetBrains Mono, monospace',
        },
        currentStep.pdu,
      ),
    ]);

    const footerLabel = svgEl(
      'text',
      {
        x: svgWidth / 2,
        y: 134,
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
        viewBox: `0 0 ${svgWidth} 156`,
        className: 'gpp-svg',
        role: 'img',
        'aria-label': `Sơ đồ truyền gói tin: ${scenario.title}`,
      },
      [...links, ...nodeGroups, pduBadge, footerLabel],
    );
  }

  function update(vm) {
    syncTimer(vm.isPlaying, vm.intervalMs);

    if (vm.isEmpty) {
      clearAndMount(
        rootEl,
        renderFeedbackState({
          status: 'empty',
          title: 'Chưa có kịch bản xem trước',
          message: 'Không tìm thấy dữ liệu mô phỏng gói tin mẫu.',
        }),
      );
      return;
    }

    const { scenario, currentStep, inspect } = vm;

    const header = h('header', { className: 'gpp-header' }, [
      h('div', { className: 'gpp-header-copy' }, [
        h('span', { className: 'eyebrow', style: { color: 'var(--blue-fg)' } }, 'Mô phỏng gói tin · Chế độ xem trước'),
        h('h1', { className: 'display-font gpp-title' }, 'Hành trình gói tin qua 4 tầng TCP/IP'),
        h(
          'p',
          { className: 'gpp-subtitle' },
          'Chọn một kịch bản thực tế và bấm từng bước để xem dữ liệu được đóng gói, định tuyến và mở gói như thế nào.',
        ),
      ]),
      h(
        'div',
        { className: 'gpp-scenario-pills', role: 'group', 'aria-label': 'Chọn kịch bản xem trước' },
        vm.scenarios.map((item) =>
          h(
            'button',
            {
              type: 'button',
              className: 'gpp-pill',
              'aria-pressed': String(item.selected),
              onClick: () => actions.selectScenario(item.id),
            },
            [
              h('span', {}, item.title),
              h('span', { className: `nw-badge nw-badge-${item.selected ? 'yellow' : 'muted'}` }, item.level),
            ],
          ),
        ),
      ),
    ]);

    const stagePanel = h('div', { className: 'nw-panel gpp-stage-panel' }, [
      h('div', { className: 'nw-panel-header' }, [
        h('h2', { className: 'nw-panel-title' }, scenario.title),
        h('span', { className: 'nw-badge nw-badge-blue' }, scenario.protocol),
      ]),
      h('div', { className: 'nw-panel-content gpp-stage-body' }, [
        h('div', { className: 'gpp-svg-scroll' }, buildStageSvg(scenario, currentStep, vm.calmMode)),
        h('div', {}, [
          h('p', { className: 'gpp-stack-label' }, 'Chồng giao thức TCP/IP (nhấn để nhảy tới tầng tương ứng)'),
          h(
            'div',
            { className: 'gpp-layer-stack' },
            vm.layerStates.map((layer) =>
              h(
                'button',
                {
                  type: 'button',
                  className: 'gpp-layer-btn',
                  'aria-pressed': String(layer.active),
                  disabled: !layer.enabled,
                  onClick: () => actions.selectLayer(layer.id),
                },
                [
                  h('span', { className: 'mono gpp-layer-pdu', style: { color: layer.colorVar } }, layer.pdu),
                  h('span', { className: 'gpp-layer-name' }, layer.shortLabel),
                ],
              ),
            ),
          ),
        ]),
        h('div', { className: 'gpp-transport' }, [
          h('div', { className: 'gpp-transport-controls' }, [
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
                vm.isPlaying ? 'Tạm dừng' : 'Tự chạy',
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
            h('span', { className: 'mono gpp-step-counter' }, `Bước ${vm.stepIndex + 1}/${vm.totalSteps}`),
          ]),
          h('div', { className: 'nw-progress' }, [
            h('div', { className: 'nw-progress-label-row' }, [
              h('span', {}, 'Tiến độ mô phỏng'),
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
    ]);

    const readingPanel = h(
      'div',
      { className: 'nw-panel gpp-reading-panel gpp-reading-card', style: { 'border-color': 'var(--blue)' } },
      [
        h('div', { className: 'nw-panel-header' }, [
          h('h2', { className: 'nw-panel-title' }, 'Giải thích từng bước'),
          h('span', { className: 'nw-badge nw-badge-green' }, inspect?.pdu || currentStep.pdu),
        ]),
        h('div', { className: 'nw-panel-content gpp-reading-body' }, [
          h('div', { className: 'gpp-step-meta' }, [
            h('span', { className: 'nw-badge nw-badge-blue' }, currentStep.layer),
            h(
              'span',
              { className: 'nw-badge nw-badge-muted' },
              currentStep.direction === 'return' ? 'Phản hồi' : 'Chiều đi',
            ),
          ]),
          h('h2', { className: 'gpp-step-heading' }, currentStep.title),
          h('div', {}, [
            h('p', { className: 'gpp-explain-label' }, 'Chuyện gì đang xảy ra ở bước này?'),
            h('p', { className: 'gpp-explain-text' }, inspect?.explanation || currentStep.explanation),
          ]),
          h(
            'div',
            { className: 'gpp-header-strip', 'aria-label': 'Thông số Header của gói tin' },
            (inspect?.headers || []).map((row) =>
              h('div', { className: 'gpp-header-row mono' }, [
                h('span', { className: 'gpp-header-key' }, row.key),
                h('span', { className: 'gpp-header-val' }, row.value),
              ]),
            ),
          ),
          h('div', { className: 'gpp-takeaway-wrap' }, [
            h(
              'button',
              {
                type: 'button',
                className: 'gpp-takeaway-toggle',
                'aria-expanded': String(vm.takeawayOpen),
                onClick: actions.toggleTakeaway,
              },
              [
                h('span', {}, 'Ghi nhớ nhanh'),
                createIcon(vm.takeawayOpen ? 'ChevronUp' : 'ChevronDown', { size: 16 }),
              ],
            ),
            vm.takeawayOpen ? h('p', { className: 'gpp-takeaway-content' }, currentStep.takeaway) : null,
          ]),
          h('div', { className: 'gpp-cta-bar' }, [
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-outline nw-btn-sm',
                onClick: actions.openDiscovery,
              },
              [createIcon('Compass', { size: 15 }), 'Mở danh mục khóa học'],
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-primary nw-btn-sm',
                onClick: actions.openLogin,
              },
              [createIcon('LogIn', { size: 15 }), 'Đăng nhập để lưu tiến độ & thực hành đầy đủ'],
            ),
          ]),
        ]),
      ],
    );

    clearAndMount(rootEl, h('div', { className: 'gpp-page' }, [header, h('div', { className: 'gpp-split' }, [stagePanel, readingPanel])]));
  }

  return {
    update,
    destroy() {
      stopTimer();
      rootEl.replaceChildren();
    },
  };
}
