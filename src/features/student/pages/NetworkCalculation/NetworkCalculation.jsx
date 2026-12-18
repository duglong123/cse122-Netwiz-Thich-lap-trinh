import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Eye,
  EyeOff,
  FileEdit,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Save,
  Send,
} from 'lucide-react';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { Input, Select } from '../../../../components/ui/FormControls/FormControls';
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from '../../../../components/ui/Panel/Panel';
import { ProgressBar } from '../../../../components/ui/ProgressBar/ProgressBar';
import { Tabs } from '../../../../components/ui/Tabs/Tabs';
import {
  SUBNET_EXERCISES,
  calculateSubnet,
  evaluateExerciseSubmission,
} from '../../../../domain/subnetCalculator';
import { useApp } from '../../../../store/AppContext';
import './NetworkCalculation.layout.css';

const SUBMISSIONS_STORAGE_KEY = 'netwiz_student_calc_submissions_v1';

const DIFFICULTIES = ['Tất cả', 'Cơ bản', 'Trung cấp', 'Nâng cao'];
const CIDR_PRESETS = [24, 26, 27, 28, 30];

const CHEATSHEET_ROWS = [
  { cidr: '/24', mask: '255.255.255.0', block: '256 (octet 4)', hosts: '254' },
  { cidr: '/25', mask: '255.255.255.128', block: '128', hosts: '126' },
  { cidr: '/26', mask: '255.255.255.192', block: '64', hosts: '62' },
  { cidr: '/27', mask: '255.255.255.224', block: '32', hosts: '30' },
  { cidr: '/28', mask: '255.255.255.240', block: '16', hosts: '14' },
  { cidr: '/29', mask: '255.255.255.248', block: '8', hosts: '6' },
  { cidr: '/30', mask: '255.255.255.252', block: '4', hosts: '2' },
];

