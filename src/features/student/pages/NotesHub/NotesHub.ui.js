import { h, clearAndMount } from '../../../../utils/dom.js';
import { resolveRouteUrl } from '../../../../mpa/links.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';
import { createTabs } from '../../../../components/ui/Tabs/Tabs.ui.js';
import { createConfirmDialog, createModal } from '../../../../components/ui/Modal/Modal.ui.js';

export function mountNotesHubUI(rootEl, actions) {
  const addBtn = h(
    'button',
    {
      type: 'button',
      className: 'nw-btn nw-btn-primary nw-btn-md',
      onClick: actions.openCreateNote,
    },
    [createIcon('Plus', { size: 16, className: 'nh-icon-md' }), 'Thêm Chapter Note'],
  );

  const tabsHost = h('div');
  const tabsWidget = createTabs(tabsHost, { items: [], activeId: 'chapter' }, {
    onTabSelect: (id) => actions.setTab(id),
  });

  const searchInput = h('input', {
    type: 'search',
    className: 'nw-input nh-search-input',
    placeholder: 'Tìm trong ghi chú...',
    'aria-label': 'Tìm trong ghi chú',
    onInput: (e) => actions.setSearchQuery(e.target.value),
  });
  const searchWrap = h('div', { className: 'nh-search-wrap' }, [
    searchInput,
    createIcon('Search', { size: 15, className: 'nh-search-icon' }),
  ]);

  const visibilitySelect = h(
    'select',
    {
      className: 'nw-select',
      'aria-label': 'Lọc chế độ hiển thị',
      onChange: (e) => actions.setVisibilityFilter(e.target.value),
    },
    [
      h('option', { value: 'all' }, 'Mọi hiển thị'),
      h('option', { value: 'private' }, 'Riêng tư'),
      h('option', { value: 'public' }, 'Công khai'),
    ],
  );

  const chapterSelect = h('select', {
    className: 'nw-select nh-select-chapter',
    'aria-label': 'Lọc theo chương',
    onChange: (e) => actions.setChapterFilter(e.target.value),
  });

  const wrongStatusSelect = h(
    'select',
    {
      className: 'nw-select nh-select-status',
      'aria-label': 'Lọc trạng thái câu sai',
      onChange: (e) => actions.setWrongStatusFilter(e.target.value),
    },
    [
      h('option', { value: 'all' }, 'Mọi trạng thái'),
      h('option', { value: 'needs_review' }, 'Cần ôn lại'),
      h('option', { value: 'resolved' }, 'Đã khắc phục'),
    ],
  );

  const contentSlot = h('div');
  const noteModalHost = h('div');
  const deleteModalHost = h('div');
  const practiceModalHost = h('div');

  const noteModalWidget = createModal(noteModalHost, { isOpen: false }, {
    onClose: actions.closeNoteModal,
  });
  const deleteModalWidget = createConfirmDialog(deleteModalHost, { isOpen: false }, {
    onClose: actions.closeDeleteModal,
    onConfirm: actions.confirmDelete,
  });
  const practiceModalWidget = createModal(practiceModalHost, { isOpen: false }, {
    onClose: actions.closePractice,
  });

  let chaptersPopulated = false;
  let lastNoteSessionKey = -1;
  let lastNoteOpen = false;
  let noteTitleErrorEl = null;
  let noteContentErrorEl = null;
  let noteTitleInputEl = null;
  let noteContentInputEl = null;
  let lastDeleteKey = '';
  let lastPracticeKey = '';

  clearAndMount(
    rootEl,
    h('div', { className: 'nh-page' }, [
      h('div', { className: 'nh-header' }, [
        h('div', {}, [
          h('span', { className: 'eyebrow' }, 'Knowledge Vault // Privacy Protected'),
          h('h1', { className: 'display-font nh-title' }, 'Sổ tay & Câu hỏi sai'),
        ]),
        addBtn,
      ]),
      h('div', { className: 'nh-toolbar' }, [
        tabsHost,
        h('div', { className: 'nh-filters' }, [
          searchWrap,
          visibilitySelect,
          chapterSelect,
          wrongStatusSelect,
        ]),
      ]),
      contentSlot,
      noteModalHost,
      deleteModalHost,
      practiceModalHost,
    ]),
  );

  function copyShareLink(noteId) {
    const url = new URL(resolveRouteUrl('shared-note', { noteId }), window.location.href).href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => actions.notifyCopied())
        .catch(() => actions.notifyCopyFailed());
    } else {
      actions.notifyCopyFailed();
    }
  }

  function syncNoteModal(modal, chapters) {
    if (!modal.isOpen) {
      if (lastNoteOpen) {
        noteModalWidget.update({ isOpen: false });
        lastNoteOpen = false;
      }
      return;
    }

    if (lastNoteSessionKey !== modal.sessionKey || !lastNoteOpen) {
      lastNoteSessionKey = modal.sessionKey;
      lastNoteOpen = true;
      const init = modal.initial || {};
      const chSelect =
        modal.mode === 'create' && init.scope === 'chapter'
          ? h('label', { className: 'nw-field' }, [
              h('span', { className: 'nw-label' }, 'Chương'),
              h(
                'select',
                { className: 'nw-select', name: 'chapterId' },
                chapters.map((ch) =>
                  h(
                    'option',
                    { value: ch.id, selected: ch.id === init.chapterId },
                    `Chương ${ch.order}: ${ch.title}`,
                  ),
                ),
              ),
            ])
          : null;

      noteTitleInputEl = h('input', {
        type: 'text',
        className: 'nw-input',
        name: 'title',
        value: init.title || '',
        required: true,
      });
      noteTitleErrorEl = h('span', { className: 'nw-field-error', hidden: true });

      noteContentInputEl = h('textarea', {
        className: 'nw-textarea',
        name: 'content',
        rows: 5,
        required: true,
      }, init.content || '');
      noteContentErrorEl = h('span', { className: 'nw-field-error', hidden: true });

      const tagsInput = h('input', {
        type: 'text',
        className: 'nw-input',
        name: 'tags',
        value: init.tags || '',
      });

      const formEl = h(
        'form',
        {
          className: 'nh-modal-form',
          novalidate: true,
          onSubmit: (e) => {
            e.preventDefault();
            const fd = new FormData(formEl);
            actions.saveNote({
              title: fd.get('title'),
              content: fd.get('content'),
              chapterId: fd.get('chapterId') || init.chapterId,
              tags: fd.get('tags'),
            });
          },
        },
        [
          chSelect,
          h('label', { className: 'nw-field' }, [
            h('span', { className: 'nw-label' }, 'Tiêu đề'),
            noteTitleInputEl,
            noteTitleErrorEl,
          ]),
          h('label', { className: 'nw-field' }, [
            h('span', { className: 'nw-label' }, 'Nội dung'),
            noteContentInputEl,
            noteContentErrorEl,
          ]),
          h('label', { className: 'nw-field' }, [
            h('span', { className: 'nw-label' }, 'Tags (phân cách bằng dấu phẩy)'),
            tagsInput,
          ]),
          h('div', { className: 'nh-modal-footer' }, [
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-ghost nw-btn-sm',
                onClick: actions.closeNoteModal,
              },
              'Hủy',
            ),
            h('button', { type: 'submit', className: 'nw-btn nw-btn-primary nw-btn-sm' }, 'Lưu'),
          ]),
        ],
      );

      noteModalWidget.update({
        isOpen: true,
        title: modal.mode === 'edit' ? 'Sửa ghi chú' : 'Ghi chú mới',
        content: formEl,
        size: 'md',
      });
    }

    // Update validation inline without re-mounting modal or stealing focus.
    if (noteTitleInputEl && noteTitleErrorEl) {
      const msg = modal.errors?.title || '';
      noteTitleInputEl.classList.toggle('is-invalid', Boolean(msg));
      noteTitleErrorEl.hidden = !msg;
      noteTitleErrorEl.textContent = msg;
    }
    if (noteContentInputEl && noteContentErrorEl) {
      const msg = modal.errors?.content || '';
      noteContentInputEl.classList.toggle('is-invalid', Boolean(msg));
      noteContentErrorEl.hidden = !msg;
      noteContentErrorEl.textContent = msg;
    }
  }

  function syncDeleteModal(modal) {
    const key = `${modal.isOpen}:${modal.sessionKey}`;
    if (key === lastDeleteKey) return;
    lastDeleteKey = key;
    if (!modal.isOpen) {
      deleteModalWidget.update({ isOpen: false });
      return;
    }
    deleteModalWidget.update({
      isOpen: true,
      title: 'Xóa ghi chú?',
      message: `Bạn có chắc chắn muốn xóa ghi chú "${modal.title}"?`,
      confirmLabel: 'Xóa',
      cancelLabel: 'Hủy',
    });
  }

  function syncPracticeModal(modal) {
    const key = `${modal.isOpen}:${modal.sessionKey}`;
    if (key === lastPracticeKey) return;
    lastPracticeKey = key;
    if (!modal.isOpen || !modal.question) {
      practiceModalWidget.update({ isOpen: false });
      return;
    }
    const q = modal.question;
    practiceModalWidget.update({
      isOpen: true,
      title: 'Khắc phục câu sai',
      size: 'lg',
      content: h('div', { className: 'nh-practice-body' }, [
        h('div', { className: 'nh-wrong-prompt' }, q.prompt),
        h(
          'div',
          { className: 'nh-practice-options' },
          q.options.map((opt, idx) => {
            let stateClass = '';
            if (modal.checked && idx === q.correctIndex) stateClass = 'nh-practice-opt-correct';
            else if (modal.checked && modal.choice === idx) stateClass = 'nh-practice-opt-wrong';
            else if (modal.choice === idx) stateClass = 'nh-practice-opt-selected';
            return h(
              'button',
              {
                type: 'button',
                className: `nh-practice-opt ${stateClass}`.trim(),
                disabled: modal.checked,
                onClick: () => actions.pickPracticeChoice(idx),
              },
              opt,
            );
          }),
        ),
        modal.checked
          ? h('div', { className: 'nh-wrong-explain' }, [
              h('strong', {}, 'Giải thích: '),
              q.explanation,
            ])
          : null,
        h('div', { className: 'nh-modal-footer' }, [
          h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-ghost nw-btn-sm',
              onClick: actions.closePractice,
            },
            'Đóng',
          ),
          modal.checked
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-primary nw-btn-sm',
                  onClick: actions.closePractice,
                },
                'Hoàn tất',
              )
            : h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-primary nw-btn-sm',
                  disabled: modal.choice === null,
                  onClick: actions.checkPractice,
                },
                'Kiểm tra',
              ),
        ]),
      ]),
    });
  }

  function update(vm) {
    if (!chaptersPopulated) {
      clearAndMount(chapterSelect, [
        h('option', { value: 'all' }, 'Tất cả chương'),
        ...vm.chapters.map((ch) =>
          h('option', { value: ch.id }, `Chương ${ch.order}: ${ch.title}`),
        ),
      ]);
      chaptersPopulated = true;
    }

    tabsWidget.update({ items: vm.tabs, activeId: vm.activeTab });

    addBtn.hidden = vm.activeTab === 'wrong';
    addBtn.replaceChildren(
      createIcon('Plus', { size: 16, className: 'nh-icon-md' }),
      vm.activeTab === 'global' ? 'Thêm Global Note' : 'Thêm Chapter Note',
    );

    searchWrap.hidden = vm.activeTab === 'wrong';
    visibilitySelect.hidden = vm.activeTab === 'wrong';
    chapterSelect.hidden = vm.activeTab === 'global';
    wrongStatusSelect.hidden = vm.activeTab !== 'wrong';

    if (document.activeElement !== searchInput) searchInput.value = vm.searchQuery;
    if (document.activeElement !== visibilitySelect) visibilitySelect.value = vm.visibilityFilter;
    if (document.activeElement !== chapterSelect) chapterSelect.value = vm.chapterFilter;
    if (document.activeElement !== wrongStatusSelect) wrongStatusSelect.value = vm.wrongStatusFilter;

    if (vm.activeTab === 'wrong') {
      if (vm.wrongList.length === 0) {
        clearAndMount(
          contentSlot,
          renderFeedbackState({
            status: 'completed',
            title: 'Không có câu sai ở bộ lọc này',
            message: 'Các câu trả lời sai trong Boss Battle sẽ được lưu tại đây kèm lời giải thích.',
          }),
        );
      } else {
        clearAndMount(
          contentSlot,
          h(
            'div',
            { className: 'nh-wrong-list' },
            vm.wrongList.map((wa) =>
              h(
                'div',
                {
                  className: 'nw-panel',
                  style: { 'border-color': wa.status === 'resolved' ? 'var(--green)' : 'var(--red)' },
                },
                [
                  h('div', { className: 'nw-panel-content nh-wrong-content' }, [
                    h('div', { className: 'nh-wrong-top' }, [
                      h('div', { className: 'nh-wrong-badges' }, [
                        wa.chapterOrder != null
                          ? h('span', { className: 'nw-badge nw-badge-yellow' }, `Chương ${wa.chapterOrder}`)
                          : null,
                        h(
                          'span',
                          { className: `nw-badge nw-badge-${wa.status === 'resolved' ? 'green' : 'red'}` },
                          [
                            createIcon(wa.status === 'resolved' ? 'CheckCircle2' : 'AlertCircle', {
                              size: 12,
                              className: 'nh-icon-xs',
                            }),
                            wa.status === 'resolved' ? 'Đã khắc phục' : 'Cần ôn lại',
                          ],
                        ),
                      ]),
                      h('span', { className: 'mono nh-wrong-time' }, wa.lastAttemptAt),
                    ]),
                    h('div', { className: 'nh-wrong-prompt' }, wa.prompt),
                    h('div', { className: 'nh-wrong-compare' }, [
                      h('div', { className: 'nh-wrong-chosen' }, [
                        h('strong', {}, 'Bạn chọn sai: '),
                        wa.chosenText,
                      ]),
                      h('div', { className: 'nh-wrong-correct' }, [
                        h('strong', {}, 'Đáp án đúng: '),
                        wa.correctText,
                      ]),
                    ]),
                    h('div', { className: 'nh-wrong-explain' }, [
                      h('strong', { className: 'nh-explain-label' }, 'Giải thích: '),
                      wa.explanation,
                    ]),
                    h('div', { className: 'nh-wrong-actions' }, [
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'nw-btn nw-btn-secondary nw-btn-sm',
                          onClick: () => actions.openPractice(wa.id),
                        },
                        [createIcon('RotateCcw', { size: 14, className: 'nh-icon-sm' }), 'Luyện tập khắc phục'],
                      ),
                    ]),
                  ]),
                ],
              ),
            ),
          ),
        );
      }
    } else if (vm.notesList.length === 0) {
      clearAndMount(
        contentSlot,
        renderFeedbackState({
          status: 'empty',
          title: 'Chưa có ghi chú phù hợp',
          message: 'Ghi chú mặc định ở chế độ Riêng tư.',
          actionLabel: 'Tạo ghi chú',
          onAction: actions.openCreateNote,
        }),
      );
    } else {
      clearAndMount(
        contentSlot,
        h(
          'div',
          { className: 'nh-notes-grid' },
          vm.notesList.map((note) =>
            h('article', { className: 'nw-panel nh-note-panel' }, [
              h('div', { className: 'nw-panel-content nh-note-content' }, [
                h('div', { className: 'nh-note-top' }, [
                  h('div', { className: 'nh-note-badges' }, [
                    h(
                      'span',
                      { className: `nw-badge nw-badge-${note.visibility === 'public' ? 'green' : 'muted'}` },
                      [
                        createIcon(note.visibility === 'public' ? 'Globe' : 'Lock', {
                          size: 12,
                          className: 'nh-icon-xs',
                        }),
                        note.visibility === 'public' ? 'Công khai' : 'Riêng tư',
                      ],
                    ),
                    note.chapterOrder != null
                      ? h('span', { className: 'nw-badge nw-badge-yellow' }, `Ch.${note.chapterOrder}`)
                      : null,
                  ]),
                  h('span', { className: 'mono nh-note-date' }, note.updatedAt),
                ]),
                h('h3', { className: 'nh-note-title' }, note.title),
                h('p', { className: 'nh-note-body' }, note.content),
                h('div', { className: 'nh-note-footer' }, [
                  h('div', { className: 'nh-note-actions-left' }, [
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'nw-btn nw-btn-secondary nw-btn-sm',
                        onClick: () => actions.openEditNote(note.id),
                      },
                      'Sửa',
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'nw-btn nw-btn-outline nw-btn-sm',
                        onClick: () => actions.toggleVisibility(note.id),
                      },
                      note.visibility === 'private' ? 'Công khai' : 'Riêng tư',
                    ),
                  ]),
                  h('div', { className: 'nh-note-actions-right' }, [
                    note.visibility === 'public'
                      ? h(
                          'button',
                          {
                            type: 'button',
                            className: 'nw-btn nw-btn-ghost nw-btn-sm',
                            onClick: () => copyShareLink(note.id),
                          },
                          [createIcon('Copy', { size: 14, className: 'nh-icon-sm' }), 'Copy link'],
                        )
                      : null,
                    note.visibility === 'public'
                      ? h(
                          'button',
                          {
                            type: 'button',
                            className: 'nw-btn nw-btn-ghost nw-btn-sm',
                            onClick: () => actions.openSharedNote(note.id),
                          },
                          [createIcon('ExternalLink', { size: 14, className: 'nh-icon-sm' }), 'Xem'],
                        )
                      : null,
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'nw-btn nw-btn-ghost nw-btn-sm',
                        'aria-label': `Xóa ${note.title}`,
                        onClick: () => actions.requestDelete(note.id),
                      },
                      createIcon('Trash2', { size: 14, className: 'nh-icon-sm nh-icon-red' }),
                    ),
                  ]),
                ]),
              ]),
            ]),
          ),
        ),
      );
    }

    syncNoteModal(vm.noteModal, vm.chapters);
    syncDeleteModal(vm.deleteModal);
    syncPracticeModal(vm.practiceModal);
  }

  return {
    update,
    destroy() {
      tabsWidget.destroy();
      noteModalWidget.destroy();
      deleteModalWidget.destroy();
      practiceModalWidget.destroy();
      rootEl.replaceChildren();
    },
  };
}
