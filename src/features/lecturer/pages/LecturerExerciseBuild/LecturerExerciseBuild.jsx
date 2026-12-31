import React, { useEffect, useMemo, useState } from "react";
import { Eye, Plus, Save, Trash2 } from "lucide-react";
import { useApp } from "../../../../store/AppContext";
import { Badge } from "../../../../components/ui/Badge/Badge";
import { Button } from "../../../../components/ui/Button/Button";
import {
  Input,
  Select,
  Textarea,
} from "../../../../components/ui/FormControls/FormControls";
import { Modal } from "../../../../components/ui/Modal/Modal";
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from "../../../../components/ui/Panel/Panel";
import "./LecturerExerciseBuild.layout.css";

const STORAGE_KEY = "netwiz_lecturer_exercises_v1";

const initial = [
  {
    id: 1,
    title: "Chia subnet cho văn phòng NetWiz",
    type: "Tính subnet",
    chapter: "Chương 3",
    status: "Đang mở",
    due: "28/12/2026",
    dueIso: "2026-12-28",
    points: 20,
    prompt:
      "Cho mạng 192.168.10.0/24, hãy chia subnet cho 4 phòng ban cần lần lượt 60, 28, 12 và 6 host. Trình bày network, broadcast và dải IP dùng được.",
  },
  {
    id: 2,
    title: "Thiết kế mạng phòng thực hành",
    type: "Thiết kế tô pô",
    chapter: "Chương 2",
    status: "Bản nháp",
    due: "—",
    dueIso: "",
    points: 30,
    prompt:
      "Thiết kế mô hình mạng Star cho phòng thực hành gồm 24 máy trạm PC, 1 máy chủ nội bộ, 1 Switch trung tâm và 1 Router làm Default Gateway.",
  },
  {
    id: 3,
    title: "Theo dấu gói tin HTTPS",
    type: "Mô tả luồng gói tin",
    chapter: "Chương 4",
    status: "Đã đóng",
    due: "12/12/2026",
    dueIso: "2026-12-12",
    points: 15,
    prompt:
      "Mô tả hành trình của một gói tin HTTPS từ trình duyệt đến máy chủ web (DNS, TCP 3-Way Handshake, TLS và quá trình đóng gói qua các tầng OSI).",
  },
];

