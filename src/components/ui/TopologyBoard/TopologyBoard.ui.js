import { h, clearAndMount, svgEl } from '../../../utils/dom.js';
import { button, box } from '../widget.ui.js';
export function createTopologyBoard(root, initial, events = {}) {
  let p,
    tool = 'select',
    view = { x: 0, y: 0, zoom: 1 },
    space = false,
    drag,
    source,
    preview;
  const world = box('topo-world');
  const viewport = box('topo-viewport', world, { tabindex: 0, 'aria-label': 'Bảng sơ đồ mạng' });
  const toolbar = box('topo-toolbar');
  const inspector = box('topo-inspector-bar');
  clearAndMount(root, box('topo', [toolbar, viewport, inspector]));
  const rect = () => viewport.getBoundingClientRect();
  const coords = ({ clientX, clientY }) => ({ clientX, clientY, rect: rect(), view });
  const point = (e) => p.geometry.screenToWorld(coords(e));
  function center() {
    const { left, top, width, height } = rect();
    return { clientX: left + width / 2, clientY: top + height / 2 };
  }
  function transform() {
    world.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.zoom + ')';
  }
  function zoom(e, factor) {
    view = p.geometry.zoomAtPoint({ ...coords(e), nextZoomRaw: view.zoom * factor });
    transform();
  }
  function renderTools() {
    clearAndMount(toolbar, [
      !p.readOnly && [
        ['select', 'Chọn'],
        ['connect', 'Nối'],
        ['delete', 'Xóa'],
      ].map(([id, label]) =>
        button(
          label,
          () => {
            tool = id;
            source = null;
            preview = null;
            renderTools();
            draw();
          },
          'topo-tool-btn' + (tool === id ? ' nw-topo-tool-btn-active' : ''),
          { 'aria-pressed': tool === id },
        ),
      ),
      !p.readOnly && p.devices.map(({ type, label }) =>
        button(
          '+ ' + label,
          () => events.onRequestAddNode?.({ type, ...point(center()) }),
          'topo-tool-btn',
        ),
      ),
      button('−', () => zoom(center(), 0.8), 'topo-tool-btn'),
      button('+', () => zoom(center(), 1.25), 'topo-tool-btn'),
      button(
        'Vừa khung',
        () => {
          view = p.geometry.computeFitView({ nodes: p.nodes, rect: rect() });
          transform();
        },
        'topo-tool-btn',
      ),
      !p.readOnly && button('Kiểm tra', () => events.onRequestValidate?.()),
      !p.readOnly && button('Đặt lại', () => {
        source = null;
        events.onRequestReset?.();
      }),
    ]);
  }
  function select(nodeId = null, linkId = null) {
    if (p.readOnly) return;
    const entity = { nodeId, linkId };
    if (tool === 'delete') events.onRequestDelete?.(entity);
    else if (tool === 'connect' && nodeId != null) {
      const fromId = source;
      source = fromId == null ? nodeId : null;
      preview = null;
      draw();
      if (fromId != null) events.onRequestConnect?.({ fromId, toId: nodeId });
    } else events.onSelectEntity?.(entity);
  }
  function draw() {
    const nodes = p.nodes.map((n) =>
      drag?.node === n && drag.position ? { ...n, ...drag.position } : n,
    );
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const { NODE_W, NODE_H } = p.geometry;
    const mid = (n) => ({ x: n.x + NODE_W / 2, y: n.y + NODE_H / 2 });
    function line(a, b, className, attrs = {}) {
      return svgEl('line', {
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        className: 'nw-topo-' + className,
        ...attrs,
      });
    }
    const wires = p.links.map((l) => {
      const a = byId.get(l.from),
        b = byId.get(l.to);
      if (!a || !b) return null;
      return [
        line(mid(a), mid(b), 'link-line' + (p.linkId === l.id ? ' nw-topo-link-line-selected' : '')),
        line(mid(a), mid(b), 'link-hit', { onClick: () => select(null, l.id) }),
      ];
    });
    preview = null;
    if (byId.has(source)) {
      const start = mid(byId.get(source));
      preview = line(start, start, 'link-line-preview');
      wires.push(preview);
    }
    clearAndMount(world, [
      svgEl('svg', { className: 'nw-topo-svg-layer' }, wires),
      nodes.map((n) =>
        box(
          'topo-node-card' +
            (n.id === source
              ? ' nw-topo-node-card-source'
              : p.nodeId === n.id
                ? ' nw-topo-node-card-selected'
                : ''),
          [
            h('strong', { className: 'nw-topo-node-label' }, n.label ?? n.type),
            h('span', { className: 'nw-topo-node-ip' }, n.ip),
          ],
          {
            style: { left: n.x + 'px', top: n.y + 'px' },
            role: p.readOnly ? null : 'button',
            tabindex: p.readOnly ? null : 0,
            onKeydown: (e) => {
              if (e.key === 'Enter') select(n.id);
            },
            onPointerdown: (e) => {
              if (p.readOnly || space || e.button !== 0) return;
              e.stopPropagation();
              drag = {
                id: e.pointerId,
                node: p.nodes.find((item) => item.id === n.id),
                start: point(e),
              };
              viewport.setPointerCapture(e.pointerId);
            },
          },
        ),
      ),
    ]);
    transform();
  }
  viewport.onwheel = (e) => {
    e.preventDefault();
    zoom(e, e.deltaY < 0 ? 1.1 : 1 / 1.1);
  };
  viewport.onpointerdown = (e) => {
    if (e.target !== viewport && !space && e.button !== 1) return;
    drag = { id: e.pointerId, x: e.clientX - view.x, y: e.clientY - view.y };
    viewport.setPointerCapture(e.pointerId);
  };
  viewport.onpointermove = (e) => {
    if (!drag) {
      if (preview) {
        const { x, y } = point(e);
        preview.setAttribute('x2', x);
        preview.setAttribute('y2', y);
      }
      return;
    }
    if (e.pointerId !== drag.id) return;
    if (!drag.node) {
      view = { ...view, x: e.clientX - drag.x, y: e.clientY - drag.y };
      transform();
      return;
    }
    if (tool !== 'select') return;
    const now = point(e),
      dx = now.x - drag.start.x,
      dy = now.y - drag.start.y;
    if (drag.position || Math.hypot(dx, dy) > 3) {
      drag.position = { x: drag.node.x + dx, y: drag.node.y + dy };
      draw();
    }
  };
  viewport.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return;
    const { node, position } = drag;
    drag = null;
    if (position) {
      draw();
      events.onRequestMoveNode?.({ nodeId: node.id, ...position });
    } else if (node) select(node.id);
  };
  viewport.onlostpointercapture = viewport.onpointercancel = () => {
    if (drag) {
      drag = null;
      draw();
    }
  };
  function key(e) {
    if (e.key === 'Escape') {
      source = null;
      drag = null;
      draw();
    }
    if (
      e.code === 'Space' &&
      !e.target.closest('input,textarea,button,select,[contenteditable]') &&
      (root.contains(e.target) || root.matches(':hover'))
    ) {
      space = true;
      e.preventDefault();
    }
  }
  function release(e) {
    if (e.code === 'Space' || e.type === 'blur') space = false;
  }
  document.addEventListener('keydown', key);
  document.addEventListener('keyup', release);
  window.addEventListener('blur', release);
  function update(next) {
    p = next;
    drag = null;
    const node = p.nodes.find((n) => n.id === p.nodeId);
    if (!p.nodes.some((n) => n.id === source)) source = null;
    renderTools();
    draw();
    clearAndMount(inspector, [
      !p.readOnly && node &&
        ['label', 'ip'].map((field) =>
          h('label', { className: 'nw-field' }, [
            field === 'ip' ? 'IP' : 'Tên thiết bị',
            h('input', {
              className: 'nw-input',
              value: node[field] ?? '',
              onChange: (e) =>
                events.onRequestPatchNode?.({ nodeId: node.id, patch: { [field]: e.target.value } }),
            }),
          ]),
        ),
      p.issues?.map((issue) => h('p', {}, issue.message)),
    ]);
  }
  update(initial);
  return {
    update,
    destroy() {
      document.removeEventListener('keydown', key);
      document.removeEventListener('keyup', release);
      window.removeEventListener('blur', release);
      root.replaceChildren();
    },
  };
}
