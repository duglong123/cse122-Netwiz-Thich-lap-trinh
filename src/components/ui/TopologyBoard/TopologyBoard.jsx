import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Cable,
  CheckCircle2,
  Cpu,
  Maximize2,
  Monitor,
  MousePointer,
  Network,
  Plus,
  RotateCcw,
  Router,
  Server,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DEVICE_CATALOG, validateTopology } from '../../../domain/topologyValidator';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Input, Select } from '../FormControls/FormControls';
import styles from './TopologyBoard.module.css';

const NODE_W = 120;
const NODE_H = 72;
const GRID_STEP = 24;
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 2.0;

const DEVICE_ICONS = {
  PC: Monitor,
  Switch: Network,
  Router: Router,
  Hub: Cpu,
  Server: Server,
};

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

const snapToGrid = (val) => Math.round(val / GRID_STEP) * GRID_STEP;

const isTypingTarget = (target) => {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
};

const safeSetPointerCapture = (el, pointerId) => {
  try {
    if (el && typeof el.setPointerCapture === 'function') {
      el.setPointerCapture(pointerId);
    }
  } catch {
    // Ignore synthetic or already-released pointer captures
  }
};

const safeReleasePointerCapture = (el, pointerId) => {
  try {
    if (el && typeof el.hasPointerCapture === 'function' && el.hasPointerCapture(pointerId)) {
      el.releasePointerCapture(pointerId);
    }
  } catch {
    // Ignore if pointer capture is already released
  }
};

