import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';

export function mountTopicFeedbackUI(rootEl, actions) {
  let lastResetSeq = 0;

  const bannerSlot = h('div');

  const titleInput = h('input', {
    type: 'text',
    className: 'nw-input',
    placeholder: 'Ví dụ: Mô phỏng định tuyến tĩnh RIP giữa 2 Router',
    required: true,
    onInput: () => actions.clearFieldError('title'),
  });
  const titleError = h('span', { className: 'nw-field-error', hidden: true });

  const categorySelect = h('select', {
    className: 'nw-select',
    onChange: () => actions.clearFieldError('category'),
  });
  const prioritySelect = h('select', {
    className: 'nw-select',
    onChange: () => actions.clearFieldError('priority'),
  });

  const descInput = h('textarea', {
    className: 'nw-textarea',
    rows: 4,
    placeholder: 'Bạn muốn trực quan hóa bước nào, thiết bị nào, hoặc câu hỏi nào cần giải đáp?',
    required: true,
    onInput: () => actions.clearFieldError('description'),
  });
  const descError = h('span', { className: 'nw-field-error', hidden: true });

  const authorInput = h('input', {
    type: 'text',
    className: 'nw-input',
    placeholder: 'Để trống sẽ hiển thị là Khách học tập',
  });

  const form = h(
    'form',
    {
      className: 'gtf-form',
      novalidate: true,
      onSubmit: (e) => {
        e.preventDefault();
        actions.submitFeedback({
          title: titleInput.value,
          category: categorySelect.value,
          priority: prioritySelect.value,
          description: descInput.value,
          author: authorInput.value,
        });
      },
    },
    [
      h('label', { className: 'nw-field' }, [
        h('span', { className: 'nw-label' }, 'Tiêu đề chủ đề'),
        titleInput,
        titleError,
      ]),
      h('div', { className: 'gtf-form-row' }, [
        h('label', { className: 'nw-field' }, [
          h('span', { className: 'nw-label' }, 'Nhóm kiến thức'),
          categorySelect,
        ]),
        h('label', { className: 'nw-field' }, [
          h('span', { className: 'nw-label' }, 'Mức độ ưu tiên'),
          prioritySelect,
        ]),
      ]),
      h('label', { className: 'nw-field' }, [
        h('span', { className: 'nw-label' }, 'Mô tả chi tiết nhu cầu học'),
        descInput,
        descError,
      ]),
      h('label', { className: 'nw-field' }, [
        h('span', { className: 'nw-label' }, 'Tên hiển thị (tùy chọn)'),
        authorInput,
      ]),
      h('button', { type: 'submit', className: 'nw-btn nw-btn-primary nw-btn-md' }, [
        createIcon('Send', { size: 15 }),
        'Gửi đề xuất chủ đề',
      ]),
    ],
  );

  const searchFilterInput = h('input', {
    type: 'search',
    className: 'nw-input',
    placeholder: 'Tìm theo tên chủ đề, từ khóa, người gửi...',
    onInput: (e) => actions.setSearchQuery(e.target.value),
  });
  const categoryFilterSelect = h('select', {
    className: 'nw-select',
    onChange: (e) => actions.setCategoryFilter(e.target.value),
  });
  const statusPillsSlot = h('div', {
    className: 'gtf-status-pills',
    role: 'group',
    'aria-label': 'Lọc theo trạng thái xử lý',
  });
  const countLine = h('p', { className: 'gtf-count-line' });
  const listSlot = h('div');

  let selectsPopulated = false;

  clearAndMount(
    rootEl,
    h('section', { className: 'gtf-page', 'aria-label': 'Đề xuất chủ đề học mạng máy tính' }, [
      h('header', { className: 'gtf-header' }, [
        h('span', { className: 'eyebrow', style: { color: 'var(--blue-fg)' } }, 'Cộng đồng học tập NetWiz'),
        h('h1', { className: 'display-font gtf-title' }, 'Đề xuất chủ đề & Nhu cầu học tập'),
        h(
          'p',
          { className: 'gtf-subtitle' },
          'Gửi ý tưởng về bài mô phỏng hoặc chủ đề mạng máy tính bạn muốn NetWiz bổ sung. Bạn cũng có thể bình chọn cho các đề xuất từ cộng đồng để đội ngũ ưu tiên phát triển.',
        ),
      ]),
      h('div', { className: 'gtf-layout' }, [
        h('div', { className: 'gtf-form-col' }, [
          h('div', { className: 'nw-panel gtf-reading-panel', style: { 'border-color': 'var(--yellow)' } }, [
            h('div', { className: 'nw-panel-header' }, [
              h('h2', { className: 'nw-panel-title' }, 'Gửi đề xuất chủ đề mới'),
            ]),
            h('div', { className: 'nw-panel-content' }, [
              h(
                'p',
                { className: 'gtf-form-intro' },
                'Mô tả rõ tình huống hoặc giao thức bạn đang gặp khó khăn sẽ giúp bài mô phỏng sát với nhu cầu thực tế hơn.',
              ),
              bannerSlot,
              form,
            ]),
          ]),
        ]),
        h('div', { className: 'gtf-list-col' }, [
          h('div', { className: 'gtf-filters' }, [
            h('div', { className: 'gtf-filter-controls' }, [
              h('label', { className: 'nw-field' }, [
                h('span', { className: 'nw-label' }, 'Tìm kiếm đề xuất'),
                searchFilterInput,
              ]),
              h('label', { className: 'nw-field' }, [
                h('span', { className: 'nw-label' }, 'Lọc nhóm kiến thức'),
                categoryFilterSelect,
              ]),
            ]),
            statusPillsSlot,
            countLine,
          ]),
          listSlot,
        ]),
      ]),
    ]),
  );

  function setErrorState(inputEl, errorEl, msg) {
    inputEl.classList.toggle('is-invalid', Boolean(msg));
    errorEl.hidden = !msg;
    errorEl.textContent = msg || '';
  }

  function update(vm) {
    if (!selectsPopulated) {
      clearAndMount(
        categorySelect,
        vm.categories.map((cat) => h('option', { value: cat }, cat)),
      );
      clearAndMount(
        prioritySelect,
        vm.priorities.map((pri) => h('option', { value: pri }, pri)),
      );
      prioritySelect.value = vm.priorities[1] || vm.priorities[0];
      clearAndMount(categoryFilterSelect, [
        h('option', { value: 'Tất cả' }, 'Tất cả nhóm'),
        ...vm.categories.map((cat) => h('option', { value: cat }, cat)),
      ]);
      selectsPopulated = true;
    }

    if (vm.formResetSeq !== lastResetSeq) {
      lastResetSeq = vm.formResetSeq;
      titleInput.value = '';
      descInput.value = '';
      authorInput.value = '';
    }

    setErrorState(titleInput, titleError, vm.formErrors.title);
    setErrorState(descInput, descError, vm.formErrors.description);

    if (vm.submittedTitle) {
      clearAndMount(
        bannerSlot,
        h('div', { className: 'gtf-success-banner', role: 'status' }, [
          h('div', { className: 'gtf-success-content' }, [
            createIcon('CheckCircle2', { size: 18, className: 'gtf-success-icon' }),
            h('span', {}, [
              'Đã tiếp nhận đề xuất ',
              h('strong', {}, `"${vm.submittedTitle}"`),
              ' và thêm vào bảng cộng đồng.',
            ]),
          ]),
          h(
            'button',
            {
              type: 'button',
              className: 'gtf-success-close',
              'aria-label': 'Đóng thông báo',
              onClick: actions.dismissBanner,
            },
            createIcon('X', { size: 15 }),
          ),
        ]),
      );
    } else {
      bannerSlot.replaceChildren();
    }

    if (document.activeElement !== searchFilterInput) {
      searchFilterInput.value = vm.searchQuery;
    }
    if (document.activeElement !== categoryFilterSelect) {
      categoryFilterSelect.value = vm.categoryFilter;
    }

    clearAndMount(
      statusPillsSlot,
      vm.statusFilters.map((st) =>
        h(
          'button',
          {
            type: 'button',
            className: `gtf-pill ${vm.statusFilter === st ? 'gtf-pill--active' : ''}`,
            'aria-pressed': String(vm.statusFilter === st),
            onClick: () => actions.setStatusFilter(st),
          },
          st,
        ),
      ),
    );

    clearAndMount(countLine, [
      'Đang hiển thị ',
      h('strong', {}, String(vm.topics.length)),
      ` / ${vm.totalCount} đề xuất`,
    ]);

    if (vm.isEmpty) {
      clearAndMount(
        listSlot,
        renderFeedbackState({
          status: 'empty',
          title: 'Không tìm thấy đề xuất phù hợp',
          message: 'Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc để xem toàn bộ đề xuất từ cộng đồng.',
          actionLabel: 'Xóa bộ lọc',
          onAction: actions.clearFilters,
        }),
      );
      return;
    }

    clearAndMount(
      listSlot,
      h(
        'div',
        { className: 'gtf-cards' },
        vm.topics.map((item) =>
          h('article', { className: 'gtf-card' }, [
            h('div', { className: 'gtf-card-head' }, [
              h('div', { className: 'gtf-card-badges' }, [
                h('span', { className: 'nw-badge nw-badge-muted' }, item.category),
                h('span', { className: `nw-badge nw-badge-${item.priorityTone}` }, item.priority),
              ]),
              h('span', { className: `nw-badge nw-badge-${item.statusTone}` }, item.status),
            ]),
            h('h2', { className: 'gtf-card-title' }, item.title),
            h('p', { className: 'gtf-card-desc' }, item.description),
            h('div', { className: 'gtf-card-footer' }, [
              h('span', { className: 'gtf-card-author' }, [
                'Gửi bởi ',
                h('strong', {}, item.author),
                ` • ${item.dateLabel}`,
              ]),
              h(
                'button',
                {
                  type: 'button',
                  className: `gtf-upvote-btn ${item.isVoted ? 'gtf-upvote-btn--voted' : ''}`,
                  'aria-pressed': String(item.isVoted),
                  onClick: () => actions.toggleVote(item.id),
                },
                [createIcon('ThumbsUp', { size: 14 }), h('span', {}, `Ủng hộ (${item.votes ?? 0})`)],
              ),
            ]),
          ]),
        ),
      ),
    );
  }

  return {
    update,
    destroy: () => rootEl.replaceChildren(),
  };
}
