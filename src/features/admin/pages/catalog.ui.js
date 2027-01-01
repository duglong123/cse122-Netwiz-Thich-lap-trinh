import { h } from '../../../utils/dom.js';
import { button } from '../../../components/ui/widget.ui.js';

export function searchField(actions, label) {
  return h('label', {}, [label, h('input', {
    type: 'search', placeholder: label, onInput: e => actions.filter('query', e.target.value),
  })]);
}

export function selectField(actions, key, label, choices) {
  return h('label', {}, [label, h('select', {
    onChange: e => actions.filter(key, e.target.value),
  }, Object.entries({ '': 'Tất cả', ...choices }).map(([value, text]) => h('option', { value }, text)))]);
}

export function mountCatalog(root, actions, { title, heading = 'h1', columns, cells, filters = [], buttons = [], empty = 'Chưa có dữ liệu.', failure, summarize }) {
  const body = h('div');
  const back = button('Trang trước', () => actions.move(-1));
  const next = button('Trang sau', () => actions.move(1));
  const position = h('span', { 'aria-live': 'polite' });
  const pager = h('nav', { className: 'catalog-pager', 'aria-label': 'Phân trang ' + title }, [
    h('div', { className: 'catalog-actions' }, [back, position, next]),
  ]);
  const controls = h('div', { className: 'catalog-filters' }, filters);
  const summary = h('p', { className: 'catalog-summary', role: 'status' });
  if (filters.length) controls.append(button('Xóa bộ lọc', () => {
    controls.querySelectorAll('input, select').forEach(field => { field.value = ''; });
    actions.reset();
  }));
  root.replaceChildren(
    h('div', { className: 'catalog-heading' }, [
      h(heading, {}, title), h('div', { className: 'catalog-actions' }, buttons),
    ]), controls, summary, body, pager,
  );
  return {
    update({ rows, results, total, matched, page, pages, loading, error }) {
      pager.hidden = !!(loading || error || pages <= 1);
      position.textContent = 'Trang ' + page + ' / ' + pages;
      back.disabled = page === 1;
      next.disabled = page === pages;
      if (back.disabled && document.activeElement === back) next.focus();
      if (next.disabled && document.activeElement === next) back.focus();
      summary.textContent = error || loading ? '' : matched + ' / ' + total + ' kết quả' + (summarize && rows.length ? ' · ' + summarize(results) : '');
      if (loading) return body.replaceChildren(h('p', { role: 'status' }, 'Đang tải…'));
      if (error) return body.replaceChildren(h('p', { role: 'alert' }, failure || error), button('Thử lại', actions.load));
      if (!rows.length) return body.replaceChildren(h('p', { role: 'status' }, total ? 'Không tìm thấy kết quả phù hợp.' : empty));
      body.replaceChildren(h('div', { className: 'catalog-scroll' }, [
        h('table', { className: 'catalog-table', 'aria-label': title }, [
          h('thead', {}, h('tr', {}, columns.map((text, index) =>
            h('th', { scope: 'col', id: title.replaceAll(' ', '-') + '-' + index }, text)))),
          h('tbody', {}, rows.map(row => h('tr', {}, cells(row).map((value, index) => h('td', {
            dataset: { label: columns[index] }, headers: title.replaceAll(' ', '-') + '-' + index,
          }, value))))),
        ]),
      ]));
    },
  };
}