function loadExercises() {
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

export const LecturerExerciseBuild = () => {
  const { addToast } = useApp();
  const [items, setItems] = useState(() => loadExercises());
  const firstItem = items[0] ?? initial[0];
  const [selected, setSelected] = useState(firstItem.id);
  const [filter, setFilter] = useState("Tất cả trạng thái");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState(firstItem.title);
  const [type, setType] = useState(firstItem.type);
  const [chapter, setChapter] = useState(firstItem.chapter);
  const [points, setPoints] = useState(firstItem.points);
  const [due, setDue] = useState(firstItem.dueIso || "");
  const [prompt, setPrompt] = useState(firstItem.prompt || "");
  const [formError, setFormError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const visible = useMemo(
    () =>
      items.filter(
        (x) =>
          (filter === "Tất cả trạng thái" || x.status === filter) &&
          x.title.toLowerCase().includes(query.toLowerCase()),
      ),
    [items, filter, query],
  );

  const choose = (item) => {
    setSelected(item.id);
    setTitle(item.title);
    setType(item.type);
    setChapter(item.chapter);
    setPoints(item.points);
    setDue(item.dueIso || "");
    setPrompt(item.prompt || "");
    setFormError("");
  };

  const formatDue = (iso) =>
    iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("vi-VN") : "—";

  const save = (status) => {
    const trimmedTitle = title.trim();
    const trimmedPrompt = prompt.trim();
    const rawPoints = String(points ?? "").trim();
    const numericPoints = Number(rawPoints);

    if (!trimmedTitle) {
      const msg = "Vui lòng nhập tên bài tập trước khi lưu.";
      setFormError(msg);
      addToast({ type: "warning", title: "Thiếu tên bài tập", message: msg });
      return;
    }
    if (!trimmedPrompt) {
      const msg = "Vui lòng nhập đề bài / tình huống trước khi lưu.";
      setFormError(msg);
      addToast({ type: "warning", title: "Thiếu đề bài", message: msg });
      return;
    }
    if (rawPoints === "" || !Number.isFinite(numericPoints) || numericPoints < 0) {
      const msg = "Điểm tối đa phải là số không âm.";
      setFormError(msg);
      addToast({ type: "warning", title: "Điểm không hợp lệ", message: msg });
      return;
    }

    setFormError("");
    const next = {
      id: selected ?? Date.now(),
      title: trimmedTitle,
      type,
      chapter,
      status,
      due: formatDue(due),
      dueIso: due,
      points: numericPoints,
      prompt: trimmedPrompt,
    };
    setItems((prev) =>
      selected
        ? prev.map((item) => (item.id === selected ? next : item))
        : [next, ...prev],
    );
    setSelected(next.id);
    addToast({
      type: "success",
      title: status === "Đang mở" ? "Đã mở bài tập" : "Đã lưu bản nháp",
      message: `${next.title} (${next.chapter} · ${next.points} điểm)`,
    });
  };

  const handleDelete = () => {
    if (!selected) return;
    const removed = items.find((item) => item.id === selected);
    setItems((prev) => prev.filter((item) => item.id !== selected));
    setSelected(null);
    setTitle("");
    setPrompt("");
    setDue("");
    setFormError("");
    addToast({
      type: "info",
      title: "Đã xóa bài tập",
      message: removed ? `Đã xóa “${removed.title}”.` : undefined,
    });
  };

  const openPreview = () => {
    if (!title.trim() && !prompt.trim()) {
      const msg = "Chưa có tiêu đề hoặc đề bài để xem trước.";
      setFormError(msg);
      addToast({ type: "warning", title: "Không thể xem trước", message: msg });
      return;
    }
    setPreviewOpen(true);
  };
  return (
    <div className="leb-page">
      <header className="leb-header">
        <div>
          <Eyebrow color="var(--green-fg)">
            LECTURER STUDIO · ASSIGNMENTS
          </Eyebrow>
          <h1 className="display-font">Xây bài tập</h1>
          <p>Tạo bài thực hành mạng máy tính và chuẩn bị tiêu chí đánh giá.</p>
        </div>
        <Button
          leftIcon={<Plus size={16} />}
          onClick={() => {
            setSelected(null);
            setTitle("");
            setType("Tính subnet");
            setChapter("Chương 3");
            setPoints(20);
            setDue("");
            setPrompt("");
            setFormError("");
          }}
        >
          Tạo bài tập
        </Button>
      </header>
      <div className="leb-stats">
        <Panel>
          <PanelContent className="leb-stat-body">
            <span>Đang mở</span>
            <strong>
              {items.filter((x) => x.status === "Đang mở").length}
            </strong>
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent className="leb-stat-body">
            <span>Bản nháp</span>
            <strong>
              {items.filter((x) => x.status === "Bản nháp").length}
            </strong>
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent className="leb-stat-body">
            <span>Đã đóng</span>
            <strong>
              {items.filter((x) => x.status === "Đã đóng").length}
            </strong>
          </PanelContent>
        </Panel>
      </div>
      <div className="leb-layout">
        <Panel>
          <PanelHeader className="leb-list-head">
            <PanelTitle>Danh sách bài tập</PanelTitle>
            <div className="leb-filters">
              <Input
                aria-label="Tìm bài tập"
                placeholder="Tìm bài tập…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Select
                aria-label="Lọc trạng thái"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option>Tất cả trạng thái</option>
                <option>Đang mở</option>
                <option>Bản nháp</option>
                <option>Đã đóng</option>
              </Select>
            </div>
          </PanelHeader>
          <PanelContent className="leb-list">
            {visible.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`leb-item ${selected === item.id ? "is-active" : ""}`}
                onClick={() => choose(item)}
              >
                <span className="leb-item-main">
                  <strong>{item.title}</strong>
                  <small>
                    {item.chapter} · {item.type}
                  </small>
                  <small>
                    Hạn {item.due} · {item.points} điểm
                  </small>
                </span>
                <Badge
                  tone={
                    item.status === "Đang mở"
                      ? "green"
                      : item.status === "Bản nháp"
                        ? "yellow"
                        : "muted"
                  }
                >
                  {item.status}
                </Badge>
              </button>
            ))}
            {visible.length === 0 && (
              <p className="leb-empty">Không có bài tập phù hợp bộ lọc.</p>
            )}
          </PanelContent>
        </Panel>
        <Panel>
          <PanelHeader>
            <PanelTitle>
              {selected ? "Biên tập bài tập" : "Bài tập mới"}
            </PanelTitle>
            <Badge tone="blue">Lưu nháp trước khi mở</Badge>
          </PanelHeader>
          <PanelContent>
            <form
              className="leb-form"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                save("Bản nháp");
              }}
            >
              {formError && (
                <div className="leb-error" role="alert">
                  {formError}
                </div>
              )}
              <Input
                label="Tên bài tập"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError("");
                }}
                required
              />
              <div className="leb-fields">
                <Select
                  label="Dạng bài"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option>Tính subnet</option>
                  <option>Thiết kế tô pô</option>
                  <option>Mô tả luồng gói tin</option>
                  <option>Giao thức và cổng</option>
                </Select>
                <Select
                  label="Chương"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                >
                  <option>Chương 1</option>
                  <option>Chương 2</option>
                  <option>Chương 3</option>
                  <option>Chương 4</option>
                  <option>Chương 5</option>
                </Select>
              </div>
              <Textarea
                label="Đề bài / tình huống"
                rows={5}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (formError) setFormError("");
                }}
                required
              />
              <div className="leb-fields">
                <Input
                  label="Điểm tối đa"
                  type="number"
                  min="0"
                  value={points}
                  onChange={(e) => setPoints(e.target.value)}
                  required
                />
                <Input
                  label="Hạn nộp"
                  type="date"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                />
              </div>
              <Panel className="leb-rubric">
                <PanelHeader>
                  <PanelTitle>Tiêu chí chấm gợi ý</PanelTitle>
                </PanelHeader>
                <PanelContent className="leb-rubric-list">
                  <label>
                    <input type="checkbox" defaultChecked /> Kết quả tính toán
                    chính xác <span>40%</span>
                  </label>
                  <label>
                    <input type="checkbox" defaultChecked /> Lập luận và giải
                    thích rõ <span>30%</span>
                  </label>
                  <label>
                    <input type="checkbox" defaultChecked /> Trình bày sơ đồ /
                    luồng hợp lý <span>30%</span>
                  </label>
                </PanelContent>
              </Panel>
              <div className="leb-actions">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={!selected}
                  leftIcon={<Trash2 size={15} />}
                  onClick={handleDelete}
                >
                  Xóa
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  leftIcon={<Eye size={15} />}
                  onClick={openPreview}
                >
                  Xem trước
                </Button>
                <Button
                  type="submit"
                  variant="secondary"
                  leftIcon={<Save size={15} />}
                >
                  Lưu nháp
                </Button>
                <Button type="button" onClick={() => save("Đang mở")}>
                  Mở bài
                </Button>
              </div>
            </form>
          </PanelContent>
        </Panel>
      </div>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={title.trim() || "Xem trước bài tập"}
        description={`${chapter} · ${type} · ${points || 0} điểm · Hạn nộp: ${formatDue(due)}`}
        size="md"
        footer={
          <Button variant="secondary" onClick={() => setPreviewOpen(false)}>
            Đóng xem trước
          </Button>
        }
      >
        <div className="leb-preview">
          <div className="leb-preview-meta">
            <Badge tone="blue">{chapter}</Badge>
            <Badge tone="green">{type}</Badge>
            <Badge tone="yellow">{points || 0} điểm</Badge>
            <Badge tone="muted">Hạn: {formatDue(due)}</Badge>
          </div>
          <div className="leb-preview-prompt">
            <span className="leb-preview-label">ĐỀ BÀI / TÌNH HUỐNG</span>
            <p>{prompt.trim() || "Chưa nhập nội dung đề bài."}</p>
          </div>
        </div>
      </Modal>
    </div>
  );
};
