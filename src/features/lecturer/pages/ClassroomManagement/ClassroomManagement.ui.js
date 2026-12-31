import { h, div, button, heading, panel, badge, progress, empty, field, input, select, form, mountPage } from '../../lecturerWidgets.ui.js';

export function mountUI(root, actions) {
  return mountPage(root, ({ rooms, courses, selected, average }, { open, close }) => {
    function edit(room) {
      open(room ? 'Sửa lớp học' : 'Tạo lớp học', form('cm-form', [
        field('Tên lớp', input('name', room?.name, { required: true })),
        field('Mã lớp', input('code', room?.code, { required: true })),
        field('Học kỳ', input('semester', room?.semester, { required: true })),
        !room && field('Khóa học', select('courseId', courses, courses[0]?.id, { required: true })),
      ], (values) => { if (actions.save(room?.id, values)) close(); }));
    }
    function enroll() {
      open('Thêm học viên', form('cm-form', [
        field('Họ tên', input('studentName', '', { required: true })),
        field('Mã sinh viên', input('studentCode', '', { required: true })),
      ], (values) => { if (actions.enroll(selected.id, values)) close(); }, 'Ghi danh'));
    }
    return div('cm-page', [
      heading('cm-header', 'Quản lý lớp học', button('Tạo lớp', () => edit(), { disabled: !courses.length })),
      rooms.length ? div('cm-classes-grid', rooms.map((room) => panel(room.name, div('cm-class-card-body', [
        h('p', {}, room.code + ' · ' + room.semester),
        room.status === 'archived' && badge('Đã lưu trữ'),
        button('Xem lớp', () => actions.select(room.id), { 'aria-pressed': room.id === selected?.id }),
      ]), 'cm-class-card'))) : empty('Chưa có lớp học.'),
      selected && panel(selected.name, [
        div('cm-join-row', [
          h('strong', { className: 'cm-join-code-strong' }, selected.joinCode),
          button('Chép mã tham gia', async () => {
            try {
              await navigator.clipboard.writeText(selected.joinCode);
              actions.copied(true);
            } catch {
              actions.copied(false);
            }
          }),
          selected.status !== 'archived' && [
            button('Sửa lớp', () => edit(selected)),
            button('Thêm học viên', enroll),
            button('Lưu trữ lớp', () => open('Lưu trữ lớp', [
              h('p', {}, selected.name),
              button('Xác nhận lưu trữ', () => { actions.archive(selected.id); close(); }),
            ])),
          ],
        ]),
        h('p', {}, 'Tiến độ trung bình · ' + average + '%'),
        progress(average, 'Tiến độ lớp'),
        selected.students.length ? h('table', { className: 'cm-table-content' }, [
          h('thead', {}, h('tr', {}, ['Học viên', 'Mã sinh viên', 'Tiến độ'].map((title) => h('th', { scope: 'col' }, title)))),
          h('tbody', {}, selected.students.map((student) => h('tr', {}, [
            h('td', {}, student.name), h('td', {}, student.studentCode), h('td', {}, student.progressPercent + '%'),
          ]))),
        ]) : empty('Chưa có học viên ghi danh.'),
      ]),
    ]);
  });
}
