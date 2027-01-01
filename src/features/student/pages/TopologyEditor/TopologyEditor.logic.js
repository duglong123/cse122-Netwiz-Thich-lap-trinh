import {
  addLink,
  addNode,
  moveNode,
  patchNode,
  removeLink,
  removeNode,
} from '../../../../domain/topologyGraph.js';
import { DEVICE_CATALOG, validateTopology } from '../../../../domain/topologyValidator.js';

const STORAGE_KEY = 'netwiz_student_topologies_v1';

const STATUS_META = {
  draft: { label: 'Nháp', tone: 'yellow' },
  saved: { label: 'Đã lưu', tone: 'green' },
  archived: { label: 'Lưu trữ', tone: 'muted' },
};

export const FILTER_OPTIONS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'draft', label: 'Nháp' },
  { id: 'saved', label: 'Đã lưu' },
  { id: 'archived', label: 'Lưu trữ' },
];

export const STARTER_TEMPLATES = [
  {
    id: 'tpl-star-lan',
    title: 'Mạng Star LAN cơ bản',
    badge: 'Cơ bản',
    tone: 'green',
    description: '1 Switch trung tâm kết nối 3 máy trạm PC cùng lớp mạng 192.168.1.0/24.',
    topology: {
      nodes: [
        { id: 'n-sw1', type: 'Switch', label: 'Switch-01', ip: '', x: 264, y: 144 },
        { id: 'n-pc1', type: 'PC', label: 'PC-01', ip: '192.168.1.10', x: 72, y: 48 },
        { id: 'n-pc2', type: 'PC', label: 'PC-02', ip: '192.168.1.11', x: 264, y: 288 },
        { id: 'n-pc3', type: 'PC', label: 'PC-03', ip: '192.168.1.12', x: 456, y: 48 },
      ],
      links: [
        { id: 'l-1', from: 'n-pc1', to: 'n-sw1' },
        { id: 'l-2', from: 'n-pc2', to: 'n-sw1' },
        { id: 'l-3', from: 'n-pc3', to: 'n-sw1' },
      ],
    },
  },
  {
    id: 'tpl-router-server',
    title: 'LAN kết nối Router-Server',
    badge: 'Chuẩn',
    tone: 'blue',
    description: 'Mô hình văn phòng nhỏ gồm Router cổng mặc định, Switch, Server nội bộ và 2 PC.',
    topology: {
      nodes: [
        { id: 'n-rt1', type: 'Router', label: 'Router-GW', ip: '192.168.1.1', x: 96, y: 144 },
        { id: 'n-sw1', type: 'Switch', label: 'Switch-Core', ip: '', x: 288, y: 144 },
        { id: 'n-sv1', type: 'Server', label: 'Web-Server', ip: '192.168.1.50', x: 480, y: 48 },
        { id: 'n-pc1', type: 'PC', label: 'PC-KeToan', ip: '192.168.1.10', x: 288, y: 288 },
        { id: 'n-pc2', type: 'PC', label: 'PC-KyThuat', ip: '192.168.1.11', x: 480, y: 240 },
      ],
      links: [
        { id: 'l-1', from: 'n-rt1', to: 'n-sw1' },
        { id: 'l-2', from: 'n-sw1', to: 'n-sv1' },
        { id: 'l-3', from: 'n-sw1', to: 'n-pc1' },
        { id: 'l-4', from: 'n-sw1', to: 'n-pc2' },
      ],
    },
  },
  {
    id: 'tpl-debug-dup-ip',
    title: 'Bài tập sửa lỗi IP trùng',
    badge: 'Thực hành gỡ lỗi',
    tone: 'yellow',
    description: 'Sơ đồ có sẵn lỗi trùng IPv4 và một thiết bị chưa nối dây để bạn tự chẩn đoán và sửa.',
    topology: {
      nodes: [
        { id: 'n-rt1', type: 'Router', label: 'Router-01', ip: '192.168.1.1', x: 96, y: 144 },
        { id: 'n-sw1', type: 'Switch', label: 'Switch-01', ip: '', x: 288, y: 144 },
        { id: 'n-pc1', type: 'PC', label: 'PC-A', ip: '192.168.1.10', x: 480, y: 48 },
        { id: 'n-pc2', type: 'PC', label: 'PC-B', ip: '192.168.1.10', x: 480, y: 240 },
        { id: 'n-pc3', type: 'PC', label: 'PC-CoLap', ip: '192.168.1.25', x: 96, y: 288 },
      ],
      links: [
        { id: 'l-1', from: 'n-rt1', to: 'n-sw1' },
        { id: 'l-2', from: 'n-sw1', to: 'n-pc1' },
        { id: 'l-3', from: 'n-sw1', to: 'n-pc2' },
      ],
    },
  },
];

