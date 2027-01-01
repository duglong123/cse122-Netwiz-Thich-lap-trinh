import { h } from '../../../../utils/dom.js';
export function mountUI(root) {
  return { update() { root.replaceChildren(h('h1', {}, 'Cấu hình thiết bị mẫu')); } };
}
