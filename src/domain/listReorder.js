export function reorderItems(items, fromIndex, toIndex, strategy = 'insert') {
  if (!Array.isArray(items)) return [];
  if (
    fromIndex === toIndex ||
    [fromIndex, toIndex].some((i) => !Number.isInteger(i) || i < 0 || i >= items.length)
  )
    return items;
  const next = [...items];
  if (strategy === 'swap') [next[fromIndex], next[toIndex]] = [next[toIndex], next[fromIndex]];
  else next.splice(toIndex, 0, ...next.splice(fromIndex, 1));
  return next;
}
