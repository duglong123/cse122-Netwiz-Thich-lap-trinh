import { h } from '../../../../utils/dom.js';
import { button, box, adapter } from '../../../../components/ui/widget.ui.js';
export function createMissionPanel(root, initial, events = {}) {
  const expanded = new Set();
  return adapter(root, initial, ({ missions }) =>
    box(
      'mission-content',
      missions.map((m) => {
        const details = h(
          'details',
          {
            className: 'nw-panel nw-panel-content',
            open: expanded.has(m.id),
            onToggle: (e) => {
              if (e.target.isConnected) {
                if (details.open) expanded.add(m.id);
                else expanded.delete(m.id);
              }
            },
          },
          [
            h('summary', { className: 'nw-mission-header' }, [
              h('strong', {}, m.title),
              h(
                'span',
                { className: 'nw-badge nw-badge-' + (m.completed ? 'green' : 'muted') },
                m.completed ? 'Hoàn thành' : 'Chưa hoàn thành',
              ),
            ]),
            box('mission-stack-sm', [
              h('p', { className: 'nw-mission-description' }, m.description),
              m.reward && h('span', { className: 'nw-mission-reward-pill' }, m.reward),
              button('Chọn nhiệm vụ', () => events.onSelectMission?.(m.id), undefined, {
                disabled: m.disabled,
              }),
            ]),
          ],
        );
        return details;
      }),
    ),
  );
}
