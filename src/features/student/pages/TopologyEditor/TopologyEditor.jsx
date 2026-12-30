import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Copy,
  FilePlus2,
  FolderOpen,
  Layers,
  Maximize2,
  Minimize2,
  Network,
  Save,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { deviceService } from '../../../../services/api/deviceService';
import { DEVICE_CATALOG, validateTopology } from '../../../../domain/topologyValidator';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Eyebrow } from '../../../../components/ui/Panel/Panel';
import { Tabs } from '../../../../components/ui/Tabs/Tabs';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { ConfirmDialog } from '../../../../components/ui/Modal/Modal';
import { TopologyBoard } from '../../../../components/ui/TopologyBoard/TopologyBoard';
import './TopologyEditor.layout.css';

const STORAGE_KEY = 'netwiz_student_topologies_v1';

const STATUS_META = {
  draft: { label: 'Nháp', tone: 'yellow' },
  saved: { label: 'Đã lưu', tone: 'green' },
  archived: { label: 'Lưu trữ', tone: 'muted' },
};

const FILTER_OPTIONS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'draft', label: 'Nháp' },
  { id: 'saved', label: 'Đã lưu' },
  { id: 'archived', label: 'Lưu trữ' },
];

const STARTER_TEMPLATES = [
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

const readSavedTopologies = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeSavedTopologies = (items) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
};

