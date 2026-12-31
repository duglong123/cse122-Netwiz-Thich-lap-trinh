import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { useApp } from "../../../../store/AppContext";
import { Badge } from "../../../../components/ui/Badge/Badge";
import { Button } from "../../../../components/ui/Button/Button";
import {
  Input,
  Select,
} from "../../../../components/ui/FormControls/FormControls";
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from "../../../../components/ui/Panel/Panel";
import { TopologyBoard } from "../../../../components/ui/TopologyBoard/TopologyBoard";
import {
  DEVICE_CATALOG,
  validateTopology,
} from "../../../../domain/topologyValidator";
import "./LecturerTopologyBuilder.layout.css";

const STORAGE_KEY = "netwiz_lecturer_topologies_v1";

const starter = {
  nodes: [
    {
      id: "sw-1",
      type: "Switch",
      label: "SW-Core",
      x: 360,
      y: 190,
      ip: "",
    },
    {
      id: "pc-1",
      type: "PC",
      label: "PC-01",
      x: 120,
      y: 80,
      ip: "192.168.1.10",
    },
    {
      id: "pc-2",
      type: "PC",
      label: "PC-02",
      x: 600,
      y: 80,
      ip: "192.168.1.11",
    },
    {
      id: "router-1",
      type: "Router",
      label: "R1",
      x: 360,
      y: 330,
      ip: "192.168.1.1",
    },
  ],
  links: [
    {
      id: "link-1",
      from: "pc-1",
      to: "sw-1",
      cableType: "straight",
    },
    {
      id: "link-2",
      from: "pc-2",
      to: "sw-1",
      cableType: "straight",
    },
    {
      id: "link-3",
      from: "sw-1",
      to: "router-1",
      cableType: "straight",
    },
  ],
};
const cloneTopology = (tpl) => JSON.parse(JSON.stringify(tpl));

const initialTemplates = [
  {
    id: "tpl-star-lab",
    name: "Star · Phòng lab 24 máy",
    chapter: "Chương 2 · Mô hình mạng",
    topology: starter,
  },
];

function loadTemplates() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialTemplates;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialTemplates;
    return parsed;
  } catch {
    return initialTemplates;
  }
}

