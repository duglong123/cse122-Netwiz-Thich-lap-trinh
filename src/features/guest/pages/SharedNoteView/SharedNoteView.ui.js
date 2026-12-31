import { h, clearAndMount } from '../../../../utils/dom.js';
import { resolveRouteUrl } from '../../../../mpa/links.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';

export function mountSharedNoteViewUI(rootEl, actions) {
  function copyShareLink(noteId) {
    const shareUrl = new URL(resolveRouteUrl('shared-note', { noteId }), window.location.href).href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => actions.notifyCopied())
        .catch(() => actions.notifyCopyFailed());
    } else {
      actions.notifyCopyFailed();
    }
  }

  function update(vm) {
    const topbar = h('div', { className: 'shared-note-topbar' }, [
      h(
        'button',
        {
          type: 'button',
          className: 'nw-btn nw-btn-ghost nw-btn-sm',
          onClick: actions.goBack,
        },
        [
          createIcon('ArrowLeft', { size: 15, className: 'shared-note-icon-sm' }),
          vm.isStudent ? 'Quay lại Sổ tay' : 'Về trang chủ',
        ],
      ),
      vm.publicNotes.length > 1
        ? h(
            'div',
            { className: 'shared-note-switcher' },
            vm.publicNotes.map((pn) =>
              h(
                'button',
                {
                  type: 'button',
                  className: `shared-note-tab ${pn.active ? 'shared-note-tab--active' : ''}`,
                  onClick: () => actions.selectPublicNote(pn.id),
                },
                pn.title,
              ),
            ),
          )
        : null,
    ]);

    let body;
    if (vm.accessDeniedOrMissing) {
      body = renderFeedbackState({
        status: 'disabled',
        title: 'Ghi chú đang ở chế độ Riêng tư hoặc không tồn tại',
        message: 'Chủ sở hữu chưa công khai ghi chú này hoặc đã chuyển lại thành Private.',
        actionLabel: 'Về trang chủ',
        onAction: actions.goHome,
      });
    } else if (vm.isEmpty || !vm.selectedNote) {
      body = renderFeedbackState({
        status: 'empty',
        title: 'Chưa có ghi chú công khai nào',
        message: 'Khi sinh viên chia sẻ công khai ghi chú, nội dung sẽ hiển thị tại đây.',
        actionLabel: 'Về trang chủ',
        onAction: actions.goHome,
      });
    } else {
      const note = vm.selectedNote;
      body = h(
        'article',
        { className: 'nw-panel shared-note-panel', style: { 'border-color': 'var(--green)' } },
        [
          h('div', { className: 'nw-panel-content shared-note-card' }, [
            h('div', { className: 'shared-note-head' }, [
              h('div', { className: 'shared-note-meta' }, [
                h('span', { className: 'eyebrow', style: { color: 'var(--green-fg)' } }, 'Public Community Note'),
                h('div', { className: 'shared-note-badges' }, [
                  h('span', { className: 'nw-badge nw-badge-green' }, [
                    createIcon('Globe', { size: 12, className: 'shared-note-icon-2xs' }),
                    'Công khai',
                  ]),
                  h('span', { className: 'nw-badge nw-badge-blue' }, note.scopeLabel),
                ]),
                h('h1', { className: 'display-font shared-note-title' }, note.title),
                h('div', { className: 'shared-note-author' }, [
                  'Tác giả: ',
                  h('strong', { className: 'shared-note-author-name' }, note.authorName),
                  ` · ${note.updatedAt}`,
                ]),
              ]),
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-outline nw-btn-sm',
                  onClick: () => copyShareLink(note.id),
                },
                [createIcon('Copy', { size: 14, className: 'shared-note-icon-xs' }), 'Sao chép link'],
              ),
            ]),
            h('div', { className: 'shared-note-body' }, note.content),
          ]),
        ],
      );
    }

    clearAndMount(rootEl, h('div', { className: 'shared-note-page' }, [topbar, body]));
  }

  return {
    update,
    destroy: () => rootEl.replaceChildren(),
  };
}