const cloneTopology = (topo) => ({
  nodes: (topo?.nodes ?? []).map((n) => ({ ...n })),
  links: (topo?.links ?? []).map((l) => ({ ...l })),
});

function readSavedTopologies() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedTopologies(items) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* ignore storage quota errors */
  }
}

function getFixTip(code) {
  switch (code) {
    case 'empty':
      return 'Chọn một thiết bị trên thanh công cụ của bảng vẽ hoặc nạp nhanh từ tab "Mẫu nhanh".';
    case 'isolated':
      return 'Bật công cụ "Nối" trên bảng vẽ, nhấp vào thiết bị này rồi nhấp vào Switch hoặc Router để kết nối.';
    case 'invalid_ip':
      return 'Chọn thiết bị trên bảng vẽ và nhập địa chỉ IPv4 hợp lệ (ví dụ: 192.168.1.10).';
    case 'duplicate_ip':
      return 'Đổi địa chỉ IPv4 của một trong các thiết bị bị trùng sang số host khác (ví dụ: .11, .12).';
    case 'self_link':
      return 'Chọn dây nối tự vòng và xóa đi để tránh lặp gói tin.';
    case 'duplicate_link':
      return 'Xóa bớt dây nối trùng giữa hai thiết bị để sơ đồ gọn và rõ ràng hơn.';
    default:
      return 'Kiểm tra lại cấu hình thiết bị và kết nối trên bảng vẽ.';
  }
}

function formatDateTime(iso) {
  if (!iso) return 'Vừa xong';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    });
  } catch {
    return 'Vừa xong';
  }
}

const DEVICES_LIST = Object.values(DEVICE_CATALOG).map(({ type, label }) => ({ type, label }));

import { deviceService } from '../../../../services/api/deviceService.js';

