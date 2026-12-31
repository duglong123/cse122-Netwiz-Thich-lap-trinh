import { badge, button, div, empty, field, form, h, input, modalHost, panel, select, table, title } from '../lecturer.ui.js';

export function mountUI(root, actions) {
  const modal = modalHost(root);
  const save = (action) => (values) => {
    const message = action(values);
    if (!message) modal.close();
    return message;
  };
  return {
    update(vm) {
      const cls = vm.selected;
      const edit = (item) => {
        const courses = vm.courses.map((course) => ({ id: course.id, label: course.title }));
        if (item && !courses.some((course) => course.id === item.courseId)) {
          courses.push({ id: item.courseId, label: item.courseId });
        }
        modal.open(item ? 'Sửa lớp học' : 'Tạo lớp học', form([
          field('Tên lớp', input('name', item?.name, { required: true })),
          field('Mã lớp', input('code', item?.code, { required: true })),
          field('Học kỳ', input('semester', item?.semester, { required: true })),
          field('Học phần', select(courses, item?.courseId ?? courses[0]?.id, { name: 'courseId', required: true })),
        ], save((values) => actions.save(item?.id, values))));
      };
      const enroll = () => modal.open('Thêm sinh viên', form([
        field('Họ tên', input('name', '', { required: true })),
        field('Mã sinh viên', input('code', '', { required: true })),
        field('Mã tham gia', input('joinCode', '', { required: true })),
      ], save((values) => actions.enroll(cls.id, values)), 'Thêm'));
      const copy = async (event) => {
        const target = event.currentTarget;
        try {
          await navigator.clipboard.writeText(cls.joinCode);
          target.textContent = 'Đã chép mã';
        } catch {
          target.textContent = 'Chép thủ công mã bên cạnh';
        }
      };
      root.replaceChildren(div('lecturer-page cm-page', [
        title('Quản lý lớp học'),
        div('lecturer-split', [
          panel('Lớp phụ trách', [
            button('Tạo lớp', () => edit(), { disabled: !vm.courses.length }),
            vm.classes.map((item) => button(item.name + (item.status === 'archived' ? ' · Lưu trữ' : ''),
              () => actions.select(item.id), { 'aria-pressed': cls?.id === item.id })),
          ]),
          cls ? panel(cls.name, [
            div('lecturer-row', [
              badge(cls.semester), badge('Tiến độ trung bình ' + vm.progress + '%', 'blue'),
              h('code', {}, cls.joinCode), button('Chép mã tham gia', copy),
            ]),
            div('lecturer-row', [
              button('Sửa lớp', () => edit(cls)),
              cls.status !== 'archived' && button('Thêm sinh viên', enroll),
              button(cls.status === 'archived' ? 'Khôi phục lớp' : 'Lưu trữ lớp',
                () => actions.setArchived(cls.id, cls.status !== 'archived')),
            ]),
            cls.students.length ? table(['Họ tên', 'Mã SV', 'Tiến độ', 'Hoạt động gần nhất'],
              cls.students.map((student) => [student.name, student.studentCode, student.progressPercent + '%', student.lastActive]))
              : empty('Lớp chưa có sinh viên.'),
          ]) : empty('Bạn chưa có lớp học.'),
        ]),
      ]));
    },
    destroy: modal.destroy,
  };
}
