import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Send } from "lucide-react";
import { useApp } from "../../../../store/AppContext";
import { Badge } from "../../../../components/ui/Badge/Badge";
import { Button } from "../../../../components/ui/Button/Button";
import {
  Input,
  Select,
  Textarea,
} from "../../../../components/ui/FormControls/FormControls";
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from "../../../../components/ui/Panel/Panel";
import "./LecturerGrading.layout.css";

const STORAGE_KEY = "netwiz_lecturer_grading_v1";

const initial = [
  {
    id: "S24018",
    name: "Nguyễn Minh Anh",
    exercise: "Chia subnet cho văn phòng NetWiz",
    submitted: "24/12/2026 · 14:32",
    status: "Chờ chấm",
    score: "",
    comment: "",
    answer:
      "192.168.10.0/26 · host 192.168.10.1–62 · broadcast 192.168.10.63. Chọn subnet /27 cho phòng 2, /28 cho phòng 3 và /29 cho phòng 4.",
  },
  {
    id: "S24027",
    name: "Trần Gia Hân",
    exercise: "Chia subnet cho văn phòng NetWiz",
    submitted: "24/12/2026 · 15:06",
    status: "Chờ chấm",
    score: "",
    comment: "",
    answer:
      "Phòng 1: /26; phòng 2: /27; phòng 3: /28; phòng 4: /29. Các network xếp liên tiếp từ 192.168.10.0.",
  },
  {
    id: "S24031",
    name: "Lê Quốc Bảo",
    exercise: "Thiết kế mạng phòng thực hành",
    submitted: "23/12/2026 · 18:41",
    status: "Đạt",
    score: "26",
    comment: "Sơ đồ rõ, mô tả đúng gateway. Bổ sung IP cho server.",
    answer:
      "Vẽ mô hình Star: 1 router nối switch trung tâm, switch kết nối 24 PC và 1 server. Gateway 192.168.10.1.",
  },
  {
    id: "S24042",
    name: "Phạm Khánh Linh",
    exercise: "Theo dấu gói tin HTTPS",
    submitted: "22/12/2026 · 09:18",
    status: "Chưa đạt",
    score: "7",
    comment: "Cần phân biệt port TCP và IP đích.",
    answer:
      "HTTPS đi qua cổng 443; máy trạm đóng gói HTTP và gửi qua router đến web server.",
  },
];

function loadSubmissions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initial;
    return parsed;
  } catch {
    return initial;
  }
}

