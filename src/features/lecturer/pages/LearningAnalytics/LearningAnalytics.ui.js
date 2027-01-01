import { div, empty, field, h, heading, mountPage, panel, progress, select } from '../../lecturerWidgets.ui.js';

export function mountUI(root, actions) {
  return mountPage(root, (vm) => div('la-page', [
    heading('la-header', 'Phân tích kết quả học tập'),
    vm.classes.length > 0 && field('Lớp học', select('classroom', vm.classes.map((room) => ({ id: room.id, label: room.name })), vm.room?.id, {
      onChange: (event) => actions.select(event.target.value),
    })),
    vm.hasData ? [
      div('la-stats-grid', [
        panel('Học viên', h('strong', {}, String(vm.size))),
        panel('Điểm trung bình', h('strong', {}, vm.averageScore === null ? 'Chưa có bài đã chấm' : vm.averageScore + '%')),
      ]),
      panel('Tiến độ theo chương', vm.chapters.map((chapter) => div('la-chapter-item', [
        h('h3', {}, chapter.title),
        h('p', {}, 'Hoàn thành ' + chapter.completion + '%'),
        progress(chapter.completion, 'Hoàn thành ' + chapter.title),
        h('p', {}, 'Vượt Boss ' + chapter.boss + '%'),
        progress(chapter.boss, 'Vượt Boss ' + chapter.title),
      ]))),
      panel('Chủ đề cần ôn tập', vm.topics.length ? h('table', { className: 'nw-table' }, [
        h('thead', {}, h('tr', {}, [h('th', {}, 'Chủ đề'), h('th', {}, 'Tỷ lệ sai'), h('th', {}, 'Số lần sai ghi nhận')])),
        h('tbody', {}, vm.topics.map(({ topic, rate, recordedErrors }) => h('tr', {}, [
          h('td', {}, topic),
          h('td', {}, rate === null ? 'Thiếu số lượt làm' : rate + '%'),
          h('td', {}, String(recordedErrors)),
        ]))),
      ]) : empty('Chưa ghi nhận chủ đề hay sai.')),
    ] : empty('Lớp chưa có dữ liệu làm bài.'),
  ]));
}
