import { h, clearAndMount } from '../../../utils/dom.js';
import { button, box, adapter } from '../widget.ui.js';
import { createModal } from '../Modal/Modal.ui.js';
export function createImageFigure(root, initial, events = {}) {
  const modal = createModal(root, {}, { onClose: () => modal.destroy() });
  return adapter(
    root,
    initial,
    ({ src, alt = '', caption }) => {
      modal.destroy();
      const area = box('image-media-box');
      function load() {
        const img = h('img', {
          alt,
          className: 'nw-image-image nw-image-image-loaded',
          onLoad: () => {
            clearAndMount(
              area,
              button(
                img,
                () =>
                  modal.update({
                    isOpen: true,
                    title: caption || alt,
                    size: 'full',
                    content: h('img', { src, alt, className: 'nw-image-lightbox-img' }),
                  }),
                'image-zoom-trigger',
                { 'aria-label': 'Phóng to ' + alt },
              ),
            );
          },
          onError: () => clearAndMount(area, ['Không tải được ảnh. ', button('Thử lại', load)]),
        });
        clearAndMount(area, 'Đang tải ảnh…');
        img.src = src;
      }
      load();
      return h('figure', { className: 'nw-image-figure' }, [
        area,
        h('figcaption', { className: 'nw-image-caption' }, caption),
      ]);
    },
    modal.destroy,
  );
}
