import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BookOpen,
  ChevronDown,
  Inbox,
  Layers,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  Zap,
} from 'lucide-react';
import { Badge } from '../../../src/components/ui/Badge/Badge';
import { Button } from '../../../src/components/ui/Button/Button';
import {
  DataTable,
  EmptyState,
  LoadingState,
  ToastContainer,
} from '../../../src/components/ui/DataFeedback/DataFeedback';
import { Dropdown } from '../../../src/components/ui/Dropdown/Dropdown';
import { Input, Select, Textarea } from '../../../src/components/ui/FormControls/FormControls';
import { ConfirmDialog, Modal } from '../../../src/components/ui/Modal/Modal';
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from '../../../src/components/ui/Panel/Panel';
import {
  BossHealthBar,
  HeroHealthBar,
  ProgressBar,
} from '../../../src/components/ui/ProgressBar/ProgressBar';
import { Tabs } from '../../../src/components/ui/Tabs/Tabs';
import { FileDropzone, formatFileSize } from '../../../src/components/ui/FileDropzone/FileDropzone';
import { ImageFigure, ImageTextLayout } from '../../../src/components/ui/ImageFigure/ImageFigure';
import { SortableList } from '../../../src/components/ui/SortableList/SortableList';
import { TextLink } from '../../../src/components/ui/TextLink/TextLink';
import { TopologyBoard } from '../../../src/components/ui/TopologyBoard/TopologyBoard';
import { AppContext } from '../../../src/store/AppContext';
import { createInitialDemoState } from '../../../src/data/mockData';
import { CHAPTER_THEMES } from '../../../src/constants/inspectorData';
import { MissionPanel } from '../../../src/features/student/components/MissionPanel/MissionPanel';
import { NetworkInspector } from '../../../src/features/student/components/NetworkInspector/NetworkInspector';
import styles from './ComponentLab.module.css';

