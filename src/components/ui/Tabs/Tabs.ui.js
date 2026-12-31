import { button, box, adapter } from '../widget.ui.js';
export function createTabs(root, initial, events = {}) {
  return adapter(root, initial, ({ items, activeId }) => {
    const tabs = items.map((item) =>
      button(
        item.label,
        () => events.onTabSelect?.(item.id),
        'tabs-tab' + (item.id === activeId ? ' nw-tabs-tab-active' : ''),
        {
          role: 'tab',
          'aria-selected': item.id === activeId,
          disabled: item.disabled,
          tabindex: item.id === (activeId ?? items[0]?.id) ? 0 : -1,
          dataset: { focus: item.id },
        },
      ),
    );
    return box('tabs-tabs', tabs, {
      role: 'tablist',
      onKeydown: (e) => {
        const available = tabs.filter((t) => !t.disabled);
        const i = available.indexOf(e.target),
          n = available.length;
        const index = { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[
          e.key
        ];
        if (index != null) {
          e.preventDefault();
          available[index]?.focus();
        }
      },
    });
  });
}
