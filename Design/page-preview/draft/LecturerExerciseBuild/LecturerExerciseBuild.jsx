import React, { useMemo, useState } from "react";
import { Eye, Plus, Save, Trash2 } from "lucide-react";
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
import "./LecturerExerciseBuild.layout.css";
const initial = [
  {
    id: 1,
    title: "Chia subnet cho văn phòng NetWiz",
    type: "Tính subnet",
    chapter: "Chương 3",
    status: "Đang mở",
    due: "28/12/2026",
    points: 20,
  },
  {
    id: 2,
    title: "Thiết kế mạng phòng thực hành",
    type: "Thiết kế tô pô",
    chapter: "Chương 2",
    status: "Bản nháp",
    due: "—",
    points: 30,
  },
  {
    id: 3,
    title: "Theo dấu gói tin HTTPS",
    type: "Mô tả luồng gói tin",
    chapter: "Chương 4",
    status: "Đã đóng",
    due: "12/12/2026",
    points: 15,
  },
];
export const LecturerExerciseBuild = () => {
  const [items, setItems] = useState(initial);
  const [selected, setSelected] = useState(initial[0].id);
  const [filter, setFilter] = useState("Tất cả trạng thái");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState(initial[0].title);
  const [type, setType] = useState(initial[0].type);
  const [chapter, setChapter] = useState(initial[0].chapter);
  const [points, setPoints] = useState(initial[0].points);
  const [due, setDue] = useState("2026-12-28");
  const [prompt, setPrompt] = useState(
    "Cho mạng 192.168.10.0/24, hãy chia subnet cho 4 phòng ban cần lần lượt 60, 28, 12 và 6 host. Trình bày network, broadcast và dải IP dùng được.",
  );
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
  };
  const save = (status) => {
    const next = {
      id: selected ?? Date.now(),
      title: title.trim() || "Bài tập mới",
      type,
      chapter,
      status,
      due: due ? new Date(`${due}T00:00:00`).toLocaleDateString("vi-VN") : "—",
      points: Number(points) || 0,
    };
    setItems((prev) =>
      selected
        ? prev.map((item) => (item.id === selected ? next : item))
        : [next, ...prev],
    );
    setSelected(next.id);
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
            setPrompt("");
          }}
        >
          Tạo bài tập
        </Button>
      </header>
      <div className="leb-stats">
        <Panel>
          <PanelContent>
            <span>Đang mở</span>
            <strong>
              {items.filter((x) => x.status === "Đang mở").length}
            </strong>
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent>
            <span>Bản nháp</span>
            <strong>
              {items.filter((x) => x.status === "Bản nháp").length}
            </strong>
          </PanelContent>
        </Panel>
        <Panel>
          <PanelContent>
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
              onSubmit={(e) => {
                e.preventDefault();
                save("Bản nháp");
              }}
            >
              <Input
                label="Tên bài tập"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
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
                onChange={(e) => setPrompt(e.target.value)}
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
                  leftIcon={<Trash2 size={15} />}
                  onClick={() => {
                    if (!selected) return;
                    setItems((prev) =>
                      prev.filter((item) => item.id !== selected),
                    );
                    setSelected(null);
                    setTitle("");
                  }}
                >
                  Xóa
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  leftIcon={<Eye size={15} />}
                  onClick={() => window.alert(`${title}\n\n${prompt}`)}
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
    </div>
  );
};