function loadSubmissions() {
  try {
    const raw = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function getExerciseStatus(record) {
  if (!record) return 'idle';
  if (record.status === 'passed') return 'passed';
  if (record.status === 'retry') return 'retry';
  if (record.status === 'draft') return 'draft';
  return 'idle';
}

function statusMeta(status) {
  switch (status) {
    case 'passed':
      return { label: 'Đạt', tone: 'green', iconClass: 'snc-status--passed' };
    case 'retry':
      return { label: 'Cần làm lại', tone: 'red', iconClass: 'snc-status--retry' };
    case 'draft':
      return { label: 'Đang nháp', tone: 'yellow', iconClass: 'snc-status--draft' };
    default:
      return { label: 'Chưa làm', tone: 'muted', iconClass: 'snc-status--idle' };
  }
}

function difficultyTone(difficulty) {
  if (difficulty === 'Cơ bản') return 'green';
  if (difficulty === 'Trung cấp') return 'blue';
  return 'yellow';
}

function StatusIcon({ status }) {
  const meta = statusMeta(status);
  if (status === 'passed') {
    return <CheckCircle2 size={16} className={`snc-nav-status-icon ${meta.iconClass}`} />;
  }
  if (status === 'retry') {
    return <AlertCircle size={16} className={`snc-nav-status-icon ${meta.iconClass}`} />;
  }
  if (status === 'draft') {
    return <FileEdit size={16} className={`snc-nav-status-icon ${meta.iconClass}`} />;
  }
  return <Circle size={16} className={`snc-nav-status-icon ${meta.iconClass}`} />;
}

function BinaryOctetRow({ label, octets, prefix, decimalValue }) {
  return (
    <div className="snc-binary-row">
      <div className="snc-binary-row-label">
        <span>{label}</span>
        <span className="mono">{decimalValue}</span>
      </div>
      <div className="snc-binary-strip" role="region" aria-label={label}>
        {octets.map((octet, octetIdx) => (
          <React.Fragment key={`${label}-${octetIdx}`}>
            {octetIdx > 0 && <span className="snc-octet-sep">.</span>}
            <span className="snc-octet">
              {octet.split('').map((bit, bitIdx) => {
                const globalIndex = octetIdx * 8 + bitIdx;
                const isNetworkBit = globalIndex < prefix;
                return (
                  <span
                    key={`${octetIdx}-${bitIdx}`}
                    className={`snc-bit ${isNetworkBit ? 'snc-bit--net' : 'snc-bit--host'}`}
                  >
                    {bit}
                  </span>
                );
              })}
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export const NetworkCalculation = () => {
  const { addToast } = useApp();

  const [activeTab, setActiveTab] = useState('exercises');
  const [focusMode, setFocusMode] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState('Tất cả');

  const [submissions, setSubmissions] = useState(() => loadSubmissions());
  const [selectedId, setSelectedId] = useState(SUBNET_EXERCISES[0].id);
  const [answers, setAnswers] = useState(() => {
    const initial = loadSubmissions()[SUBNET_EXERCISES[0].id];
    return initial?.answers ? { ...initial.answers } : {};
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [hintLevel, setHintLevel] = useState(0);

  // Calculator tab states
  const [ipInput, setIpInput] = useState('192.168.10.45');
  const [prefixInput, setPrefixInput] = useState(26);
  const [showCheatsheet, setShowCheatsheet] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(submissions));
    } catch {
      // ignore storage quota errors
    }
  }, [submissions]);

  const filteredExercises = useMemo(() => {
    if (difficultyFilter === 'Tất cả') return SUBNET_EXERCISES;
    return SUBNET_EXERCISES.filter((ex) => ex.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const selectedExercise = useMemo(
    () => SUBNET_EXERCISES.find((ex) => ex.id === selectedId) || SUBNET_EXERCISES[0],
    [selectedId],
  );

  const passedCount = useMemo(
    () =>
      SUBNET_EXERCISES.filter((ex) => getExerciseStatus(submissions[ex.id]) === 'passed').length,
    [submissions],
  );

  const currentRecord = submissions[selectedExercise.id];
  const currentStatus = getExerciseStatus(currentRecord);

  const handleSelectExercise = (exerciseId) => {
    setSelectedId(exerciseId);
    const saved = submissions[exerciseId];
    setAnswers(saved?.answers ? { ...saved.answers } : {});
    setFieldErrors({});
    setHintLevel(0);
  };

  const handleAnswerChange = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSaveDraft = () => {
    setSubmissions((prev) => ({
      ...prev,
      [selectedExercise.id]: {
        status: prev[selectedExercise.id]?.status === 'passed' ? 'passed' : 'draft',
        answers: { ...answers },
        result: prev[selectedExercise.id]?.result || null,
        updatedAt: new Date().toISOString(),
      },
    }));
    addToast({
      type: 'info',
      title: 'Đã lưu nháp',
      message: `Tiến độ bài "${selectedExercise.title}" đã được lưu cục bộ.`,
    });
  };

  const handleSubmitExercise = (e) => {
    e.preventDefault();
    const missingErrors = {};
    selectedExercise.fields.forEach((field) => {
      if (!String(answers[field.key] ?? '').trim()) {
        missingErrors[field.key] = 'Vui lòng nhập giá trị trước khi nộp bài.';
      }
    });

    if (Object.keys(missingErrors).length > 0) {
      setFieldErrors(missingErrors);
      return;
    }

    const result = evaluateExerciseSubmission(selectedExercise, answers);
    setSubmissions((prev) => ({
      ...prev,
      [selectedExercise.id]: {
        status: result.passed ? 'passed' : 'retry',
        answers: { ...answers },
        result,
        updatedAt: new Date().toISOString(),
      },
    }));

    addToast({
      type: result.passed ? 'success' : 'warning',
      title: result.passed ? 'Chính xác!' : 'Chưa khớp hoàn toàn',
      message: result.passed
        ? `Bạn đã hoàn thành bài "${selectedExercise.title}".`
        : 'Hãy xem đối chiếu từng trường và hướng dẫn giải bên dưới.',
    });
  };

  const handleResetExercise = () => {
    setAnswers({});
    setFieldErrors({});
    setHintLevel(0);
    setSubmissions((prev) => {
      const next = { ...prev };
      delete next[selectedExercise.id];
      return next;
    });
  };

  const handleRevealHint = () => {
    setHintLevel((prev) => Math.min(selectedExercise.hints.length, prev + 1));
  };

  const currentIndex = SUBNET_EXERCISES.findIndex((ex) => ex.id === selectedExercise.id);
  const nextExercise =
    currentIndex >= 0 && currentIndex < SUBNET_EXERCISES.length - 1
      ? SUBNET_EXERCISES[currentIndex + 1]
      : null;

  const calcResult = useMemo(
    () => calculateSubnet(ipInput, prefixInput),
    [ipInput, prefixInput],
  );

  const tabs = [
    {
      id: 'exercises',
      label: 'Bài tập thực hành',
      icon: <BookOpen size={16} />,
      badge: `${passedCount}/${SUBNET_EXERCISES.length}`,
    },
    {
      id: 'calculator',
      label: 'Máy tính Subnet & Bit',
      icon: <Calculator size={16} />,
    },
  ];

  const showNavigator = activeTab === 'exercises' && !focusMode && !navCollapsed;

  return (
    <div className="snc-page">
      <header className="snc-header">
        <div className="snc-header-copy">
          <Eyebrow color="var(--yellow-fg)">Thực hành chia mạng &amp; nhị phân</Eyebrow>
          <h1 className="snc-title">Tính toán Mạng &amp; Subnetting</h1>
          <p className="snc-subtitle">
            Rèn luyện kỹ năng chia subnet IPv4, xác định dải host khả dụng và quan sát trực quan
            32 bit mạng/host trong không gian học tập yên tĩnh.
          </p>
        </div>

        <div className="snc-header-actions">
          <Button
            variant={focusMode ? 'secondary' : 'outline'}
            size="sm"
            leftIcon={focusMode ? <EyeOff size={16} /> : <Eye size={16} />}
            onClick={() => setFocusMode((prev) => !prev)}
          >
            {focusMode ? 'Thoát chế độ Tập trung' : 'Chế độ Tập trung'}
          </Button>
        </div>
      </header>

      <div className="snc-toolbar">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'exercises' && !focusMode && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={navCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            onClick={() => setNavCollapsed((prev) => !prev)}
          >
            {navCollapsed ? 'Hiện danh sách bài' : 'Thu gọn danh sách'}
          </Button>
        )}
      </div>

      {activeTab === 'exercises' ? (
        <div
          className={`snc-workspace ${
            showNavigator ? 'snc-workspace--with-nav' : 'snc-workspace--zen'
          }`}
        >
          {showNavigator && (
            <Panel className="snc-nav-panel">
              <PanelHeader>
                <PanelTitle>Danh sách bài tập</PanelTitle>
                <ProgressBar
                  value={passedCount}
                  max={SUBNET_EXERCISES.length}
                  label="Tiến độ đạt"
                  color="var(--green)"
                  size="sm"
                />
              </PanelHeader>
              <PanelContent>
                <div className="snc-nav-filters" role="group" aria-label="Lọc theo độ khó">
                  {DIFFICULTIES.map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      className={`snc-filter-chip ${
                        difficultyFilter === diff ? 'snc-filter-chip--active' : ''
                      }`}
                      onClick={() => setDifficultyFilter(diff)}
                    >
                      {diff}
                    </button>
                  ))}
                </div>

                {filteredExercises.length === 0 ? (
                  <EmptyState
                    icon={<BookOpen size={24} />}
                    title="Không có bài tập"
                    description="Hãy chọn mức độ khó khác để tiếp tục luyện tập."
                  />
                ) : (
                  <div className="snc-nav-list">
                    {filteredExercises.map((ex) => {
                      const st = getExerciseStatus(submissions[ex.id]);
                      const isActive = ex.id === selectedExercise.id;
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => handleSelectExercise(ex.id)}
                          className={`snc-nav-item ${isActive ? 'snc-nav-item--active' : ''}`}
                        >
                          <div className="snc-nav-item-main">
                            <span className="snc-nav-item-title">{ex.title}</span>
                            <span className="snc-nav-item-meta">
                              {ex.difficulty} · {ex.category}
                            </span>
                          </div>
                          <StatusIcon status={st} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </PanelContent>
            </Panel>
          )}

          <div className="snc-problem-shell">
            <Panel
              accent={currentStatus === 'passed' ? 'var(--green)' : 'var(--yellow)'}
              className="snc-problem-card"
            >
              <PanelHeader>
                <div className="row-between">
                  <div className="snc-problem-meta">
                    <Badge tone={difficultyTone(selectedExercise.difficulty)}>
                      {selectedExercise.difficulty}
                    </Badge>
                    <Badge tone="blue">{selectedExercise.category}</Badge>
                    <Badge tone={statusMeta(currentStatus).tone}>
                      {statusMeta(currentStatus).label}
                    </Badge>
                  </div>
                  <span className="mono" style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                    Bài {currentIndex + 1}/{SUBNET_EXERCISES.length}
                  </span>
                </div>
                <PanelTitle>{selectedExercise.title}</PanelTitle>
              </PanelHeader>

              <PanelContent className="section-stack">
                <p className="snc-problem-prompt">{selectedExercise.prompt}</p>

                <div className="snc-given-grid">
                  {Object.entries(selectedExercise.given).map(([k, v]) => (
                    <div key={k} className="snc-given-item">
                      <span className="snc-given-key">{k}:</span>
                      <span className="snc-given-val">{v}</span>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSubmitExercise} className="section-stack" noValidate>
                  <div
                    className={`snc-form-fields ${
                      selectedExercise.fields.length > 1 ? 'snc-form-fields--two' : ''
                    }`}
                  >
                    {selectedExercise.fields.map((field) => (
                      <Input
                        key={field.key}
                        label={field.label}
                        placeholder={field.placeholder}
                        value={answers[field.key] ?? ''}
                        error={fieldErrors[field.key]}
                        onChange={(e) => handleAnswerChange(field.key, e.target.value)}
                      />
                    ))}
                  </div>

                  <div className="snc-actions-row">
                    <div className="snc-actions-group">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<HelpCircle size={16} />}
                        onClick={handleRevealHint}
                        disabled={hintLevel >= selectedExercise.hints.length}
                      >
                        {hintLevel === 0
                          ? 'Gợi ý từng bước'
                          : hintLevel < selectedExercise.hints.length
                            ? `Xem gợi ý ${hintLevel + 1}/${selectedExercise.hints.length}`
                            : 'Đã mở hết gợi ý'}
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<RotateCcw size={16} />}
                        onClick={handleResetExercise}
                      >
                        Làm lại
                      </Button>
                    </div>

                    <div className="snc-actions-group">
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Save size={16} />}
                        onClick={handleSaveDraft}
                      >
                        Lưu nháp
                      </Button>
                      <Button type="submit" variant="primary" size="sm" leftIcon={<Send size={16} />}>
                        Nộp bài
                      </Button>
                    </div>
                  </div>
                </form>

                {hintLevel > 0 && (
                  <div className="snc-hints-box" aria-live="polite">
                    <Eyebrow color="var(--blue-fg)">Gợi ý từng bước</Eyebrow>
                    {selectedExercise.hints.slice(0, hintLevel).map((hintText, idx) => (
                      <p key={idx} className="snc-hint-item">
                        <strong>Bước {idx + 1}:</strong> {hintText}
                      </p>
                    ))}
                  </div>
                )}

                {currentRecord?.result && (
                  <div
                    className={`snc-feedback-box ${
                      currentRecord.result.passed
                        ? 'snc-feedback-box--pass'
                        : 'snc-feedback-box--fail'
                    }`}
                    aria-live="polite"
                  >
                    <div className="snc-feedback-header">
                      <span className="snc-feedback-title">
                        {currentRecord.result.passed ? (
                          <CheckCircle2 size={18} className="snc-status--passed" />
                        ) : (
                          <AlertCircle size={18} className="snc-status--retry" />
                        )}
                        {currentRecord.result.passed
                          ? 'Kết quả chính xác (100%)'
                          : `Chưa chính xác (${currentRecord.result.score}%) — Hãy kiểm tra lại`}
                      </span>

                      {nextExercise && currentRecord.result.passed && (
                        <Button
                          variant="outline"
                          size="sm"
                          rightIcon={<ChevronRight size={16} />}
                          onClick={() => handleSelectExercise(nextExercise.id)}
                        >
                          Bài tiếp theo
                        </Button>
                      )}
                    </div>

                    <div className="snc-field-checks">
                      {selectedExercise.fields.map((field) => {
                        const fr = currentRecord.result.fieldResults[field.key];
                        if (!fr) return null;
                        return (
                          <div key={field.key} className="snc-field-check-row">
                            <span>
                              <strong>{field.label}:</strong>{' '}
                              <span className="mono">{fr.actual || '—'}</span>
                            </span>
                            {fr.valid ? (
                              <Badge tone="green">Đúng</Badge>
                            ) : (
                              <Badge tone="red">Đáp án: {fr.expected}</Badge>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div>
                      <Eyebrow color="var(--muted)">Giải thích từng bước</Eyebrow>
                      <ol className="snc-steps-list">
                        {selectedExercise.solutionSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}
              </PanelContent>
            </Panel>
          </div>
        </div>
      ) : (
        <div className="snc-calc-stack">
          <Panel accent="var(--blue)">
            <PanelHeader>
              <PanelTitle>Nhập địa chỉ IPv4 &amp; Prefix CIDR</PanelTitle>
            </PanelHeader>
            <PanelContent className="section-stack">
              <div className="snc-calc-inputs">
                <Input
                  label="Địa chỉ IPv4"
                  value={ipInput}
                  onChange={(e) => setIpInput(e.target.value)}
                  placeholder="Ví dụ: 192.168.10.45"
                  error={!calcResult.valid ? calcResult.error : undefined}
                />

                <Select
                  label="Prefix CIDR (/8 – /32)"
                  value={String(prefixInput)}
                  onChange={(e) => setPrefixInput(Number(e.target.value))}
                >
                  {Array.from({ length: 25 }, (_, i) => i + 8).map((cidr) => (
                    <option key={cidr} value={String(cidr)}>
                      /{cidr}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="snc-presets">
                <span className="snc-presets-label">Chọn nhanh:</span>
                {CIDR_PRESETS.map((preset) => (
                  <Button
                    key={preset}
                    variant={prefixInput === preset ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => setPrefixInput(preset)}
                  >
                    /{preset}
                  </Button>
                ))}
              </div>
            </PanelContent>
          </Panel>

          {calcResult.valid && (
            <>
              <div className="snc-summary-grid">
                <div className="snc-stat-card">
                  <span className="snc-stat-label">Network Address</span>
                  <span className="snc-stat-value">{calcResult.network}</span>
                </div>
                <div className="snc-stat-card">
                  <span className="snc-stat-label">Broadcast Address</span>
                  <span className="snc-stat-value">{calcResult.broadcast}</span>
                </div>
                <div className="snc-stat-card">
                  <span className="snc-stat-label">Subnet Mask</span>
                  <span className="snc-stat-value">{calcResult.mask}</span>
                </div>
                <div className="snc-stat-card">
                  <span className="snc-stat-label">Wildcard Mask</span>
                  <span className="snc-stat-value">{calcResult.wildcard}</span>
                </div>
                <div className="snc-stat-card">
                  <span className="snc-stat-label">Dải Host khả dụng</span>
                  <span className="snc-stat-value">
                    {calcResult.firstHost} → {calcResult.lastHost}
                  </span>
                </div>
                <div className="snc-stat-card">
                  <span className="snc-stat-label">Số Host khả dụng</span>
                  <span className="snc-stat-value">
                    {calcResult.usableHosts.toLocaleString('vi-VN')} /{' '}
                    {calcResult.totalAddresses.toLocaleString('vi-VN')}
                  </span>
                </div>
                <div className="snc-stat-card">
                  <span className="snc-stat-label">Lớp IP</span>
                  <span className="snc-stat-value">Class {calcResult.ipClass}</span>
                </div>
                <div className="snc-stat-card">
                  <span className="snc-stat-label">Phạm vi địa chỉ</span>
                  <span className="snc-stat-value">
                    {calcResult.isPrivate ? 'Private (RFC 1918)' : 'Public'}
                  </span>
                </div>
              </div>

              <Panel>
                <PanelHeader>
                  <PanelTitle>Biểu diễn 32-bit Nhị phân (Network vs Host)</PanelTitle>
                </PanelHeader>
                <PanelContent>
                  <div className="snc-binary-legend">
                    <span>
                      <span className="snc-legend-dot snc-legend-dot--net" />
                      {calcResult.prefix} bit Network
                    </span>
                    <span>
                      <span className="snc-legend-dot snc-legend-dot--host" />
                      {32 - calcResult.prefix} bit Host
                    </span>
                  </div>

                  <div className="snc-binary-rows">
                    <BinaryOctetRow
                      label="IP Address"
                      octets={calcResult.binaryIp}
                      prefix={calcResult.prefix}
                      decimalValue={calcResult.ip}
                    />
                    <BinaryOctetRow
                      label="Subnet Mask"
                      octets={calcResult.binaryMask}
                      prefix={calcResult.prefix}
                      decimalValue={calcResult.mask}
                    />
                    <BinaryOctetRow
                      label="Network Address (IP AND Mask)"
                      octets={calcResult.binaryNetwork}
                      prefix={calcResult.prefix}
                      decimalValue={calcResult.network}
                    />
                  </div>
                </PanelContent>
              </Panel>

              <Panel>
                <PanelHeader>
                  <div className="row-between">
                    <PanelTitle>Giải thích từng bước &amp; Bảng tra nhanh Subnet</PanelTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={
                        showCheatsheet ? <ChevronDown size={16} /> : <ChevronRight size={16} />
                      }
                      onClick={() => setShowCheatsheet((prev) => !prev)}
                    >
                      {showCheatsheet ? 'Ẩn bảng tra' : 'Mở bảng tra nhanh'}
                    </Button>
                  </div>
                </PanelHeader>
                <PanelContent className="section-stack">
                  <ol className="snc-steps-list">
                    {calcResult.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>

                  {showCheatsheet && (
                    <div className="snc-cheatsheet-wrap">
                      <table className="snc-cheatsheet-table">
                        <thead>
                          <tr>
                            <th>CIDR</th>
                            <th>Subnet Mask</th>
                            <th>Block Size</th>
                            <th>Usable Hosts</th>
                          </tr>
                        </thead>
                        <tbody>
                          {CHEATSHEET_ROWS.map((row) => (
                            <tr key={row.cidr}>
                              <td>{row.cidr}</td>
                              <td>{row.mask}</td>
                              <td>{row.block}</td>
                              <td>{row.hosts}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </PanelContent>
              </Panel>
            </>
          )}
        </div>
      )}
    </div>
  );
};
