import React, { useMemo, useState } from "react";
import { ArrowLeft, Check, Send } from "lucide-react";
import { Badge } from "../../../../src/components/ui/Badge/Badge";
import { Button } from "../../../../src/components/ui/Button/Button";
import {
  Input,
  Select,
  Textarea,
} from "../../../../src/components/ui/FormControls/FormControls";
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from "../../../../src/components/ui/Panel/Panel";
import "./LecturerGrading.layout.css";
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
export const LecturerGrading = () => {
  const [submissions, setSubmissions] = useState(initial);
  const [selectedId, setSelectedId] = useState(initial[0].id);
  const [statusFilter, setStatusFilter] = useState("Tất cả trạng thái");
  const [query, setQuery] = useState("");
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
          <PanelContent>
            <span>Chờ chấm</span>
            <strong>{counts.pending}</strong>
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent>
            <span>Đạt</span>
            <strong>{counts.passed}</strong>
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent>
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
                className={`lgd-row ${selectedId === s.id ? "is-active" : ""}`}
                onClick={() => setSelectedId(s.id)}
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
                <Input
                  label="Điểm"
                  type="number"
                  min="0"
                  max="30"
                  value={selected.score}
                  onChange={(e) =>
                    update({
                      score: e.target.value,
                    })
                  }
                  placeholder="/ 30"
                />
                <Textarea
                  label="Nhận xét"
                  rows={4}
                  value={selected.comment}
                  onChange={(e) =>
                    update({
                      comment: e.target.value,
                    })
                  }
                  placeholder="Ghi nhận xét cụ thể cho sinh viên…"
                />
                <div className="lgd-actions">
                  <Button
                    variant="ghost"
                    leftIcon={<ArrowLeft size={15} />}
                    onClick={() => {
                      const idx = visible.findIndex((s) => s.id === selectedId);
                      if (idx > 0) setSelectedId(visible[idx - 1].id);
                    }}
                  >
                    Bài trước
                  </Button>
                  <Button
                    variant="secondary"
                    leftIcon={<Send size={15} />}
                    onClick={() => update({}, "Chưa đạt")}
                  >
                    Yêu cầu làm lại
                  </Button>
                  <Button
                    variant="success"
                    leftIcon={<Check size={15} />}
                    onClick={() => update({}, "Đạt")}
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
