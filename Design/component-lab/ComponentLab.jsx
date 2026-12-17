import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BookOpen,
  Inbox,
  Layers,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  Zap,
} from 'lucide-react';
import { Badge } from '../../src/components/ui/Badge/Badge';
import { Button } from '../../src/components/ui/Button/Button';
import {
  DataTable,
  EmptyState,
  LoadingState,
  ToastContainer,
} from '../../src/components/ui/DataFeedback/DataFeedback';
import { Dropdown } from '../../src/components/ui/Dropdown/Dropdown';
import { Input, Select, Textarea } from '../../src/components/ui/FormControls/FormControls';
import { ConfirmDialog, Modal } from '../../src/components/ui/Modal/Modal';
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from '../../src/components/ui/Panel/Panel';
import {
  BossHealthBar,
  HeroHealthBar,
  ProgressBar,
} from '../../src/components/ui/ProgressBar/ProgressBar';
import { Tabs } from '../../src/components/ui/Tabs/Tabs';
import { SandboxComponent } from './sandbox/SandboxComponent';
import styles from './ComponentLab.module.css';

const SECTIONS = [
  { id: 'sandbox', label: 'Sandbox (Dev mới)', tag: 'NEW' },
  { id: 'all', label: 'Tất cả UI', tag: '9' },
  { id: 'button', label: 'Button' },
  { id: 'badge', label: 'Badge' },
  { id: 'panel', label: 'Panel & Eyebrow' },
  { id: 'forms', label: 'FormControls' },
  { id: 'progress', label: 'Progress & HP' },
  { id: 'tabs', label: 'Tabs' },
  { id: 'dropdown', label: 'Dropdown' },
  { id: 'modal', label: 'Modal & Confirm' },
  { id: 'feedback', label: 'Table & Feedback' },
];

const TABLE_ROWS = [
  { id: 'ch-1', chapter: 'Ch.1 · Nhập môn Mạng', boss: 'Packet Phantom', status: 'done', score: '92%' },
  { id: 'ch-3', chapter: 'Ch.3 · Mô hình OSI', boss: 'Layer Sentinel', status: 'active', score: '68%' },
  { id: 'ch-5', chapter: 'Ch.5 · An toàn mạng', boss: 'Zero-Day Wraith', status: 'warn', score: '40%' },
];

