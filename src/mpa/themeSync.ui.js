export function initThemeSync(store) {
  const root = document.documentElement;
  function applyToDom() {
    root.dataset.theme = store.theme;
    root.dataset.calm = String(store.calmMode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
  }
  applyToDom();
  return store.subscribeEvent('change:display', applyToDom);
}