// Newest-added first — prepend new shared UI components at the top.
const SHARED_SECTIONS = [
  { id: 'image-figure', label: 'ImageFigure', tag: 'NEW' },
  { id: 'dropzone', label: 'FileDropzone', tag: 'NEW' },
  { id: 'link', label: 'TextLink', tag: 'NEW' },
  { id: 'topology', label: 'TopologyBoard', tag: 'NEW' },
  { id: 'sortable', label: 'SortableList', tag: 'NEW' },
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

const ALL_SHARED_SECTION = { id: 'all', label: 'Tất cả UI', tag: '14' };

// Newest-added first — prepend new feature components at the top.
const FEATURE_SECTIONS = [
  {
    id: 'feature-network-inspector',
    label: 'NetworkInspector',
    tag: 'STUDENT',
    role: 'Student',
    roleTone: 'yellow',
    sourcePath: 'src/features/student/components/NetworkInspector/NetworkInspector.jsx',
  },
  {
    id: 'feature-mission-panel',
    label: 'MissionPanel',
    tag: 'STUDENT',
    role: 'Student',
    roleTone: 'yellow',
    sourcePath: 'src/features/student/components/MissionPanel/MissionPanel.jsx',
  },
];

const ALL_SECTIONS = [...SHARED_SECTIONS, ALL_SHARED_SECTION, ...FEATURE_SECTIONS];

function getSectionGroup(sectionId) {
  if (FEATURE_SECTIONS.some((sec) => sec.id === sectionId)) return 'feature';
  return 'shared';
}

const INITIAL_TOPOLOGY = {
  nodes: [
    { id: 'n1', type: 'PC', label: 'PC-01', x: 48, y: 48, ip: '192.168.1.10' },
    { id: 'n2', type: 'PC', label: 'PC-02', x: 48, y: 216, ip: '192.168.1.11' },
    { id: 'n3', type: 'Switch', label: 'SW-1', x: 264, y: 132, ip: '' },
    { id: 'n4', type: 'Router', label: 'R1', x: 480, y: 132, ip: '192.168.1.1' },
  ],
  links: [
    { id: 'l1', from: 'n1', to: 'n3', cableType: 'straight' },
    { id: 'l2', from: 'n2', to: 'n3', cableType: 'straight' },
    { id: 'l3', from: 'n3', to: 'n4', cableType: 'straight' },
  ],
};

const INITIAL_SORTABLE_ITEMS = [
  { id: 'step-l7', label: 'L7 · Application', detail: 'Tạo dữ liệu HTTP/DNS từ ứng dụng' },
  { id: 'step-l4', label: 'L4 · Transport', detail: 'Đóng gói TCP Segment + số cổng' },
  { id: 'step-l3', label: 'L3 · Network', detail: 'Gắn địa chỉ IP Packet & định tuyến' },
  { id: 'step-l2', label: 'L2 · Data Link', detail: 'Đóng khung Ethernet Frame + địa chỉ MAC' },
  { id: 'step-l1', label: 'L1 · Physical', detail: 'Truyền chuỗi bit qua cáp/sóng' },
];

const TABLE_ROWS = [
  { id: 'ch-1', chapter: 'Ch.1 · Nhập môn Mạng', boss: 'Packet Phantom', status: 'done', score: '92%' },
  { id: 'ch-3', chapter: 'Ch.3 · Mô hình OSI', boss: 'Layer Sentinel', status: 'active', score: '68%' },
  { id: 'ch-5', chapter: 'Ch.5 · An toàn mạng', boss: 'Zero-Day Wraith', status: 'warn', score: '40%' },
];

const SYNC_TYPE = 'netwiz-component-lab-sync';

function getSearchParams() {
  try {
    return new URLSearchParams(window.location.search);
  } catch {
    return new URLSearchParams();
  }
}

function readInitialSection() {
  const s = getSearchParams().get('section');
  if (s && ALL_SECTIONS.some((sec) => sec.id === s)) return s;
  return 'image-figure';
}

function readInitialTheme() {
  return getSearchParams().get('theme') === 'light' ? 'light' : 'dark';
}

export const ComponentLab = () => {
  const [isEmbed] = useState(() => getSearchParams().get('embed') === '1');
  const [theme, setTheme] = useState(readInitialTheme);
  const [calmMode, setCalmMode] = useState(() => getSearchParams().get('calm') === '1');
  const [viewport, setViewport] = useState('desktop');
  const [activeSection, setActiveSection] = useState(readInitialSection);
  const [openGroups, setOpenGroups] = useState(() => ({
    shared: true,
    feature: true,
    [getSectionGroup(readInitialSection())]: true,
  }));
  const [topology, setTopology] = useState(INITIAL_TOPOLOGY);
  const [topoReadOnly, setTopoReadOnly] = useState(false);

  const [sortableItems, setSortableItems] = useState(INITIAL_SORTABLE_ITEMS);
  const [sortLayout, setSortLayout] = useState('vertical');
  const [sortCols, setSortCols] = useState(2);
  const [sortStrategy, setSortStrategy] = useState('insert');
  const [sortShowIndex, setSortShowIndex] = useState(true);
  const [sortShowFallback, setSortShowFallback] = useState(true);
  const [sortDisabled, setSortDisabled] = useState(false);

  const [linkMode, setLinkMode] = useState('external');
  const [linkTarget, setLinkTarget] = useState('https://datatracker.ietf.org/doc/html/rfc791');
  const [linkTone, setLinkTone] = useState('blue');
  const [linkUnderline, setLinkUnderline] = useState('hover');
  const [linkSize, setLinkSize] = useState('inherit');
  const [linkDisabled, setLinkDisabled] = useState(false);
  const [linkShowExtIcon, setLinkShowExtIcon] = useState(true);
  const [linkLeftIcon, setLinkLeftIcon] = useState(false);

  const [dropAcceptPreset, setDropAcceptPreset] = useState('all');
  const [dropMaxSize, setDropMaxSize] = useState(0);
  const [dropMaxFiles, setDropMaxFiles] = useState(0);
  const [dropAllowFolders, setDropAllowFolders] = useState(true);
  const [dropMultiple, setDropMultiple] = useState(true);
  const [dropDisabled, setDropDisabled] = useState(false);

  const [itlLayout, setItlLayout] = useState('split');
  const [itlPosition, setItlPosition] = useState('right');
  const [itlMediaSize, setItlMediaSize] = useState('md');
  const [itlVAlign, setItlVAlign] = useState('start');
  const [itlGap, setItlGap] = useState('md');
  const [itlSurface, setItlSurface] = useState(true);
  const [itlFramed, setItlFramed] = useState(true);
  const [itlZoomable, setItlZoomable] = useState(true);

  const [imgSrcPreset, setImgSrcPreset] = useState('/images/hero-sentinel.jpg');
  const [imgAspect, setImgAspect] = useState('16/9');
  const [imgFit, setImgFit] = useState('cover');
  const [imgAlign, setImgAlign] = useState('center');
  const [imgMaxWidth, setImgMaxWidth] = useState('420');
  const [imgFramed, setImgFramed] = useState(true);
  const [imgZoomable, setImgZoomable] = useState(true);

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

  // Isolated mock state for feature components (no localStorage / API side effects)
  const [labState, setLabState] = useState(() => createInitialDemoState());
  const [missionChapterId, setMissionChapterId] = useState('ch-1');
  const [inspectorChapterId, setInspectorChapterId] = useState('ch-1');

  const iframeRef = useRef(null);
  const iframeSrcRef = useRef(
    `./index.html?embed=1&section=${encodeURIComponent(activeSection)}&theme=${theme}&calm=${calmMode ? '1' : '0'}`,
  );

  const isFramed = !isEmbed && viewport !== 'desktop';
  if (!isEmbed && !isFramed) {
    iframeSrcRef.current = `./index.html?embed=1&section=${encodeURIComponent(activeSection)}&theme=${theme}&calm=${calmMode ? '1' : '0'}`;
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-calm', calmMode ? 'true' : 'false');
  }, [calmMode]);

  useEffect(() => {
    if (!isEmbed) return undefined;
    const onMessage = (e) => {
      if (e.origin !== window.location.origin) return;
      const d = e.data;
      if (!d || d.type !== SYNC_TYPE) return;

      if (typeof d.section === 'string' && ALL_SECTIONS.some((sec) => sec.id === d.section)) {
        setActiveSection(d.section);
        const group = getSectionGroup(d.section);
        setOpenGroups((prev) => (prev[group] ? prev : { ...prev, [group]: true }));
      }
      if (d.theme === 'light' || d.theme === 'dark') {
        setTheme(d.theme);
      }
      if (typeof d.calmMode === 'boolean') {
        setCalmMode(d.calmMode);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isEmbed]);

  const syncIframe = useCallback(() => {
    if (!isFramed || !iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(
      {
        type: SYNC_TYPE,
        section: activeSection,
        theme,
        calmMode,
      },
      window.location.origin,
    );
  }, [activeSection, calmMode, isFramed, theme]);

  useEffect(() => {
    syncIframe();
  }, [syncIframe]);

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

  const activeSectionMeta = ALL_SECTIONS.find((s) => s.id === activeSection);
  const mainChapters = labState.courses[0]?.chapters ?? [];
  const activeMissionChapter =
    mainChapters.find((ch) => ch.id === missionChapterId) ?? mainChapters[0];

  const toggleGroup = (groupKey) => {
    setOpenGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const mockAppValue = {
    state: labState,
    theme,
    calmMode,
    addToast: (toast) => pushToast(toast?.type || 'info', toast?.title || '', toast?.message),
    loginAs: (role, userId) => {
      setLabState((prev) => {
        if (role === 'lecturer') {
          return { ...prev, role, activeLecturerId: userId ?? prev.lecturers[0]?.id };
        }
        return { ...prev, role };
      });
      pushToast('success', `Đã đăng nhập giả lập (${role})`, userId ? `ID: ${userId}` : undefined);
      logEvent(`mockApp -> loginAs('${role}', '${userId ?? ''}')`);
    },
    registerDemoStudent: (name, email) => {
      const cleanName = name.trim();
      const cleanEmail = email.trim();
      setLabState((prev) => ({
        ...prev,
        role: 'student',
        demoStudent: { ...prev.demoStudent, name: cleanName, email: cleanEmail },
      }));
      pushToast('success', 'Đăng ký tân binh (mock)', `${cleanName} · ${cleanEmail}`);
      logEvent(`mockApp -> registerDemoStudent('${cleanName}')`);
    },
    completeMission: (missionId, rewardItemId, title) => {
      setLabState((prev) => ({
        ...prev,
        completedMissionIds: prev.completedMissionIds.includes(missionId)
          ? prev.completedMissionIds
          : [...prev.completedMissionIds, missionId],
        hero: {
          ...prev.hero,
          inventoryItemIds:
            rewardItemId && !prev.hero.inventoryItemIds.includes(rewardItemId)
              ? [...prev.hero.inventoryItemIds, rewardItemId]
              : prev.hero.inventoryItemIds,
        },
      }));
      logEvent(`MissionPanel -> completeMission('${missionId}'${title ? `, '${title}'` : ''})`);
    },
  };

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

  const stageContent = (
    <>
      <div className={`${styles.stageFrame} ${isEmbed ? styles.stageEmbed : styles.stageDesktop}`}>
        <div className={styles.stageHeader}>
          <div>
            <Eyebrow>
              {activeSectionMeta?.role
                ? `Feature Component · Role: ${activeSectionMeta.role}`
                : 'Live React Workbench'}
            </Eyebrow>
            <h1 className={`display-font ${styles.stageTitle}`}>
              {activeSectionMeta?.label}
            </h1>
          </div>
          <div className={styles.demoRow}>
            {activeSectionMeta?.role && (
              <Badge tone={activeSectionMeta.roleTone} icon={<Shield size={12} />}>
                Component riêng · Role: {activeSectionMeta.role}
              </Badge>
            )}
            <Badge tone="blue" icon={<Layers size={12} />}>
              {isEmbed ? 'VIEWPORT' : viewport.toUpperCase()}
            </Badge>
          </div>
        </div>

            {activeSection === 'feature-mission-panel' && activeMissionChapter && (
              <Panel accent="var(--yellow)">
                <PanelHeader className={styles.panelHeaderRow}>
                  <PanelTitle>MissionPanel</PanelTitle>
                  <Badge tone="yellow">Role: Student</Badge>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.featureMeta}>
                    <span>Component riêng của role <strong>Student</strong></span>
                    <code className="mono">src/features/student/components/MissionPanel/MissionPanel.jsx</code>
                    <span>(dùng trong <code className="mono">LearningInterface</code>)</span>
                  </div>
                  <div className={styles.demoRow}>
                    <Select
                      aria-label="Chọn chương có nhiệm vụ"
                      value={missionChapterId}
                      onChange={(e) => {
                        setMissionChapterId(e.target.value);
                        logEvent(`MissionPanel chapter -> ${e.target.value}`);
                      }}
                    >
                      {mainChapters.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          Chương {ch.order} ({ch.mission.type}) · {ch.mission.title}
                        </option>
                      ))}
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setLabState((prev) => ({ ...prev, completedMissionIds: [] }));
                        pushToast('info', 'Đã đặt lại tiến độ nhiệm vụ');
                        logEvent('MissionPanel -> reset completedMissionIds');
                      }}
                    >
                      Đặt lại tiến độ nhiệm vụ
                    </Button>
                  </div>
                  <MissionPanel
                    mission={activeMissionChapter.mission}
                    onGoToBoss={() => {
                      pushToast('info', 'Chuyển sang Boss Arena', activeMissionChapter.boss.name);
                      logEvent(`MissionPanel -> onGoToBoss('${activeMissionChapter.boss.name}')`);
                    }}
                  />
                </PanelContent>
              </Panel>
            )}

            {activeSection === 'feature-network-inspector' && (
              <Panel accent="var(--yellow)">
                <PanelHeader className={styles.panelHeaderRow}>
                  <PanelTitle>NetworkInspector</PanelTitle>
                  <Badge tone="yellow">Role: Student</Badge>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.featureMeta}>
                    <span>Component riêng của role <strong>Student</strong></span>
                    <code className="mono">src/features/student/components/NetworkInspector/NetworkInspector.jsx</code>
                    <span>(dùng trong <code className="mono">LearningInterface</code>)</span>
                  </div>
                  <div className={styles.demoRow}>
                    <Select
                      aria-label="Chọn mô hình NetworkInspector theo chương"
                      value={inspectorChapterId}
                      onChange={(e) => {
                        setInspectorChapterId(e.target.value);
                        logEvent(`NetworkInspector chapter -> ${e.target.value}`);
                      }}
                    >
                      {Object.entries(CHAPTER_THEMES).map(([id, themeMeta]) => (
                        <option key={id} value={id}>
                          Ch.{themeMeta.number} ({themeMeta.mode}) · {themeMeta.inspectorTitle}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <NetworkInspector chapterId={inspectorChapterId} />
                </PanelContent>
              </Panel>
            )}

            {show('image-figure') && (
              <>
                <Panel>
                  <PanelHeader>
                    <PanelTitle>ImageTextLayout (Bố cục Chữ &amp; Ảnh kiểu Sách giáo khoa / Word)</PanelTitle>
                  </PanelHeader>
                  <PanelContent className={styles.demoStack}>
                    <div className={styles.controlsGrid}>
                      <Select label="Kiểu bố cục (layout)" value={itlLayout} onChange={(e) => setItlLayout(e.target.value)}>
                        <option value="split">split (2 cột song song)</option>
                        <option value="wrap">wrap (Chữ bao quanh ảnh như Word)</option>
                      </Select>
                      <Select label="Vị trí ảnh (mediaPosition)" value={itlPosition} onChange={(e) => setItlPosition(e.target.value)}>
                        <option value="right">right (Ảnh bên phải)</option>
                        <option value="left">left (Ảnh bên trái)</option>
                        <option value="top">top (Ảnh phía trên)</option>
                        <option value="bottom">bottom (Ảnh phía dưới)</option>
                      </Select>
                      <Select label="Cỡ ảnh (mediaSize)" value={itlMediaSize} onChange={(e) => setItlMediaSize(e.target.value)}>
                        <option value="sm">sm (32%)</option>
                        <option value="md">md (42%)</option>
                        <option value="lg">lg (50%)</option>
                      </Select>
                      <Select
                        label="Căn dọc (verticalAlign)"
                        value={itlVAlign}
                        disabled={itlLayout === 'wrap' || itlPosition === 'top' || itlPosition === 'bottom'}
                        onChange={(e) => setItlVAlign(e.target.value)}
                      >
                        <option value="start">start (Căn đỉnh)</option>
                        <option value="center">center (Căn giữa)</option>
                      </Select>
                      <Select label="Khoảng cách (gap)" value={itlGap} onChange={(e) => setItlGap(e.target.value)}>
                        <option value="sm">sm (14px)</option>
                        <option value="md">md (20px)</option>
                        <option value="lg">lg (28px)</option>
                      </Select>
                      <div className={styles.demoRow}>
                        <label className={styles.checkLabel}>
                          <input type="checkbox" checked={itlSurface} onChange={(e) => setItlSurface(e.target.checked)} />
                          surface
                        </label>
                        <label className={styles.checkLabel}>
                          <input type="checkbox" checked={itlFramed} onChange={(e) => setItlFramed(e.target.checked)} />
                          framed
                        </label>
                        <label className={styles.checkLabel}>
                          <input type="checkbox" checked={itlZoomable} onChange={(e) => setItlZoomable(e.target.checked)} />
                          zoomable
                        </label>
                      </div>
                    </div>

                    <ImageTextLayout
                      layout={itlLayout}
                      mediaPosition={itlPosition}
                      mediaSize={itlMediaSize}
                      verticalAlign={itlVAlign}
                      gap={itlGap}
                      surface={itlSurface}
                      media={
                        <ImageFigure
                          src="/images/boss-3.jpg"
                          alt="Minh họa nút phòng thủ trung tâm của mô hình OSI 7 tầng"
                          label="Hình 3.1"
                          caption="Cấu trúc phân tầng OSI và luồng đóng gói dữ liệu từ tầng Ứng dụng xuống Vật lý."
                          aspectRatio="4/3"
                          framed={itlFramed}
                          zoomable={itlZoomable}
                          onLoad={() => logEvent('ImageFigure (layout) loaded: /images/boss-3.jpg')}
                          onError={() => logEvent('ImageFigure (layout) error: /images/boss-3.jpg')}
                        />
                      }
                    >
                      <h4 style={{ margin: 0, color: 'var(--text)', fontSize: 16, fontWeight: 800 }}>
                        Cơ chế đóng gói dữ liệu (Encapsulation) trong mô hình OSI
                      </h4>
                      <p>
                        Khi một gói tin rời khỏi ứng dụng người dùng, dữ liệu đi lần lượt từ tầng trên xuống tầng dưới
                        theo mô hình 7 tầng OSI. Tại mỗi tầng, hệ thống gắn thêm phần tiêu đề (<em>header</em>) chứa
                        thông tin điều khiển như số cổng TCP (<code className="mono">Port 443</code>), địa chỉ IP logic
                        (<code className="mono">192.168.1.10</code>) và địa chỉ vật lý MAC.
                      </p>
                      <p>
                        Ở chế độ <strong>wrap</strong> (giống <em>Square Text Wrap</em> trong Microsoft Word), văn bản
                        sẽ chảy song song bên cạnh hình minh họa rồi tự động tràn sang toàn bộ chiều rộng ngay bên dưới
                        khi vượt qua chiều cao của khung ảnh. Khi chuyển sang chế độ <strong>split</strong>, chữ và ảnh
                        giữ thành hai cột tách biệt giống trang sách giáo khoa hiện đại.
                      </p>
                      <p>
                        Đọc thêm đặc tả gốc tại{' '}
                        <TextLink href="https://datatracker.ietf.org/doc/html/rfc791" external>
                          RFC 791 – Internet Protocol
                        </TextLink>{' '}
                        hoặc nhấn trực tiếp vào hình minh họa bên cạnh để mở chế độ xem phóng to (Lightbox).
                      </p>
                    </ImageTextLayout>
                  </PanelContent>
                </Panel>

                <Panel>
                  <PanelHeader>
                    <PanelTitle>ImageFigure (Hoạt động độc lập / Standalone)</PanelTitle>
                  </PanelHeader>
                  <PanelContent className={styles.demoStack}>
                    <div className={styles.controlsGrid}>
                      <Select label="Ảnh mẫu (src)" value={imgSrcPreset} onChange={(e) => setImgSrcPreset(e.target.value)}>
                        <option value="/images/hero-sentinel.jpg">Hero Sentinel (/images/hero-sentinel.jpg)</option>
                        <option value="/images/boss-1.jpg">Boss Ch.1 (/images/boss-1.jpg)</option>
                        <option value="/images/boss-5.jpg">Boss Ch.5 (/images/boss-5.jpg)</option>
                        <option value="/images/not-found-demo.jpg">Lỗi tải ảnh (404 demo)</option>
                        <option value="">Rỗng (empty state)</option>
                      </Select>
                      <Select label="Tỷ lệ khung (aspectRatio)" value={imgAspect} onChange={(e) => setImgAspect(e.target.value)}>
                        <option value="auto">auto (Tự nhiên)</option>
                        <option value="16/9">16/9</option>
                        <option value="4/3">4/3</option>
                        <option value="3/2">3/2</option>
                        <option value="1/1">1/1</option>
                      </Select>
                      <Select label="Kiểu co giãn (fit)" value={imgFit} onChange={(e) => setImgFit(e.target.value)}>
                        <option value="cover">cover (Phủ đầy khung)</option>
                        <option value="contain">contain (Giữ trọn nội dung)</option>
                      </Select>
                      <Select label="Căn lề (align)" value={imgAlign} onChange={(e) => setImgAlign(e.target.value)}>
                        <option value="left">left</option>
                        <option value="center">center</option>
                        <option value="right">right</option>
                      </Select>
                      <Select label="Chiều rộng tối đa (maxWidth)" value={imgMaxWidth} onChange={(e) => setImgMaxWidth(e.target.value)}>
                        <option value="100%">100% (Toàn khung)</option>
                        <option value="420">420px</option>
                        <option value="280">280px</option>
                      </Select>
                      <div className={styles.demoRow}>
                        <label className={styles.checkLabel}>
                          <input type="checkbox" checked={imgFramed} onChange={(e) => setImgFramed(e.target.checked)} />
                          framed
                        </label>
                        <label className={styles.checkLabel}>
                          <input type="checkbox" checked={imgZoomable} onChange={(e) => setImgZoomable(e.target.checked)} />
                          zoomable
                        </label>
                      </div>
                    </div>

                    <ImageFigure
                      src={imgSrcPreset}
                      alt={
                        imgSrcPreset === '/images/not-found-demo.jpg'
                          ? 'Sơ đồ mẫu bị lỗi đường dẫn để kiểm tra fallback'
                          : 'Hình minh họa độc lập trong thư viện NetWiz'
                      }
                      label="Hình 1.1"
                      caption={
                        imgSrcPreset
                          ? `Đường dẫn: ${imgSrcPreset} — hỗ trợ phóng to Lightbox, bàn phím Escape và tự co giãn responsive.`
                          : 'Chưa truyền src hợp lệ — component hiển thị trạng thái rỗng an toàn.'
                      }
                      aspectRatio={imgAspect}
                      fit={imgFit}
                      align={imgAlign}
                      maxWidth={imgMaxWidth === '100%' ? '100%' : Number(imgMaxWidth)}
                      framed={imgFramed}
                      zoomable={imgZoomable}
                      onLoad={() => logEvent(`ImageFigure (standalone) loaded: ${imgSrcPreset}`)}
                      onError={() => logEvent(`ImageFigure (standalone) error: ${imgSrcPreset}`)}
                    />
                  </PanelContent>
                </Panel>
              </>
            )}

            {show('topology') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>TopologyBoard (Bản cơ bản)</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.demoRow}>
                    <label className={styles.checkLabel}>
                      <input
                        type="checkbox"
                        checked={topoReadOnly}
                        onChange={(e) => setTopoReadOnly(e.target.checked)}
                      />
                      readOnly (Khách / Xem bài)
                    </label>
                    <Badge tone="muted">
                      {topology.nodes.length} thiết bị · {topology.links.length} dây nối
                    </Badge>
                  </div>
                  <TopologyBoard
                    value={topology}
                    readOnly={topoReadOnly}
                    onChange={(next) => {
                      setTopology(next);
                      logEvent(`Topology updated (${next.nodes.length} nodes, ${next.links.length} links)`);
                    }}
                    onValidate={(res) => {
                      if (res.valid) {
                        pushToast('success', 'Topology hợp lệ', `${topology.nodes.length} thiết bị kết nối chuẩn.`);
                      } else {
                        pushToast('warning', 'Cần kiểm tra lại', `Phát hiện ${res.issues.length} vấn đề trên sơ đồ.`);
                      }
                      logEvent(`Topology validate -> valid=${res.valid} (${res.issues.length} issues)`);
                    }}
                    onReset={() => {
                      setTopology(INITIAL_TOPOLOGY);
                      logEvent('Topology reset to initial sample');
                    }}
                  />
                </PanelContent>
              </Panel>
            )}

            {show('dropzone') && (() => {
              const acceptMap =
                dropAcceptPreset === 'docs'
                  ? { 'text/*': ['.md', '.txt'], 'application/pdf': ['.pdf'], 'application/json': ['.json'] }
                  : dropAcceptPreset === 'images'
                    ? { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }
                    : undefined;

              return (
                <Panel>
                  <PanelHeader>
                    <PanelTitle>FileDropzone (Kéo thả tệp &amp; thư mục — react-dropzone)</PanelTitle>
                  </PanelHeader>
                  <PanelContent className={styles.demoStack}>
                    <div className={styles.controlsGrid}>
                      <Select
                        label="Bộ lọc định dạng"
                        value={dropAcceptPreset}
                        onChange={(e) => setDropAcceptPreset(e.target.value)}
                      >
                        <option value="all">Mọi tệp (All)</option>
                        <option value="docs">Tài liệu (.pdf, .md, .txt, .json)</option>
                        <option value="images">Hình ảnh (.png, .jpg, .webp)</option>
                      </Select>
                      <Select
                        label="Giới hạn dung lượng"
                        value={String(dropMaxSize)}
                        onChange={(e) => setDropMaxSize(Number(e.target.value))}
                      >
                        <option value="0">Không giới hạn</option>
                        <option value="51200">50 KB (dễ test báo lỗi)</option>
                        <option value="5242880">5 MB / tệp</option>
                      </Select>
                      <Select
                        label="Giới hạn số tệp"
                        value={String(dropMaxFiles)}
                        onChange={(e) => setDropMaxFiles(Number(e.target.value))}
                      >
                        <option value="0">Không giới hạn</option>
                        <option value="3">Tối đa 3 tệp</option>
                        <option value="10">Tối đa 10 tệp</option>
                      </Select>
                      <div className={styles.demoRow}>
                        <label className={styles.checkLabel}>
                          <input
                            type="checkbox"
                            checked={dropAllowFolders}
                            onChange={(e) => setDropAllowFolders(e.target.checked)}
                          />
                          allowFolders
                        </label>
                        <label className={styles.checkLabel}>
                          <input
                            type="checkbox"
                            checked={dropMultiple}
                            onChange={(e) => setDropMultiple(e.target.checked)}
                          />
                          multiple
                        </label>
                        <label className={styles.checkLabel}>
                          <input
                            type="checkbox"
                            checked={dropDisabled}
                            onChange={(e) => setDropDisabled(e.target.checked)}
                          />
                          disabled
                        </label>
                      </div>
                    </div>

                    <FileDropzone
                      label="Tải lên học liệu hoặc thư mục lab"
                      accept={acceptMap}
                      allowFolders={dropAllowFolders}
                      multiple={dropMultiple}
                      maxSize={dropMaxSize}
                      maxFiles={dropMaxFiles}
                      disabled={dropDisabled}
                      onFilesChange={(next) => {
                        logEvent(`FileDropzone files changed -> ${next.length} file(s)`);
                      }}
                      onUpload={async (items) => {
                        await new Promise((r) => setTimeout(r, 400));
                        const totalBytes = items.reduce((sum, it) => sum + (it.size || 0), 0);
                        const folderCount = new Set(items.map((it) => it.folder).filter(Boolean)).size;
                        pushToast(
                          'success',
                          'Tải lên thành công (Demo)',
                          `${items.length} tệp${folderCount ? ` từ ${folderCount} thư mục` : ''} (${formatFileSize(totalBytes)}).`,
                        );
                        logEvent(`FileDropzone uploaded ${items.length} file(s) (${formatFileSize(totalBytes)})`);
                      }}
                    />
                  </PanelContent>
                </Panel>
              );
            })()}

            {show('link') && (() => {
              const handleLinkModeChange = (nextMode) => {
                setLinkMode(nextMode);
                if (nextMode === 'external') {
                  setLinkTarget('https://datatracker.ietf.org/doc/html/rfc791');
                } else if (nextMode === 'spa') {
                  setLinkTarget('course-preview');
                } else {
                  setLinkTarget('#/shared-note/note-01');
                }
              };

              const linkProps = {
                tone: linkTone,
                underline: linkUnderline,
                size: linkSize,
                disabled: linkDisabled,
                showExternalIcon: linkShowExtIcon,
                leftIcon: linkLeftIcon ? <BookOpen size={14} /> : undefined,
                ...(linkMode === 'external'
                  ? { href: linkTarget, external: true }
                  : linkMode === 'spa'
                    ? {
                        to: linkTarget,
                        onNavigate: (target) => {
                          logEvent(`TextLink SPA navigate -> "${target}"`);
                          pushToast('info', 'SPA Navigation', `Điều hướng tới route "${target}"`);
                        },
                      }
                    : {
                        href: linkTarget,
                        onNavigate: (target) => {
                          logEvent(`TextLink hash navigate -> "${target}"`);
                          pushToast('info', 'Hash Link', `Mở liên kết "${target}"`);
                        },
                      }),
              };

              return (
                <Panel>
                  <PanelHeader>
                    <PanelTitle>TextLink (Inline, SPA &amp; External Link)</PanelTitle>
                  </PanelHeader>
                  <PanelContent className={styles.demoStack}>
                    <div className={styles.controlsGrid}>
                      <Select
                        label="Chế độ đích (Target Mode)"
                        value={linkMode}
                        onChange={(e) => handleLinkModeChange(e.target.value)}
                      >
                        <option value="external">external (URL ngoài)</option>
                        <option value="spa">spa (Internal route `to`)</option>
                        <option value="hash">hash (`href="#/..."`)</option>
                      </Select>
                      <Input
                        label={linkMode === 'spa' ? 'Route `to`' : 'URL `href`'}
                        value={linkTarget}
                        onChange={(e) => setLinkTarget(e.target.value)}
                      />
                      <Select label="Tone" value={linkTone} onChange={(e) => setLinkTone(e.target.value)}>
                        <option value="blue">blue</option>
                        <option value="yellow">yellow</option>
                        <option value="teal">teal</option>
                        <option value="muted">muted</option>
                        <option value="danger">danger</option>
                        <option value="inherit">inherit</option>
                      </Select>
                      <Select label="Underline" value={linkUnderline} onChange={(e) => setLinkUnderline(e.target.value)}>
                        <option value="hover">hover</option>
                        <option value="always">always</option>
                        <option value="none">none</option>
                      </Select>
                      <Select label="Size" value={linkSize} onChange={(e) => setLinkSize(e.target.value)}>
                        <option value="inherit">inherit</option>
                        <option value="sm">sm</option>
                        <option value="md">md</option>
                        <option value="lg">lg</option>
                      </Select>
                      <div className={styles.demoRow}>
                        <label className={styles.checkLabel}>
                          <input
                            type="checkbox"
                            checked={linkDisabled}
                            onChange={(e) => setLinkDisabled(e.target.checked)}
                          />
                          disabled
                        </label>
                        <label className={styles.checkLabel}>
                          <input
                            type="checkbox"
                            checked={linkShowExtIcon}
                            onChange={(e) => setLinkShowExtIcon(e.target.checked)}
                          />
                          showExternalIcon
                        </label>
                        <label className={styles.checkLabel}>
                          <input
                            type="checkbox"
                            checked={linkLeftIcon}
                            onChange={(e) => setLinkLeftIcon(e.target.checked)}
                          />
                          leftIcon
                        </label>
                      </div>
                    </div>

                    <div className={styles.demoStack}>
                      <p style={{ margin: 0 }}>
                        Liên kết nội dung (inline): Để hiểu rõ cấu trúc gói tin IPv4, xem thêm tài liệu{' '}
                        <TextLink {...linkProps}>
                          {linkMode === 'external'
                            ? 'RFC 791 – Internet Protocol'
                            : linkMode === 'spa'
                              ? 'Xem trước khóa học'
                              : 'Ghi chú chia sẻ #01'}
                        </TextLink>{' '}
                        trước khi vào đấu trường Boss.
                      </p>

                      <div className={styles.demoRow}>
                        <TextLink {...linkProps}>
                          Standalone TextLink ({linkMode})
                        </TextLink>
                      </div>
                    </div>
                  </PanelContent>
                </Panel>
              );
            })()}

            {show('sortable') && (
              <Panel>
                <PanelHeader>
                  <PanelTitle>SortableList (Kéo thả sắp xếp @dnd-kit/react)</PanelTitle>
                </PanelHeader>
                <PanelContent className={styles.demoStack}>
                  <div className={styles.controlsGrid}>
                    <Select label="Layout" value={sortLayout} onChange={(e) => setSortLayout(e.target.value)}>
                      <option value="vertical">vertical (1 cột)</option>
                      <option value="horizontal">horizontal (1 hàng)</option>
                      <option value="grid">grid (nhiều cột)</option>
                    </Select>
                    <Select label="Thuật toán (Strategy)" value={sortStrategy} onChange={(e) => setSortStrategy(e.target.value)}>
                      <option value="insert">insert (Giành chỗ / Chèn)</option>
                      <option value="swap">swap (Đổi chỗ trực tiếp)</option>
                    </Select>
                    <Select
                      label="Grid Columns"
                      value={String(sortCols)}
                      disabled={sortLayout !== 'grid'}
                      onChange={(e) => setSortCols(Number(e.target.value))}
                    >
                      <option value="2">2 cột</option>
                      <option value="3">3 cột</option>
                    </Select>
                    <div className={styles.demoRow}>
                      <label className={styles.checkLabel}>
                        <input
                          type="checkbox"
                          checked={sortShowIndex}
                          onChange={(e) => setSortShowIndex(e.target.checked)}
                        />
                        showIndex
                      </label>
                      <label className={styles.checkLabel}>
                        <input
                          type="checkbox"
                          checked={sortShowFallback}
                          onChange={(e) => setSortShowFallback(e.target.checked)}
                        />
                        nút ↑/↓
                      </label>
                      <label className={styles.checkLabel}>
                        <input
                          type="checkbox"
                          checked={sortDisabled}
                          onChange={(e) => setSortDisabled(e.target.checked)}
                        />
                        disabled
                      </label>
                    </div>
                  </div>

                  <p className="text-muted" style={{ margin: 0, fontSize: 12 }}>
                    Mẹo: ở chế độ <code className="mono">insert</code>, giữ phím <kbd className="mono">Shift</kbd> + kéo chuột
                    để chuyển tạm sang đổi chỗ trực tiếp 2 phần tử.
                  </p>

                  <div className={styles.demoRow}>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSortableItems((prev) => [...prev].reverse());
                        logEvent('SortableList reversed');
                      }}
                    >
                      Đảo thứ tự thử
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSortableItems(INITIAL_SORTABLE_ITEMS);
                        logEvent('SortableList reset');
                      }}
                    >
                      Khôi phục chuẩn (L7 → L1)
                    </Button>
                  </div>

                  <SortableList
                    items={sortableItems}
                    layout={sortLayout}
                    columns={sortCols}
                    strategy={sortStrategy}
                    showIndex={sortShowIndex}
                    showFallbackControls={sortShowFallback}
                    disabled={sortDisabled}
                    onReorder={(next, meta) => {
                      setSortableItems(next);
                      const arrow = meta.strategy === 'swap' ? '↔' : '→';
                      logEvent(`[${meta.strategy}] "${meta.item.label}": #${meta.fromIndex + 1} ${arrow} #${meta.toIndex + 1}`);
                    }}
                  />
                </PanelContent>
              </Panel>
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
    </>
  );

  const dialogsAndToasts = (
    <>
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
    </>
  );

  if (isEmbed) {
    return (
      <AppContext.Provider value={mockAppValue}>
        <div className={styles.embedRoot}>
          {stageContent}
          {dialogsAndToasts}
        </div>
      </AppContext.Provider>
    );
  }

  return (
    <AppContext.Provider value={mockAppValue}>
      <div className={styles.shell}>
      <header className={styles.toolbar}>
        <div className={styles.toolbarInner}>
          <div className={styles.brand}>
            <span className={`brand-mark-slanted display-font ${styles.brandMark}`}>CL</span>
            <div>
              <div className={`display-font ${styles.brandTitle}`}>NETWIZ // COMPONENT LAB</div>
              <div className={styles.brandSub}>React + Vite HMR · UI dùng chung &amp; Feature Components theo Role</div>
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
          <div className={styles.sidebarSection}>
            <button
              type="button"
              className={styles.groupToggle}
              aria-expanded={openGroups.shared}
              aria-controls="lab-group-shared"
              onClick={() => toggleGroup('shared')}
            >
              <span className={styles.groupTitle}>
                <span>Component chung</span>
                <span className={`mono ${styles.groupCount}`}>{SHARED_SECTIONS.length}</span>
              </span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`${styles.groupChevron} ${!openGroups.shared ? styles.groupChevronCollapsed : ''}`}
              />
            </button>
            <div id="lab-group-shared" className={styles.groupBody} hidden={!openGroups.shared}>
              {SHARED_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    className={`${styles.navBtn} ${isActive ? styles.navBtnActive : ''}`}
                    onClick={() => setActiveSection(sec.id)}
                  >
                    <span>{sec.label}</span>
                    {sec.tag && <span className="mono">{sec.tag}</span>}
                  </button>
                );
              })}
              <div className={styles.navDivider} role="separator" />
              <button
                type="button"
                aria-current={activeSection === ALL_SHARED_SECTION.id ? 'true' : undefined}
                className={`${styles.navBtn} ${activeSection === ALL_SHARED_SECTION.id ? styles.navBtnActive : ''}`}
                onClick={() => setActiveSection(ALL_SHARED_SECTION.id)}
              >
                <span>{ALL_SHARED_SECTION.label}</span>
                <span className="mono">{ALL_SHARED_SECTION.tag}</span>
              </button>
            </div>
          </div>

          <div className={`${styles.sidebarSection} ${styles.sidebarGroup}`}>
            <button
              type="button"
              className={styles.groupToggle}
              aria-expanded={openGroups.feature}
              aria-controls="lab-group-feature"
              onClick={() => toggleGroup('feature')}
            >
              <span className={styles.groupTitle}>
                <span>Component riêng</span>
                <span className={`mono ${styles.groupCount}`}>{FEATURE_SECTIONS.length}</span>
              </span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`${styles.groupChevron} ${!openGroups.feature ? styles.groupChevronCollapsed : ''}`}
              />
            </button>
            <div id="lab-group-feature" className={styles.groupBody} hidden={!openGroups.feature}>
              {FEATURE_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    className={`${styles.navBtn} ${isActive ? styles.navBtnActive : ''}`}
                    onClick={() => setActiveSection(sec.id)}
                  >
                    <span>{sec.label}</span>
                    <span className="mono">{sec.tag}</span>
                  </button>
                );
              })}
              <div className={styles.sidebarNote}>
                Guest, Lecturer &amp; Admin hiện chưa có component con tách riêng trong{' '}
                <code className="mono">features/*/components/</code>.
              </div>
            </div>
          </div>
        </aside>

        <main className={styles.main}>
          {isFramed ? (
            <div className={styles.iframeScrollHost}>
              <div
                className={`${styles.deviceFrame} ${
                  viewport === 'tablet' ? styles.deviceFrameTablet : styles.deviceFrameMobile
                }`}
              >
                <div className={`mono ${styles.deviceBar}`}>
                  <span>{viewport === 'tablet' ? 'Tablet Viewport' : 'Mobile Viewport'}</span>
                  <span>{viewport === 'tablet' ? '768px' : '390px'}</span>
                </div>
                <iframe
                  ref={iframeRef}
                  src={iframeSrcRef.current}
                  title="Component Lab Viewport"
                  className={styles.previewIframe}
                  onLoad={syncIframe}
                />
              </div>
            </div>
          ) : (
            stageContent
          )}
        </main>
      </div>

      {!isFramed && dialogsAndToasts}
      </div>
    </AppContext.Provider>
  );
};
