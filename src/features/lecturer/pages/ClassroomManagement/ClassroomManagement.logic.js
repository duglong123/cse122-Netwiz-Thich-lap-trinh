import { createPageLogic, ownedClasses, teachingCourses, fail } from '../../lecturerData.logic.js';

export function createLogic({ store }) {
  let selectedId;
  const currentRoom = (id) => ownedClasses(store.state).find((room) => room.id === id);
  return createPageLogic(store, (state) => {
    const rooms = ownedClasses(state);
    const selected = rooms.find((room) => room.id === selectedId) ?? rooms[0];
    const students = selected?.students ?? [];
    return {
      rooms,
      selected,
      courses: teachingCourses(state).map((course) => ({ id: course.id, label: course.title })),
      average: students.length ? Math.round(students.reduce((sum, item) => sum + item.progressPercent, 0) / students.length) : 0,
    };
  }, (refresh) => ({
    select(id) {
      selectedId = id;
      refresh();
    },
    save(id, values) {
      const room = id && currentRoom(id);
      if (id && (!room || room.status === 'archived')) return fail(store, 'Lớp không còn chỉnh sửa được');
      const name = values.name.trim();
      const code = values.code.trim().toUpperCase();
      const semester = values.semester.trim();
      const courseId = room?.courseId ?? values.courseId;
      if (!name || !code || !semester || !courseId) return fail(store, 'Hãy điền đầy đủ thông tin lớp');
      if (!room && !teachingCourses(store.state).some((course) => course.id === courseId)) return false;
      if (store.state.classrooms.some((item) => item.id !== id && item.code.toUpperCase() === code)) {
        return fail(store, 'Mã lớp đã tồn tại');
      }
      const patch = { name, code, semester, courseId };
      if (id) store.updateClassroom(id, patch);
      else {
        selectedId = undefined;
        store.createClassroom(patch);
      }
      return true;
    },
    archive(id) {
      if (!currentRoom(id)) return;
      store.updateClassroom(id, { status: 'archived' });
    },
    enroll(id, values) {
      const room = currentRoom(id);
      const name = values.studentName.trim();
      const code = values.studentCode.trim();
      if (!room || room.status === 'archived' || !name || !code) return fail(store, 'Thông tin ghi danh không hợp lệ');
      if (room.students.some((student) => student.studentCode.toUpperCase() === code.toUpperCase())) {
        return fail(store, 'Mã sinh viên đã ghi danh');
      }
      return store.enrollStudentToClass(id, room.joinCode, name, code);
    },
    copied(success) {
      store.addToast({ type: success ? 'success' : 'error', title: success ? 'Đã chép mã tham gia' : 'Không chép được mã tham gia' });
    },
  }));
}
