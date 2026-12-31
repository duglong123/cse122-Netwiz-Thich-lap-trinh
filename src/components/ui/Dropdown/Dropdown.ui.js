import { button, box, adapter } from '../widget.ui.js';
import { createIcon } from '../icons.ui.js';
export function createDropdown(root, initial, events = {}) {
  let open = false,
    trigger,
    menu;
  function toggle(value) {
    open = value;
    menu.hidden = !value;
    trigger.setAttribute('aria-expanded', String(value));
  }
  function outside(e) {
    if (!root.contains(e.target)) toggle(false);
  }
  function escape(e) {
    if (open && e.key === 'Escape') {
      toggle(false);
      trigger.focus();
    }
  }
  document.addEventListener('click', outside);
  document.addEventListener('keydown', escape);
  return adapter(
    root,
    initial,
    ({ label, items, align = 'left' }) => {
      trigger = button([label, createIcon('ChevronDown')], () => toggle(!open), 'dropdown-trigger', {
        'aria-expanded': open,
      });
      menu = box(
        'dropdown-menu nw-dropdown-align-' + align,
        items.map((item) =>
          button(
            item.label,
            () => {
              toggle(false);
              trigger.focus();
              events.onSelect?.(item.id);
            },
            'dropdown-item',
            { disabled: item.disabled },
          ),
        ),
        { hidden: !open },
      );
      return box('dropdown-dropdown', [trigger, menu]);
    },
    () => {
      document.removeEventListener('click', outside);
      document.removeEventListener('keydown', escape);
    },
  );
}
