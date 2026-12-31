import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';

export function mountForbiddenPage(root, actions) {
  const block = (name, children) => h('div', { className: 'err403-' + name }, children);
  function update(vm) {
    clearAndMount(
      root,
      h(
        'section',
        { className: 'nw-panel err403-card' },
        block('body', [
          block('top', [
            block('icon-box', createIcon('ShieldAlert', { size: 26 })),
            h('span', { className: 'nw-badge nw-badge-red' }, 'HTTP 403'),
          ]),
          block('copy', [
            h('h1', { className: 'err403-title' }, 'Bạn chưa có quyền truy cập'),
            h('p', { className: 'err403-desc' }, [
              'Bạn đang truy cập với vai trò ',
              h('strong', {}, vm.role),
              '. Hãy chọn vai trò phù hợp trong menu demo hoặc quay về trang của bạn.',
            ]),
          ]),
          block('diag', ['Trang bị từ chối', h('strong', { className: 'err403-diag-val' }, vm.from)]),
          block('actions', [
            h('button', { className: 'nw-btn nw-btn-primary nw-btn-md', onClick: actions.home }, [
              createIcon('House'),
              'Về trang chủ',
            ]),
            vm.showLogin &&
              h(
                'button',
                { className: 'nw-btn nw-btn-outline nw-btn-md', onClick: actions.login },
                'Đăng nhập',
              ),
          ]),
        ]),
      ),
    );
  }
  return { update, destroy: () => root.replaceChildren() };
}
