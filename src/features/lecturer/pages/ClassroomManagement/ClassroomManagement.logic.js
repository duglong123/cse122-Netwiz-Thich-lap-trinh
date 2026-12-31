import { average, lecturerPage, ownClasses, ownCourses } from '../lecturer.logic.js';

export function createLogic({ store }) {
  let selectedId;
  const getViewModel = () => {
    const classes = ownClasses(store.state);
    const selected = classes.find((item) => item.id === selectedId) ?? classes[0];
    return {
      classes, selected, courses: ownCourses(store.state),
      progress: average((selected?.students ?? []).map((student) => student.progressPercent)),
    };
  };
  const owned = (id) => ownClasses(store.state).find((item) => item.id === id);
  const page = lecturerPage(store, getViewModel, {
    select(id) { selectedId = id; page.refresh(); },
    save(id, fields) {
      const name = fields.name.trim();
      const code = fields.code.trim().toUpperCase();
      const semester = fields.semester.trim();
      if (!name || !code || !semester) return 'Nhập tên lớp, mã lớp và học kỳ.';
      if (store.state.classrooms.some((item) => item.id !== id && item.code.toUpperCase() === code)) return 'Mã lớp đã tồn tại.';
      if (!ownCourses(store.state).some((course) => course.id === fields.courseId) && owned(id)?.courseId !== fields.courseId) return 'Chọn học phần phụ trách.';
      const patch = { name, code, semester, courseId: fields.courseId };
      if (id) {
        if (!owned(id)) return 'Không tìm thấy lớp phụ trách.';
        store.updateClassroom(id, patch);
      } else {
        store.createClassroom(patch);
        selectedId = store.state.classrooms.find((item) => item.code === code)?.id;
        page.refresh();
      }
    },
    setArchived(id, archived) {
      if (owned(id)) store.updateClassroom(id, { status: archived ? 'archived' : 'active' });
    },
    enroll(id, fields) {
      const cls = owned(id);
      if (!cls || cls.status === 'archived') return 'Lớp không còn nhận sinh viên.';
      const name = fields.name.trim();
      const code = fields.code.trim();
      if (!name || !code) return 'Nhập họ tên và mã sinh viên.';
      if (cls.students.some((student) => student.studentCode.toUpperCase() === code.toUpperCase())) return 'Sinh viên đã có trong lớp.';
      if (!store.enrollStudentToClass(id, fields.joinCode, name, code)) return 'Mã tham gia không khớp.';
    },
  });
  return page;
}
