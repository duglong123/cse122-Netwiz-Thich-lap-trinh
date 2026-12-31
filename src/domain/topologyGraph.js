export const NODE_W = 120,
  NODE_H = 72,
  GRID_STEP = 24,
  MIN_ZOOM = 0.4,
  MAX_ZOOM = 2;
export const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
export const snapToGrid = (val) => Math.round(val / GRID_STEP) * GRID_STEP;

export function screenToWorld({ clientX, clientY, rect, view }) {
  return { x: (clientX - rect.left - view.x) / view.zoom, y: (clientY - rect.top - view.y) / view.zoom };
}

export function zoomAtPoint({ view, nextZoomRaw, rect, clientX, clientY }) {
  const zoom = clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM);
  const point = screenToWorld({ clientX, clientY, rect, view });
  return { x: clientX - rect.left - point.x * zoom, y: clientY - rect.top - point.y * zoom, zoom };
}

export function computeFitView({ nodes, rect, padding = 40 }) {
  if (!nodes.length) return { x: 0, y: 0, zoom: 1 };
  const xs = nodes.map((n) => n.x),
    ys = nodes.map((n) => n.y);
  const left = Math.min(...xs),
    top = Math.min(...ys);
  const width = Math.max(...xs) - left + NODE_W,
    height = Math.max(...ys) - top + NODE_H;
  const zoom = clamp(
    Math.min((rect.width - 2 * padding) / width, (rect.height - 2 * padding) / height),
    MIN_ZOOM,
    MAX_ZOOM,
  );
  return {
    x: rect.width / 2 - (left + width / 2) * zoom,
    y: rect.height / 2 - (top + height / 2) * zoom,
    zoom,
  };
}

export function addNode(graph, node) {
  if (graph.nodes.some((n) => n.id === node.id)) return { ...graph };
  return {
    ...graph,
    nodes: [...graph.nodes, { ...node, x: snapToGrid(node.x), y: snapToGrid(node.y) }],
  };
}
export function patchNode(graph, { nodeId, patch }) {
  return {
    ...graph,
    nodes: graph.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch, id: nodeId } : n)),
  };
}
export function moveNode(graph, { nodeId, x, y, snap = true }) {
  return patchNode(graph, { nodeId, patch: snap ? { x: snapToGrid(x), y: snapToGrid(y) } : { x, y } });
}
export function addLink(graph, { id, fromId: from, toId: to }) {
  if (
    from === to ||
    ![from, to].every((key) => graph.nodes.some((n) => n.id === key)) ||
    graph.links.some(
      (l) => l.id === id || (l.from === from && l.to === to) || (l.to === from && l.from === to),
    )
  )
    return { ...graph };
  return { ...graph, links: [...graph.links, { id, from, to }] };
}
export function removeNode({ nodes, links }, id) {
  return {
    nodes: nodes.filter((n) => n.id !== id),
    links: links.filter((l) => l.from !== id && l.to !== id),
  };
}
export function removeLink(graph, id) {
  return { ...graph, links: graph.links.filter((l) => l.id !== id) };
}
