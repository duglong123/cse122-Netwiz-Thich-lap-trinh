import { h } from '../../../utils/dom.js';
import { button, box, adapter } from '../widget.ui.js';
export function createFileDropzone(root, initial, events = {}) {
  return adapter(root, initial, (p) => {
    let depth = 0;
    function send(files) {
      if (!p.disabled && files?.length) events.onFilesDropped?.(Array.from(files));
    }
    const input = (folder) =>
      h('input', {
        type: 'file',
        hidden: true,
        multiple: folder || p.multiple !== false,
        webkitdirectory: folder,
        disabled: p.disabled,
        onChange: (e) => {
          send(e.target.files);
          e.target.value = '';
        },
      });
    const files = input(false),
      folder = input(true);
    function reset() {
      depth = 0;
      zone.classList.remove('is-drag-active');
    }
    const zone = box(
      'file-dropzone',
      [
        files,
        folder,
        'Kéo hoặc dán tệp vào đây',
        button('Chọn tệp', () => files.click(), undefined, { disabled: p.disabled }),
        p.allowFolders &&
          button('Chọn thư mục', () => folder.click(), undefined, { disabled: p.disabled }),
      ],
      {
        tabindex: 0,
        onDragenter: (e) => {
          e.preventDefault();
          if (!p.disabled && ++depth === 1) zone.classList.add('is-drag-active');
        },
        onDragover: (e) => e.preventDefault(),
        onDragleave: () => {
          if (--depth <= 0) reset();
        },
        onDrop: (e) => {
          e.preventDefault();
          reset();
          send(e.dataTransfer.files);
        },
        onPaste: (e) => send(e.clipboardData.files),
      },
    );
    return box('file', [
      zone,
      (p.items ?? []).map((item) =>
        box('file-file-row', [
          item.path ?? item.name,
          item.sizeLabel,
          events.onRemove &&
            button('Xóa', () => events.onRemove(item.id), undefined, { disabled: p.disabled }),
        ]),
      ),
      p.rejections?.length
        ? box(
            'file-error-box',
            p.rejections.map((r) => h('p', {}, [r.file?.name, ' ', r.message])),
            { role: 'alert' },
          )
        : null,
      p.stats &&
        box('file-summary-badges', [
          p.stats.fileCount,
          ' tệp · ',
          p.stats.folderCount,
          ' thư mục · ',
          p.stats.totalBytes,
          ' B',
        ]),
    ]);
  });
}