export const LecturerGrading = () => {
  const { addToast } = useApp();
  const [submissions, setSubmissions] = useState(() => loadSubmissions());
  const [selectedId, setSelectedId] = useState(() => submissions[0]?.id ?? initial[0].id);
  const [statusFilter, setStatusFilter] = useState("Tất cả trạng thái");
  const [query, setQuery] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    } catch {
      // ignore storage quota errors
    }
  }, [submissions]);

  const selected = submissions.find((s) => s.id === selectedId);
  const visible = useMemo(
    () =>
      submissions.filter(
        (s) =>
          (statusFilter === "Tất cả trạng thái" || s.status === statusFilter) &&
          `${s.name} ${s.id} ${s.exercise}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [submissions, statusFilter, query],
  );
  const update = (patch, nextStatus) =>
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === selectedId
          ? {
              ...s,
              ...patch,
              ...(nextStatus
                ? {
                    status: nextStatus,
                  }
                : {}),
            }
          : s,
      ),
    );

  const handleGrade = (nextStatus) => {
    if (!selected) return;
    const rawScore = String(selected.score ?? "").trim();
    if (rawScore !== "") {
      const numeric = Number(rawScore);
      if (!Number.isFinite(numeric) || numeric < 0 || numeric > 30) {
        const msg = "Điểm phải để trống hoặc nằm trong khoảng 0–30.";
        setValidationError(msg);
        addToast({ type: "warning", title: "Điểm không hợp lệ", message: msg });
        return;
      }
    }
    if (nextStatus === "Chưa đạt" && !String(selected.comment ?? "").trim()) {
      const msg = "Vui lòng nhập nhận xét lý do trước khi yêu cầu làm lại.";
      setValidationError(msg);
      addToast({ type: "warning", title: "Thiếu nhận xét", message: msg });
      return;
    }

    setValidationError("");
    update({}, nextStatus);
    addToast({
      type: nextStatus === "Đạt" ? "success" : "info",
      title: nextStatus === "Đạt" ? "Đã lưu & chấm Đạt" : "Đã gửi yêu cầu làm lại",
      message: `${selected.name} (${selected.id})${rawScore !== "" ? ` · ${rawScore}/30 điểm` : ""}`,
    });
  };
  const counts = {
    pending: submissions.filter((s) => s.status === "Chờ chấm").length,
    passed: submissions.filter((s) => s.status === "Đạt").length,
    retry: submissions.filter((s) => s.status === "Chưa đạt").length,
  };
  return (
    <div className="lgd-page">
      <header className="lgd-header">
        <div>
          <Eyebrow color="var(--green-fg)">
            LECTURER STUDIO · SUBMISSIONS
          </Eyebrow>
          <h1 className="display-font">Chấm bài</h1>
          <p>Đọc bài làm, ghi nhận xét và trả kết quả cho sinh viên.</p>
        </div>
        <Badge tone="yellow">{counts.pending} bài chờ chấm</Badge>
      </header>
      <div className="lgd-stats">
        <Panel>
          <PanelContent className="lgd-stat-body">
            <span>Chờ chấm</span>
            <strong>{counts.pending}</strong>
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent className="lgd-stat-body">
            <span>Đạt</span>
            <strong>{counts.passed}</strong>
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent className="lgd-stat-body">
            <span>Cần làm lại</span>
            <strong>{counts.retry}</strong>
          </PanelContent>
        </Panel>
      </div>
      <div className="lgd-layout">
        <Panel>
          <PanelHeader>
            <PanelTitle>Bài nộp</PanelTitle>
          </PanelHeader>
          <PanelContent className="lgd-inbox">
            <div className="lgd-filters">
              <Input
                aria-label="Tìm sinh viên hoặc bài"
                placeholder="Tìm sinh viên…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Select
                aria-label="Lọc trạng thái"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option>Tất cả trạng thái</option>
                <option>Chờ chấm</option>
                <option>Đạt</option>
                <option>Chưa đạt</option>
              </Select>
            </div>
            {visible.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`lgd-row ${selectedId === s.id ? "is-active" : ""}`}
                onClick={() => {
                  setSelectedId(s.id);
                  setValidationError("");
                }}
              >
                <span>
                  <strong>{s.name}</strong>
                  <small>
                    {s.id} · {s.exercise}
                  </small>
                  <small>{s.submitted}</small>
                </span>
                <Badge
                  tone={
                    s.status === "Đạt"
                      ? "green"
                      : s.status === "Chưa đạt"
                        ? "red"
                        : "yellow"
                  }
                >
                  {s.status}
                </Badge>
              </button>
            ))}
            {visible.length === 0 && (
              <div className="lgd-empty">
                <strong>Không có bài nộp</strong>
                <span>Thử đổi bộ lọc hoặc từ khóa.</span>
              </div>
            )}
          </PanelContent>
        </Panel>
        {selected ? (
          <Panel>
            <PanelHeader>
              <div>
                <PanelTitle>{selected.name}</PanelTitle>
                <span className="lgd-muted">
                  {selected.id} · {selected.exercise} · Nộp {selected.submitted}
                </span>
              </div>
              <Badge
                tone={
                  selected.status === "Đạt"
                    ? "green"
                    : selected.status === "Chưa đạt"
                      ? "red"
                      : "yellow"
                }
              >
                {selected.status}
              </Badge>
            </PanelHeader>
            <PanelContent className="lgd-detail">
              <div className="lgd-answer">
                <span className="lgd-label">BÀI LÀM CỦA SINH VIÊN</span>
                <p>{selected.answer}</p>
                <div className="lgd-work-map">
                  <span>PC-01</span>
                  <i />
                  <b>SW-Core</b>
                  <i />
                  <span>R1 · Gateway</span>
                </div>
              </div>
              <div className="lgd-grade">
                {validationError && (
                  <div role="alert">
                    <Badge tone="red">{validationError}</Badge>
                  </div>
                )}
                <Input
                  label="Điểm"
                  type="number"
                  min="0"
                  max="30"
                  value={selected.score}
                  onChange={(e) => {
                    update({
                      score: e.target.value,
                    });
                    if (validationError) setValidationError("");
                  }}
                  placeholder="/ 30"
                />
                <Textarea
                  label="Nhận xét"
                  rows={4}
                  value={selected.comment}
                  onChange={(e) => {
                    update({
                      comment: e.target.value,
                    });
                    if (validationError) setValidationError("");
                  }}
                  placeholder="Ghi nhận xét cụ thể cho sinh viên…"
                />
                <div className="lgd-actions">
                  <Button
                    type="button"
                    variant="ghost"
                    leftIcon={<ArrowLeft size={15} />}
                    onClick={() => {
                      const idx = visible.findIndex((s) => s.id === selectedId);
                      if (idx > 0) {
                        setSelectedId(visible[idx - 1].id);
                        setValidationError("");
                      }
                    }}
                  >
                    Bài trước
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    leftIcon={<Send size={15} />}
                    onClick={() => handleGrade("Chưa đạt")}
                  >
                    Yêu cầu làm lại
                  </Button>
                  <Button
                    type="button"
                    variant="success"
                    leftIcon={<Check size={15} />}
                    onClick={() => handleGrade("Đạt")}
                  >
                    Lưu &amp; đạt
                  </Button>
                </div>
              </div>
            </PanelContent>
          </Panel>
        ) : (
          <Panel>
            <PanelContent className="lgd-empty">
              <strong>Chọn bài nộp để chấm</strong>
            </PanelContent>
          </Panel>
        )}
      </div>
    </div>
  );
};
