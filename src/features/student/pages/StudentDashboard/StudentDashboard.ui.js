import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';
import { renderFeedbackState } from '../../../../components/ui/DataFeedback/DataFeedback.ui.js';

function resolveAsset(path) {
  if (!path) return '';
  if (/^(https?:|data:|\/)/.test(path)) return path;
  const root = document.documentElement.dataset.root || '.';
  return root.replace(/\/$/, '') + '/' + path.replace(/^\.?\//, '');
}

export function mountStudentDashboardUI(rootEl, actions) {
  function update(vm) {
    const { course, currentChapter, hero } = vm;

    const heroBanner = h('div', { className: 'nw-panel', style: { 'border-color': 'var(--yellow)' } }, [
      h('div', { className: 'nw-panel-content sd-hero-grid' }, [
        h('div', { className: 'sd-hero-main' }, [
          h('span', { className: 'eyebrow' }, `Học viên ${vm.studentName} // ${course.code}`),
          h('h1', { className: 'display-font sd-hero-title' }, course.title),
          currentChapter
            ? h('p', { className: 'sd-hero-subtitle' }, [
                'Đang học ',
                h('strong', { className: 'sd-hero-highlight' }, `Chương ${currentChapter.order}: ${currentChapter.title}`),
                ' — hoàn thành bài học & Network Inspector để mở khóa toàn bộ sức mạnh trước khi vào Boss Arena.',
              ])
            : null,
          h('div', { className: 'nw-progress' }, [
            h('div', { className: 'nw-progress-label-row' }, [
              h('span', {}, `Tiến độ khóa học (${vm.completedCount}/${vm.totalLessons} bài)`),
              h('span', { className: 'nw-progress-label-value' }, `${vm.progressPct}%`),
            ]),
            h('div', { className: 'nw-progress-track nw-progress-track-md' }, [
              h('div', {
                className: 'nw-progress-fill',
                style: { '--progress-pct': `${vm.progressPct}%` },
              }),
            ]),
          ]),
          h('div', { className: 'sd-hero-actions' }, [
            currentChapter
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-primary nw-btn-md',
                    onClick: () => actions.openLearning(course.id, currentChapter.id, currentChapter.firstLessonId),
                  },
                  [`Vào Chương ${currentChapter.order}`, createIcon('ArrowRight', { size: 16, className: 'sd-icon-md' })],
                )
              : null,
            currentChapter
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'nw-btn nw-btn-danger nw-btn-md',
                    onClick: () => actions.openBoss(currentChapter.id),
                  },
                  [createIcon('Swords', { size: 16, className: 'sd-icon-md' }), `Đánh Boss ${currentChapter.bossName}`],
                )
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-secondary nw-btn-md',
                onClick: actions.openNotes,
              },
              [createIcon('FileText', { size: 16, className: 'sd-icon-md' }), 'Global Notes'],
            ),
          ]),
        ]),
        h('div', { className: 'sd-status-card' }, [
          h('div', { className: 'sd-status-top' }, [
            h('img', {
              src: resolveAsset(hero.avatar),
              alt: hero.name,
              className: 'sd-hero-avatar hex-avatar',
            }),
            h('div', { className: 'sd-status-meta' }, [
              h('div', { className: 'sd-status-row' }, [
                h('span', { className: 'display-font sd-hero-name' }, hero.name),
                h('span', { className: 'nw-badge nw-badge-yellow' }, `LV.${hero.level}`),
              ]),
              h('div', { className: 'nw-progress' }, [
                h('div', { className: 'nw-progress-label-row' }, [
                  h('span', {}, 'HP'),
                  h('span', { className: 'nw-progress-label-value' }, `${hero.hp}/${hero.maxHp}`),
                ]),
                h('div', { className: 'nw-progress-track nw-progress-track-sm' }, [
                  h('div', {
                    className: 'nw-progress-fill nw-hero-hp',
                    style: { '--progress-pct': `${hero.hpPct}%` },
                  }),
                ]),
              ]),
            ]),
          ]),
          h('div', { className: 'sd-stats-grid' }, [
            h('div', { className: 'sd-stat-box' }, [
              h('div', { className: 'sd-stat-label' }, 'ATK'),
              h('div', { className: 'mono sd-stat-val-atk' }, String(hero.attack)),
            ]),
            h('div', { className: 'sd-stat-box' }, [
              h('div', { className: 'sd-stat-label' }, 'DEF'),
              h('div', { className: 'mono sd-stat-val-def' }, String(hero.defense)),
            ]),
            h('div', { className: 'sd-stat-box' }, [
              h('div', { className: 'sd-stat-label' }, 'XP'),
              h('div', { className: 'mono sd-stat-val-xp' }, String(hero.xp)),
            ]),
          ]),
        ]),
      ]),
    ]);

    const chaptersSection = h('section', { className: 'sd-section' }, [
      h('div', { className: 'sd-section-head' }, [
        h('h2', { className: 'display-font sd-section-title' }, 'Bản đồ 5 nhiệm vụ chương'),
        h('span', { className: 'sd-section-hint' }, 'Chọn bất kỳ chương nào để học, làm nhiệm vụ hoặc tái đấu Boss'),
      ]),
      h(
        'div',
        { className: 'sd-mission-grid' },
        vm.chapters.map((ch) =>
          h(
            'div',
            {
              className: 'mission-card sd-mission-card',
              style: {
                '--hero': ch.color,
                '--hero-rgb': ch.rgb,
                ...(ch.isCurrent ? { 'border-color': ch.color } : {}),
              },
            },
            [
              h(
                'span',
                {
                  className: 'display-font sd-mission-num',
                  style: { color: ch.color, opacity: '0.16' },
                },
                ch.number,
              ),
              h('div', { className: 'sd-mission-body' }, [
                h('span', { className: 'sd-mission-kicker', style: { color: ch.color } }, `Mission ${ch.number} · ${ch.progressPct}%`),
                h('h3', { className: 'display-font sd-mission-title' }, ch.title),
                h(
                  'div',
                  { className: 'sd-mission-status' },
                  ch.missionDone ? '✓ Đã xong nhiệm vụ' : '• Chưa làm nhiệm vụ',
                ),
              ]),
              h('div', { className: 'sd-mission-foot' }, [
                h('div', { className: 'sd-boss-status-row' }, [
                  h(
                    'span',
                    { className: ch.bossDone ? 'sd-boss-done' : 'sd-boss-pending' },
                    ch.bossDone ? '✓ Boss đã hạ' : `Boss: ${ch.bossName}`,
                  ),
                ]),
                h('div', { className: 'sd-mission-btns' }, [
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'sd-btn-learn',
                      onClick: () => actions.openLearning(course.id, ch.id, ch.firstLessonId),
                    },
                    'Học bài',
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'sd-btn-boss',
                      onClick: () => actions.openBoss(ch.id),
                    },
                    'Boss',
                  ),
                ]),
              ]),
            ],
          ),
        ),
      ),
    ]);

    const labsSection = h('section', { className: 'sd-section', 'aria-labelledby': 'sd-lab-heading' }, [
      h('div', { className: 'sd-section-head' }, [
        h('div', {}, [
          h('span', { className: 'eyebrow', style: { color: 'var(--blue-fg)' } }, 'Interactive Network Lab'),
          h('h2', { id: 'sd-lab-heading', className: 'display-font sd-section-title' }, 'Phòng thực hành Mạng máy tính'),
        ]),
        h('span', { className: 'sd-section-hint' }, 'Mở nhanh 4 công cụ thực hành trực quan mọi lúc'),
      ]),
      h(
        'div',
        { className: 'sd-lab-grid' },
        vm.labs.map((lab) =>
          h('div', { className: 'nw-panel sd-lab-card', style: { 'border-color': lab.accent } }, [
            h('div', { className: 'nw-panel-content sd-lab-card-body' }, [
              h('div', { className: 'sd-lab-card-top' }, [
                h('span', { className: `sd-lab-icon sd-lab-icon--${lab.tone}` }, [
                  createIcon(lab.icon, { size: 16, className: 'sd-icon-md' }),
                ]),
                h('span', { className: `nw-badge nw-badge-${lab.tone}` }, lab.badge),
              ]),
              h('div', { className: 'sd-lab-copy' }, [
                h('h3', { className: 'display-font sd-lab-title' }, lab.title),
                h('p', { className: 'sd-lab-desc' }, lab.description),
              ]),
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-secondary nw-btn-sm sd-full-width',
                  onClick: () => actions.openLab(lab.id),
                },
                [lab.cta, createIcon('ArrowRight', { size: 14, className: 'sd-icon-md' })],
              ),
            ]),
          ]),
        ),
      ),
    ]);

    const bottomGrid = h('div', { className: 'sd-bottom-grid' }, [
      h('div', { className: 'nw-panel' }, [
        h('div', { className: 'nw-panel-header sd-panel-header-row' }, [
          h('h2', { className: 'nw-panel-title sd-panel-title-row' }, [
            createIcon('Backpack', { size: 16, className: 'sd-icon-md sd-icon-yellow' }),
            ` Túi đồ (${vm.ownedItems.length})`,
          ]),
        ]),
        h(
          'div',
          { className: 'nw-panel-content sd-stack-sm' },
          vm.ownedItems.map((item) =>
            h('div', { className: 'sd-item-card' }, [
              h('div', { className: 'sd-item-top' }, [
                h('span', { className: 'sd-item-name' }, item.name),
                h(
                  'span',
                  {
                    className: `nw-badge nw-badge-${item.rarity === 'epic' ? 'yellow' : item.rarity === 'rare' ? 'blue' : 'muted'}`,
                  },
                  item.rarity,
                ),
              ]),
              h('p', { className: 'sd-item-desc' }, item.description),
            ]),
          ),
        ),
      ]),
      h('div', { className: 'nw-panel' }, [
        h('div', { className: 'nw-panel-header sd-panel-header-row' }, [
          h('h2', { className: 'nw-panel-title sd-panel-title-row' }, [
            createIcon('AlertCircle', { size: 16, className: 'sd-icon-md sd-icon-red' }),
            ` Câu sai (${vm.wrongCount})`,
          ]),
        ]),
        h('div', { className: 'nw-panel-content sd-stack-md' }, [
          vm.wrongPreview.length === 0
            ? renderFeedbackState({
                status: 'completed',
                title: 'Không có câu sai cần ôn',
                message: 'Bạn đang giữ phong độ rất tốt trong các trận Boss!',
              })
            : vm.wrongPreview.map((wa) =>
                h('div', { className: 'sd-wrong-card' }, [
                  h('div', { className: 'mono sd-wrong-obj' }, wa.objective),
                  h('div', { className: 'sd-wrong-prompt' }, wa.prompt),
                ]),
              ),
          h(
            'button',
            {
              type: 'button',
              className: 'nw-btn nw-btn-outline nw-btn-sm sd-full-width',
              onClick: actions.openNotes,
            },
            'Xem Wrong Answers & Giải thích',
          ),
        ]),
      ]),
      h('div', { className: 'nw-panel' }, [
        h('div', { className: 'nw-panel-header' }, [
          h('h2', { className: 'nw-panel-title sd-panel-title-row' }, [
            createIcon('Clock', { size: 16, className: 'sd-icon-md sd-icon-blue' }),
            ' Nhật ký chiến đấu & học tập',
          ]),
        ]),
        h(
          'div',
          { className: 'nw-panel-content sd-stack-sm' },
          vm.history.map((item) =>
            h('div', { className: 'sd-history-card' }, [
              h('div', {}, [
                h('div', { className: 'sd-history-action' }, item.action),
                h('div', { className: 'sd-history-detail' }, item.detail),
              ]),
              h('span', { className: 'mono sd-history-time' }, item.timestamp),
            ]),
          ),
        ),
      ]),
    ]);

    clearAndMount(rootEl, h('div', { className: 'sd-page' }, [heroBanner, chaptersSection, labsSection, bottomGrid]));
  }

  return {
    update,
    destroy: () => rootEl.replaceChildren(),
  };
}
