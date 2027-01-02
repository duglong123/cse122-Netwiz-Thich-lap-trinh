import { h } from '../../../../utils/dom.js';
import { button } from '../../../../components/ui/widget.ui.js';
import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';
import { createModal, createConfirmDialog } from '../../../../components/ui/Modal/Modal.ui.js';

const labels = { all: 'Tất cả', normal: 'Bình thường', flagged: 'Cảnh báo', locked: 'Đã khóa' };
const items = Object.entries(labels).map(([id, label]) => ({ id, label }));

export function mountUI(root, actions) {
  const bar = h('div');
  const tabs = createTabs(bar, { items, activeId: 'all' }, { onTabSelect: actions.filter });
  const list = h('div', { className: 'review-list' });
  const search = h('input', {
    type: 'search', placeholder: 'Tìm theo mã, tên khóa học, chương hoặc bài học',
    onInput: e => actions.search(e.target.value),
  });
  root.replaceChildren(h('h1', {}, 'Kiểm duyệt nội dung'),
    h('label', { className: 'review-search' }, ['Tìm học liệu', search]), bar, list);

  let modal;
  const close = () => modal?.destroy();
  function confirm(row, action, title) {
    const input = h('textarea', { rows: 3, required: action !== 'unlock' });
    const error = h('p', { role: 'alert' });
    let busy = false;
    modal = createConfirmDialog(root, {
      isOpen: true, title, confirmLabel: 'Xác nhận',
      content: h('div', { className: 'review-confirm' }, [
        h('strong', {}, (row.scope === 'course' ? 'Khóa học · ' : 'Bài học · ') + row.title),
        h('label', {}, [action === 'unlock' ? 'Lý do (tùy chọn)' : 'Lý do (bắt buộc)', input]),
        error,
      ]),
    }, {
      onClose() { if (!busy) close(); },
      async onConfirm() {
        if (busy) return;
        busy = true;
        error.textContent = '';
        const message = await actions.moderate(row, action, input.value);
        busy = false;
        if (!message) return close();
        error.textContent = message;
        input.focus();
      },
    });
    input.focus();
  }

  function read(row) {
    modal = createModal(root, {
      isOpen: true, title: row.title,
      content: h('article', { className: 'review-body' }, [
        h('strong', {}, row.summary), h('p', {}, row.content),
      ]),
    }, { onClose: close });
  }

  const expanded = new Set();
  function card(row) {
    const whole = row.scope === 'course';
    const details = h('div', { className: 'review-details' });
    const toggle = button('Xem chi tiết', () => {
      if (!whole) return read(row);
      if (details.hidden) expanded.add(row.courseId);
      else expanded.delete(row.courseId);
      show(details.hidden);
    });
    function show(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Thu gọn' : 'Xem chi tiết';
      details.hidden = !open;
      if (!open) return details.replaceChildren();
      details.replaceChildren(
        h('p', {}, row.subtitle),
        ...row.chapters.map(ch => h('section', {}, [
          h('h3', {}, ch.title),
          ch.lessons.length ? ch.lessons.map(card) : h('p', {}, 'Chưa có bài học.'),
        ])),
      );
      if (!row.chapters.length) details.append('Khóa học chưa có chương.');
    }
    if (whole) show(row.expand || expanded.has(row.courseId));
    return h('article', { className: whole ? 'review-course' : 'review-lesson' }, [
      whole && h('small', {}, row.context),
      h(whole ? 'h2' : 'h4', {}, row.title),
      h('p', { className: 'review-status ' + row.status }, [labels[row.status], row.reason && ' · ' + row.reason]),
      whole && row.summary && h('small', {}, row.summary),
      h('div', { className: 'review-actions' }, [
        toggle,
        row.status === 'normal' && button('Cảnh báo', () => confirm(row, 'warning', 'Cảnh báo')),
        row.status !== 'locked' && button('Khóa', () => confirm(row, 'lock', whole ? 'Khóa khóa học' : 'Khóa bài học'),
          'btn nw-btn-danger nw-btn-sm'),
        row.status !== 'normal' && button('Khôi phục', () => confirm(row, 'unlock', 'Khôi phục')),
      ]),
      whole && details,
    ]);
  }

  return {
    update({ filter, rows, loading, error }) {
      tabs.update({ items, activeId: filter });
      if (loading) return list.replaceChildren(h('p', { role: 'status' }, 'Đang tải học liệu…'));
      if (error) return list.replaceChildren(h('p', { role: 'alert' }, error), button('Thử lại', actions.load));
      list.replaceChildren(...rows.map(card));
      if (!rows.length) list.append(h('p', { role: 'status' }, 'Không tìm thấy học liệu phù hợp.'));
    },
    destroy() { close(); tabs.destroy(); },
  };
}