export const TopologyBoard = ({
  value = { nodes: [], links: [] },
  onChange,
  onValidate,
  onReset,
  readOnly = false,
  deviceTemplates = [],
  className = '',
}) => {
  const nodes = value?.nodes ?? [];
  const links = value?.links ?? [];

  const [tool, setTool] = useState('select');
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedLinkId, setSelectedLinkId] = useState(null);
  const [connectFromId, setConnectFromId] = useState(null);
  const [pointerWorldPos, setPointerWorldPos] = useState(null);
  const [validationResult, setValidationResult] = useState(null);

  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const viewportRef = useRef(null);
  const viewRef = useRef(view);
  viewRef.current = view;
  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;

  const dragNodeRef = useRef(null);
  const panRef = useRef(null);
  const autoFittedRef = useRef(false);

  const screenToWorld = useCallback((clientX, clientY) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const { x, y, zoom } = viewRef.current;
    return {
      x: (clientX - rect.left - x) / zoom,
      y: (clientY - rect.top - y) / zoom,
    };
  }, []);

  const zoomAtPoint = useCallback((nextZoomRaw, clientX, clientY) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    const nextZoom = Number(clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM).toFixed(2));
    if (!rect) {
      setView((prev) => ({ ...prev, zoom: nextZoom }));
      return;
    }
    const cx = clientX !== undefined ? clientX - rect.left : rect.width / 2;
    const cy = clientY !== undefined ? clientY - rect.top : rect.height / 2;
    setView((prev) => {
      const worldX = (cx - prev.x) / prev.zoom;
      const worldY = (cy - prev.y) / prev.zoom;
      return {
        x: cx - worldX * nextZoom,
        y: cy - worldY * nextZoom,
        zoom: nextZoom,
      };
    });
  }, []);

  const fitView = useCallback(
    (targetNodes = nodesRef.current) => {
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0 || targetNodes.length === 0) {
        setView({ x: 0, y: 0, zoom: 1 });
        return;
      }
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      targetNodes.forEach((n) => {
        minX = Math.min(minX, n.x);
        minY = Math.min(minY, n.y);
        maxX = Math.max(maxX, n.x + NODE_W);
        maxY = Math.max(maxY, n.y + NODE_H);
      });
      const pad = 40;
      const boxW = Math.max(120, maxX - minX + pad * 2);
      const boxH = Math.max(100, maxY - minY + pad * 2);
      const nextZoom = Number(clamp(Math.min(rect.width / boxW, rect.height / boxH), MIN_ZOOM, 1.25).toFixed(2));
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      setView({
        x: rect.width / 2 - centerX * nextZoom,
        y: rect.height / 2 - centerY * nextZoom,
        zoom: nextZoom,
      });
    },
    [nodes],
  );

  // Tự động fitView 1 lần nếu màn hình hẹp hơn sơ đồ (hữu ích trên Mobile)
  useEffect(() => {
    if (autoFittedRef.current || nodes.length === 0) return;
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    autoFittedRef.current = true;
    const maxRight = Math.max(...nodes.map((n) => n.x + NODE_W));
    const maxBottom = Math.max(...nodes.map((n) => n.y + NODE_H));
    if (rect.width < maxRight + 24 || rect.height < maxBottom + 24) {
      fitView(nodes);
    }
  }, [fitView, nodes]);

  // Wheel zoom non-passive trên viewport
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      zoomAtPoint(viewRef.current.zoom * factor, e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAtPoint]);

  const emitChange = (nextNodes, nextLinks) => {
    setValidationResult(null);
    if (onChange) onChange({ nodes: nextNodes, links: nextLinks });
  };

  const deleteNode = useCallback(
    (nodeId) => {
      if (readOnly) return;
      const nextNodes = nodes.filter((n) => n.id !== nodeId);
      const nextLinks = links.filter((l) => l.from !== nodeId && l.to !== nodeId);
      emitChange(nextNodes, nextLinks);
      if (selectedNodeId === nodeId) setSelectedNodeId(null);
      if (connectFromId === nodeId) setConnectFromId(null);
    },
    [connectFromId, links, nodes, readOnly, selectedNodeId],
  );

  const deleteLink = useCallback(
    (linkId) => {
      if (readOnly) return;
      emitChange(nodes, links.filter((l) => l.id !== linkId));
      if (selectedLinkId === linkId) setSelectedLinkId(null);
    },
    [links, nodes, readOnly, selectedLinkId],
  );

  // Phím tắt PC
  useEffect(() => {
    const onKeyDown = (e) => {
      if (isTypingTarget(e.target)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setSpaceHeld(true);
        return;
      }

      if (e.key === 'Escape') {
        setConnectFromId(null);
        setPointerWorldPos(null);
        setSelectedNodeId(null);
        setSelectedLinkId(null);
        return;
      }

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomAtPoint(viewRef.current.zoom + 0.15);
        return;
      }
      if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomAtPoint(viewRef.current.zoom - 0.15);
        return;
      }
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        fitView();
        return;
      }

      if (readOnly) return;

      const lower = e.key.toLowerCase();
      if (lower === 'v' || e.key === '1') {
        setTool('select');
        setConnectFromId(null);
        setPointerWorldPos(null);
      } else if (lower === 'c' || e.key === '2') {
        setTool('connect');
        setConnectFromId(null);
        setPointerWorldPos(null);
      } else if (lower === 'd' || e.key === '3') {
        setTool('delete');
        setConnectFromId(null);
        setPointerWorldPos(null);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId) {
          e.preventDefault();
          deleteNode(selectedNodeId);
        } else if (selectedLinkId) {
          e.preventDefault();
          deleteLink(selectedLinkId);
        }
      }
    };

    const onKeyUp = (e) => {
      if (e.code === 'Space') setSpaceHeld(false);
    };
    const onBlur = () => setSpaceHeld(false);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [deleteLink, deleteNode, fitView, readOnly, selectedLinkId, selectedNodeId, zoomAtPoint]);

  const handleAddDevice = (type, template) => {
    if (readOnly) return;
    const spec = DEVICE_CATALOG[type] || DEVICE_CATALOG.PC;
    const countOfType = nodes.filter((n) => n.type === type).length + 1;
    const rect = viewportRef.current?.getBoundingClientRect();
    const { x: vx, y: vy, zoom } = viewRef.current;
    const centerWorldX = rect ? (rect.width / 2 - vx) / zoom - NODE_W / 2 : 240;
    const centerWorldY = rect ? (rect.height / 2 - vy) / zoom - NODE_H / 2 : 140;
    const jitter = ((nodes.length % 5) - 2) * 24;
    const x = snapToGrid(centerWorldX + jitter);
    const y = snapToGrid(centerWorldY + jitter);
    const prefix = type === 'Switch' ? 'SW' : type === 'Router' ? 'R' : type;
    const nextIp = spec.needsIp ? `${spec.defaultIpPrefix}${10 + nodes.length}` : '';

    const newNode = {
      id: `node-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      type,
      label: template?.name ?? `${prefix}-${countOfType}`,
      x,
      y,
      ip: template ? template.ip ?? '' : nextIp,
    };

    const nextNodes = [...nodes, newNode];
    emitChange(nextNodes, links);
    setSelectedNodeId(newNode.id);
    setSelectedLinkId(null);
    setTool('select');
  };

  const connectNodes = (fromId, toId) => {
    if (readOnly || fromId === toId) return;
    const exists = links.some(
      (l) => (l.from === fromId && l.to === toId) || (l.from === toId && l.to === fromId),
    );
    if (exists) return;
    const newLink = {
      id: `link-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      from: fromId,
      to: toId,
      cableType: 'straight',
    };
    emitChange(nodes, [...links, newLink]);
    setSelectedLinkId(newLink.id);
    setSelectedNodeId(null);
  };

  const startPan = (e) => {
    panRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startViewX: viewRef.current.x,
      startViewY: viewRef.current.y,
      moved: false,
    };
    setIsPanning(true);
    safeSetPointerCapture(viewportRef.current, e.pointerId);
  };

  const handleViewportPointerDown = (e) => {
    if (e.button === 1 || spaceHeld || e.button === 0) {
      e.preventDefault();
      startPan(e);
    }
  };

  const handleNodePointerDown = (e, node) => {
    if (e.button === 1 || spaceHeld) {
      e.preventDefault();
      e.stopPropagation();
      startPan(e);
      return;
    }

    e.stopPropagation();

    if (readOnly) {
      setSelectedNodeId(node.id);
      setSelectedLinkId(null);
      return;
    }

    if (tool === 'delete') {
      deleteNode(node.id);
      return;
    }

    if (tool === 'connect') {
      if (!connectFromId) {
        setConnectFromId(node.id);
        setSelectedNodeId(node.id);
        setSelectedLinkId(null);
      } else if (connectFromId === node.id) {
        setConnectFromId(null);
        setPointerWorldPos(null);
      } else {
        connectNodes(connectFromId, node.id);
        setConnectFromId(null);
        setPointerWorldPos(null);
      }
      return;
    }

    setSelectedNodeId(node.id);
    setSelectedLinkId(null);
    const worldPt = screenToWorld(e.clientX, e.clientY);
    dragNodeRef.current = {
      nodeId: node.id,
      offsetX: worldPt.x - node.x,
      offsetY: worldPt.y - node.y,
    };
    safeSetPointerCapture(e.currentTarget, e.pointerId);
  };

  const handleViewportPointerMove = (e) => {
    const pan = panRef.current;
    if (pan) {
      const dx = e.clientX - pan.startClientX;
      const dy = e.clientY - pan.startClientY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) pan.moved = true;
      const nextX = pan.startViewX + dx;
      const nextY = pan.startViewY + dy;
      setView((prev) => ({
        ...prev,
        x: nextX,
        y: nextY,
      }));
      return;
    }

    if (tool === 'connect' && connectFromId) {
      setPointerWorldPos(screenToWorld(e.clientX, e.clientY));
    }

    const drag = dragNodeRef.current;
    if (!drag || readOnly) return;
    const { nodeId, offsetX, offsetY } = drag;
    const worldPt = screenToWorld(e.clientX, e.clientY);
    const x = snapToGrid(worldPt.x - offsetX);
    const y = snapToGrid(worldPt.y - offsetY);

    const nextNodes = nodes.map((n) => (n.id === nodeId ? { ...n, x, y } : n));
    if (onChange) onChange({ nodes: nextNodes, links });
  };

  const handleViewportPointerUp = (e) => {
    const pan = panRef.current;
    if (pan) {
      const wasClick = !pan.moved;
      panRef.current = null;
      setIsPanning(false);
      safeReleasePointerCapture(viewportRef.current, e?.pointerId);
      if (wasClick) {
        setSelectedNodeId(null);
        setSelectedLinkId(null);
        setConnectFromId(null);
        setPointerWorldPos(null);
      }
    }
    if (dragNodeRef.current) {
      safeReleasePointerCapture(e?.target, e?.pointerId);
      dragNodeRef.current = null;
    }
  };

  const handleRunValidate = () => {
    const result = validateTopology({ nodes, links });
    setValidationResult(result);
    if (onValidate) onValidate(result);
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;
  const selectedLink = links.find((l) => l.id === selectedLinkId) || null;
  const connectFromNode = nodes.find((n) => n.id === connectFromId) || null;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const updateSelectedNode = (patch) => {
    if (!selectedNode || readOnly) return;
    const nextNodes = nodes.map((n) => (n.id === selectedNode.id ? { ...n, ...patch } : n));
    emitChange(nextNodes, links);
  };

  const viewportClasses = [
    'inspector-stage',
    styles.viewport,
    isPanning || spaceHeld ? styles.viewportPanning : '',
    !spaceHeld && tool === 'connect' ? styles.viewportConnect : '',
    !spaceHeld && tool === 'delete' ? styles.viewportDelete : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`${styles.root} ${className}`.trim()}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        {!readOnly ? (
          <div className={styles.toolGroup}>
            <span className={styles.toolLabel}>Thiết bị</span>
            {Object.values(DEVICE_CATALOG).map((spec) => (
              <button
                key={spec.type}
                type="button"
                className={styles.toolBtn}
                onClick={() => handleAddDevice(spec.type)}
              >
                <Plus size={13} />
                <span>{spec.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <Badge tone="muted">Chế độ chỉ xem (ReadOnly)</Badge>
        )}

        {!readOnly && deviceTemplates.length > 0 && (
          <Select
            label="Thêm từ thiết bị mẫu"
            value=""
            onChange={(event) => {
              const template = deviceTemplates.find(({ id }) => id === event.target.value);
              if (template) handleAddDevice(template.type, template);
            }}
          >
            <option value="">Chọn mẫu thiết bị</option>
            {deviceTemplates.map((template) => (
              <option key={template.id} value={template.id}>{template.name} · {template.type}</option>
            ))}
          </Select>
        )}

        <div className={styles.toolGroup}>
          {!readOnly && (
            <>
              <button
                type="button"
                className={`${styles.toolBtn} ${tool === 'select' ? styles.toolBtnActive : ''}`}
                title="Di chuyển & chọn (Phím V hoặc 1)"
                onClick={() => {
                  setTool('select');
                  setConnectFromId(null);
                  setPointerWorldPos(null);
                }}
              >
                <MousePointer size={13} />
                <span>Di chuyển</span>
                <kbd className={styles.kbd}>V</kbd>
              </button>
              <button
                type="button"
                className={`${styles.toolBtn} ${tool === 'connect' ? styles.toolBtnActive : ''}`}
                title="Đi dây nối thiết bị (Phím C hoặc 2)"
                onClick={() => {
                  setTool('connect');
                  setConnectFromId(null);
                  setPointerWorldPos(null);
                }}
              >
                <Cable size={13} />
                <span>Đi dây</span>
                <kbd className={styles.kbd}>C</kbd>
              </button>
              <button
                type="button"
                className={`${styles.toolBtn} ${tool === 'delete' ? styles.toolBtnDangerActive : ''}`}
                title="Xóa thiết bị / dây (Phím D hoặc 3)"
                onClick={() => {
                  setTool('delete');
                  setConnectFromId(null);
                  setPointerWorldPos(null);
                }}
              >
                <Trash2 size={13} />
                <span>Xóa</span>
                <kbd className={styles.kbd}>D</kbd>
              </button>
            </>
          )}

          <button
            type="button"
            className={styles.toolBtn}
            title="Thu nhỏ (Phím -)"
            onClick={() => zoomAtPoint(view.zoom - 0.15)}
          >
            <ZoomOut size={13} />
          </button>
          <button
            type="button"
            className={`${styles.toolBtn} ${styles.zoomText}`}
            title="Đặt lại zoom 100%"
            onClick={() => zoomAtPoint(1)}
          >
            {Math.round(view.zoom * 100)}%
          </button>
          <button
            type="button"
            className={styles.toolBtn}
            title="Phóng to (Phím +)"
            onClick={() => zoomAtPoint(view.zoom + 0.15)}
          >
            <ZoomIn size={13} />
          </button>
          <button
            type="button"
            className={styles.toolBtn}
            title="Căn vừa toàn bộ sơ đồ (Phím F)"
            onClick={() => fitView()}
          >
            <Maximize2 size={13} />
            <span>Vừa khung</span>
            <kbd className={styles.kbd}>F</kbd>
          </button>

          <Button size="sm" variant="secondary" leftIcon={<CheckCircle2 size={14} />} onClick={handleRunValidate}>
            Kiểm tra
          </Button>
          {!readOnly && onReset && (
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<RotateCcw size={14} />}
              onClick={() => {
                setSelectedNodeId(null);
                setSelectedLinkId(null);
                setConnectFromId(null);
                setValidationResult(null);
                onReset();
                requestAnimationFrame(() => fitView(nodesRef.current));
              }}
            >
              Khôi phục
            </Button>
          )}
        </div>
      </div>

      {/* Topology Viewport (Pan + Zoom) */}
      <div
        ref={viewportRef}
        className={viewportClasses}
        style={{
          backgroundPosition: `${view.x}px ${view.y}px`,
          backgroundSize: `${GRID_STEP * view.zoom}px ${GRID_STEP * view.zoom}px`,
        }}
        onPointerDown={handleViewportPointerDown}
        onPointerMove={handleViewportPointerMove}
        onPointerUp={handleViewportPointerUp}
        onPointerCancel={handleViewportPointerUp}
      >
        <div
          className={styles.worldLayer}
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
          }}
        >
          <svg className={styles.svgLayer} aria-hidden="true">
            {links.map((link) => {
              const from = nodeMap.get(link.from);
              const to = nodeMap.get(link.to);
              if (!from || !to) return null;
              const x1 = from.x + NODE_W / 2;
              const y1 = from.y + NODE_H / 2;
              const x2 = to.x + NODE_W / 2;
              const y2 = to.y + NODE_H / 2;
              const isSelected = selectedLinkId === link.id;
              return (
                <g key={link.id}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    className={styles.linkHit}
                    onPointerDown={(e) => {
                      if (e.button === 1 || spaceHeld) return;
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!readOnly && tool === 'delete') {
                        deleteLink(link.id);
                      } else {
                        setSelectedLinkId(link.id);
                        setSelectedNodeId(null);
                      }
                    }}
                  />
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    className={`${styles.linkLine} ${isSelected ? styles.linkLineSelected : ''}`}
                  />
                </g>
              );
            })}

            {connectFromNode && pointerWorldPos && (
              <line
                x1={connectFromNode.x + NODE_W / 2}
                y1={connectFromNode.y + NODE_H / 2}
                x2={pointerWorldPos.x}
                y2={pointerWorldPos.y}
                className={`net-flow-dash ${styles.linkLinePreview}`}
              />
            )}
          </svg>

          {nodes.map((node) => {
            const spec = DEVICE_CATALOG[node.type] || DEVICE_CATALOG.PC;
            const Icon = DEVICE_ICONS[node.type] || Monitor;
            const errors = validationResult?.nodeErrors?.[node.id] || [];
            const hasError = errors.length > 0;
            const isSelected = selectedNodeId === node.id;
            const isSource = connectFromId === node.id;

            const cardClasses = [
              styles.nodeCard,
              isSelected ? styles.nodeCardSelected : '',
              isSource ? styles.nodeCardSource : '',
              hasError ? styles.nodeCardError : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <div
                key={node.id}
                role="button"
                tabIndex={0}
                className={cardClasses}
                style={{
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                  '--node-accent': spec.colorVar,
                }}
                title={hasError ? errors.join('\n') : `${node.label} (${node.type})`}
                onPointerDown={(e) => handleNodePointerDown(e, node)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNodeId(node.id);
                    setSelectedLinkId(null);
                  }
                }}
              >
                {hasError && <span className={styles.nodeErrorDot}>!</span>}
                <Icon size={20} className={styles.nodeIcon} />
                <div className={styles.nodeLabel}>{node.label}</div>
                <div className={`mono ${styles.nodeIp}`}>
                  {spec.needsIp ? node.ip || 'Chưa có IP' : node.type}
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.stageHint}>
          {readOnly
            ? 'Kéo nền để di chuyển map · Cuộn hoặc +/- để zoom · F: Vừa khung'
            : tool === 'connect'
              ? connectFromNode
                ? `Đang nối từ ${connectFromNode.label} — bấm thiết bị đích (Esc để hủy)`
                : 'Đi dây (C): bấm thiết bị 1 → thiết bị 2 · Space+kéo: di chuyển map'
              : tool === 'delete'
                ? 'Xóa (D): bấm thiết bị hoặc dây để xóa · Space+kéo: di chuyển map'
                : 'Kéo nền / Space+kéo: di chuyển map · Cuộn: zoom · Phím tắt: V / C / D / F / Del'}
        </div>
      </div>

      {/* Selected Node / Link Inspector */}
      {selectedNode && (
        <div className={styles.inspectorBar}>
          <div className={styles.inspectorGrid}>
            <Input
              label={`Tên ${selectedNode.type}`}
              value={selectedNode.label}
              disabled={readOnly}
              onChange={(e) => updateSelectedNode({ label: e.target.value })}
            />
            <Input
              label="Địa chỉ IPv4"
              value={selectedNode.ip || ''}
              disabled={readOnly || !(DEVICE_CATALOG[selectedNode.type]?.needsIp)}
              placeholder={DEVICE_CATALOG[selectedNode.type]?.needsIp ? '192.168.1.10' : 'Thiết bị L2 không cần IP'}
              onChange={(e) => updateSelectedNode({ ip: e.target.value })}
            />
            {!readOnly && (
              <Button
                variant="danger"
                size="sm"
                leftIcon={<Trash2 size={14} />}
                onClick={() => deleteNode(selectedNode.id)}
              >
                Xóa thiết bị
              </Button>
            )}
          </div>
        </div>
      )}

      {selectedLink && !selectedNode && (
        <div className={styles.inspectorBar}>
          <div className={styles.linkInspector}>
            <span className="mono" style={{ fontSize: 13 }}>
              Liên kết: <strong>{nodeMap.get(selectedLink.from)?.label || selectedLink.from}</strong> ↔{' '}
              <strong>{nodeMap.get(selectedLink.to)?.label || selectedLink.to}</strong>
            </span>
            {!readOnly && (
              <Button
                variant="danger"
                size="sm"
                leftIcon={<Trash2 size={14} />}
                onClick={() => deleteLink(selectedLink.id)}
              >
                Ngắt dây
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Validation Output */}
      {validationResult && (
        <div className={styles.issuesWrap}>
          {validationResult.issues.length === 0 ? (
            <div className={styles.issueItem}>
              <Badge tone="green" icon={<CheckCircle2 size={12} />}>
                Hợp lệ
              </Badge>
              <span>Tất cả thiết bị đã kết nối và cấu hình IPv4 hợp lệ ({nodes.length} thiết bị, {links.length} dây).</span>
            </div>
          ) : (
            validationResult.issues.map((issue) => (
              <div key={issue.id} className={styles.issueItem}>
                <AlertCircle
                  size={15}
                  className={issue.severity === 'error' ? styles.issueIconErr : styles.issueIconWarn}
                />
                <span>{issue.message}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
