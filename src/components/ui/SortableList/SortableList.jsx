import React, { useEffect, useRef, useState } from 'react';
import { DragDropProvider, useDraggable, useDroppable } from '@dnd-kit/react';
import { isSortable, useSortable } from '@dnd-kit/react/sortable';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, GripVertical } from 'lucide-react';
import styles from './SortableList.module.css';

const SWAP_DROP_PREFIX = 'swap-drop:';

/**
 * Hàm sắp xếp lại mảng thuần JS theo chiến lược 'insert' (chèn/giành chỗ)
 * hoặc 'swap' (đổi chỗ trực tiếp 2 phần tử).
 */
export function reorderItems(items, fromIndex, toIndex, strategy = 'insert') {
  if (!Array.isArray(items)) return [];
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= items.length || toIndex >= items.length) return items;
  if (fromIndex === toIndex) return items;

  const next = [...items];
  if (strategy === 'swap') {
    const temp = next[fromIndex];
    next[fromIndex] = next[toIndex];
    next[toIndex] = temp;
    return next;
  }

  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

const RowContent = ({
  item,
  index,
  total,
  layout,
  showIndex,
  showFallbackControls,
  disabled,
  handleRef,
  isDragging,
  isDropTarget,
  isSwapTarget,
  renderItem,
  onMoveItem,
}) => {
  const isHorizontal = layout === 'horizontal';

  return (
    <>
      <div className={styles.left}>
        <button
          ref={handleRef}
          type="button"
          className={styles.handle}
          disabled={disabled}
          aria-label={`Kéo để sắp xếp ${item.label || item.id}`}
          title="Kéo để sắp xếp (giữ Shift để đổi chỗ trực tiếp)"
        >
          <GripVertical size={15} />
        </button>

        {showIndex && <span className={`mono ${styles.indexTag}`}>#{index + 1}</span>}

        <div className={styles.body}>
          {renderItem ? (
            renderItem(item, { index, isDragging, isDropTarget: isDropTarget || isSwapTarget })
          ) : (
            <>
              <div className={styles.defaultTitle}>{item.label || item.title || item.id}</div>
              {item.detail && <div className={styles.defaultSub}>{item.detail}</div>}
            </>
          )}
        </div>
      </div>

      {isSwapTarget && !isDragging && <span className={styles.swapBadge}>Đổi chỗ</span>}

      {showFallbackControls && onMoveItem && (
        <div className={styles.fallbackActions}>
          <button
            type="button"
            className={styles.moveBtn}
            disabled={disabled || index === 0}
            onClick={() => onMoveItem(index, index - 1)}
            aria-label={isHorizontal ? 'Di chuyển sang trái' : 'Di chuyển lên'}
            title={isHorizontal ? 'Sang trái' : 'Lên'}
          >
            {isHorizontal ? <ArrowLeft size={13} /> : <ArrowUp size={13} />}
          </button>
          <button
            type="button"
            className={styles.moveBtn}
            disabled={disabled || index === total - 1}
            onClick={() => onMoveItem(index, index + 1)}
            aria-label={isHorizontal ? 'Di chuyển sang phải' : 'Di chuyển xuống'}
            title={isHorizontal ? 'Sang phải' : 'Xuống'}
          >
            {isHorizontal ? <ArrowRight size={13} /> : <ArrowDown size={13} />}
          </button>
        </div>
      )}
    </>
  );
};

const InsertSortableRow = ({
  item,
  index,
  total,
  group,
  layout,
  showIndex,
  showFallbackControls,
  disabled,
  renderItem,
  onMoveItem,
}) => {
  const { ref, handleRef, isDragging, isDropTarget } = useSortable({
    id: item.id,
    index,
    group,
    disabled,
  });

  const itemClasses = [
    styles.item,
    layout === 'horizontal' ? styles.itemHorizontal : '',
    isDragging ? styles.itemDragging : '',
    isDropTarget ? styles.itemDropTarget : '',
    disabled ? styles.itemDisabled : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} className={itemClasses} data-sortable-id={item.id}>
      <RowContent
        item={item}
        index={index}
        total={total}
        layout={layout}
        showIndex={showIndex}
        showFallbackControls={showFallbackControls}
        disabled={disabled}
        handleRef={handleRef}
        isDragging={isDragging}
        isDropTarget={isDropTarget}
        isSwapTarget={false}
        renderItem={renderItem}
        onMoveItem={onMoveItem}
      />
    </div>
  );
};

const SwapSortableRow = ({
  item,
  index,
  total,
  group,
  layout,
  showIndex,
  showFallbackControls,
  disabled,
  renderItem,
  onMoveItem,
}) => {
  const { ref: dragRef, handleRef, isDragging } = useDraggable({
    id: item.id,
    data: { group, index },
    disabled,
  });
  const { ref: dropRef, isDropTarget } = useDroppable({
    id: `${SWAP_DROP_PREFIX}${item.id}`,
    data: { group, index, itemId: item.id },
    disabled: disabled || isDragging,
  });

  const mergedRef = (el) => {
    dragRef(el);
    dropRef(el);
  };

  const isSwapTarget = isDropTarget && !isDragging;

  const itemClasses = [
    styles.item,
    layout === 'horizontal' ? styles.itemHorizontal : '',
    isDragging ? styles.itemDragging : '',
    isSwapTarget ? styles.itemSwapTarget : '',
    disabled ? styles.itemDisabled : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={mergedRef} className={itemClasses} data-sortable-id={item.id}>
      <RowContent
        item={item}
        index={index}
        total={total}
        layout={layout}
        showIndex={showIndex}
        showFallbackControls={showFallbackControls}
        disabled={disabled}
        handleRef={handleRef}
        isDragging={isDragging}
        isDropTarget={false}
        isSwapTarget={isSwapTarget}
        renderItem={renderItem}
        onMoveItem={onMoveItem}
      />
    </div>
  );
};

