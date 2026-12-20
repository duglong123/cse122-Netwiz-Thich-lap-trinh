import React, { useMemo, useState } from "react";
import { CheckCircle2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { Badge } from "../../../../src/components/ui/Badge/Badge";
import { Button } from "../../../../src/components/ui/Button/Button";
import {
  Input,
  Select,
} from "../../../../src/components/ui/FormControls/FormControls";
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from "../../../../src/components/ui/Panel/Panel";
import { TopologyBoard } from "../../../../src/components/ui/TopologyBoard/TopologyBoard";
import {
  DEVICE_CATALOG,
  validateTopology,
} from "../../../../src/domain/topologyValidator";
import "./LecturerTopologyBuilder.layout.css";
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
const devices = Object.values(DEVICE_CATALOG);
export const LecturerTopologyBuilder = () => {
  const [name, setName] = useState("Mạng LAN phòng thực hành");
  const [chapter, setChapter] = useState("Chương 2 · Mô hình mạng");
  const [topology, setTopology] = useState(starter);
  const [saved, setSaved] = useState(false);
  const result = useMemo(() => validateTopology(topology), [topology]);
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
                onChange={(e) => setChapter(e.target.value)}
              >
                <option>Chương 1 · Tổng quan mạng</option>
                <option>Chương 2 · Mô hình mạng</option>
                <option>Chương 3 · Thiết bị mạng</option>
              </Select>
            </PanelContent>
          </Panel>
          <Panel>
            <PanelHeader>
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
                    setTopology(starter);
                    setSaved(false);
                  }}
                >
                  Đặt lại
                </Button>
                <Button
                  size="sm"
                  leftIcon={<Save size={15} />}
                  onClick={() => setSaved(true)}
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
            <PanelHeader>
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
            <PanelHeader>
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
            <PanelHeader>
              <PanelTitle>Thư viện mẫu</PanelTitle>
            </PanelHeader>
            <PanelContent className="ltb-stack">
              <div className="ltb-saved">
                <div>
                  <strong>Star · Phòng lab 24 máy</strong>
                  <small>Chương 2 · 26 thiết bị</small>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTopology(starter);
                    setSaved(false);
                  }}
                >
                  Mở
                </Button>
              </div>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={15} />}
                onClick={() => {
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
