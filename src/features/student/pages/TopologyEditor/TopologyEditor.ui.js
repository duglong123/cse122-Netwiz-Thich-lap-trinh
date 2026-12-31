import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';
import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';
import { createConfirmDialog } from '../../../../components/ui/Modal/Modal.ui.js';
import { createTopologyBoard } from '../../../../components/ui/TopologyBoard/TopologyBoard.ui.js';

export function mountTopologyEditorUI(rootEl, actions, geometry) {
  const titleInput = h('input', {
    type: 'text',
    className: 'ste-title-input',
    'aria-label': 'Tên sơ đồ mạng',
    placeholder: 'Nhập tên sơ đồ mạng...',
    onInput: (e) => actions.setTitle(e.target.value),
  });
  const statusBadgeEl = h('span', { className: 'nw-badge nw-badge-yellow' });
  const dirtyNoteEl = h('span', { className: 'ste-dirty-note', hidden: true }, 'Chưa lưu thay đổi');

  const focusBtn = h('button', {
    type: 'button',
    className: 'nw-btn nw-btn-ghost nw-btn-sm',
    onClick: actions.toggleFocusMode,
  });

  const boardHost = h('div');
  const boardWidget = createTopologyBoard(
    boardHost,
    { nodes: [], links: [], devices: [], geometry, nodeId: null, linkId: null, issues: [] },
    {
      onRequestAddNode: actions.onRequestAddNode,
      onRequestMoveNode: actions.onRequestMoveNode,
      onRequestConnect: actions.onRequestConnect,
      onSelectEntity: actions.onSelectEntity,
      onRequestPatchNode: actions.onRequestPatchNode,
      onRequestDelete: actions.onRequestDelete,
      onRequestValidate: actions.checkNetwork,
      onRequestReset: actions.onRequestReset,
    },
  );

  const summaryBarEl = h('div', { className: 'ste-summary-bar' });

  const tabsHost = h('div');
  const tabsWidget = createTabs(tabsHost, { items: [], activeId: 'templates' }, {
    onTabSelect: (id) => actions.setDrawerTab(id),
  });
  const drawerBodySlot = h('div');
  const drawerEl = h('aside', { className: 'ste-drawer', 'aria-label': 'Bảng hỗ trợ thiết kế' }, [
    h('div', { className: 'ste-drawer-header' }, [
      h('span', { className: 'eyebrow', style: { color: 'var(--blue-fg)' } }, 'Không gian thực hành'),
    ]),
    tabsHost,
    drawerBodySlot,
  ]);

  const workspaceEl = h('div', { className: 'ste-workspace' }, [
    h('div', { className: 'ste-canvas-col' }, [boardHost, summaryBarEl]),
    drawerEl,
  ]);

  const confirmHost = h('div');
  const confirmWidget = createConfirmDialog(confirmHost, { isOpen: false }, {
    onClose: actions.cancelPending,
    onConfirm: actions.confirmPending,
  });

  clearAndMount(
    rootEl,
    h('section', { className: 'ste-page', 'aria-label': 'Trình thiết kế tô pô mạng' }, [
      h('header', { className: 'ste-topbar' }, [
        h('div', { className: 'ste-topbar-identity' }, [
          h('div', { className: 'ste-title-wrap' }, titleInput),
          statusBadgeEl,
          dirtyNoteEl,
        ]),
        h('div', { className: 'ste-topbar-actions' }, [
          h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-outline nw-btn-sm',
              onClick: () => actions.saveTopology('draft'),
            },
            [createIcon('FilePlus2', { size: 15 }), 'Lưu nháp'],
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-primary nw-btn-sm',
              onClick: () => actions.saveTopology('saved'),
            },
            [createIcon('Save', { size: 15 }), 'Lưu sơ đồ'],
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-secondary nw-btn-sm',
              onClick: actions.checkNetwork,
            },
            [createIcon('Stethoscope', { size: 15 }), 'Kiểm tra mạng'],
          ),
          focusBtn,
        ]),
      ]),
      workspaceEl,
      confirmHost,
    ]),
  );

  let lastBoardRevision = -1;
  let lastConfirmKey = 'closed';

  function update(vm) {
    if (document.activeElement !== titleInput) {
      titleInput.value = vm.title;
    }
    statusBadgeEl.className = `nw-badge nw-badge-${vm.statusMeta.tone}`;
    statusBadgeEl.textContent = vm.statusMeta.label;
    dirtyNoteEl.hidden = !vm.isDirty;

    focusBtn.replaceChildren(
      createIcon(vm.focusMode ? 'Minimize2' : 'Maximize2', { size: 15 }),
      vm.focusMode ? 'Hiện bảng bên' : 'Chế độ tập trung',
    );
    workspaceEl.className = `ste-workspace ${vm.focusMode ? 'ste-workspace--focus' : ''}`;
    drawerEl.hidden = vm.focusMode;

    // Only update TopologyBoard when graph/selection/issues changed so typing title won't interrupt canvas.
    if (vm.boardRevision !== lastBoardRevision) {
      lastBoardRevision = vm.boardRevision;
      boardWidget.update({ ...vm.board, geometry });
    }

    clearAndMount(summaryBarEl, [
      h('div', { className: 'ste-summary-metrics' }, [
        h('span', { className: 'ste-metric' }, [
          createIcon('Network', { size: 15 }),
          'Thiết bị: ',
          h('span', { className: 'ste-metric-value' }, String(vm.nodeCount)),
        ]),
        h('span', { className: 'ste-metric' }, [
          'Liên kết: ',
          h('span', { className: 'ste-metric-value' }, String(vm.linkCount)),
        ]),
        vm.nodeCount === 0
          ? h('span', { className: 'nw-badge nw-badge-muted' }, 'Chưa có thiết bị')
          : vm.validationValid
            ? h('span', { className: 'nw-badge nw-badge-green' }, [
                createIcon('CheckCircle2', { size: 13 }),
                'Mạng hợp lệ',
              ])
            : h('span', { className: 'nw-badge nw-badge-red' }, [
                createIcon('ShieldAlert', { size: 13 }),
                `${vm.errorCount} lỗi cần xử lý`,
              ]),
      ]),
      !vm.validationValid
        ? h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-outline nw-btn-sm',
              onClick: actions.openDiagnostics,
            },
            'Xem hướng dẫn sửa',
          )
        : null,
    ]);

    if (!vm.focusMode) {
      tabsWidget.update({ items: vm.drawerTabs, activeId: vm.drawerTab });

      if (vm.drawerTab === 'templates') {
        clearAndMount(
          drawerBodySlot,
          h('div', { className: 'ste-drawer-body' }, [
            h(
              'p',
              { className: 'ste-drawer-intro' },
              'Chọn một sơ đồ mẫu để khởi tạo nhanh hoặc thực hành tìm và sửa lỗi cấu hình IP.',
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-outline nw-btn-sm',
                onClick: actions.requestNewBlank,
              },
              [createIcon('FilePlus2', { size: 15 }), 'Tạo bảng vẽ trống'],
            ),
            h(
              'div',
              { className: 'ste-card-list' },
              vm.templates.map((tpl) =>
                h('div', { className: 'ste-item-card' }, [
                  h('div', { className: 'ste-item-head' }, [
                    h('h4', { className: 'ste-item-title' }, tpl.title),
                    h('span', { className: `nw-badge nw-badge-${tpl.tone}` }, tpl.badge),
                  ]),
                  h('p', { className: 'ste-item-desc' }, tpl.description),
                  h('div', { className: 'ste-item-meta' }, [
                    h('span', {}, `${tpl.nodeCount} thiết bị`),
                    h('span', {}, '•'),
                    h('span', {}, `${tpl.linkCount} liên kết`),
                  ]),
                  h('div', { className: 'ste-item-actions' }, [
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'nw-btn nw-btn-secondary nw-btn-sm',
                        onClick: () => actions.requestLoadTemplate(tpl.id),
                      },
                      'Nạp vào bảng',
                    ),
                  ]),
                ]),
              ),
            ),
          ]),
        );
      } else if (vm.drawerTab === 'saved') {
        clearAndMount(
          drawerBodySlot,
          h('div', { className: 'ste-drawer-body' }, [
            h(
              'div',
              { className: 'ste-filter-row', role: 'group', 'aria-label': 'Lọc theo trạng thái' },
              vm.filterOptions.map((opt) =>
                h(
                  'button',
                  {
                    type: 'button',
                    className: `ste-filter-chip ${vm.listFilter === opt.id ? 'ste-filter-chip--active' : ''}`,
                    onClick: () => actions.setListFilter(opt.id),
                  },
                  opt.label,
                ),
              ),
            ),
            vm.savedItems.length === 0
              ? renderFeedbackState({
                  status: 'empty',
                  title: 'Chưa có sơ đồ phù hợp',
                  message: 'Lưu bản nháp hoặc sơ đồ hoàn chỉnh để quản lý và mở lại bất cứ lúc nào.',
                })
              : h(
                  'div',
                  { className: 'ste-card-list' },
                  vm.savedItems.map((item) =>
                    h('div', { className: `ste-item-card ${item.active ? 'ste-item-card--active' : ''}` }, [
                      h('div', { className: 'ste-item-head' }, [
                        h('h4', { className: 'ste-item-title' }, item.title),
                        h('span', { className: `nw-badge nw-badge-${item.statusMeta.tone}` }, item.statusMeta.label),
                      ]),
                      h('div', { className: 'ste-item-meta' }, [
                        h('span', {}, `${item.nodeCount} thiết bị`),
                        h('span', {}, '•'),
                        h('span', {}, `${item.linkCount} dây`),
                        h('span', {}, '•'),
                        h('span', {}, item.updatedLabel),
                      ]),
                      h('div', { className: 'ste-item-actions' }, [
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'nw-btn nw-btn-secondary nw-btn-sm',
                            onClick: () => actions.requestLoadSaved(item.id),
                          },
                          'Mở',
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'nw-btn nw-btn-ghost nw-btn-sm',
                            onClick: () => actions.duplicateSaved(item.id),
                          },
                          [createIcon('Copy', { size: 14 }), 'Nhân bản'],
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'nw-btn nw-btn-ghost nw-btn-sm',
                            onClick: () => actions.requestToggleArchive(item.id),
                          },
                          [
                            createIcon(item.status === 'archived' ? 'ArchiveRestore' : 'Archive', { size: 14 }),
                            item.status === 'archived' ? 'Khôi phục' : 'Lưu trữ',
                          ],
                        ),
                      ]),
                    ]),
                  ),
                ),
          ]),
        );
      } else {
        clearAndMount(
          drawerBodySlot,
          h('div', { className: 'ste-drawer-body' }, [
            h(
              'p',
              { className: 'ste-drawer-intro' },
              'Danh sách kiểm tra tự động cập nhật theo thay đổi trên bảng vẽ, giúp bạn sửa từng bước nhẹ nhàng.',
            ),
            vm.issues.length === 0
              ? h('div', { className: 'ste-diag-card ste-diag-card--ok' }, [
                  h('div', { className: 'ste-item-head' }, [
                    h('span', { className: 'nw-badge nw-badge-green' }, [
                      createIcon('CheckCircle2', { size: 13 }),
                      'Đạt chuẩn cơ bản',
                    ]),
                  ]),
                  h('p', { className: 'ste-diag-msg' }, 'Tất cả thiết bị đều đã kết nối và có IPv4 hợp lệ.'),
                  h(
                    'p',
                    { className: 'ste-diag-tip' },
                    'Bạn có thể lưu sơ đồ này hoặc tiếp tục mở rộng thêm nhánh mạng mới.',
                  ),
                ])
              : h(
                  'div',
                  { className: 'ste-card-list' },
                  vm.issues.map((issue) => {
                    const isErr = issue.severity === 'error';
                    return h(
                      'div',
                      { className: `ste-diag-card ${isErr ? 'ste-diag-card--error' : 'ste-diag-card--warning'}` },
                      [
                        h('div', { className: 'ste-item-head' }, [
                          h('span', { className: `nw-badge nw-badge-${isErr ? 'red' : 'yellow'}` }, isErr ? 'Cần sửa' : 'Gợi ý'),
                        ]),
                        h('p', { className: 'ste-diag-msg' }, issue.message),
                        h('p', { className: 'ste-diag-tip' }, [
                          h('strong', {}, 'Gợi ý sửa: '),
                          issue.fixTip,
                        ]),
                      ],
                    );
                  }),
                ),
          ]),
        );
      }
    }

    if (vm.pendingConfirm.key !== lastConfirmKey) {
      lastConfirmKey = vm.pendingConfirm.key;
      confirmWidget.update(vm.pendingConfirm);
    }
  }

  return {
    update,
    destroy() {
      boardWidget.destroy();
      tabsWidget.destroy();
      confirmWidget.destroy();
      rootEl.replaceChildren();
    },
  };
}