export const ComponentLab = () => {
  const [theme, setTheme] = useState('dark');
  const [calmMode, setCalmMode] = useState(false);
  const [viewport, setViewport] = useState('desktop');
  const [activeSection, setActiveSection] = useState('sandbox');
  const [events, setEvents] = useState([]);
  const [toasts, setToasts] = useState([]);

  // Interactive prop states
  const [btnVariant, setBtnVariant] = useState('primary');
  const [btnSize, setBtnSize] = useState('md');
  const [btnLoading, setBtnLoading] = useState(false);
  const [btnDisabled, setBtnDisabled] = useState(false);
  const [btnIcon, setBtnIcon] = useState(true);

  const [badgeTone, setBadgeTone] = useState('yellow');
  const [badgeIcon, setBadgeIcon] = useState(true);

  const [panelAccent, setPanelAccent] = useState('');
  const [panelShowHeader, setPanelShowHeader] = useState(true);

  const [formError, setFormError] = useState(false);
  const [formDisabled, setFormDisabled] = useState(false);
  const [formText, setFormText] = useState('192.168.1.10/24');

  const [hpValue, setHpValue] = useState(72);
  const [progressSize, setProgressSize] = useState('md');
  const [progressColor, setProgressColor] = useState('var(--yellow)');

  const [activeTab, setActiveTab] = useState('chapter');
  const [dropdownAlign, setDropdownAlign] = useState('left');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalSize, setModalSize] = useState('md');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTone, setConfirmTone] = useState('danger');

  const [tableEmpty, setTableEmpty] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-calm', calmMode ? 'true' : 'false');
  }, [calmMode]);

  const logEvent = (msg) => {
    const time = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    setEvents((prev) => [`[${time}] ${msg}`, ...prev].slice(0, 5));
  };

  const pushToast = (type, title, message) => {
    const id = `toast-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    logEvent(`Toast (${type}): ${title}`);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const show = (id) => activeSection === 'all' || activeSection === id;

  const viewportClass =
    viewport === 'mobile'
      ? styles.stageMobile
      : viewport === 'tablet'
        ? styles.stageTablet
        : styles.stageDesktop;

  const tableColumns = [
    { key: 'chapter', header: 'Chương', render: (r) => <strong>{r.chapter}</strong> },
    { key: 'boss', header: 'Boss', render: (r) => <span className="mono">{r.boss}</span> },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (r) => (
        <Badge tone={r.status === 'done' ? 'green' : r.status === 'active' ? 'yellow' : 'red'}>
          {r.status === 'done' ? 'Đã hạ' : r.status === 'active' ? 'Đang đánh' : 'Cần ôn'}
        </Badge>
      ),
    },
    { key: 'score', header: 'Độ chính xác', render: (r) => <span className="mono">{r.score}</span> },
  ];

  return (
    <div className={styles.shell}>
      <header className={styles.toolbar}>
        <div className={styles.toolbarInner}>
          <div className={styles.brand}>
            <span className={`brand-mark-slanted display-font ${styles.brandMark}`}>CL</span>
            <div>
              <div className={`display-font ${styles.brandTitle}`}>NETWIZ // COMPONENT LAB</div>
              <div className={styles.brandSub}>React + Vite HMR · Test trực tiếp src/components/ui/</div>
            </div>
          </div>

          <div className={styles.toolbarActions}>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? 'Dark' : 'Light'}
            </Button>
            <Button
              variant={calmMode ? 'primary' : 'outline'}
              size="sm"
              leftIcon={<Sparkles size={14} />}
              onClick={() => setCalmMode((c) => !c)}
            >
              Calm: {calmMode ? 'ON' : 'OFF'}
            </Button>
            <Select
              aria-label="Chọn khung hiển thị"
              value={viewport}
              onChange={(e) => setViewport(e.target.value)}
            >
              <option value="desktop">Desktop (Full)</option>
              <option value="tablet">Tablet (768px)</option>
              <option value="mobile">Mobile (390px)</option>
            </Select>
          </div>
        </div>
      </header>

      <div className={styles.workspace}>
        <aside className={styles.sidebar} aria-label="Danh sách component">
          <div className={styles.sidebarHeading}>Components</div>
          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                className={`${styles.navBtn} ${isActive ? styles.navBtnActive : ''}`}
                onClick={() => setActiveSection(sec.id)}
              >
                <span>{sec.label}</span>
                {sec.tag && <span className="mono">{sec.tag}</span>}
              </button>
            );
          })}
        </aside>

        <main className={styles.main}>
          <div className={`${styles.stageFrame} ${viewportClass}`}>
            <div className={styles.stageHeader}>
              <div>
                <Eyebrow>Live React Workbench</Eyebrow>
                <h1 className={`display-font ${styles.stageTitle}`}>
                  {SECTIONS.find((s) => s.id === activeSection)?.label}
                </h1>
              </div>
              <Badge tone="blue" icon={<Layers size={12} />}>
                {viewport.toUpperCase()}
              </Badge>
            </div>

            {show('sandbox') && (
              <div className={styles.demoStack}>
                <SandboxComponent
                  title="New Component Sandbox"
                  status="ready"
                  onAction={(msg) => pushToast('info', 'Sandbox Event', msg)}
                />
              </div>
            )}

            {show('button') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>Button (Interactive Props)</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.controlsGrid}>
                    <Select label="Variant" value={btnVariant} onChange={(e) => setBtnVariant(e.target.value)}>
                      <option value="primary">primary</option>
                      <option value="secondary">secondary</option>
                      <option value="outline">outline</option>
                      <option value="ghost">ghost</option>
                      <option value="danger">danger</option>
                      <option value="success">success</option>
                    </Select>
                    <Select label="Size" value={btnSize} onChange={(e) => setBtnSize(e.target.value)}>
                      <option value="sm">sm</option>
                      <option value="md">md</option>
                      <option value="lg">lg</option>
                    </Select>
                    <div className={styles.demoRow}>
                      <label className={styles.checkLabel}>
                        <input type="checkbox" checked={btnLoading} onChange={(e) => setBtnLoading(e.target.checked)} />
                        loading
                      </label>
                      <label className={styles.checkLabel}>
                        <input type="checkbox" checked={btnDisabled} onChange={(e) => setBtnDisabled(e.target.checked)} />
                        disabled
                      </label>
                      <label className={styles.checkLabel}>
                        <input type="checkbox" checked={btnIcon} onChange={(e) => setBtnIcon(e.target.checked)} />
                        leftIcon
                      </label>
                    </div>
                  </div>
                  <div className={styles.demoRow}>
                    <Button
                      variant={btnVariant}
                      size={btnSize}
                      loading={btnLoading}
                      disabled={btnDisabled}
                      leftIcon={btnIcon ? <Zap size={15} /> : undefined}
                      onClick={() => logEvent(`Button clicked (${btnVariant}/${btnSize})`)}
                    >
                      Test Button
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => logEvent('Secondary sm clicked')}>
                      Secondary sm
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => logEvent('Danger sm clicked')}>
                      Danger sm
                    </Button>
                    <Button variant="success" size="sm" onClick={() => logEvent('Success sm clicked')}>
                      Success sm
                    </Button>
                  </div>
                </PanelContent>
              </Panel>
            )}

            {show('badge') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>Badge</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.controlsGrid}>
                    <Select label="Tone" value={badgeTone} onChange={(e) => setBadgeTone(e.target.value)}>
                      <option value="yellow">yellow</option>
                      <option value="blue">blue</option>
                      <option value="green">green</option>
                      <option value="red">red</option>
                      <option value="muted">muted</option>
                    </Select>
                    <label className={styles.checkLabel}>
                      <input type="checkbox" checked={badgeIcon} onChange={(e) => setBadgeIcon(e.target.checked)} />
                      Hiển thị icon
                    </label>
                  </div>
                  <div className={styles.demoRow}>
                    <Badge tone={badgeTone} icon={badgeIcon ? <Shield size={12} /> : undefined}>
                      Active Badge ({badgeTone})
                    </Badge>
                    <Badge tone="muted">Khách</Badge>
                    <Badge tone="yellow">Sinh viên</Badge>
                    <Badge tone="green">Giảng viên</Badge>
                    <Badge tone="blue">Admin</Badge>
                    <Badge tone="red">Cảnh báo</Badge>
                  </div>
                </PanelContent>
              </Panel>
            )}

            {show('panel') && (
              <Panel accent={panelAccent || undefined}>
                {panelShowHeader && (
                  <PanelHeader>
                    <Eyebrow color={panelAccent || undefined}>Panel Component</Eyebrow>
                    <PanelTitle>Panel với accent tùy chọn</PanelTitle>
                  </PanelHeader>
                )}
                <PanelContent className={styles.demoStack}>
                  <div className={styles.controlsGrid}>
                    <Select label="Accent token" value={panelAccent} onChange={(e) => setPanelAccent(e.target.value)}>
                      <option value="">Mặc định (--line)</option>
                      <option value="var(--ch-1)">var(--ch-1)</option>
                      <option value="var(--ch-2)">var(--ch-2)</option>
                      <option value="var(--ch-3)">var(--ch-3)</option>
                      <option value="var(--ch-4)">var(--ch-4)</option>
                      <option value="var(--ch-5)">var(--ch-5)</option>
                    </Select>
                    <label className={styles.checkLabel}>
                      <input
                        type="checkbox"
                        checked={panelShowHeader}
                        onChange={(e) => setPanelShowHeader(e.target.checked)}
                      />
                      Hiện PanelHeader + Eyebrow
                    </label>
                  </div>
                  <p className="text-muted" style={{ margin: 0 }}>
                    Kiểm tra ranh giới Panel và khả năng thích ứng khi đổi Dark/Light theme.
                  </p>
                </PanelContent>
              </Panel>
            )}

            {show('forms') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>FormControls (Input / Select / Textarea)</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.demoRow}>
                    <label className={styles.checkLabel}>
                      <input type="checkbox" checked={formError} onChange={(e) => setFormError(e.target.checked)} />
                      Bật error state
                    </label>
                    <label className={styles.checkLabel}>
                      <input type="checkbox" checked={formDisabled} onChange={(e) => setFormDisabled(e.target.checked)} />
                      disabled
                    </label>
                  </div>
                  <div className={styles.demoGrid2}>
                    <Input
                      label="Địa chỉ IP / CIDR"
                      value={formText}
                      disabled={formDisabled}
                      error={formError ? 'Dải IP không hợp lệ' : undefined}
                      hint="Ví dụ: 192.168.1.10/24"
                      onChange={(e) => setFormText(e.target.value)}
                    />
                    <Select label="Tầng OSI" disabled={formDisabled}>
                      <option>L7 · Application</option>
                      <option>L4 · Transport</option>
                      <option>L3 · Network</option>
                    </Select>
                  </div>
                  <Textarea
                    label="Ghi chú kiểm thử"
                    rows={2}
                    disabled={formDisabled}
                    error={formError ? 'Vui lòng nhập nội dung hợp lệ' : undefined}
                    placeholder="Nhập nội dung ghi chú..."
                  />
                </PanelContent>
              </Panel>
            )}

            {show('progress') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>ProgressBar, HeroHealthBar &amp; BossHealthBar</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.controlsGrid}>
                    <label className={styles.demoStack}>
                      <span className="mono" style={{ fontSize: 12 }}>Value: {hpValue}%</span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={hpValue}
                        onChange={(e) => setHpValue(Number(e.target.value))}
                      />
                    </label>
                    <Select label="Size" value={progressSize} onChange={(e) => setProgressSize(e.target.value)}>
                      <option value="sm">sm</option>
                      <option value="md">md</option>
                    </Select>
                    <Select label="Color" value={progressColor} onChange={(e) => setProgressColor(e.target.value)}>
                      <option value="var(--yellow)">var(--yellow)</option>
                      <option value="var(--blue)">var(--blue)</option>
                      <option value="var(--green)">var(--green)</option>
                      <option value="var(--red)">var(--red)</option>
                    </Select>
                  </div>
                  <ProgressBar value={hpValue} max={100} label="Tiến độ học tập" size={progressSize} color={progressColor} />
                  <HeroHealthBar current={hpValue} max={100} />
                  <BossHealthBar current={hpValue} max={100} label="Boss HP (Arachnid Core)" />
                </PanelContent>
              </Panel>
            )}

            {show('tabs') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>Tabs</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <Tabs
                    activeTab={activeTab}
                    onChange={(id) => {
                      setActiveTab(id);
                      logEvent(`Tab switched -> ${id}`);
                    }}
                    tabs={[
                      { id: 'chapter', label: 'Chapter Notes', icon: <BookOpen size={14} />, badge: 3 },
                      { id: 'global', label: 'Global Notes', icon: <Layers size={14} />, badge: 2 },
                      { id: 'wrong', label: 'Wrong Answers', icon: <AlertCircle size={14} />, badge: 4 },
                    ]}
                  />
                  <div className="text-muted">
                    Tab đang mở: <strong className="mono">{activeTab}</strong>
                  </div>
                </PanelContent>
              </Panel>
            )}

            {show('dropdown') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>Dropdown</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.demoRow}>
                    <Select label="Align" value={dropdownAlign} onChange={(e) => setDropdownAlign(e.target.value)}>
                      <option value="left">left</option>
                      <option value="right">right</option>
                    </Select>
                  </div>
                  <div>
                    <Dropdown
                      align={dropdownAlign}
                      trigger={<Badge tone="yellow">Mở menu thao tác</Badge>}
                      items={[
                        {
                          id: 'notify',
                          label: 'Gửi thông báo',
                          description: 'Kiểm tra callback item thường',
                          icon: <Bell size={14} />,
                          onClick: () => logEvent('Dropdown item: Gửi thông báo'),
                        },
                        {
                          id: 'delete',
                          label: 'Xóa bản nháp',
                          description: 'Kiểm tra trạng thái danger',
                          icon: <Trash2 size={14} />,
                          danger: true,
                          onClick: () => logEvent('Dropdown item: Xóa bản nháp (danger)'),
                        },
                      ]}
                    />
                  </div>
                </PanelContent>
              </Panel>
            )}

            {show('modal') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>Modal &amp; ConfirmDialog</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.controlsGrid}>
                    <Select label="Modal Size" value={modalSize} onChange={(e) => setModalSize(e.target.value)}>
                      <option value="sm">sm</option>
                      <option value="md">md</option>
                      <option value="lg">lg</option>
                      <option value="xl">xl</option>
                    </Select>
                    <Select label="Confirm Tone" value={confirmTone} onChange={(e) => setConfirmTone(e.target.value)}>
                      <option value="danger">danger</option>
                      <option value="primary">primary</option>
                    </Select>
                  </div>
                  <div className={styles.demoRow}>
                    <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                      Mở Modal ({modalSize})
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
                      Mở ConfirmDialog ({confirmTone})
                    </Button>
                  </div>
                </PanelContent>
              </Panel>
            )}

            {show('feedback') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>DataTable, EmptyState, LoadingState &amp; Toasts</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.demoRow}>
                    <label className={styles.checkLabel}>
                      <input type="checkbox" checked={tableEmpty} onChange={(e) => setTableEmpty(e.target.checked)} />
                      Hiển thị EmptyState cho DataTable
                    </label>
                    <Button variant="outline" size="sm" onClick={() => pushToast('info', 'Info', 'Đồng bộ hoàn tất')}>
                      Toast Info
                    </Button>
                    <Button variant="success" size="sm" onClick={() => pushToast('success', 'Success', 'Nhận vật phẩm mới')}>
                      Toast Success
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => pushToast('warning', 'Warning', 'Chưa đủ 100% đồng thuận')}>
                      Toast Warning
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => pushToast('error', 'Error', 'Sai cổng giao thức')}>
                      Toast Error
                    </Button>
                  </div>

                  <DataTable
                    columns={tableColumns}
                    data={tableEmpty ? [] : TABLE_ROWS}
                    keyExtractor={(r) => r.id}
                    onRowClick={(r) => logEvent(`Row clicked: ${r.chapter}`)}
                    emptyState={
                      <EmptyState
                        icon={<Inbox size={22} />}
                        title="Không có dữ liệu hiển thị"
                        description="Bỏ chọn checkbox EmptyState phía trên để xem lại bảng dữ liệu."
                        action={
                          <Button size="sm" variant="outline" onClick={() => setTableEmpty(false)}>
                            Hiện dữ liệu
                          </Button>
                        }
                      />
                    }
                  />

                  <LoadingState label="Mẫu LoadingState đang tải dữ liệu..." />
                </PanelContent>
              </Panel>
            )}
          </div>

          <div className={styles.eventLog}>
            <div className={styles.eventLogHead}>
              <span>Event Log</span>
              <Button variant="ghost" size="sm" onClick={() => setEvents([])}>
                Xóa log
              </Button>
            </div>
            {events.length === 0 ? (
              <div className={`${styles.eventEmpty} mono`}>Chưa có sự kiện — hãy tương tác với component phía trên.</div>
            ) : (
              events.map((ev, idx) => (
                <div key={`${ev}-${idx}`} className="mono">
                  {ev}
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Modal Preview (${modalSize})`}
        description="Hỗ trợ đóng bằng Escape hoặc click ra nền mờ."
        size={modalSize}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Đóng
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                logEvent(`Modal confirmed (${modalSize})`);
                setModalOpen(false);
              }}
            >
              Xác nhận
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          Đây là component <code className="mono">Modal</code> thật từ <code className="mono">src/components/ui/Modal/Modal.jsx</code>.
        </p>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => logEvent(`ConfirmDialog confirmed (${confirmTone})`)}
        title="Xác nhận thao tác?"
        message="Kiểm tra giao diện ConfirmDialog ở chế độ Dark/Light và Calm Mode."
        tone={confirmTone}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
};