/**
 * Khối danh sách có thể sắp xếp theo nhóm (sẵn sàng cho bố cục nhiều hàng / nhiều cột
 * khi đặt nhiều SortableGroup bên trong cùng một DragDropProvider).
 */
export const SortableGroup = ({
  items = [],
  group = 'default',
  layout = 'vertical',
  columns = 2,
  strategy = 'insert',
  showIndex = true,
  showFallbackControls = true,
  disabled = false,
  renderItem,
  onMoveItem,
  emptyText = 'Chưa có mục nào để sắp xếp.',
  className = '',
}) => {
  if (items.length === 0) {
    return <div className={`${styles.empty} ${className}`.trim()}>{emptyText}</div>;
  }

  const listClass =
    layout === 'horizontal'
      ? styles.listHorizontal
      : layout === 'grid'
        ? styles.listGrid
        : styles.listVertical;

  const style = layout === 'grid' ? { '--sortable-cols': String(Math.max(1, columns)) } : undefined;
  const RowComponent = strategy === 'swap' ? SwapSortableRow : InsertSortableRow;

  return (
    <div
      className={`${styles.group} ${listClass} ${className}`.trim()}
      style={style}
      data-sort-strategy={strategy}
    >
      {items.map((item, idx) => (
        <RowComponent
          key={item.id}
          item={item}
          index={idx}
          total={items.length}
          group={group}
          layout={layout}
          showIndex={showIndex}
          showFallbackControls={showFallbackControls}
          disabled={disabled}
          renderItem={renderItem}
          onMoveItem={onMoveItem}
        />
      ))}
    </div>
  );
};

export const SortableList = ({
  items = [],
  onReorder,
  layout = 'vertical',
  columns = 2,
  strategy = 'insert',
  enableShiftSwap = true,
  showIndex = true,
  showFallbackControls = true,
  disabled = false,
  renderItem,
  emptyText = 'Chưa có mục nào để sắp xếp.',
  className = '',
}) => {
  const [shiftHeld, setShiftHeld] = useState(false);
  const [isDraggingAny, setIsDraggingAny] = useState(false);
  const lockedStrategyRef = useRef(strategy);

  useEffect(() => {
    if (!enableShiftSwap) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Shift' && !isDraggingAny) setShiftHeld(true);
    };
    const onKeyUp = (e) => {
      if (e.key === 'Shift' && !isDraggingAny) setShiftHeld(false);
    };
    const onBlur = () => {
      if (!isDraggingAny) setShiftHeld(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [enableShiftSwap, isDraggingAny]);

  const effectiveStrategy = isDraggingAny
    ? lockedStrategyRef.current
    : strategy === 'swap' || (enableShiftSwap && shiftHeld)
      ? 'swap'
      : 'insert';

  const commitMove = (fromIndex, toIndex, usedStrategy) => {
    if (disabled || !onReorder) return;
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= items.length || toIndex >= items.length) return;
    if (fromIndex === toIndex) return;
    const next = reorderItems(items, fromIndex, toIndex, usedStrategy);
    onReorder(next, {
      fromIndex,
      toIndex,
      item: items[fromIndex],
      targetItem: items[toIndex],
      strategy: usedStrategy,
    });
  };

  const handleDragStart = (event) => {
    const nativeShift = Boolean(event?.nativeEvent?.shiftKey);
    const active = strategy === 'swap' || (enableShiftSwap && (shiftHeld || nativeShift)) ? 'swap' : 'insert';
    lockedStrategyRef.current = active;
    setIsDraggingAny(true);
  };

  const handleDragEnd = (event) => {
    const usedStrategy = lockedStrategyRef.current;
    setIsDraggingAny(false);
    setShiftHeld(Boolean(event?.nativeEvent?.shiftKey));

    if (event.canceled) return;
    const { source, target } = event.operation;

    if (usedStrategy === 'swap') {
      if (!source || !target) return;
      const fromId = source.id;
      const targetIdRaw = String(target.id);
      const toId = targetIdRaw.startsWith(SWAP_DROP_PREFIX)
        ? targetIdRaw.slice(SWAP_DROP_PREFIX.length)
        : target.id;
      const fromIndex = items.findIndex((it) => it.id === fromId);
      const toIndex = items.findIndex((it) => it.id === toId);
      if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
        commitMove(fromIndex, toIndex, 'swap');
      }
      return;
    }

    if (!isSortable(source)) return;
    const fromIndex = source.initialIndex;
    const toIndex = source.index;
    if (typeof fromIndex === 'number' && typeof toIndex === 'number' && fromIndex !== toIndex) {
      commitMove(fromIndex, toIndex, 'insert');
    }
  };

  return (
    <div
      onPointerDownCapture={(e) => {
        if (enableShiftSwap && !isDraggingAny) {
          setShiftHeld(Boolean(e.shiftKey));
        }
      }}
    >
      <DragDropProvider key={effectiveStrategy} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <SortableGroup
          items={items}
          group="single-list"
          layout={layout}
          columns={columns}
          strategy={effectiveStrategy}
          showIndex={showIndex}
          showFallbackControls={showFallbackControls}
          disabled={disabled}
          renderItem={renderItem}
          onMoveItem={(fromIdx, toIdx) => commitMove(fromIdx, toIdx, effectiveStrategy)}
          emptyText={emptyText}
          className={className}
        />
      </DragDropProvider>
    </div>
  );
};
