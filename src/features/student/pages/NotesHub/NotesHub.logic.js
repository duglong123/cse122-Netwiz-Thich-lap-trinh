export function createNotesHubLogic({ store, navigateTo }) {
  let activeTab = 'chapter';
  let visibilityFilter = 'all';
  let chapterFilter = 'all';
  let searchQuery = '';
  let wrongStatusFilter = 'all';

  let sessionSeq = 0;
  let noteModal = { isOpen: false, sessionKey: 0, mode: 'create', noteId: null, initial: null, errors: {} };
  let deleteModal = { isOpen: false, sessionKey: 0, noteId: null, title: '' };
  let practiceModal = { isOpen: false, sessionKey: 0, wrongAnswerId: null, choice: null, checked: false };
  const listeners = new Set();

  function getViewModel() {
    const { state } = store;
    const mainCourse = state.courses[0];
    const chapters = (mainCourse?.chapters || []).map((ch) => ({
      id: ch.id,
      order: ch.order,
      title: ch.title,
    }));
    const chapterById = new Map(chapters.map((c) => [c.id, c]));
    const qLower = searchQuery.trim().toLowerCase();

    const filterNote = (n, scope) => {
      if (n.scope !== scope) return false;
      if (visibilityFilter !== 'all' && n.visibility !== visibilityFilter) return false;
      if (scope === 'chapter' && chapterFilter !== 'all' && n.chapterId !== chapterFilter) return false;
      if (
        qLower &&
        !String(n.title || '').toLowerCase().includes(qLower) &&
        !String(n.content || '').toLowerCase().includes(qLower)
      ) {
        return false;
      }
      return true;
    };

    const decorateNote = (n) => {
      const ch = n.chapterId ? chapterById.get(n.chapterId) : null;
      return {
        ...n,
        chapterOrder: ch?.order ?? null,
      };
    };

    const allChapterNotes = (state.notes || []).filter((n) => n.scope === 'chapter');
    const allGlobalNotes = (state.notes || []).filter((n) => n.scope === 'global');
    const allNeedsReview = (state.wrongAnswers || []).filter((w) => w.status === 'needs_review');

    const notesList =
      activeTab === 'chapter'
        ? allChapterNotes.filter((n) => filterNote(n, 'chapter')).map(decorateNote)
        : activeTab === 'global'
          ? allGlobalNotes.filter((n) => filterNote(n, 'global')).map(decorateNote)
          : [];

    const wrongList = (state.wrongAnswers || [])
      .filter(
        (w) =>
          (chapterFilter === 'all' || w.chapterId === chapterFilter) &&
          (wrongStatusFilter === 'all' || w.status === wrongStatusFilter),
      )
      .map((wa) => {
        const q = (state.questions || []).find((item) => item.id === wa.questionId);
        const ch = chapterById.get(wa.chapterId);
        return q
          ? {
              id: wa.id,
              status: wa.status,
              lastAttemptAt: wa.lastAttemptAt,
              chapterOrder: ch?.order ?? null,
              prompt: q.prompt,
              chosenText: q.options[wa.selectedIndex] ?? '',
              correctText: q.options[q.correctIndex] ?? '',
              explanation: q.explanation,
            }
          : null;
      })
      .filter(Boolean);

    const practiceWa = practiceModal.wrongAnswerId
      ? (state.wrongAnswers || []).find((w) => w.id === practiceModal.wrongAnswerId)
      : null;
    const practiceQ = practiceWa
      ? (state.questions || []).find((q) => q.id === practiceWa.questionId)
      : null;

    return {
      activeTab,
      visibilityFilter,
      chapterFilter,
      searchQuery,
      wrongStatusFilter,
      chapters,
      tabs: [
        { id: 'chapter', label: `Chapter Notes (${allChapterNotes.length})` },
        { id: 'global', label: `Global Notes (${allGlobalNotes.length})` },
        { id: 'wrong', label: `Wrong Answers (${allNeedsReview.length})` },
      ],
      notesList,
      wrongList,
      noteModal,
      deleteModal,
      practiceModal: {
        ...practiceModal,
        question: practiceQ
          ? {
              id: practiceQ.id,
              prompt: practiceQ.prompt,
              options: practiceQ.options,
              correctIndex: practiceQ.correctIndex,
              explanation: practiceQ.explanation,
            }
          : null,
      },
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
      setTab(tabId) {
        activeTab = ['chapter', 'global', 'wrong'].includes(tabId) ? tabId : 'chapter';
        notify();
      },
      setVisibilityFilter(val) {
        visibilityFilter = ['all', 'private', 'public'].includes(val) ? val : 'all';
        notify();
      },
      setChapterFilter(val) {
        chapterFilter = String(val ?? 'all');
        notify();
      },
      setSearchQuery(val) {
        searchQuery = String(val ?? '');
        notify();
      },
      setWrongStatusFilter(val) {
        wrongStatusFilter = ['all', 'needs_review', 'resolved'].includes(val) ? val : 'all';
        notify();
      },
      openCreateNote() {
        sessionSeq += 1;
        noteModal = {
          isOpen: true,
          sessionKey: sessionSeq,
          mode: 'create',
          noteId: null,
          initial: {
            title: '',
            content: '',
            chapterId: store.state.activeChapterId || store.state.courses[0]?.chapters?.[0]?.id || 'ch-1',
            tags: activeTab === 'global' ? 'Global' : 'Chương học',
            scope: activeTab === 'global' ? 'global' : 'chapter',
          },
          errors: {},
        };
        notify();
      },
      openEditNote(noteId) {
        const note = (store.state.notes || []).find((n) => n.id === noteId);
        if (!note) return;
        sessionSeq += 1;
        noteModal = {
          isOpen: true,
          sessionKey: sessionSeq,
          mode: 'edit',
          noteId: note.id,
          initial: {
            title: note.title,
            content: note.content,
            chapterId: note.chapterId || 'ch-1',
            tags: (note.tags || []).join(', '),
            scope: note.scope,
          },
          errors: {},
        };
        notify();
      },
      closeNoteModal() {
        noteModal = { ...noteModal, isOpen: false, errors: {} };
        notify();
      },
      saveNote(draft = {}) {
        const title = String(draft.title ?? '').trim();
        const content = String(draft.content ?? '').trim();
        const errors = {};
        if (!title) errors.title = 'Vui lòng nhập tiêu đề ghi chú.';
        if (!content) errors.content = 'Vui lòng nhập nội dung ghi chú.';
        if (Object.keys(errors).length > 0) {
          noteModal = { ...noteModal, errors };
          notify();
          return false;
        }
        const tags = String(draft.tags ?? '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
        const mainCourse = store.state.courses[0];

        if (noteModal.mode === 'edit' && noteModal.noteId) {
          store.updateNote(noteModal.noteId, { title, content, tags });
          store.addToast({ type: 'success', title: 'Đã cập nhật ghi chú' });
        } else {
          const isGlobal = noteModal.initial?.scope === 'global';
          store.createNote({
            scope: isGlobal ? 'global' : 'chapter',
            courseId: isGlobal ? undefined : mainCourse?.id,
            chapterId: isGlobal ? undefined : String(draft.chapterId || noteModal.initial?.chapterId),
            title,
            content,
            tags,
            visibility: 'private',
          });
        }
        noteModal = { ...noteModal, isOpen: false, errors: {} };
        notify();
        return true;
      },
      toggleVisibility(noteId) {
        const note = (store.state.notes || []).find((n) => n.id === noteId);
        if (!note) return;
        const next = note.visibility === 'private' ? 'public' : 'private';
        store.updateNote(note.id, { visibility: next });
        store.addToast({
          type: next === 'public' ? 'success' : 'info',
          title: next === 'public' ? 'Đã công khai ghi chú' : 'Đã đặt về Riêng tư',
        });
      },
      openSharedNote(noteId) {
        navigateTo('shared-note', { noteId });
      },
      notifyCopied() {
        store.addToast({ type: 'success', title: 'Đã sao chép liên kết chia sẻ' });
      },
      notifyCopyFailed() {
        store.addToast({ type: 'warning', title: 'Không thể sao chép tự động' });
      },
      requestDelete(noteId) {
        const note = (store.state.notes || []).find((n) => n.id === noteId);
        if (!note) return;
        sessionSeq += 1;
        deleteModal = { isOpen: true, sessionKey: sessionSeq, noteId: note.id, title: note.title };
        notify();
      },
      closeDeleteModal() {
        deleteModal = { ...deleteModal, isOpen: false };
        notify();
      },
      confirmDelete() {
        if (deleteModal.noteId) {
          store.deleteNote(deleteModal.noteId);
        }
        deleteModal = { isOpen: false, sessionKey: deleteModal.sessionKey, noteId: null, title: '' };
        notify();
      },
      openPractice(wrongAnswerId) {
        sessionSeq += 1;
        practiceModal = {
          isOpen: true,
          sessionKey: sessionSeq,
          wrongAnswerId,
          choice: null,
          checked: false,
        };
        notify();
      },
      closePractice() {
        practiceModal = { ...practiceModal, isOpen: false };
        notify();
      },
      pickPracticeChoice(idx) {
        if (practiceModal.checked) return;
        sessionSeq += 1;
        practiceModal = { ...practiceModal, sessionKey: sessionSeq, choice: idx };
        notify();
      },
      checkPractice() {
        const wa = (store.state.wrongAnswers || []).find((w) => w.id === practiceModal.wrongAnswerId);
        const q = wa ? (store.state.questions || []).find((item) => item.id === wa.questionId) : null;
        if (!wa || !q || practiceModal.choice === null) return;
        sessionSeq += 1;
        practiceModal = { ...practiceModal, sessionKey: sessionSeq, checked: true };
        if (practiceModal.choice === q.correctIndex) {
          store.resolveWrongAnswer(wa.id);
        }
        notify();
      },
    },
    destroy() {
      unsub();
      listeners.clear();
    },
  };
}
