import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  LogIn,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { PACKET_SCENARIOS, TCP_IP_LAYERS } from '../../../../constants/packetScenarios';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../components/ui/Panel/Panel';
import { ProgressBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import './PacketPreview.layout.css';

const GUEST_SCENARIOS = PACKET_SCENARIOS.filter((s) => s.guestPreview);

export const PacketPreview = () => {
  const { calmMode, navigate, setLoginModalOpen } = useApp();
  const [scenarioId, setScenarioId] = useState(GUEST_SCENARIOS[0]?.id ?? '');
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [takeawayOpen, setTakeawayOpen] = useState(true);

  const scenario = useMemo(
    () => GUEST_SCENARIOS.find((s) => s.id === scenarioId) ?? GUEST_SCENARIOS[0],
    [scenarioId],
  );

  const steps = scenario?.steps ?? [];
  const totalSteps = steps.length;
  const safeIndex = Math.min(stepIndex, Math.max(0, totalSteps - 1));
  const currentStep = steps[safeIndex];

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [scenarioId]);

  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return undefined;
    const delayMs = calmMode ? 2400 : 1800;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delayMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps, calmMode]);

  if (!scenario || !currentStep) return null;

  const nodes = scenario.nodes;
  const activeNodeIdx = Math.min(currentStep.activeNodeIndex, nodes.length - 1);

  const handleSelectLayer = (layerId) => {
    setIsPlaying(false);
    const matchingIndex = steps.findIndex((st) => st.layer === layerId);
    if (matchingIndex >= 0) {
      setStepIndex(matchingIndex);
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const svgWidth = 560;
  const startX = 74;
  const endX = svgWidth - 74;
  const stepX = nodes.length > 1 ? (endX - startX) / (nodes.length - 1) : 0;

  return (
    <div className="gpp-page">
      <header className="gpp-header">
        <div className="gpp-header-copy">
          <Eyebrow color="var(--blue-fg)">Mô phỏng gói tin · Chế độ xem trước</Eyebrow>
          <h1 className="display-font gpp-title">Hành trình gói tin qua 4 tầng TCP/IP</h1>
          <p className="gpp-subtitle">
            Chọn một kịch bản thực tế và bấm từng bước để xem dữ liệu được đóng gói, định tuyến và mở gói như thế nào.
          </p>
        </div>

        <div className="gpp-scenario-pills" role="group" aria-label="Chọn kịch bản xem trước">
          {GUEST_SCENARIOS.map((item) => {
            const selected = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setScenarioId(item.id)}
                className="gpp-pill"
              >
                <span>{item.title}</span>
                <Badge tone={selected ? 'yellow' : 'muted'}>{item.level}</Badge>
              </button>
            );
          })}
        </div>
      </header>

      <div className="gpp-split">
        <Panel className="gpp-stage-panel">
          <PanelHeader>
            <PanelTitle>{scenario.title}</PanelTitle>
            <Badge tone="blue">{scenario.protocol}</Badge>
          </PanelHeader>
          <PanelContent className="gpp-stage-body">
            <div className="gpp-svg-scroll">
              <svg
                viewBox={`0 0 ${svgWidth} 156`}
                className="gpp-svg"
                role="img"
                aria-label={`Sơ đồ truyền gói tin: ${scenario.title}`}
              >
                {nodes.map((node, idx) => {
                  if (idx === nodes.length - 1) return null;
                  const x1 = startX + idx * stepX + 46;
                  const x2 = startX + (idx + 1) * stepX - 46;
                  const isLinkActive =
                    (currentStep.direction === 'forward' && idx === activeNodeIdx - 1) ||
                    (currentStep.direction === 'return' && idx === activeNodeIdx) ||
                    idx === activeNodeIdx;

                  return (
                    <line
                      key={`${node.id}-link`}
                      x1={x1}
                      y1="72"
                      x2={x2}
                      y2="72"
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
                        x={cx - 48}
                        y="40"
                        width="96"
                        height="64"
                        rx="10"
                        fill={isActive ? 'var(--yellow-soft)' : 'var(--stage-node)'}
                        stroke={isActive ? 'var(--yellow)' : 'var(--line-strong)'}
                        strokeWidth={isActive ? 2.2 : 1.3}
                      />
                      <text
                        x={cx}
                        y="64"
                        textAnchor="middle"
                        fill="var(--text)"
                        fontSize="10.5"
                        fontWeight="700"
                      >
                        {node.label}
                      </text>
                      <text
                        x={cx}
                        y="81"
                        textAnchor="middle"
                        fill="var(--muted)"
                        fontSize="8.8"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.ip}
                      </text>
                      <text
                        x={cx}
                        y="95"
                        textAnchor="middle"
                        fill="var(--muted)"
                        fontSize="8"
                      >
                        {node.role}
                      </text>
                    </g>
                  );
                })}

                <g>
                  <rect
                    x={startX + activeNodeIdx * stepX - 36}
                    y="10"
                    width="72"
                    height="22"
                    rx="6"
                    fill="var(--blue)"
                  />
                  <text
                    x={startX + activeNodeIdx * stepX}
                    y="25"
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
                  y="134"
                  textAnchor="middle"
                  fill="var(--muted)"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {currentStep.direction === 'return' ? 'Chiều phản hồi (Return)' : 'Chiều gửi đi (Forward)'} · {currentStep.layer}
                </text>
              </svg>
            </div>

            <div>
              <p className="gpp-stack-label">Chồng giao thức TCP/IP (nhấn để nhảy tới tầng tương ứng)</p>
              <div className="gpp-layer-stack">
                {TCP_IP_LAYERS.map((layer) => {
                  const isActiveLayer = currentStep.layer === layer.id;
                  const hasStep = steps.some((st) => st.layer === layer.id);
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      aria-pressed={isActiveLayer}
                      disabled={!hasStep}
                      onClick={() => handleSelectLayer(layer.id)}
                      className="gpp-layer-btn"
                    >
                      <span className="mono gpp-layer-pdu" style={{ color: layer.colorVar }}>
                        {layer.pdu}
                      </span>
                      <span className="gpp-layer-name">{layer.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="gpp-transport">
              <div className="gpp-transport-controls">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrev}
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
                  {isPlaying ? 'Tạm dừng' : 'Tự chạy'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNext}
                  disabled={safeIndex >= totalSteps - 1}
                  rightIcon={<ArrowRight size={15} />}
                >
                  Bước tiếp
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  leftIcon={<RotateCcw size={15} />}
                >
                  Đặt lại
                </Button>
                <span className="mono gpp-step-counter">
                  Bước {safeIndex + 1}/{totalSteps}
                </span>
              </div>

              <ProgressBar
                value={safeIndex + 1}
                max={totalSteps}
                label="Tiến độ mô phỏng"
                color="var(--yellow)"
                size="sm"
              />
            </div>
          </PanelContent>
        </Panel>

        <Panel accent="var(--blue)" className="gpp-reading-panel gpp-reading-card">
          <PanelHeader>
            <PanelTitle>Giải thích từng bước</PanelTitle>
            <Badge tone="green">{currentStep.pdu}</Badge>
          </PanelHeader>
          <PanelContent className="gpp-reading-body">
            <div className="gpp-step-meta">
              <Badge tone="blue">{currentStep.layer}</Badge>
              <Badge tone="muted">
                {currentStep.direction === 'return' ? 'Phản hồi' : 'Chiều đi'}
              </Badge>
            </div>

            <h2 className="gpp-step-heading">{currentStep.title}</h2>

            <div>
              <p className="gpp-explain-label">Chuyện gì đang xảy ra ở bước này?</p>
              <p className="gpp-explain-text">{currentStep.explanation}</p>
            </div>

            <div className="gpp-header-strip" aria-label="Thông số Header của gói tin">
              {currentStep.headers.map((h) => (
                <div key={h.key} className="gpp-header-row mono">
                  <span className="gpp-header-key">{h.key}</span>
                  <span className="gpp-header-val">{h.value}</span>
                </div>
              ))}
            </div>

            <div className="gpp-takeaway-wrap">
              <button
                type="button"
                className="gpp-takeaway-toggle"
                aria-expanded={takeawayOpen}
                onClick={() => setTakeawayOpen((prev) => !prev)}
              >
                <span>Ghi nhớ nhanh</span>
                {takeawayOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {takeawayOpen && <p className="gpp-takeaway-content">{currentStep.takeaway}</p>}
            </div>

            <div className="gpp-cta-bar">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('discovery')}
                leftIcon={<Compass size={15} />}
              >
                Mở danh mục khóa học
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setLoginModalOpen(true)}
                leftIcon={<LogIn size={15} />}
              >
                Đăng nhập để lưu tiến độ & thực hành đầy đủ
              </Button>
            </div>
          </PanelContent>
        </Panel>
      </div>
    </div>
  );
};