const devices = Object.values(DEVICE_CATALOG);
export const LecturerTopologyBuilder = () => {
  const { addToast } = useApp();
  const [templates, setTemplates] = useState(() => loadTemplates());
  const [activeTemplateId, setActiveTemplateId] = useState(null);
  const [name, setName] = useState("Mạng LAN phòng thực hành");
  const [chapter, setChapter] = useState("Chương 2 · Mô hình mạng");
  const [topology, setTopology] = useState(() => cloneTopology(starter));
  const [saved, setSaved] = useState(false);
  const result = useMemo(() => validateTopology(topology), [topology]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
    } catch {
      // ignore storage quota errors
    }
  }, [templates]);

  const handleSaveTemplate = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      addToast({
        type: "warning",
        title: "Thiếu tên tô pô",
        message: "Vui lòng nhập tên trước khi lưu mẫu vào thư viện.",
      });
      return;
    }

    const existing =
      (activeTemplateId && templates.find((t) => t.id === activeTemplateId)) ||
      templates.find((t) => t.name.toLowerCase() === trimmedName.toLowerCase());
    const entry = {
      id: existing ? existing.id : `tpl-${Date.now()}`,
      name: trimmedName,
      chapter,
      topology: cloneTopology(topology),
    };

    setTemplates((prev) =>
      existing ? prev.map((t) => (t.id === existing.id ? entry : t)) : [entry, ...prev],
    );
    setActiveTemplateId(entry.id);
    setSaved(true);
    addToast({
      type: "success",
      title: existing ? "Đã cập nhật mẫu tô pô" : "Đã lưu mẫu tô pô",
      message: `${entry.name} (${entry.topology.nodes.length} thiết bị · ${entry.topology.links.length} kết nối)`,
    });
  };

  const handleOpenTemplate = (tpl) => {
    setActiveTemplateId(tpl.id);
    setName(tpl.name);
    setChapter(tpl.chapter || "Chương 2 · Mô hình mạng");
    setTopology(cloneTopology(tpl.topology));
    setSaved(true);
    addToast({
      type: "info",
      title: "Đã mở mẫu tô pô",
      message: tpl.name,
    });
  };
  return (
    <div className="ltb-page">
      <header className="ltb-header">
        <div>
          <Eyebrow color="var(--green-fg)">
            LECTURER STUDIO · HỌC LIỆU THỰC HÀNH
          </Eyebrow>
          <h1 className="display-font ltb-title">Xây tô pô mẫu</h1>
          <p>
            Mô hình hóa kết nối mạng và lưu mẫu để dùng trong bài học, bài tập.
          </p>
        </div>
        <Badge tone={saved ? "green" : "yellow"}>
          {saved ? "Đã lưu bản nháp" : "Bản nháp chưa lưu"}
        </Badge>
      </header>
      <div className="ltb-layout">
        <main className="ltb-workspace">
          <Panel>
            <PanelContent className="ltb-meta">
              <Input
                label="Tên tô pô"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
              />
              <Select
                label="Gắn vào chương"
                value={chapter}
                onChange={(e) => {
                  setChapter(e.target.value);
                  setSaved(false);
                }}
              >
                <option>Chương 1 · Tổng quan mạng</option>
                <option>Chương 2 · Mô hình mạng</option>
                <option>Chương 3 · Thiết bị mạng</option>
              </Select>
            </PanelContent>
          </Panel>
          <Panel>
            <PanelHeader className="ltb-panel-header">
              <div>
                <PanelTitle>Bản vẽ mạng</PanelTitle>
                <span className="ltb-muted">
                  Chọn công cụ trên canvas để thêm thiết bị, kéo thả và nối
                  cổng.
                </span>
              </div>
              <div className="ltb-actions">
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<RotateCcw size={15} />}
                  onClick={() => {
                    setTopology(cloneTopology(starter));
                    setActiveTemplateId(null);
                    setSaved(false);
                    addToast({ type: "info", title: "Đã đặt lại sơ đồ mặc định" });
                  }}
                >
                  Đặt lại
                </Button>
                <Button
                  size="sm"
                  leftIcon={<Save size={15} />}
                  onClick={handleSaveTemplate}
                >
                  Lưu mẫu
                </Button>
              </div>
            </PanelHeader>
            <PanelContent>
              <TopologyBoard
                value={topology}
                onChange={(v) => {
                  setTopology(v);
                  setSaved(false);
                }}
              />
            </PanelContent>
          </Panel>
        </main>
        <aside className="ltb-side">
          <Panel>
            <PanelHeader className="ltb-panel-header">
              <PanelTitle>Thiết bị chuẩn</PanelTitle>
            </PanelHeader>
            <PanelContent className="ltb-stack">
              {devices.map((d) => (
                <div className="ltb-device" key={d.type}>
                  <span>{d.label ?? d.type}</span>
                  <Badge tone="blue">{d.type}</Badge>
                </div>
              ))}
              <p className="ltb-muted">
                Thêm thiết bị từ thanh công cụ trên canvas. Chọn “Nối dây”, rồi
                chọn hai thiết bị để kết nối.
              </p>
            </PanelContent>
          </Panel>
          <Panel accent={result.valid ? "var(--green)" : "var(--yellow)"}>
            <PanelHeader className="ltb-panel-header">
              <PanelTitle>Kiểm tra sơ đồ</PanelTitle>
            </PanelHeader>
            <PanelContent className="ltb-stack">
              <Badge
                tone={result.valid ? "green" : "yellow"}
                icon={<CheckCircle2 size={13} />}
              >
                {result.valid ? "Sơ đồ hợp lệ" : "Cần kiểm tra"}
              </Badge>
              {result.issues.length ? (
                result.issues.map((issue, i) => (
                  <p className="ltb-issue" key={i}>
                    {issue.message}
                  </p>
                ))
              ) : (
                <p className="ltb-muted">
                  {topology.nodes.length} thiết bị · {topology.links.length} kết
                  nối. Sơ đồ sẵn sàng làm học liệu mẫu.
                </p>
              )}
            </PanelContent>
          </Panel>
          <Panel>
            <PanelHeader className="ltb-panel-header">
              <PanelTitle>Thư viện mẫu</PanelTitle>
            </PanelHeader>
            <PanelContent className="ltb-stack">
              {templates.map((tpl) => (
                <div className="ltb-saved" key={tpl.id}>
                  <div>
                    <strong>{tpl.name}</strong>
                    <small>
                      {tpl.chapter.split(" · ")[0]} · {tpl.topology.nodes.length} thiết bị
                    </small>
                  </div>
                  <Button
                    size="sm"
                    variant={activeTemplateId === tpl.id ? "secondary" : "outline"}
                    onClick={() => handleOpenTemplate(tpl)}
                  >
                    Mở
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={15} />}
                onClick={() => {
                  setActiveTemplateId(null);
                  setName("Tô pô mới");
                  setTopology({
                    nodes: [],
                    links: [],
                  });
                  setSaved(false);
                }}
              >
                Tạo sơ đồ mới
              </Button>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Trash2 size={15} />}
                onClick={() => {
                  setTopology({
                    nodes: [],
                    links: [],
                  });
                  setSaved(false);
                }}
              >
                Xóa canvas
              </Button>
            </PanelContent>
          </Panel>
        </aside>
      </div>
    </div>
  );
};
