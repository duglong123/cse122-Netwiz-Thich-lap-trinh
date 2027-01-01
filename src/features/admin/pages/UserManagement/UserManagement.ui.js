import { h } from '../../../../utils/dom.js';
export function mountUI(root) {
  return { update() { root.replaceChildren(h('h1', {}, 'Quản lý người dùng')); } };
}
