import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';

export function mountCourseDiscoveryUI(rootEl, actions) {
  const searchInput = h('input', {
    type: 'search',
    className: 'nw-input discovery-search-input',
    placeholder: 'Tìm tên khóa học, mã môn (CN-101, OSI, Security)...',
    'aria-label': 'Tìm kiếm khóa học',
    onInput: (e) => actions.setKeyword(e.target.value),
  });

  const levelSelect = h(
    'select',
    {
      className: 'nw-select',
      'aria-label': 'Lọc theo cấp độ',
      onChange: (e) => actions.setLevel(e.target.value),
    },
    [
      h('option', { value: 'all' }, 'Mọi cấp độ'),
      h('option', { value: 'Cơ bản' }, 'Cơ bản'),
      h('option', { value: 'Trung cấp' }, 'Trung cấp'),
      h('option', { value: 'Nâng cao' }, 'Nâng cao'),
    ],
  );

  const listSlot = h('div');

  clearAndMount(
    rootEl,
    h('div', { className: 'discovery-page' }, [
      h('div', {}, [
        h('span', { className: 'eyebrow' }, 'Public Catalog'),
        h('h1', { className: 'display-font discovery-title' }, 'Khám phá khóa học'),
      ]),
      h('div', { className: 'nw-panel' }, [
        h('div', { className: 'nw-panel-content discovery-filters' }, [
          h('div', { className: 'discovery-search-wrap' }, [
            searchInput,
            createIcon('Search', { size: 16, className: 'discovery-search-icon' }),
          ]),
          h('div', {}, levelSelect),
        ]),
      ]),
      listSlot,
    ]),
  );

  function update(vm) {
    if (document.activeElement !== searchInput) {
      searchInput.value = vm.keyword;
    }
    if (document.activeElement !== levelSelect) {
      levelSelect.value = vm.level;
    }

    if (vm.isEmpty) {
      clearAndMount(
        listSlot,
        renderFeedbackState({
          status: 'empty',
          title: 'Không tìm thấy khóa học',
          message: 'Thử từ khóa khác hoặc xóa bộ lọc.',
          actionLabel: 'Xóa bộ lọc',
          onAction: actions.resetFilters,
        }),
      );
      return;
    }

    clearAndMount(
      listSlot,
      h(
        'div',
        { className: 'discovery-grid' },
        vm.courses.map((course) =>
          h('article', { className: 'nw-panel discovery-card' }, [
            h('div', { className: 'nw-panel-content discovery-card-body' }, [
              h('div', { className: 'discovery-card-top' }, [
                h('span', { className: 'nw-badge nw-badge-yellow' }, course.code),
                h('span', { className: `nw-badge nw-badge-${course.levelTone}` }, course.level),
              ]),
              h('h2', { className: 'display-font discovery-card-title' }, course.title),
              h('p', { className: 'discovery-card-sub' }, course.subtitle),
              h('div', { className: 'discovery-card-meta' }, [
                h('span', { className: 'discovery-meta-item' }, [
                  createIcon('Layers', { size: 14, className: 'discovery-icon-chapters' }),
                  ` ${course.chaptersCount} ch · ${course.lessonsCount} bài`,
                ]),
                h('span', { className: 'discovery-meta-item' }, [
                  createIcon('Users', { size: 14, className: 'discovery-icon-users' }),
                  ` ${course.enrolledCount} SV`,
                ]),
              ]),
              h(
                'div',
                { className: 'discovery-lecturers' },
                `GV: ${course.lecturerNames.join(', ') || 'Đang cập nhật'}`,
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-primary nw-btn-sm discovery-card-btn',
                  onClick: () => actions.viewCourse(course.id),
                },
                'Xem chi tiết',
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
