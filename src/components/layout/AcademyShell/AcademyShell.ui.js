import { h, clearAndMount } from '../../../utils/dom.js';
import { button, box } from '../../ui/widget.ui.js';
import { createConfirmDialog } from '../../ui/Modal/Modal.ui.js';
import { createIcon } from '../../ui/icons.ui.js';
export function mountAcademyShell({ headerEl, footerEl }, initial, actions) {
  let drawer = false,
    display = false,
    role = false;
  const dialog = createConfirmDialog(
    headerEl,
    {},
    {
      onClose: () => dialog.destroy(),
      onConfirm: () => {
        dialog.destroy();
        actions.onReset();
      },
    },
  );
  function dismiss() {
    drawer = display = role = false;
    for (const el of headerEl.querySelectorAll('[data-popover]')) el.hidden = true;
    for (const el of headerEl.querySelectorAll('[aria-expanded]'))
      el.setAttribute('aria-expanded', 'false');
    for (const el of headerEl.querySelectorAll('details')) el.open = false;
  }
  function outside(e) {
    if (!e.target.closest('[data-menu]') || !headerEl.contains(e.target)) dismiss();
  }
  function escape(e) {
    if (e.key === 'Escape') dismiss();
  }
  document.addEventListener('click', outside, true);
  document.addEventListener('keydown', escape);
  function update(vm) {
    const badge = (n) => (n ? h('span', { className: 'nw-shell-nav-badge' }, n) : null);
    const nav = (items, mobile = false) =>
      items.map((item) => {
        const cls = 'nw-shell-' + (mobile ? 'mobile-nav-btn' : 'nav-btn');
        const className = cls + (item.isActive ? ' ' + cls + '-active' : '');
        const label = [item.label, badge(item.badge)];
        return item.children
          ? h('details', { className: 'nw-shell-group', dataset: { menu: '' } }, [
              h(
                'summary',
                {
                  className,
                  onClick: () => {
                    if (!mobile) {
                      display = role = false;
                      hidePanels();
                    }
                  },
                },
                [...label, createIcon('ChevronDown')],
              ),
              box('shell-submenu', nav(item.children, mobile)),
            ])
          : h('a', { className, href: item.url, 'aria-current': item.isActive ? 'page' : null }, label);
      });
    const panels = [];
    function hidePanels() {
      for (const [trigger, panel] of panels) {
        trigger.setAttribute('aria-expanded', 'false');
        panel.hidden = true;
      }
    }
    function menu(label, content, open, change, children, cls = 'shell-display-btn') {
      const panel = box('shell-display-popover', content, { hidden: !open, dataset: { popover: '' } });
      const trigger = button(
        children,
        () => {
          const next = panel.hidden;
          dismiss();
          change(next);
          panel.hidden = !next;
          trigger.setAttribute('aria-expanded', String(next));
        },
        cls,
        { 'aria-label': label, 'aria-expanded': open, dataset: { focus: label } },
      );
      panels.push([trigger, panel]);
      return box('shell-display-wrap', [trigger, panel], { dataset: { menu: '' } });
    }
    const option = (text, fn, pressed) =>
      button(text, fn, 'shell-popover-item', { 'aria-pressed': pressed, dataset: { focus: text } });
    const drawerPanel = h(
      'nav',
      { className: 'nw-shell-mobile-nav', hidden: !drawer, dataset: { popover: '', menu: '' } },
      nav(vm.menu, true),
    );
    const controls = box('shell-right-controls', [
      vm.showProgress &&
        box('shell-progress-meter', [
          box('shell-progress-header', ['Boss', vm.headerPct + '%']),
          box('progress-track', box('progress-fill', [], { '--progress-pct': vm.headerPct + '%' })),
        ]),
      menu(
        'Cài đặt hiển thị',
        [
          option('Giao diện sáng', actions.onTheme, vm.theme === 'light'),
          option('Calm Mode', actions.onCalm, vm.calmMode),
        ],
        display,
        (v) => (display = v),
        createIcon(vm.theme === 'dark' ? 'Moon' : 'Sun'),
      ),
      menu(
        'Đổi vai trò',
        [
          h('strong', { className: 'nw-shell-popover-heading' }, 'Vai trò demo'),
          vm.roles.map((r) =>
            option(
              r.label,
              () => {
                dismiss();
                actions.onRole(r.id);
              },
              r.active,
            ),
          ),
          vm.lecturers.map((l) =>
            option(
              l.name,
              () => {
                dismiss();
                actions.onLecturer(l.id);
              },
              l.id === vm.userId,
            ),
          ),
          vm.login
            ? h('a', { className: 'nw-shell-popover-item', href: vm.login }, 'Đăng nhập')
            : option('Đăng xuất', () => {
                dismiss();
                actions.onRole('guest');
              }),
        ],
        role,
        (v) => (role = v),
        [createIcon('User'), vm.roleLabel, createIcon('ChevronDown')],
        'shell-role-trigger',
      ),
      button(
        createIcon('RotateCcw'),
        () =>
          dialog.update({
            isOpen: true,
            title: 'Khôi phục dữ liệu?',
            message: 'Mọi thay đổi cục bộ sẽ được thay bằng dữ liệu demo ban đầu.',
            confirmLabel: 'Khôi phục',
          }),
        'shell-display-btn',
        { 'aria-label': 'Khôi phục dữ liệu', title: 'Khôi phục dữ liệu' },
      ),
      button(
        createIcon('Menu'),
        (e) => {
          const next = !drawer;
          dismiss();
          drawer = next;
          drawerPanel.hidden = !drawer;
          e.currentTarget.setAttribute('aria-expanded', String(drawer));
        },
        'shell-mobile-menu-btn',
        { 'aria-label': 'Menu', 'aria-expanded': drawer, dataset: { menu: '' } },
      ),
    ]);
    const focus = document.activeElement?.dataset.focus;
    clearAndMount(headerEl, [
      box('shell-header-inner', [
        h('a', { href: vm.home, className: 'nw-shell-brand-btn' }, [
          box('shell-brand-mark', createIcon('Network', { size: 22 })),
          h('span', { className: 'nw-shell-brand-text' }, 'NetWiz'),
        ]),
        h('nav', { className: 'nw-shell-desktop-nav' }, nav(vm.menu)),
        controls,
      ]),
      drawerPanel,
    ]);
    if (focus)
      Array.from(headerEl.querySelectorAll('[data-focus]'))
        .find((el) => el.dataset.focus === focus)
        ?.focus();
    clearAndMount(
      footerEl,
      box('shell-footer-inner', [
        h('strong', { className: 'nw-shell-footer-left' }, 'NetWiz Academy'),
        button(
          'Mock API · ' + vm.apiStatus,
          actions.onSync,
          'shell-api-btn nw-shell-api-btn-' + vm.apiStatus,
          { disabled: vm.apiStatus === 'loading', title: 'Đồng bộ lại' },
        ),
      ]),
    );
  }
  update(initial);
  return {
    update,
    destroy() {
      dialog.destroy();
      headerEl.replaceChildren();
      footerEl.replaceChildren();
      document.removeEventListener('click', outside, true);
      document.removeEventListener('keydown', escape);
    },
  };
}
