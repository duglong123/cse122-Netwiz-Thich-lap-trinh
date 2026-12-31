import { div, empty, field, h, panel, select, table, title } from '../lecturer.ui.js';

function progress(label, value, color) {
  return div('nw-progress', [
    h('span', { className: 'nw-progress-label-row' }, label + ' · ' + value + '%'),
    div('nw-progress-track nw-progress-track-md', h('div', {
      className: 'nw-progress-fill', role: 'progressbar', 'aria-label': label, 'aria-valuenow': value,
      style: { width: value + '%', 'background-color': color || 'var(--green)' },
    })),
  ]);
}

export function mountUI(root, actions) {
  return {
    update(vm) {
      root.replaceChildren(div('lecturer-page la-page', [
        title('Thống kê học tập'),
        vm.classes.length > 0 && field('Lớp', select(vm.classes.map((cls) => ({ id: cls.id, label: cls.name })),
          vm.classId, { onChange: (event) => actions.select(event.target.value) })),
        vm.hasResults ? [
          div('lecturer-grid', [
            panel('Sinh viên', vm.studentCount),
            panel('Tỷ lệ đúng trung bình', vm.accuracy + '%'),
            panel('Điểm bài nộp trung bình', vm.meanScore == null ? 'Chưa có điểm' : vm.meanScore + '%'),
          ]),
          div('lecturer-split', [
            panel('Kiến thức cần ôn', vm.topics.length ? table(['Chủ đề', 'Lượt ghi nhận'], vm.topics)
              : empty('Chưa ghi nhận chủ đề khó.')),
            panel('Hoàn thành chương và vượt Boss', vm.chapters.map((chapter) => div('lecturer-stack', [
              h('strong', {}, chapter.title),
              progress('Hoàn thành chương', chapter.completion, chapter.color),
              progress('Vượt Boss', chapter.boss, 'var(--yellow)'),
            ]))),
          ]),
        ] : empty('Lớp chưa có dữ liệu làm bài.'),
      ]));
    },
  };
}
