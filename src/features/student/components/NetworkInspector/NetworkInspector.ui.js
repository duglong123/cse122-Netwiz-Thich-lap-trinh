import { h } from '../../../../utils/dom.js';
import { button, box, adapter } from '../../../../components/ui/widget.ui.js';
export function createNetworkInspector(root, initial, events = {}) {
  let intervalId;
  const stop = () => {
    clearInterval(intervalId);
    intervalId = null;
  };
  return adapter(
    root,
    initial,
    (p) => {
      if (p.isPlaying && !intervalId)
        intervalId = setInterval(() => events.onTickNext?.(), p.intervalMs ?? 1500);
      if (!p.isPlaying) stop();
      const data = p.inspect ?? {};
      return box('inspector', [
        box('inspector-header', [
          h('strong', {}, p.title ?? 'Mô phỏng gói tin'),
          box('inspector-nav-group', [
            button('Trước', events.onPrevious, undefined, { disabled: p.atStart }),
            button(p.isPlaying ? 'Tạm dừng' : 'Phát', events.onTogglePlay, undefined, {
              'aria-pressed': !!p.isPlaying,
            }),
            button('Tiếp', events.onNext, undefined, { disabled: p.atEnd }),
          ]),
        ]),
        box('inspector-stage-pane', [
          box(
            'inspector-stations',
            (p.stations ?? []).map((station) =>
              h(
                'span',
                {
                  className: 'nw-badge nw-badge-' + (station.active ? 'yellow' : 'muted'),
                  'aria-current': !!station.active,
                },
                station.label,
              ),
            ),
          ),
          box(
            'inspector-actions-group',
            (p.layers ?? []).map((l) =>
              button(
                l.label,
                () => events.onSelectLayer?.(l.id),
                'btn nw-btn-sm nw-btn-' + (l.active ? 'primary' : 'outline'),
              ),
            ),
          ),
        ]),
        box('inspector-console-body', [
          h('h3', { className: 'nw-inspector-layer-title' }, [data.pdu, ' ', data.title]),
          h(
            'table',
            {},
            h(
              'tbody',
              {},
              (data.headers ?? []).map(({ key, value }) =>
                h('tr', {}, [h('th', { scope: 'row' }, key), h('td', {}, value)]),
              ),
            ),
          ),
          data.code && h('pre', { className: 'nw-inspector-code-block' }, data.code),
          h('p', { className: 'nw-inspector-note-text' }, data.explanation),
        ]),
      ]);
    },
    stop,
  );
}
