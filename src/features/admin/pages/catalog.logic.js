export function createCatalog(fetchRows, matches) {
  let items = [], filters = {}, notify, request = 0, error = '', loading = false;
  function refresh() {
    notify?.({ rows: items.filter(row => matches(row, filters)), total: items.length, loading, error });
  }
  async function load() {
    const id = ++request;
    try {
      const result = await fetchRows();
      if (id === request) items = result;
    } catch {
      error = 'Không thể tải dữ liệu.';
    }
    refresh();
  }
  return {
    actions: {
      load,
      filter(key, value) { filters[key] = value; refresh(); },
      reset() { filters = {}; refresh(); },
    },
    subscribe(render) {
      notify = render;
      load();
      return () => { request++; notify = null; };
    },
  };
}
