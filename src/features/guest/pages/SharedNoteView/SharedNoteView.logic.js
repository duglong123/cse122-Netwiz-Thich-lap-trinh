export function createSharedNoteViewLogic({ store, query = {}, navigateTo }) {
  const requestedNoteId = query.noteId ? String(query.noteId) : '';
  const listeners = new Set();

  function getViewModel() {
    const publicNotes = (store.state.notes || []).filter(
      (n) => n.visibility === 'public' || n.isShared === true,
    );

    let selectedNote = null;
    let accessDeniedOrMissing = false;

    if (requestedNoteId) {
      // Only search inside the public subset so private note metadata can never leak.
      selectedNote = publicNotes.find((n) => n.id === requestedNoteId) || null;
      accessDeniedOrMissing = !selectedNote;
    } else {
      selectedNote = publicNotes[0] || null;
    }

    return {
      isStudent: store.state.role === 'student',
      isEmpty: publicNotes.length === 0,
      accessDeniedOrMissing,
      publicNotes: publicNotes.map((n) => ({
        id: n.id,
        title: n.title,
        active: selectedNote?.id === n.id,
      })),
      selectedNote: selectedNote
        ? {
            id: selectedNote.id,
            title: selectedNote.title,
            content: selectedNote.content,
            authorName: selectedNote.authorName,
            updatedAt: selectedNote.updatedAt,
            scopeLabel: selectedNote.scope === 'global' ? 'Global Notes' : 'Chapter Notes',
          }
        : null,
    };
  }

  function notify() {
    const vm = getViewModel();
    listeners.forEach((fn) => fn(vm));
  }

  const unsub = store.subscribeEvent('change:state', notify);

  return {
    getViewModel,
    subscribe(fn) {
      listeners.add(fn);
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      goBack() {
        navigateTo(store.state.role === 'student' ? 'notes' : 'landing');
      },
      goHome() {
        navigateTo('landing');
      },
      selectPublicNote(noteId) {
        navigateTo('shared-note', { noteId });
      },
      notifyCopied() {
        store.addToast({ type: 'success', title: 'Đã sao chép link chia sẻ' });
      },
      notifyCopyFailed() {
        store.addToast({
          type: 'warning',
          title: 'Không thể tự động sao chép',
          message: 'Hãy sao chép đường dẫn từ thanh địa chỉ trình duyệt.',
        });
      },
    },
    destroy() {
      unsub();
      listeners.clear();
    },
  };
}
