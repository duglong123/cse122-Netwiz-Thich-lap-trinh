import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  CUSTOM_PROTOCOL_PRESETS,
  PACKET_SCENARIOS,
  TCP_IP_LAYERS,
  buildCustomPacketScenario,
} from '../../../../constants/packetScenarios';
import { isValidIpv4 } from '../../../../domain/topologyValidator';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { Input, Select } from '../../../../components/ui/FormControls/FormControls';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../components/ui/Panel/Panel';
import { ProgressBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import { Tabs } from '../../../../components/ui/Tabs/Tabs';
import './PacketSimulation.layout.css';

const CUSTOM_STORAGE_KEY = 'netwiz_student_packet_scenarios_v1';
const SPEED_OPTIONS = [0.75, 1, 1.5];

const INSPECTOR_TABS = [
  { id: 'explain', label: 'Giải thích & Header' },
  { id: 'cli', label: 'Gói tin CLI', icon: <Terminal size={14} /> },
  { id: 'layers', label: 'So sánh các tầng', icon: <Layers size={14} /> },
];

function loadCustomScenarios() {
  try {
    const raw = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const PacketSimulation = () => {
  const { calmMode, addToast } = useApp();

  const [customScenarios, setCustomScenarios] = useState(loadCustomScenarios);
  const allScenarios = useMemo(
    () => [...PACKET_SCENARIOS, ...customScenarios],
    [customScenarios],
  );

  const [scenarioId, setScenarioId] = useState(PACKET_SCENARIOS[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [focusMode, setFocusMode] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [activeTab, setActiveTab] = useState('explain');
  const [visitedByScenario, setVisitedByScenario] = useState({});

  const [srcIp, setSrcIp] = useState('192.168.10.15');
  const [dstIp, setDstIp] = useState('10.20.30.40');
  const [protocol, setProtocol] = useState('HTTP');
  const [payload, setPayload] = useState(CUSTOM_PROTOCOL_PRESETS.HTTP.defaultPayload);
  const [formErrors, setFormErrors] = useState({});

  const scenario = useMemo(
    () => allScenarios.find((s) => s.id === scenarioId) ?? allScenarios[0],
    [allScenarios, scenarioId],
  );

  const steps = scenario?.steps ?? [];
  const totalSteps = steps.length;
  const safeIndex = Math.min(stepIndex, Math.max(0, totalSteps - 1));
  const currentStep = steps[safeIndex];

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customScenarios));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [customScenarios]);

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [scenarioId]);

  useEffect(() => {
    if (!scenario || !currentStep) return;
    setVisitedByScenario((prev) => {
      const existing = prev[scenario.id] ?? [];
      if (existing.includes(safeIndex)) return prev;
      return {
        ...prev,
        [scenario.id]: [...existing, safeIndex],
      };
    });
  }, [scenario, currentStep, safeIndex]);

  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return undefined;
    const baseMs = calmMode ? 2200 : 1600;
    const intervalMs = Math.round(baseMs / speed);
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps, speed, calmMode]);

  const handleProtocolChange = (nextProto) => {
    setProtocol(nextProto);
    const preset = CUSTOM_PROTOCOL_PRESETS[nextProto];
    if (preset) {
      setPayload(preset.defaultPayload);
    }
  };

  const handleCreateCustom = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!isValidIpv4(srcIp)) {
      nextErrors.srcIp = 'IP nguồn không hợp lệ (ví dụ: 192.168.10.15).';
    }
    if (!isValidIpv4(dstIp)) {
      nextErrors.dstIp = 'IP đích không hợp lệ (ví dụ: 10.20.30.40).';
    }
    if (isValidIpv4(srcIp) && isValidIpv4(dstIp) && srcIp.trim() === dstIp.trim()) {
      nextErrors.dstIp = 'IP đích nên khác IP nguồn để mô phỏng truyền qua mạng.';
    }
    if (!payload.trim()) {
      nextErrors.payload = 'Vui lòng nhập nội dung gói tin (Payload).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      addToast({
        type: 'error',
        title: 'Chưa thể tạo kịch bản',
        message: 'Kiểm tra lại địa chỉ IPv4 nguồn/đích hoặc nội dung payload.',
      });
      return;
    }

    const created = buildCustomPacketScenario({ srcIp, dstIp, protocol, payload });
    setCustomScenarios((prev) => [created, ...prev]);
    setScenarioId(created.id);
    setFormErrors({});
    setShowCustomForm(false);
    addToast({
      type: 'success',
      title: 'Đã tạo kịch bản mô phỏng mới',
      message: created.title,
    });
  };

  const handleDeleteCustom = (id) => {
    setCustomScenarios((prev) => prev.filter((item) => item.id !== id));
    if (scenarioId === id) {
      setScenarioId(PACKET_SCENARIOS[0].id);
    }
    addToast({ type: 'info', title: 'Đã xóa kịch bản tùy chỉnh' });
  };

  const handleCopyCli = async () => {
    if (!currentStep?.cliSnippet) return;
    try {
      await navigator.clipboard.writeText(currentStep.cliSnippet);
      addToast({ type: 'success', title: 'Đã sao chép lệnh CLI' });
    } catch {
      addToast({ type: 'warning', title: 'Không thể tự động sao chép', message: 'Hãy bôi đen đoạn lệnh để sao chép thủ công.' });
    }
  };

  const handleSelectLayer = (layerId) => {
    setIsPlaying(false);
    const idx = steps.findIndex((st) => st.layer === layerId);
    if (idx >= 0) {
      setStepIndex(idx);
    }
  };

  if (!scenario || !currentStep) {
    return (
      <EmptyState
        icon={<Layers size={28} />}
        title="Chưa có kịch bản mô phỏng"
        description="Hãy tạo một kịch bản mới hoặc khôi phục danh sách mặc định."
      />
    );
  }

  const nodes = scenario.nodes;
  const activeNodeIdx = Math.min(currentStep.activeNodeIndex, nodes.length - 1);
  const visitedCount = (visitedByScenario[scenario.id] ?? []).length;

  const svgWidth = 580;
  const startX = 76;
  const endX = svgWidth - 76;
  const stepX = nodes.length > 1 ? (endX - startX) / (nodes.length - 1) : 0;
  const activeNodeX = startX + activeNodeIdx * stepX;

  return (
    <div className="sps-page">
      <header className="sps-topbar">
        <div className="sps-topbar-left">
          <Eyebrow color="var(--yellow)">Phòng Lab Gói Tin · Sinh viên</Eyebrow>
          <h1 className="display-font sps-title">Mô phỏng truyền gói tin & Đóng gói TCP/IP</h1>
        </div>

        <div className="sps-topbar-actions">
          {!focusMode && (
            <Button
              variant={showCustomForm ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setShowCustomForm((prev) => !prev)}
              leftIcon={<Plus size={15} />}
            >
              Tạo kịch bản tùy chỉnh
            </Button>
          )}
          <Button
            variant={focusMode ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setFocusMode((prev) => !prev)}
            leftIcon={focusMode ? <Eye size={15} /> : <EyeOff size={15} />}
          >
            {focusMode ? 'Thoát chế độ tập trung' : 'Chế độ tập trung'}
          </Button>
        </div>
      </header>

      {!focusMode && (
        <section className="sps-library-section" aria-label="Thư viện kịch bản và tạo mới">
          {showCustomForm && (
            <Panel accent="var(--blue)">
              <PanelHeader>
                <PanelTitle>Tạo kịch bản tùy chỉnh</PanelTitle>
                <Badge tone="blue">IPv4 · TCP/UDP</Badge>
              </PanelHeader>
              <PanelContent>
                <form className="sps-custom-form" onSubmit={handleCreateCustom} noValidate>
                  <Input
                    label="Địa chỉ IPv4 nguồn"
                    value={srcIp}
                    onChange={(e) => setSrcIp(e.target.value)}
                    placeholder="192.168.10.15"
                    error={formErrors.srcIp}
                  />
                  <Input
                    label="Địa chỉ IPv4 đích"
                    value={dstIp}
                    onChange={(e) => setDstIp(e.target.value)}
                    placeholder="10.20.30.40"
                    error={formErrors.dstIp}
                  />
                  <Select
                    label="Giao thức ứng dụng"
                    value={protocol}
                    onChange={(e) => handleProtocolChange(e.target.value)}
                  >
                    {Object.values(CUSTOM_PROTOCOL_PRESETS).map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </Select>
                  <Input
                    label="Nội dung thông điệp (Payload)"
                    value={payload}
                    onChange={(e) => setPayload(e.target.value)}
                    placeholder="GET /api/status HTTP/1.1"
                    error={formErrors.payload}
                  />
                  <div className="sps-form-actions">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowCustomForm(false);
                        setFormErrors({});
                      }}
                    >
                      Hủy
                    </Button>
                    <Button type="submit" variant="primary" size="sm" leftIcon={<Plus size={15} />}>
                      Lưu & Mô phỏng ngay
                    </Button>
                  </div>
                </form>
              </PanelContent>
            </Panel>
          )}

          <div className="sps-scenario-grid">
            {allScenarios.map((item) => {
              const isSelected = item.id === scenario.id;
              return (
                <div
                  key={item.id}
                  className={`sps-scenario-card ${isSelected ? 'is-active' : ''}`}
                >
                  <div className="sps-scenario-head">
                    <button
                      type="button"
                      onClick={() => setScenarioId(item.id)}
                      className="sps-scenario-select"
                    >
                      <span className="sps-scenario-title">{item.title}</span>
                      <p className="sps-scenario-summary">{item.summary}</p>
                    </button>
                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustom(item.id)}
                        className="sps-delete-btn"
                        aria-label={`Xóa kịch bản ${item.title}`}
                        title="Xóa kịch bản tùy chỉnh"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <div className="sps-scenario-meta">
                    <Badge tone={isSelected ? 'yellow' : 'muted'}>{item.level}</Badge>
                    <Badge tone="blue">{item.protocol}</Badge>
                    <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      {item.steps.length} bước
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="sps-split">
        <Panel className="sps-stage-panel">
          <PanelHeader>
            <PanelTitle>{scenario.title}</PanelTitle>
            <Badge tone="blue">
              {scenario.protocol} · Port {scenario.port}
            </Badge>
          </PanelHeader>
          <PanelContent className="sps-stage-body">
            <div className="sps-svg-scroll">
              <svg
                viewBox={`0 0 ${svgWidth} 164`}
                className="sps-svg"
                role="img"
                aria-label={`Sơ đồ truyền gói tin ${scenario.title}`}
              >
                {nodes.map((node, idx) => {
                  if (idx === nodes.length - 1) return null;
                  const x1 = startX + idx * stepX + 48;
                  const x2 = startX + (idx + 1) * stepX - 48;
                  const isLinkActive =
                    (currentStep.direction === 'forward' && idx === activeNodeIdx - 1) ||
                    (currentStep.direction === 'return' && idx === activeNodeIdx) ||
                    idx === activeNodeIdx;

                  return (
                    <line
                      key={`${node.id}-link`}
                      x1={x1}
                      y1="78"
                      x2={x2}
                      y2="78"
                      stroke={isLinkActive ? 'var(--yellow)' : 'var(--line-strong)'}
                      strokeWidth={isLinkActive ? 3 : 2}
                      className={isLinkActive && !calmMode ? 'net-flow-dash' : undefined}
                    />
                  );
                })}

                {nodes.map((node, idx) => {
                  const cx = startX + idx * stepX;
                  const isActive = idx === activeNodeIdx;
                  return (
                    <g key={node.id}>
                      <rect
                        x={cx - 50}
                        y="44"
                        width="100"
                        height="68"
                        rx="10"
                        fill={isActive ? 'var(--yellow-soft)' : 'var(--stage-node)'}
                        stroke={isActive ? 'var(--yellow)' : 'var(--line-strong)'}
                        strokeWidth={isActive ? 2.2 : 1.3}
                      />
                      <text
                        x={cx}
                        y="67"
                        textAnchor="middle"
                        fill="var(--text)"
                        fontSize="10.5"
                        fontWeight="700"
                      >
                        {node.label}
                      </text>
                      <text
                        x={cx}
                        y="84"
                        textAnchor="middle"
                        fill="var(--muted)"
                        fontSize="8.6"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.ip}
                      </text>
                      <text
                        x={cx}
                        y="100"
                        textAnchor="middle"
                        fill="var(--muted)"
                        fontSize="8"
                      >
                        {node.role}
                      </text>
                    </g>
                  );
                })}

                <g
                  className="sps-packet-pill"
                  style={{ transform: `translate(${activeNodeX}px, 12px)` }}
                >
                  <rect x="-42" y="0" width="84" height="24" rx="6" fill="var(--blue)" />
                  <text
                    x="0"
                    y="16"
                    textAnchor="middle"
                    fill="var(--on-accent)"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {currentStep.pdu}
                  </text>
                </g>

                <text
                  x={svgWidth / 2}
                  y="144"
                  textAnchor="middle"
                  fill="var(--muted)"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {currentStep.direction === 'return' ? 'Chiều phản hồi (Return)' : 'Chiều gửi đi (Forward)'} · {currentStep.layer}
                </text>
              </svg>
            </div>

            <div className="sps-layer-bar" role="group" aria-label="Tầng đóng gói và mở gói">
              {TCP_IP_LAYERS.map((layer) => {
                const isActive = currentStep.layer === layer.id;
                const hasStep = steps.some((st) => st.layer === layer.id);
                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={isActive}
                    disabled={!hasStep}
                    onClick={() => handleSelectLayer(layer.id)}
                    className="sps-layer-btn"
                  >
                    <span className="mono sps-layer-pdu" style={{ color: layer.colorVar }}>
                      {layer.pdu}
                    </span>
                    <span className="sps-layer-name">{layer.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="sps-playback">
              <div className="sps-playback-row">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((prev) => Math.max(0, prev - 1));
                  }}
                  disabled={safeIndex === 0}
                  leftIcon={<ArrowLeft size={15} />}
                >
                  Bước trước
                </Button>
                <Button
                  variant={isPlaying ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  leftIcon={isPlaying ? <Pause size={15} /> : <Play size={15} />}
                >
                  {isPlaying ? 'Tạm dừng' : 'Phát'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
                  }}
                  disabled={safeIndex >= totalSteps - 1}
                  rightIcon={<ArrowRight size={15} />}
                >
                  Bước tiếp
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(0);
                  }}
                  leftIcon={<RotateCcw size={15} />}
                >
                  Đặt lại
                </Button>

                <div className="sps-speed-group" role="group" aria-label="Tốc độ phát">
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={speed === opt}
                      onClick={() => setSpeed(opt)}
                      className="mono sps-speed-btn"
                    >
                      {opt}x
                    </button>
                  ))}
                </div>
              </div>

              <ProgressBar
                value={safeIndex + 1}
                max={totalSteps}
                label={`Bước ${safeIndex + 1} / ${totalSteps}`}
                color="var(--yellow)"
                size="sm"
              />
            </div>
          </PanelContent>
        </Panel>

        <Panel accent="var(--blue)" className="sps-inspector-panel sps-inspector-card">
          <PanelHeader>
            <PanelTitle>Trình kiểm tra gói tin</PanelTitle>
            <Badge tone="green">{currentStep.pdu}</Badge>
          </PanelHeader>
          <PanelContent className="sps-inspector-body">
            <div className="sps-checkpoint-bar">
              <span>
                <CheckCircle2
                  size={14}
                  style={{ verticalAlign: 'text-bottom', marginRight: '6px', color: 'var(--green-fg)' }}
                />
                Đã xem <strong className="mono">{visitedCount}/{totalSteps}</strong> bước
              </span>
              <Badge tone={visitedCount === totalSteps ? 'green' : 'muted'}>
                {visitedCount === totalSteps ? 'Hoàn thành kịch bản' : 'Đang khám phá'}
              </Badge>
            </div>

            <Tabs tabs={INSPECTOR_TABS} activeTab={activeTab} onChange={setActiveTab} />

            {activeTab === 'explain' && (
              <div className="sps-reading-measure">
                <div className="sps-scenario-meta">
                  <Badge tone="blue">{currentStep.layer}</Badge>
                  <Badge tone="muted">
                    {currentStep.direction === 'return' ? 'Chiều phản hồi' : 'Chiều gửi đi'}
                  </Badge>
                </div>

                <h2 className="sps-step-title">{currentStep.title}</h2>
                <p className="sps-explain-text">{currentStep.explanation}</p>

                <div className="sps-header-table" aria-label="Chi tiết Header">
                  {currentStep.headers.map((item) => (
                    <div key={item.key} className="sps-header-row mono">
                      <span className="sps-header-key">{item.key}</span>
                      <span className="sps-header-val">{item.value}</span>
                    </div>
                  ))}
                </div>

                <div className="sps-takeaway-box">
                  <strong>Điểm cần nhớ: </strong>
                  {currentStep.takeaway}
                </div>
              </div>
            )}

            {activeTab === 'cli' && (
              <div className="sps-cli-box">
                <p className="sps-explain-text">
                  Lệnh kiểm tra hoặc bắt gói tin thực tế tương ứng với bước hiện tại:
                </p>
                <pre className="mono sps-cli-pre">
                  <code>{currentStep.cliSnippet}</code>
                </pre>
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyCli}
                    leftIcon={<Copy size={15} />}
                  >
                    Sao chép lệnh CLI
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'layers' && (
              <div className="sps-layer-compare">
                {TCP_IP_LAYERS.map((layer) => {
                  const isCurrent = currentStep.layer === layer.id;
                  return (
                    <div
                      key={layer.id}
                      className={`sps-compare-item ${isCurrent ? 'is-active' : ''}`}
                    >
                      <div className="sps-compare-top">
                        <strong style={{ color: 'var(--text)' }}>{layer.shortLabel}</strong>
                        <Badge tone={isCurrent ? 'yellow' : 'muted'}>{layer.pdu}</Badge>
                      </div>
                      <p className="sps-compare-desc">{layer.description}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </PanelContent>
        </Panel>
      </div>
    </div>
  );
};