const getFixTip = (code) => {
  switch (code) {
    case 'empty':
      return 'Chọn một thiết bị trên thanh công cụ của bảng vẽ hoặc nạp nhanh từ tab "Mẫu nhanh".';
    case 'isolated':
      return 'Bật công cụ "Nối dây" trên bảng vẽ, nhấp vào thiết bị này rồi nhấp vào Switch hoặc Router để kết nối.';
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
};

const formatDateTime = (iso) => {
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
};

export const TopologyEditor = () => {
  const { addToast } = useApp();

  const [savedList, setSavedList] = useState(() => readSavedTopologies());
  const [activeId, setActiveId] = useState(null);
  const [title, setTitle] = useState('Mạng Star LAN cơ bản');
  const [status, setStatus] = useState('draft');
  const [topology, setTopology] = useState(() => cloneTopology(STARTER_TEMPLATES[0].topology));
  const [dirty, setDirty] = useState(false);
  const [deviceTemplates, setDeviceTemplates] = useState([]);

  const [focusMode, setFocusMode] = useState(false);
  const [drawerTab, setDrawerTab] = useState('templates');
  const [listFilter, setListFilter] = useState('all');
  const [archiveTarget, setArchiveTarget] = useState(null);

  useEffect(() => {
    writeSavedTopologies(savedList);
  }, [savedList]);

  useEffect(() => {
    let active = true;
    deviceService.getDevices()
      .then((templates) => {
        if (active && Array.isArray(templates)) {
          setDeviceTemplates(templates.filter((template) =>
            template && typeof template.id === 'string' &&
            typeof template.name === 'string' && template.name.trim() &&
            Object.hasOwn(DEVICE_CATALOG, template.type)
          ));
        }
      })
      .catch(() => {
        // The built-in toolbar remains available when the Mock API is offline.
      });
    return () => { active = false; };
  }, []);

  const validation = useMemo(() => validateTopology(topology), [topology]);
  const errorCount = useMemo(
    () => validation.issues.filter((i) => i.severity === 'error').length,
    [validation.issues],
  );

  const handleTopologyChange = useCallback((nextTopo) => {
    setTopology(nextTopo);
    setDirty(true);
  }, []);

  const persistTopology = useCallback(
    (targetStatus) => {
      const cleanTitle = title.trim() || 'Sơ đồ mạng chưa đặt tên';
      const now = new Date().toISOString();
      const nextId = activeId || `topo-${Date.now()}`;

      setSavedList((prev) => {
        const exists = prev.some((item) => item.id === nextId);
        const record = {
          id: nextId,
          title: cleanTitle,
          status: targetStatus,
          topology: cloneTopology(topology),
          updatedAt: now,
        };
        if (exists) {
          return prev.map((item) => (item.id === nextId ? record : item));
        }
        return [record, ...prev];
      });

      setActiveId(nextId);
      setTitle(cleanTitle);
      setStatus(targetStatus);
      setDirty(false);

      addToast({
        type: 'success',
        message:
          targetStatus === 'saved'
            ? `Đã lưu sơ đồ "${cleanTitle}".`
            : `Đã lưu bản nháp "${cleanTitle}".`,
      });
    },
    [activeId, addToast, title, topology],
  );

  const handleCheckNetwork = useCallback(() => {
    setFocusMode(false);
    setDrawerTab('diagnostics');
    if (validation.valid && topology.nodes.length > 0) {
      addToast({ type: 'success', message: 'Sơ đồ hợp lệ, không phát hiện lỗi cấu hình.' });
    } else {
      addToast({
        type: 'warning',
        message: `Phát hiện ${validation.issues.length} mục cần xem lại trong tab Chẩn đoán.`,
      });
    }
  }, [addToast, topology.nodes.length, validation.issues.length, validation.valid]);

  const handleBoardValidate = useCallback((result) => {
    if (!result.valid) {
      setDrawerTab('diagnostics');
    }
  }, []);

  const handleResetBoard = useCallback(() => {
    setTopology({ nodes: [], links: [] });
    setDirty(true);
  }, []);

  const handleLoadTemplate = useCallback(
    (tpl) => {
      setActiveId(null);
      setTitle(tpl.title);
      setStatus('draft');
      setTopology(cloneTopology(tpl.topology));
      setDirty(true);
      addToast({ type: 'info', message: `Đã nạp mẫu "${tpl.title}" vào bảng vẽ.` });
    },
    [addToast],
  );

  const handleNewBlank = useCallback(() => {
    setActiveId(null);
    setTitle('Sơ đồ mạng mới');
    setStatus('draft');
    setTopology({ nodes: [], links: [] });
    setDirty(false);
  }, []);

  const handleLoadSaved = useCallback(
    (item) => {
      setActiveId(item.id);
      setTitle(item.title);
      setStatus(item.status);
      setTopology(cloneTopology(item.topology));
      setDirty(false);
      addToast({ type: 'info', message: `Đã mở sơ đồ "${item.title}".` });
    },
    [addToast],
  );

  const handleDuplicateSaved = useCallback(
    (item) => {
      const copyRecord = {
        id: `topo-${Date.now()}`,
        title: `${item.title} (Bản sao)`,
        status: 'draft',
        topology: cloneTopology(item.topology),
        updatedAt: new Date().toISOString(),
      };
      setSavedList((prev) => [copyRecord, ...prev]);
      addToast({ type: 'success', message: `Đã nhân bản "${item.title}".` });
    },
    [addToast],
  );

  const handleConfirmArchiveToggle = useCallback(() => {
    if (!archiveTarget) return;
    const isArchived = archiveTarget.status === 'archived';
    const nextStatus = isArchived ? 'saved' : 'archived';

    setSavedList((prev) =>
      prev.map((item) =>
        item.id === archiveTarget.id
          ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
          : item,
      ),
    );

    if (activeId === archiveTarget.id) {
      setStatus(nextStatus);
    }

    addToast({
      type: 'info',
      message: isArchived
        ? `Đã khôi phục "${archiveTarget.title}".`
        : `Đã chuyển "${archiveTarget.title}" vào lưu trữ.`,
    });
    setArchiveTarget(null);
  }, [activeId, addToast, archiveTarget]);

  const filteredSaved = useMemo(() => {
    if (listFilter === 'all') return savedList;
    return savedList.filter((item) => item.status === listFilter);
  }, [listFilter, savedList]);

  const statusMeta = STATUS_META[status] || STATUS_META.draft;

  const drawerTabs = [
    { id: 'templates', label: 'Mẫu nhanh', icon: <Layers size={15} /> },
    {
      id: 'saved',
      label: 'Sơ đồ của tôi',
      icon: <FolderOpen size={15} />,
      badge: savedList.filter((s) => s.status !== 'archived').length,
    },
    {
      id: 'diagnostics',
      label: 'Chẩn đoán',
      icon: <Stethoscope size={15} />,
      badge: validation.issues.length,
    },
  ];

  return (
    <section className="ste-page" aria-label="Trình thiết kế tô pô mạng">
      <header className="ste-topbar">
        <div className="ste-topbar-identity">
          <div className="ste-title-wrap">
            <input
              type="text"
              className="ste-title-input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
              aria-label="Tên sơ đồ mạng"
              placeholder="Nhập tên sơ đồ mạng..."
            />
          </div>
          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
          {dirty && <span className="ste-dirty-note">Chưa lưu thay đổi</span>}
        </div>

        <div className="ste-topbar-actions">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<FilePlus2 size={15} />}
            onClick={() => persistTopology('draft')}
          >
            Lưu nháp
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Save size={15} />}
            onClick={() => persistTopology('saved')}
          >
            Lưu sơ đồ
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Stethoscope size={15} />}
            onClick={handleCheckNetwork}
          >
            Kiểm tra mạng
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={focusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            onClick={() => setFocusMode((prev) => !prev)}
          >
            {focusMode ? 'Hiện bảng bên' : 'Chế độ tập trung'}
          </Button>
        </div>
      </header>

      <div className={`ste-workspace ${focusMode ? 'ste-workspace--focus' : ''}`}>
        <div className="ste-canvas-col">
          <TopologyBoard
            value={topology}
            deviceTemplates={deviceTemplates}
            onChange={handleTopologyChange}
            onValidate={handleBoardValidate}
            onReset={handleResetBoard}
          />

          <div className="ste-summary-bar">
            <div className="ste-summary-metrics">
              <span className="ste-metric">
                <Network size={15} />
                Thiết bị: <span className="ste-metric-value">{topology.nodes.length}</span>
              </span>
              <span className="ste-metric">
                Liên kết: <span className="ste-metric-value">{topology.links.length}</span>
              </span>
              {topology.nodes.length === 0 ? (
                <Badge tone="muted">Chưa có thiết bị</Badge>
              ) : validation.valid ? (
                <Badge tone="green" icon={<CheckCircle2 size={13} />}>
                  Mạng hợp lệ
                </Badge>
              ) : (
                <Badge tone="red" icon={<ShieldAlert size={13} />}>
                  {errorCount} lỗi cần xử lý
                </Badge>
              )}
            </div>

            {!validation.valid && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFocusMode(false);
                  setDrawerTab('diagnostics');
                }}
              >
                Xem hướng dẫn sửa
              </Button>
            )}
          </div>
        </div>

        {!focusMode && (
          <aside className="ste-drawer" aria-label="Bảng hỗ trợ thiết kế">
            <div className="ste-drawer-header">
              <Eyebrow color="var(--blue-fg)">Không gian thực hành</Eyebrow>
            </div>

            <Tabs tabs={drawerTabs} activeTab={drawerTab} onChange={setDrawerTab} />

            {drawerTab === 'templates' && (
              <div className="ste-drawer-body">
                <p className="ste-drawer-intro">
                  Chọn một sơ đồ mẫu để khởi tạo nhanh hoặc thực hành tìm và sửa lỗi cấu hình IP.
                </p>
                <Button variant="outline" size="sm" leftIcon={<FilePlus2 size={15} />} onClick={handleNewBlank}>
                  Tạo bảng vẽ trống
                </Button>
                <div className="ste-card-list">
                  {STARTER_TEMPLATES.map((tpl) => (
                    <div key={tpl.id} className="ste-item-card">
                      <div className="ste-item-head">
                        <h4 className="ste-item-title">{tpl.title}</h4>
                        <Badge tone={tpl.tone}>{tpl.badge}</Badge>
                      </div>
                      <p className="ste-item-desc">{tpl.description}</p>
                      <div className="ste-item-meta">
                        <span>{tpl.topology.nodes.length} thiết bị</span>
                        <span>•</span>
                        <span>{tpl.topology.links.length} liên kết</span>
                      </div>
                      <div className="ste-item-actions">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleLoadTemplate(tpl)}
                        >
                          Nạp vào bảng
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {drawerTab === 'saved' && (
              <div className="ste-drawer-body">
                <div className="ste-filter-row" role="group" aria-label="Lọc theo trạng thái">
                  {FILTER_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`ste-filter-chip ${listFilter === opt.id ? 'ste-filter-chip--active' : ''}`}
                      onClick={() => setListFilter(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {filteredSaved.length === 0 ? (
                  <EmptyState
                    icon={<FolderOpen size={24} />}
                    title="Chưa có sơ đồ phù hợp"
                    description="Lưu bản nháp hoặc sơ đồ hoàn chỉnh để quản lý và mở lại bất cứ lúc nào."
                  />
                ) : (
                  <div className="ste-card-list">
                    {filteredSaved.map((item) => {
                      const meta = STATUS_META[item.status] || STATUS_META.draft;
                      const isActive = item.id === activeId;
                      return (
                        <div
                          key={item.id}
                          className={`ste-item-card ${isActive ? 'ste-item-card--active' : ''}`}
                        >
                          <div className="ste-item-head">
                            <h4 className="ste-item-title">{item.title}</h4>
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                          </div>
                          <div className="ste-item-meta">
                            <span>{item.topology?.nodes?.length ?? 0} thiết bị</span>
                            <span>•</span>
                            <span>{item.topology?.links?.length ?? 0} dây</span>
                            <span>•</span>
                            <span>{formatDateTime(item.updatedAt)}</span>
                          </div>
                          <div className="ste-item-actions">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleLoadSaved(item)}
                            >
                              Mở
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              leftIcon={<Copy size={14} />}
                              onClick={() => handleDuplicateSaved(item)}
                            >
                              Nhân bản
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              leftIcon={
                                item.status === 'archived' ? (
                                  <ArchiveRestore size={14} />
                                ) : (
                                  <Archive size={14} />
                                )
                              }
                              onClick={() => setArchiveTarget(item)}
                            >
                              {item.status === 'archived' ? 'Khôi phục' : 'Lưu trữ'}
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {drawerTab === 'diagnostics' && (
              <div className="ste-drawer-body">
                <p className="ste-drawer-intro">
                  Danh sách kiểm tra tự động cập nhật theo thay đổi trên bảng vẽ, giúp bạn sửa từng bước nhẹ nhàng.
                </p>

                {validation.issues.length === 0 ? (
                  <div className="ste-diag-card ste-diag-card--ok">
                    <div className="ste-item-head">
                      <Badge tone="green" icon={<CheckCircle2 size={13} />}>
                        Đạt chuẩn cơ bản
                      </Badge>
                    </div>
                    <p className="ste-diag-msg">Tất cả thiết bị đều đã kết nối và có IPv4 hợp lệ.</p>
                    <p className="ste-diag-tip">
                      Bạn có thể lưu sơ đồ này hoặc tiếp tục mở rộng thêm nhánh mạng mới.
                    </p>
                  </div>
                ) : (
                  <div className="ste-card-list">
                    {validation.issues.map((issue) => {
                      const isErr = issue.severity === 'error';
                      return (
                        <div
                          key={issue.id}
                          className={`ste-diag-card ${isErr ? 'ste-diag-card--error' : 'ste-diag-card--warning'}`}
                        >
                          <div className="ste-item-head">
                            <Badge tone={isErr ? 'red' : 'yellow'}>
                              {isErr ? 'Cần sửa' : 'Gợi ý'}
                            </Badge>
                          </div>
                          <p className="ste-diag-msg">{issue.message}</p>
                          <p className="ste-diag-tip">
                            <strong>Gợi ý sửa:</strong> {getFixTip(issue.code)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </aside>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleConfirmArchiveToggle}
        tone={archiveTarget?.status === 'archived' ? 'primary' : 'danger'}
        title={
          archiveTarget?.status === 'archived'
            ? 'Khôi phục sơ đồ'
            : 'Chuyển sơ đồ vào lưu trữ'
        }
        message={
          archiveTarget?.status === 'archived'
            ? `Khôi phục sơ đồ "${archiveTarget?.title}" về danh sách Đã lưu?`
            : `Chuyển sơ đồ "${archiveTarget?.title}" vào mục Lưu trữ? Bạn vẫn có thể khôi phục lại sau.`
        }
        confirmLabel={archiveTarget?.status === 'archived' ? 'Khôi phục' : 'Lưu trữ'}
      />
    </section>
  );
};