export function createTopologyEditorLogic({ store, loadDevices = deviceService.getDevices }) {
  let templates = [];
  async function refreshDevices() {
    try {
      const rows = await loadDevices();
      templates = rows.filter(row => Object.hasOwn(DEVICE_CATALOG, row.type) && row.name && row.id)
        .map(({ type, name, id, ip }) => ({ type, label: name, templateId: id, ip }));
    } catch {
      return; // Built-in tools remain usable offline.
    }
    bumpBoard();
    notify();
  }
  let savedList = readSavedTopologies();
  let activeId = null;
  let title = STARTER_TEMPLATES[0].title;
  let status = 'draft';
  let workingGraph = cloneTopology(STARTER_TEMPLATES[0].topology);
  let selectedNodeId = null;
  let selectedLinkId = null;
  let isDirty = false;
  let focusMode = false;
  let drawerTab = 'templates';
  let listFilter = 'all';
  let boardRevision = 1;
  let confirmSeq = 0;
  let pendingConfirm = null;
  let idCounter = 100;
  const listeners = new Set();

  function nextId(prefix) {
    idCounter += 1;
    return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
  }

  function suggestIp(type) {
    const spec = DEVICE_CATALOG[type];
    if (!spec?.needsIp || !spec.defaultIpPrefix) return '';
    const used = new Set(workingGraph.nodes.map((n) => n.ip));
    for (let host = 10; host < 250; host += 1) {
      const candidate = `${spec.defaultIpPrefix}${host}`;
      if (!used.has(candidate)) return candidate;
    }
    return '';
  }

  function bumpBoard() {
    boardRevision += 1;
  }

  function openConfirm(config) {
    confirmSeq += 1;
    pendingConfirm = { ...config, key: `${config.kind}:${confirmSeq}` };
    notify();
  }

  function applyLoadTemplate(tpl) {
    activeId = null;
    title = tpl.title;
    status = 'draft';
    workingGraph = cloneTopology(tpl.topology);
    selectedNodeId = null;
    selectedLinkId = null;
    isDirty = false;
    bumpBoard();
    store.addToast({ type: 'info', title: `Đã nạp mẫu "${tpl.title}"` });
  }

  function applyNewBlank() {
    activeId = null;
    title = 'Sơ đồ mạng mới';
    status = 'draft';
    workingGraph = { nodes: [], links: [] };
    selectedNodeId = null;
    selectedLinkId = null;
    isDirty = false;
    bumpBoard();
  }

  function applyLoadSaved(item) {
    activeId = item.id;
    title = item.title;
    status = item.status;
    workingGraph = cloneTopology(item.topology);
    selectedNodeId = null;
    selectedLinkId = null;
    isDirty = false;
    bumpBoard();
    store.addToast({ type: 'info', title: `Đã mở sơ đồ "${item.title}"` });
  }

  function applyResetBoard() {
    workingGraph = { nodes: [], links: [] };
    selectedNodeId = null;
    selectedLinkId = null;
    isDirty = true;
    bumpBoard();
  }

  function guardDirtyOrRun(message, run) {
    if (!isDirty) {
      run();
      notify();
      return;
    }
    openConfirm({
      kind: 'discard',
      title: 'Bỏ thay đổi chưa lưu?',
      message,
      confirmLabel: 'Tiếp tục',
      cancelLabel: 'Ở lại',
      onConfirm: run,
    });
  }

  function getViewModel() {
    const validation = validateTopology(workingGraph);
    const errorCount = validation.issues.filter((i) => i.severity === 'error').length;
    const activeSavedCount = savedList.filter((s) => s.status !== 'archived').length;
    const filteredSaved = (listFilter === 'all' ? savedList : savedList.filter((item) => item.status === listFilter)).map(
      (item) => ({
        ...item,
        active: item.id === activeId,
        statusMeta: STATUS_META[item.status] || STATUS_META.draft,
        nodeCount: item.topology?.nodes?.length ?? 0,
        linkCount: item.topology?.links?.length ?? 0,
        updatedLabel: formatDateTime(item.updatedAt),
      }),
    );

    return {
      title,
      status,
      statusMeta: STATUS_META[status] || STATUS_META.draft,
      isDirty,
      focusMode,
      drawerTab,
      listFilter,
      filterOptions: FILTER_OPTIONS,
      drawerTabs: [
        { id: 'templates', label: 'Mẫu nhanh' },
        { id: 'saved', label: `Sơ đồ (${activeSavedCount})` },
        { id: 'diagnostics', label: `Chẩn đoán (${validation.issues.length})` },
      ],
      templates: STARTER_TEMPLATES.map((tpl) => ({
        id: tpl.id,
        title: tpl.title,
        badge: tpl.badge,
        tone: tpl.tone,
        description: tpl.description,
        nodeCount: tpl.topology.nodes.length,
        linkCount: tpl.topology.links.length,
      })),
      savedItems: filteredSaved,
      nodeCount: workingGraph.nodes.length,
      linkCount: workingGraph.links.length,
      validationValid: validation.valid,
      errorCount,
      issues: validation.issues.map((issue) => ({
        ...issue,
        fixTip: getFixTip(issue.code),
      })),
      boardRevision,
      board: {
        nodes: workingGraph.nodes,
        links: workingGraph.links,
        devices: [...DEVICES_LIST, ...templates],
        nodeId: selectedNodeId,
        linkId: selectedLinkId,
        issues: validation.issues,
      },
      pendingConfirm: pendingConfirm
        ? {
            isOpen: true,
            key: pendingConfirm.key,
            title: pendingConfirm.title,
            message: pendingConfirm.message,
            confirmLabel: pendingConfirm.confirmLabel,
            cancelLabel: pendingConfirm.cancelLabel,
          }
        : { isOpen: false, key: 'closed' },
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
      if (listeners.size === 1) void refreshDevices();
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      setTitle(raw) {
        title = String(raw ?? '');
        isDirty = true;
        notify();
      },
      saveTopology(targetStatus = 'saved') {
        const cleanTitle = title.trim() || 'Sơ đồ mạng chưa đặt tên';
        const now = new Date().toISOString();
        const nextRecordId = activeId || nextId('topo');
        const record = {
          id: nextRecordId,
          title: cleanTitle,
          status: targetStatus,
          topology: cloneTopology(workingGraph),
          updatedAt: now,
        };
        const exists = savedList.some((item) => item.id === nextRecordId);
        savedList = exists
          ? savedList.map((item) => (item.id === nextRecordId ? record : item))
          : [record, ...savedList];
        writeSavedTopologies(savedList);
        activeId = nextRecordId;
        title = cleanTitle;
        status = targetStatus;
        isDirty = false;
        store.addToast({
          type: 'success',
          title:
            targetStatus === 'saved'
              ? `Đã lưu sơ đồ "${cleanTitle}"`
              : `Đã lưu bản nháp "${cleanTitle}"`,
        });
        notify();
      },
      checkNetwork() {
        focusMode = false;
        drawerTab = 'diagnostics';
        const validation = validateTopology(workingGraph);
        if (validation.valid && workingGraph.nodes.length > 0) {
          store.addToast({ type: 'success', title: 'Sơ đồ hợp lệ, không phát hiện lỗi cấu hình.' });
        } else {
          store.addToast({
            type: 'warning',
            title: `Phát hiện ${validation.issues.length} mục cần xem lại.`,
          });
        }
        notify();
      },
      toggleFocusMode() {
        focusMode = !focusMode;
        notify();
      },
      setDrawerTab(tab) {
        drawerTab = ['templates', 'saved', 'diagnostics'].includes(tab) ? tab : 'templates';
        notify();
      },
      setListFilter(filter) {
        listFilter = filter;
        notify();
      },
      openDiagnostics() {
        focusMode = false;
        drawerTab = 'diagnostics';
        notify();
      },
      requestLoadTemplate(templateId) {
        const tpl = STARTER_TEMPLATES.find((t) => t.id === templateId);
        if (!tpl) return;
        guardDirtyOrRun(
          `Bạn đang có thay đổi chưa lưu. Nạp mẫu "${tpl.title}" sẽ ghi đè bảng vẽ hiện tại.`,
          () => applyLoadTemplate(tpl),
        );
      },
      requestNewBlank() {
        guardDirtyOrRun(
          'Bạn đang có thay đổi chưa lưu. Tạo bảng vẽ trống sẽ xóa thay đổi hiện tại.',
          applyNewBlank,
        );
      },
      requestLoadSaved(id) {
        const item = savedList.find((s) => s.id === id);
        if (!item) return;
        guardDirtyOrRun(
          `Bạn đang có thay đổi chưa lưu. Mở "${item.title}" sẽ bỏ các thay đổi chưa lưu.`,
          () => applyLoadSaved(item),
        );
      },
      duplicateSaved(id) {
        const item = savedList.find((s) => s.id === id);
        if (!item) return;
        const copy = {
          id: nextId('topo'),
          title: `${item.title} (Bản sao)`,
          status: 'draft',
          topology: cloneTopology(item.topology),
          updatedAt: new Date().toISOString(),
        };
        savedList = [copy, ...savedList];
        writeSavedTopologies(savedList);
        store.addToast({ type: 'success', title: `Đã nhân bản "${item.title}"` });
        notify();
      },
      requestToggleArchive(id) {
        const item = savedList.find((s) => s.id === id);
        if (!item) return;
        const isArchived = item.status === 'archived';
        openConfirm({
          kind: 'archive',
          title: isArchived ? 'Khôi phục sơ đồ' : 'Chuyển sơ đồ vào lưu trữ',
          message: isArchived
            ? `Khôi phục sơ đồ "${item.title}" về danh sách Đã lưu?`
            : `Chuyển sơ đồ "${item.title}" vào mục Lưu trữ? Bạn vẫn có thể khôi phục lại sau.`,
          confirmLabel: isArchived ? 'Khôi phục' : 'Lưu trữ',
          cancelLabel: 'Hủy',
          onConfirm: () => {
            const nextStatus = isArchived ? 'saved' : 'archived';
            savedList = savedList.map((s) =>
              s.id === item.id ? { ...s, status: nextStatus, updatedAt: new Date().toISOString() } : s,
            );
            writeSavedTopologies(savedList);
            if (activeId === item.id) status = nextStatus;
            store.addToast({
              type: 'info',
              title: isArchived
                ? `Đã khôi phục "${item.title}"`
                : `Đã chuyển "${item.title}" vào lưu trữ`,
            });
          },
        });
      },
      confirmPending() {
        const fn = pendingConfirm?.onConfirm;
        pendingConfirm = null;
        fn?.();
        notify();
      },
      cancelPending() {
        pendingConfirm = null;
        notify();
      },
      onRequestAddNode({ type, x, y, templateId }) {
        const template = templates.find(item => item.templateId === templateId && item.type === type);
        const spec = DEVICE_CATALOG[type];
        if (!spec) return;
        const count = workingGraph.nodes.filter((n) => n.type === type).length + 1;
        const id = nextId('node');
        workingGraph = addNode(workingGraph, {
          id,
          type,
          label: template?.label ?? `${spec.label}-${count}`,
          ip: template?.ip && !workingGraph.nodes.some(node => node.ip === template.ip)
            ? template.ip : suggestIp(type),
          x,
          y,
        });
        selectedNodeId = id;
        selectedLinkId = null;
        isDirty = true;
        bumpBoard();
        notify();
      },
      onRequestMoveNode({ nodeId, x, y }) {
        workingGraph = moveNode(workingGraph, { nodeId, x, y });
        isDirty = true;
        bumpBoard();
        notify();
      },
      onRequestConnect({ fromId, toId }) {
        const next = addLink(workingGraph, { id: nextId('link'), fromId, toId });
        if (next.links.length !== workingGraph.links.length) {
          workingGraph = next;
          isDirty = true;
          bumpBoard();
          notify();
        }
      },
      onSelectEntity({ nodeId, linkId }) {
        selectedNodeId = nodeId ?? null;
        selectedLinkId = linkId ?? null;
        bumpBoard();
        notify();
      },
      onRequestPatchNode({ nodeId, patch }) {
        workingGraph = patchNode(workingGraph, { nodeId, patch });
        isDirty = true;
        bumpBoard();
        notify();
      },
      onRequestDelete({ nodeId, linkId }) {
        if (nodeId != null) {
          workingGraph = removeNode(workingGraph, nodeId);
          if (selectedNodeId === nodeId) selectedNodeId = null;
          isDirty = true;
          bumpBoard();
          notify();
        } else if (linkId != null) {
          workingGraph = removeLink(workingGraph, linkId);
          if (selectedLinkId === linkId) selectedLinkId = null;
          isDirty = true;
          bumpBoard();
          notify();
        }
      },
      onRequestReset() {
        guardDirtyOrRun(
          'Bạn đang có thay đổi chưa lưu. Đặt lại bảng vẽ sẽ xóa toàn bộ thiết bị hiện tại.',
          applyResetBoard,
        );
      },
    },
    destroy() {
      listeners.clear();
    },
  };
}
