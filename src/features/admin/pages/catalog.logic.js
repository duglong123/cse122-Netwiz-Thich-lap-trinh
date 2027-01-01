export function createCatalog(fetchRows, matches, pageSize = Infinity) {
  let items = [], filters = {}, notify, request = 0, error = '', loading = false;
  let page = 1;
  function refresh() {
    const results = items.filter(row => matches(row, filters));
    const pages = Math.max(1, Math.ceil(results.length / pageSize));
    page = Math.max(1, Math.min(page, pages));
    const start = page === 1 ? 0 : (page - 1) * pageSize;
    notify?.({
      rows: results.slice(start, start + pageSize), total: items.length, matched: results.length,
      page, pages, loading, error,
    });
  }
  async function load() {
    const id = ++request;
    loading = true;
    error = '';
    refresh();
    try {
      const result = await fetchRows();
      if (id !== request) return;
      if (!Array.isArray(result)) throw new Error('Invalid collection');
      items = result;
    } catch {
      if (id !== request) return;
      error = 'Không thể tải dữ liệu.';
    }
    loading = false;
    refresh();
  }
  return {
    actions: {
      load,
      move(delta) { page += delta; refresh(); },
      filter(key, value) { page = 1; filters[key] = value; refresh(); },
      reset() { page = 1; filters = {}; refresh(); },
    },
    subscribe(render) {
      notify = render;
      load();
      return () => { request++; notify = null; };
    },
  };
}
