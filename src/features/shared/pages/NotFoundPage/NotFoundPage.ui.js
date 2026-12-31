import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';

export function mountNotFoundPage(root, actions) {
  const block = (name, children) => h('div', { className: 'err404-' + name }, children);
  function update(vm) {
    clearAndMount(
      root,
      h(
        'section',
        { className: 'nw-panel err404-card' },
        block('body', [
          block('top', [
            block('icon-box', createIcon('Radio', { size: 26 })),
            h('span', { className: 'nw-badge nw-badge-yellow' }, 'HTTP 404'),
          ]),
          block('copy', [
            h('h1', { className: 'err404-title' }, 'Mất tín hiệu định tuyến'),
            h('p', { className: 'err404-desc' }, vm.message),
          ]),

          block('actions', [
            h('button', { className: 'nw-btn nw-btn-primary nw-btn-md', onClick: actions.home }, [
              createIcon('House'),
              'Về trang chủ',
            ]),
          ]),
        ]),
      ),
    );
  }
  return { update, destroy: () => root.replaceChildren() };
}
