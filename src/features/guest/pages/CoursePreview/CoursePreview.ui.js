import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';

function resolveAsset(path) {
  if (!path) return '';
  if (/^(https?:|data:|\/)/.test(path)) return path;
  const root = document.documentElement.dataset.root || '.';
  return root.replace(/\/$/, '') + '/' + path.replace(/^\.?\//, '');
}

export function mountCoursePreviewUI(rootEl, actions) {
  function update(vm) {
    const backBtn = h(
      'button',
      {
        type: 'button',
        className: 'nw-btn nw-btn-ghost nw-btn-sm',
        onClick: actions.backToDiscovery,
      },
      [createIcon('ArrowLeft', { size: 15 }), 'Quay lại danh mục'],
    );

    if (vm.notFound) {
      clearAndMount(
        rootEl,
        h('div', { className: 'preview-page' }, [
          backBtn,
          renderFeedbackState({
            status: 'error',
            title: 'Không tìm thấy khóa học',
            message: vm.requestedId
              ? `Mã khóa học "${vm.requestedId}" không tồn tại hoặc đã bị gỡ.`
              : 'Hiện chưa có khóa học nào để hiển thị.',
            actionLabel: 'Quay lại danh mục khóa học',
            onAction: actions.backToDiscovery,
          }),
        ]),
      );
      return;
    }

    const { course } = vm;
    const heroPanel = h('div', { className: 'nw-panel', style: { 'border-color': 'var(--yellow)' } }, [
      h('div', { className: 'nw-panel-content preview-hero' }, [
        h('div', { className: 'preview-hero-info' }, [
          h('span', { className: 'eyebrow' }, `${course.code} · ${course.category}`),
          h('h1', { className: 'display-font preview-title' }, course.title),
          h('p', { className: 'preview-subtitle' }, course.subtitle),
          h('div', { className: 'preview-badges' }, [
            h('span', { className: 'nw-badge nw-badge-green' }, course.level),
            ...course.lecturers.map((l) =>
              h('span', { className: 'nw-badge nw-badge-muted' }, l.name),
            ),
          ]),
        ]),
        vm.isStudent
          ? h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-primary nw-btn-lg',
                onClick: actions.startLearning,
              },
              [createIcon('Play', { size: 16 }), 'Vào học ngay'],
            )
          : h('div', { className: 'cluster' }, [
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-primary nw-btn-lg',
                  onClick: actions.startLearning,
                },
                [createIcon('LogIn', { size: 16 }), 'Đăng nhập để học'],
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-secondary nw-btn-md',
                  onClick: actions.tryAsStudent,
                },
                [createIcon('Play', { size: 15 }), 'Học thử (Sinh viên)'],
              ),
            ]),
      ]),
    ]);

    const chaptersList = h(
      'div',
      { className: 'preview-chapters' },
      course.chapters.map((ch) =>
        h('div', { className: 'nw-panel' }, [
          h(
            'button',
            {
              type: 'button',
              className: 'preview-chapter-btn',
              'aria-expanded': String(ch.expanded),
              onClick: () => actions.toggleChapter(ch.id),
            },
            [
              h('div', {}, [
                h('div', { className: 'mono preview-chapter-order' }, `CHƯƠNG ${ch.order}`),
                h('div', { className: 'display-font preview-chapter-title' }, ch.title),
                h('div', { className: 'preview-chapter-summary' }, ch.summary),
              ]),
              createIcon(ch.expanded ? 'ChevronUp' : 'ChevronDown', {
                size: 18,
                className: 'preview-chevron',
              }),
            ],
          ),
          ch.expanded
            ? h('div', { className: 'preview-chapter-body' }, [
                ...ch.lessons.map((l) =>
                  h('div', { className: 'preview-lesson-row' }, [
                    h('span', { className: 'preview-lesson-title' }, [
                      createIcon('BookOpen', { size: 14, className: 'preview-icon-lesson' }),
                      ` ${l.code} ${l.title}`,
                    ]),
                    h('span', { className: 'mono preview-lesson-duration' }, `${l.durationMinutes}m`),
                  ]),
                ),
                ch.boss
                  ? h('div', { className: 'preview-boss-row' }, [
                      h('img', {
                        src: resolveAsset(ch.boss.avatar),
                        alt: ch.boss.name,
                        className: 'preview-boss-avatar',
                      }),
                      h('div', {}, [
                        h('div', { className: 'preview-boss-name' }, [
                          createIcon('Swords', { size: 13, className: 'preview-icon-xs' }),
                          ` Boss: ${ch.boss.name}`,
                        ]),
                        h('div', { className: 'preview-boss-trait' }, ch.boss.trait),
                      ]),
                    ])
                  : null,
              ])
            : null,
        ]),
      ),
    );

    clearAndMount(rootEl, h('div', { className: 'preview-page' }, [backBtn, heroPanel, chaptersList]));
  }

  return {
    update,
    destroy: () => rootEl.replaceChildren(),
  };
}
