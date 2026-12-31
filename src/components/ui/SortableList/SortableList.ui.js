import { button, box, adapter } from '../widget.ui.js';
export function createSortableList(root, initial, events = {}) {
  let dragFromIndex, lockedShift, armed;
  function release() {
    if (armed) armed.draggable = false;
    armed = null;
  }
  function clear() {
    release();
    dragFromIndex = null;
    root
      .querySelectorAll('.is-drop-target,.is-swap-target')
      .forEach((el) => el.classList.remove('is-drop-target', 'is-swap-target'));
  }
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  return adapter(
    root,
    initial,
    (p) => {
      clear();
      const move = (fromIndex, toIndex, shiftKey) =>
        events.onRequestMove?.({ fromIndex, toIndex, shiftKey });
      const rows = p.items.map((item, i) => {
        const handle = button('⠿', null, 'sortable-handle', {
          disabled: p.disabled,
          'aria-label': 'Kéo để di chuyển',
          onPointerdown: () => {
            if (!p.disabled) {
              release();
              armed = row;
              row.draggable = true;
            }
          },
        });
        const row = box(
          'sortable-item',
          [
            handle,
            p.showIndex && String(i + 1),
            box(
              'sortable-body',
              p.renderItemContent?.(item, i) ?? item.label ?? item.title ?? String(item),
            ),
            p.showFallbackControls !== false &&
              [-1, 1].map((d) =>
                button(d < 0 ? '↑' : '↓', (e) => move(i, i + d, e.shiftKey), 'sortable-move-btn', {
                  disabled: p.disabled || !p.items[i + d],
                  'aria-label': d < 0 ? 'Lên' : 'Xuống',
                }),
              ),
          ],
          {
            onDragstart: (e) => {
              if (armed !== row || p.disabled) {
                e.preventDefault();
                return;
              }
              dragFromIndex = i;
              lockedShift = !!e.shiftKey;
              e.dataTransfer.setData('text/plain', String(i));
            },
            onDragover: (e) => {
              if (dragFromIndex == null) return;
              e.preventDefault();
              row.classList.add(
                lockedShift || p.strategy === 'swap' ? 'is-swap-target' : 'is-drop-target',
              );
            },
            onDragleave: () => row.classList.remove('is-drop-target', 'is-swap-target'),
            onDrop: (e) => {
              e.preventDefault();
              const from = dragFromIndex;
              clear();
              if (from != null && from !== i) move(from, i, lockedShift);
            },
            onDragend: clear,
          },
        );
        return row;
      });
      return box('sortable-group nw-sortable-list-' + (p.layout ?? 'vertical'), rows, {
        style:
          p.layout === 'grid'
            ? { 'grid-template-columns': 'repeat(' + (p.columns ?? 2) + ',minmax(0,1fr))' }
            : {},
      });
    },
    () => {
      clear();
      document.removeEventListener('pointerup', release);
      document.removeEventListener('pointercancel', release);
    },
  );
}
