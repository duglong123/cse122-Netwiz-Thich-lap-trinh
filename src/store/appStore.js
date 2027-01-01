import { createInitialDemoState } from '../data/mockData.js';
import {
  courseService,
  fetchBootstrapData,
  governanceService,
  noteService,
  userService,
} from '../services/api/index.js';
import { nowFormatted, shortTimestamp } from '../utils/date.js';

export const STORAGE_KEY = 'netwiz_superhero_demo_v3_state';
export const CALM_KEY = 'netwiz_v3_calm_mode';
export const THEME_KEY = 'netwiz_v3_theme';

function loadInitialCalm() {
  try {
    return localStorage.getItem(CALM_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  } catch {
    return 'dark';
  }
}

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.courses) || !parsed.hero) {
      return createInitialDemoState();
    }
    return parsed;
  } catch {
    return createInitialDemoState();
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Session stays in memory. */
  }
}

export class AppStore extends EventTarget {
  state = loadPersistedState();
  theme = loadInitialTheme();
  calmMode = loadInitialCalm();
  apiStatus = 'idle';
  apiError = null;
  toasts = [];

  get currentUser() {
    const { state } = this;
    return state.role === 'guest'
      ? null
      : state.role === 'student'
        ? state.demoStudent
        : state.role === 'admin'
          ? state.demoAdmin
          : state.lecturers.find((l) => l.id === state.currentUserId) || state.lecturers[0];
  }

  subscribeEvent(name, callback) {
    this.addEventListener(name, callback);
    return () => this.removeEventListener(name, callback);
  }

  emitChange(topic) {
    this.dispatchEvent(new Event('change:' + topic));
    this.dispatchEvent(new Event('change'));
  }

  updateState(updater) {
    const previous = this.state.role;
    this.state = typeof updater === 'function' ? updater(this.state) : updater;
    save(STORAGE_KEY, JSON.stringify(this.state));
    if (previous !== this.state.role) this.emitChange('role');
    this.emitChange('state');
  }

  reloadFromStorage(key = null) {
    if (!key || key === STORAGE_KEY) {
      const previous = this.state.role;
      this.state = loadPersistedState();
      if (previous !== this.state.role) this.emitChange('role');
      this.emitChange('state');
    }
    if (!key || key === THEME_KEY || key === CALM_KEY) {
      this.theme = loadInitialTheme();
      this.calmMode = loadInitialCalm();
      this.emitChange('display');
    }
  }

  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    save(THEME_KEY, this.theme);
    this.emitChange('display');
    this.addToast({ title: this.theme === 'dark' ? 'Giao diện tối' : 'Giao diện sáng' });
  }

  toggleCalmMode() {
    this.calmMode = !this.calmMode;
    save(CALM_KEY, String(this.calmMode));
    this.emitChange('display');
    this.addToast({ title: this.calmMode ? 'Đã bật Calm Mode' : 'Đã tắt Calm Mode' });
  }

  addToast(toast) {
    const id = crypto.randomUUID();
    this.toasts = [...this.toasts, { ...toast, id }];
    this.emitChange('toasts');
    setTimeout(() => this.dismissToast(id), 3600).unref?.();
  }

  dismissToast(id) {
    this.toasts = this.toasts.filter((t) => t.id !== id);
    this.emitChange('toasts');
  }

  async syncFromApi() {
    if (this.apiStatus === 'loading') return;
    const initial = this.state;
    this.apiStatus = 'loading';
    this.apiError = null;
    this.emitChange('api');
    try {
      const remote = await fetchBootstrapData();
      // Only seed a fresh session. MPA reloads must preserve local edits.
      if (initial === this.state && !globalThis.localStorage?.getItem(STORAGE_KEY)) {
        this.updateState({ ...remote, role: initial.role, currentUserId: initial.currentUserId });
      } else if (Array.isArray(remote.demoAccounts)) {
        // Preserve local course work when refreshing the account directory.
        this.updateState(prev => {
          const incoming = new Map(remote.courses.map(course => [course.id, course]));
          const courses = prev.courses.map(local => {
            const fresh = incoming.get(local.id);
            incoming.delete(local.id);
            if (!fresh?.updatedAt || !(Date.parse(fresh.updatedAt) > (Date.parse(local.updatedAt) || 0)))
              return local;
            // Only metadata editable by Admin. Local chapters and membership stay intact.
            const { title, code, subtitle, level, updatedAt } = fresh;
            return { ...local, title, code, subtitle, level, updatedAt };
          });
          const accounts = remote.demoAccounts;
          const active = accounts.find(user => user.id === prev.currentUserId);
          const managed = prev.role !== 'guest' && !prev.localRegistration;
          const revoked = managed && (!active || active.disabled || active.role !== prev.role);
          return {
            ...prev, demoAccounts: accounts,
            ...(revoked ? { role: 'guest', currentUserId: null } : {}),
            lecturers: accounts.filter(user => user.role === 'lecturer'),
            ...(managed && !revoked && prev.role === 'student' ? { demoStudent: active } : {}),
            courses: [...courses, ...incoming.values()],
          };
        });
      }
      this.apiStatus = 'connected';
    } catch (error) {
      this.apiStatus = 'offline';
      this.apiError = error.message;
    }
    this.emitChange('api');
  }

  async refreshSession() {
    const { role, currentUserId, localRegistration } = this.state;
    if (role === 'guest' || localRegistration || this.apiStatus !== 'connected') return;
    try {
      const users = await userService.getUsers();
      if (this.state.currentUserId !== currentUserId || this.state.role !== role || this.state.localRegistration) return;
      const account = users.find(user => user.id === currentUserId);
      if (!account || account.disabled || account.role !== role) this.logout();
    } catch {
      // A network failure alone is not a revocation.
    }
  }

  async persistRemote(task) {
    if (this.apiStatus !== 'connected') return;
    try {
      await task();
    } catch (error) {
      this.apiError = error.message;
      this.emitChange('api');
      this.addToast({ type: 'warning', title: 'Không thể đồng bộ thay đổi với Mock API' });
    }
  }

  setActiveSelection({ courseId, chapterId, lessonId }) {
    this.updateState((prev) => ({
      ...prev,
      activeCourseId: courseId ?? prev.activeCourseId,
      activeChapterId: chapterId ?? prev.activeChapterId,
      activeLessonId: lessonId ?? prev.activeLessonId,
    }));
  }

  loginAs(role, userId) {
    const preferred = this.state.demoAccounts?.find(user => user.role === role && !user.disabled);
    const nextUserId =
      userId ?? preferred?.id ??
      (role === 'student'
        ? this.state.demoStudent?.id
        : role === 'admin'
          ? this.state.demoAdmin?.id
          : this.state.lecturers[0]?.id);
    if (!nextUserId || (!userId && this.state.demoAccounts && !preferred)) {
      this.addToast({ type: 'warning', title: 'Không có tài khoản đang hoạt động cho vai trò này.' });
      return false;
    }

    const account = this.state.demoAccounts?.find(user => user.id === nextUserId);
    if (this.state.demoAccounts && account?.role !== role) {
      this.addToast({ type: 'warning', title: 'Tài khoản không thuộc vai trò đã chọn.' });
      return false;
    }
    if (account?.disabled) {
      this.addToast({ type: 'warning', title: 'Tài khoản đã bị vô hiệu hóa.' });
      return false;
    }
    this.updateState(prev => ({
      ...prev, role, currentUserId: nextUserId, localRegistration: false,
      ...(account && role === 'student' ? { demoStudent: account } : {}),
      ...(account && role === 'lecturer'
        ? { lecturers: prev.demoAccounts.filter(user => user.role === 'lecturer') } : {}),
    }));

    const roleLabel =
      role === 'student' ? 'Sinh viên' : role === 'lecturer' ? 'Giảng viên' : 'Quản trị viên';
    this.addToast({ type: 'success', title: `Đăng nhập thành công (${roleLabel})` });
  }

  registerDemoStudent(name, email) {
    const newStudent = {
      id: 'stu-01',
      name: name.trim() || 'Học viên Mới',
      email: email.trim() || 'new.sv@netwiz.edu.vn',
      role: 'student',
      title: 'Sinh viên K22 – Hệ thống Thông tin',
      code: `2252${Math.floor(1000 + Math.random() * 8999)}`,
    };
    this.updateState((prev) => ({
      ...prev,
      role: 'student',
      currentUserId: newStudent.id, localRegistration: true,
      demoStudent: newStudent,
    }));

    this.addToast({ type: 'success', title: `Chào mừng ${newStudent.name}!` });
  }

  logout() {
    this.updateState((prev) => ({ ...prev, role: 'guest' }));

    this.addToast({ type: 'info', title: 'Đã chuyển về chế độ Khách (Guest)' });
  }

  switchActiveLecturer(lecturerId) {
    const found = this.state.lecturers.find((l) => l.id === lecturerId);
    const account = this.state.demoAccounts?.find(user => user.id === lecturerId);
    if (!found || account?.disabled || (this.state.demoAccounts && account?.role !== "lecturer")) return false;
    this.updateState((prev) => ({ ...prev, role: 'lecturer', currentUserId: lecturerId, localRegistration: false }));
    this.addToast({ type: 'info', title: `Đang thao tác với tư cách ${found.name}` });
  }

  resetDemoData() {
    const fresh = createInitialDemoState();
    this.updateState(fresh);

    this.addToast({ type: 'info', title: 'Đã khôi phục dữ liệu Demo V3 về mặc định' });
  }

  toggleLessonComplete(lessonId) {
    this.updateState((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const completedLessonIds = exists
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId];
      const historyItem = !exists
        ? {
            id: `sh-${Date.now()}`,
            action: 'Hoàn thành bài học',
            detail: `Đã hoàn tất (${lessonId})`,
            timestamp: shortTimestamp(),
          }
        : null;
      return {
        ...prev,
        completedLessonIds,
        hero: !exists ? { ...prev.hero, xp: prev.hero.xp + 25 } : prev.hero,
        studentHistory: historyItem ? [historyItem, ...prev.studentHistory] : prev.studentHistory,
      };
    });
  }

  completeMission(missionId, rewardItemId, missionTitle) {
    this.updateState((prev) => {
      const alreadyCompleted = prev.completedMissionIds.includes(missionId);
      const hasItem = prev.hero.inventoryItemIds.includes(rewardItemId);
      return {
        ...prev,
        completedMissionIds: alreadyCompleted
          ? prev.completedMissionIds
          : [...prev.completedMissionIds, missionId],
        hero: {
          ...prev.hero,
          xp: alreadyCompleted ? prev.hero.xp : prev.hero.xp + 60,
          inventoryItemIds: hasItem
            ? prev.hero.inventoryItemIds
            : [...prev.hero.inventoryItemIds, rewardItemId],
        },
        studentHistory: [
          {
            id: `sh-${Date.now()}`,
            action: `Hoàn thành nhiệm vụ: ${missionTitle}`,
            detail: 'Nhận vật phẩm mới vào Inventory',
            timestamp: shortTimestamp(),
          },
          ...prev.studentHistory,
        ],
      };
    });
  }

  recordBossAttemptResult({ chapterId, defeated, passedIds, wrongEntries, accuracy, xpEarned }) {
    this.updateState((prev) => {
      const prevProg = prev.bossProgress[chapterId] ?? {
        chapterId,
        defeated: false,
        attempts: 0,
        passedQuestionIds: [],
        wrongQuestionIds: [],
        bestAccuracy: 0,
      };

      const wrongIdsThisRun = wrongEntries.map((w) => w.questionId);
      const questionAttempts = { ...prev.questionAttempts };
      for (const [questionId, isWrong] of [
        ...passedIds.map((id) => [id, false]),
        ...wrongIdsThisRun.map((id) => [id, true]),
      ]) {
        const studentId = prev.currentUserId;
        const courseId = prev.activeCourseId;
        const key = JSON.stringify([studentId, courseId, questionId]);
        const record = questionAttempts[key];
        questionAttempts[key] = {
          studentId, courseId, questionId, chapterId,
          attempts: (record?.attempts ?? 0) + 1,
          wrong: (record?.wrong ?? 0) + Number(isWrong),
        };
      }
      const mergedPassed = Array.from(new Set([...prevProg.passedQuestionIds, ...passedIds])).filter(
        (id) => !wrongIdsThisRun.includes(id),
      );
      const resolvedIds = new Set(passedIds);
      const remainingWrong = Array.from(
        new Set([...prevProg.wrongQuestionIds.filter((id) => !resolvedIds.has(id)), ...wrongIdsThisRun]),
      );

      const updatedWrongAnswers = [...prev.wrongAnswers];
      for (let i = 0; i < updatedWrongAnswers.length; i++) {
        const rec = updatedWrongAnswers[i];
        if ((rec.studentId ?? prev.demoStudent.id) === prev.currentUserId &&
            rec.chapterId === chapterId && resolvedIds.has(rec.questionId)) {
          updatedWrongAnswers[i] = { ...rec, status: 'resolved', lastAttemptAt: nowFormatted() };
        }
      }

      for (const entry of wrongEntries) {
        const idx = updatedWrongAnswers.findIndex((r) =>
          r.questionId === entry.questionId && (r.studentId ?? prev.demoStudent.id) === prev.currentUserId,
        );
        if (idx >= 0) {
          updatedWrongAnswers[idx] = {
            ...updatedWrongAnswers[idx],
            selectedIndex: entry.selectedIndex,
            attempts: updatedWrongAnswers[idx].attempts + 1,
            status: 'needs_review',
            lastAttemptAt: nowFormatted(),
          };
        } else {
          updatedWrongAnswers.unshift({
            id: `wa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            questionId: entry.questionId,
            studentId: prev.currentUserId,
            courseId: prev.activeCourseId,
            chapterId,
            selectedIndex: entry.selectedIndex,
            attempts: 1,
            status: 'needs_review',
            lastAttemptAt: nowFormatted(),
          });
        }
      }

      const chapterObj = prev.courses
        .find((c) => c.id === prev.activeCourseId)
        ?.chapters.find((ch) => ch.id === chapterId);
      const newXp = prev.hero.xp + xpEarned;
      const leveledUp = newXp >= prev.hero.nextLevelXp;

      return {
        ...prev,
        bossProgress: {
          ...prev.bossProgress,
          [chapterId]: {
            chapterId,
            defeated: prevProg.defeated || defeated,
            attempts: prevProg.attempts + 1,
            passedQuestionIds: mergedPassed,
            wrongQuestionIds: remainingWrong,
            bestAccuracy: Math.max(prevProg.bestAccuracy, accuracy),
          },
        },
        wrongAnswers: updatedWrongAnswers,
        questionAttempts,
        hero: {
          ...prev.hero,
          level: leveledUp ? prev.hero.level + 1 : prev.hero.level,
          xp: leveledUp ? newXp - prev.hero.nextLevelXp : newXp,
          maxHp: leveledUp ? prev.hero.maxHp + 10 : prev.hero.maxHp,
          hp: leveledUp ? prev.hero.maxHp + 10 : prev.hero.maxHp,
          attack: leveledUp ? prev.hero.attack + 4 : prev.hero.attack,
        },
        studentHistory: [
          {
            id: `sh-${Date.now()}`,
            action: defeated
              ? `Đánh bại Boss ${chapterObj?.boss.name ?? chapterId}`
              : `Thất bại trước Boss ${chapterObj?.boss.name ?? chapterId}`,
            detail: `Độ chính xác ${accuracy}% · ${passedIds.length} câu đúng, ${wrongEntries.length} câu cần ôn`,
            timestamp: shortTimestamp(),
          },
          ...prev.studentHistory,
        ],
      };
    });
  }

  resolveWrongAnswer(wrongAnswerId) {
    this.updateState((prev) => {
      const target = prev.wrongAnswers.find((w) => w.id === wrongAnswerId);
      if (!target) return prev;
      const nextWrong = prev.wrongAnswers.map((w) =>
        w.id === wrongAnswerId ? { ...w, status: 'resolved', lastAttemptAt: nowFormatted() } : w,
      );
      const chProg = prev.bossProgress[target.chapterId];
      const nextBossProgress = chProg
        ? {
            ...prev.bossProgress,
            [target.chapterId]: {
              ...chProg,
              wrongQuestionIds: chProg.wrongQuestionIds.filter((id) => id !== target.questionId),
              passedQuestionIds: Array.from(new Set([...chProg.passedQuestionIds, target.questionId])),
            },
          }
        : prev.bossProgress;
      return {
        ...prev,
        wrongAnswers: nextWrong,
        bossProgress: nextBossProgress,
        studentHistory: [
          {
            id: `sh-${Date.now()}`,
            action: 'Khắc phục câu trả lời sai',
            detail: 'Đã trả lời đúng lại câu hỏi trong Wrong Answers',
            timestamp: shortTimestamp(),
          },
          ...prev.studentHistory,
        ],
      };
    });
    this.addToast({ type: 'success', title: 'Đã khắc phục câu hỏi!' });
  }

  createNote(input) {
    const newNote = {
      ...input,
      id: `note-${Date.now()}`,
      updatedAt: nowFormatted(),
      authorId: this.state.demoStudent.id,
      authorName: this.state.demoStudent.name,
    };
    this.updateState((prev) => ({ ...prev, notes: [newNote, ...prev.notes] }));
    this.persistRemote(async () => {
      const saved = await noteService.createNote(newNote);
      if (saved?.id && saved.id !== newNote.id) {
        this.updateState((prev) => ({
          ...prev,
          notes: prev.notes.map((n) => (n.id === newNote.id ? { ...n, id: saved.id } : n)),
        }));
      }
    });
    this.addToast({
      type: 'success',
      title: 'Đã lưu ghi chú mới',
      message:
        newNote.visibility === 'private' ? 'Mặc định ở chế độ Riêng tư.' : 'Đang ở chế độ Công khai.',
    });
    return newNote;
  }

  updateNote(noteId, patch) {
    const updatedAt = nowFormatted();
    this.updateState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === noteId ? { ...n, ...patch, updatedAt } : n)),
    }));
    this.persistRemote(() => noteService.updateNote(noteId, { ...patch, updatedAt }));
  }

  deleteNote(noteId) {
    this.updateState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== noteId) }));
    this.persistRemote(() => noteService.deleteNote(noteId));
    this.addToast({ type: 'info', title: 'Đã xóa ghi chú' });
  }

  createClassroom({ name, code, courseId, semester }) {
    const joinCode = `NW-${Math.floor(1000 + Math.random() * 9000)}`;
    const newClass = {
      id: `cls-${Date.now()}`,
      name,
      code,
      courseId,
      lecturerId: this.currentUser?.id ?? this.state.lecturers[0].id,
      joinCode,
      semester,
      students: [],
    };
    this.updateState((prev) => ({ ...prev, classrooms: [newClass, ...prev.classrooms] }));
    this.persistRemote(() => userService.createClassroom(newClass));
    this.addToast({ type: 'success', title: `Đã tạo lớp ${name}`, message: `Mã tham gia: ${joinCode}` });
  }

  updateClassroom(classroomId, patch) {
    this.updateState((prev) => ({
      ...prev,
      classrooms: prev.classrooms.map((c) => (c.id === classroomId ? { ...c, ...patch } : c)),
    }));
    this.addToast({ type: 'success', title: 'Đã cập nhật thông tin lớp học' });
  }

  enrollStudentToClass(classroomId, joinCodeInput, studentName, studentCode) {
    const targetClass = this.state.classrooms.find((c) => c.id === classroomId);
    if (!targetClass) return false;
    if (joinCodeInput.trim().toUpperCase() !== targetClass.joinCode.toUpperCase()) {
      this.addToast({
        type: 'error',
        title: 'Mã tham gia không khớp',
        message: `Mã đúng là ${targetClass.joinCode}`,
      });
      return false;
    }
    const newStu = {
      id: `stu-${Date.now()}`,
      name: studentName.trim(),
      studentCode: studentCode.trim(),
      email: `${studentCode.trim().toLowerCase()}@netwiz.edu.vn`,
      progressPercent: 0,
      completedChapters: 0,
      bossesDefeated: 0,
      accuracyRate: 0,
      lastActive: 'Vừa tham gia',
      difficultTopics: [],
      learningHistory: [
        {
          id: `h-${Date.now()}`,
          action: 'Tham gia lớp học',
          detail: `Mã ${targetClass.joinCode}`,
          timestamp: shortTimestamp(),
        },
      ],
    };
    this.updateState((prev) => ({
      ...prev,
      classrooms: prev.classrooms.map((c) =>
        c.id === classroomId ? { ...c, students: [newStu, ...c.students] } : c,
      ),
    }));
    this.addToast({ type: 'success', title: `Đã thêm ${newStu.name} vào lớp` });
    return true;
  }

  createCourse(input) {
    const newCourseId = `course-${Date.now()}`;
    const chId = `ch-${Date.now()}`;
    const newCourse = {
      id: newCourseId,
      ...input,
      collaboratorIds: [this.currentUser?.id ?? this.state.lecturers[0].id],
      enrolledCount: 0,
      updatedAt: nowFormatted(),
      chapters: [
        {
          id: chId,
          order: 1,
          title: 'Chương 1: Tổng quan & Nền tảng',
          summary: 'Chương khởi đầu mới được tạo.',
          lessons: [],
          mission: {
            id: `mis-${Date.now()}`,
            chapterId: chId,
            title: 'Nhiệm vụ Khởi động',
            type: 'scenario',
            description: 'Nhiệm vụ mẫu.',
            rewardItemId: 'item-shield',
            scenarioItems: [
              {
                id: `sc-${Date.now()}`,
                prompt: 'Xác nhận khởi tạo chương:',
                options: ['Kích hoạt', 'Hủy'],
                correctOption: 'Kích hoạt',
                explanation: 'Sẵn sàng biên soạn.',
              },
            ],
          },
          boss: {
            id: `boss-${Date.now()}`,
            chapterId: chId,
            name: 'Protocol Sentinel',
            title: 'Boss Chương 1',
            avatar: 'images/boss-2.jpg',
            maxHp: 90,
            attackPower: 25,
            trait: 'Kiểm tra kiến thức nền',
            description: 'Boss mặc định khi tạo khóa học mới.',
          },
        },
      ],
    };
    this.updateState((prev) => ({
      ...prev,
      courses: [newCourse, ...prev.courses],
      activeCourseId: newCourseId,
      activeChapterId: chId,
    }));
    this.persistRemote(() => courseService.createCourse(newCourse));
    this.addToast({ type: 'success', title: `Đã tạo khóa học ${input.title}` });
  }

  addChapter(courseId, title, summary) {
    this.updateState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        const chId = `ch-${Date.now()}`;
        const order = c.chapters.length + 1;
        return {
          ...c,
          updatedAt: nowFormatted(),
          chapters: [
            ...c.chapters,
            {
              id: chId,
              order,
              title,
              summary,
              lessons: [],
              mission: {
                id: `mis-${Date.now()}`,
                chapterId: chId,
                title: `Nhiệm vụ Chương ${order}`,
                type: 'scenario',
                description: 'Thử thách giữa chương.',
                rewardItemId: 'item-stabilizer',
                scenarioItems: [
                  {
                    id: `sc-${Date.now()}`,
                    prompt: 'Xác nhận triển khai:',
                    options: ['Xác nhận', 'Tạm hoãn'],
                    correctOption: 'Xác nhận',
                    explanation: 'Sẵn sàng thêm bài học.',
                  },
                ],
              },
              boss: {
                id: `boss-${Date.now()}`,
                chapterId: chId,
                name: `Guardian Ch.${order}`,
                title: `Boss Chương ${order}`,
                avatar: 'images/boss-3.jpg',
                maxHp: 100,
                attackPower: 30,
                trait: 'Thử thách tổng hợp chương',
                description: 'Boss bảo vệ chương mới.',
              },
            },
          ],
        };
      }),
    }));
    this.addToast({ type: 'success', title: `Đã thêm chương: ${title}` });
  }

  saveLessonOrPropose({
    courseId,
    chapterId,
    lessonId,
    title,
    durationMinutes,
    summary,
    content,
    keyTakeaways,
    status,
    proposalSummary,
  }) {
    const course = this.state.courses.find((c) => c.id === courseId);
    const chapter = course?.chapters.find((ch) => ch.id === chapterId);
    const existingLesson = lessonId ? chapter?.lessons.find((l) => l.id === lessonId) : undefined;
    const isSharedPublishedEdit =
      Boolean(course && course.collaboratorIds.length > 1) &&
      Boolean(existingLesson && existingLesson.status === 'published' && status === 'published');

    const actorId = this.currentUser?.id ?? this.state.lecturers[0].id;
    const actorName = this.currentUser?.name ?? this.state.lecturers[0].name;

    if (isSharedPublishedEdit && existingLesson) {
      const proposal = {
        id: `prop-${Date.now()}`,
        courseId,
        chapterId,
        lessonId: existingLesson.id,
        lessonTitle: title,
        proposerId: actorId,
        summary: proposalSummary?.trim() || `Đề xuất cập nhật nội dung "${title}"`,
        beforeContent: existingLesson.content,
        afterContent: content,
        createdAt: nowFormatted(),
        status: 'pending',
        votes: {
          [actorId]: { decision: 'approved', comment: 'Người đề xuất đồng ý.', votedAt: nowFormatted() },
        },
      };
      this.updateState((prev) => ({ ...prev, proposals: [proposal, ...prev.proposals] }));
      this.addToast({
        type: 'info',
        title: 'Đã tạo Đề xuất đồng thuận',
        message: 'Cần 100% giảng viên đồng ý trước khi công bố.',
      });
      return { mode: 'proposed' };
    }

    this.updateState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          updatedAt: nowFormatted(),
          chapters: c.chapters.map((ch) => {
            if (ch.id !== chapterId) return ch;
            if (existingLesson) {
              return {
                ...ch,
                lessons: ch.lessons.map((l) =>
                  l.id === existingLesson.id
                    ? {
                        ...l,
                        title,
                        durationMinutes,
                        summary,
                        content,
                        keyTakeaways,
                        status,
                        version: l.version + 1,
                        versionHistory: [
                          ...l.versionHistory,
                          {
                            version: l.version + 1,
                            updatedAt: nowFormatted(),
                            updatedBy: actorName,
                            summary: status === 'draft' ? 'Lưu nháp' : 'Cập nhật bài học',
                            content,
                          },
                        ],
                      }
                    : l,
                ),
              };
            }
            const newLesson = {
              id: `les-${Date.now()}`,
              title,
              durationMinutes,
              summary,
              content,
              keyTakeaways,
              status,
              version: 1,
              versionHistory: [
                {
                  version: 1,
                  updatedAt: nowFormatted(),
                  updatedBy: actorName,
                  summary: status === 'draft' ? 'Bản nháp' : 'Công bố mới',
                  content,
                },
              ],
              moderation: { status: 'normal', warnings: [] },
            };
            return { ...ch, lessons: [...ch.lessons, newLesson] };
          }),
        };
      }),
    }));
    this.addToast({
      type: 'success',
      title: status === 'draft' ? 'Đã lưu bản nháp' : 'Đã lưu nội dung kiến thức',
    });
    return { mode: 'direct' };
  }

  reorderLesson(courseId, chapterId, lessonId, direction) {
    this.updateState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id !== courseId
          ? c
          : {
              ...c,
              chapters: c.chapters.map((ch) => {
                if (ch.id !== chapterId) return ch;
                const idx = ch.lessons.findIndex((l) => l.id === lessonId);
                const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
                if (idx < 0 || targetIdx < 0 || targetIdx >= ch.lessons.length) return ch;
                const next = [...ch.lessons];
                const [moved] = next.splice(idx, 1);
                next.splice(targetIdx, 0, moved);
                return { ...ch, lessons: next };
              }),
            },
      ),
    }));
  }

  moveLessonToChapter(courseId, fromChapterId, lessonId, toChapterId) {
    if (fromChapterId === toChapterId) return;
    this.updateState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        let movingLesson;
        const removed = c.chapters.map((ch) => {
          if (ch.id !== fromChapterId) return ch;
          movingLesson = ch.lessons.find((l) => l.id === lessonId);
          return { ...ch, lessons: ch.lessons.filter((l) => l.id !== lessonId) };
        });
        if (!movingLesson) return c;
        return {
          ...c,
          chapters: removed.map((ch) =>
            ch.id === toChapterId ? { ...ch, lessons: [...ch.lessons, movingLesson] } : ch,
          ),
        };
      }),
    }));
    this.addToast({ type: 'success', title: 'Đã chuyển bài học sang chương mới' });
  }

  archiveOrDeleteLesson(courseId, chapterId, lessonId, mode) {
    this.updateState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id !== courseId
          ? c
          : {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id !== chapterId
                  ? ch
                  : mode === 'delete'
                    ? { ...ch, lessons: ch.lessons.filter((l) => l.id !== lessonId) }
                    : {
                        ...ch,
                        lessons: ch.lessons.map((l) =>
                          l.id === lessonId ? { ...l, status: 'archived' } : l,
                        ),
                      },
              ),
            },
      ),
    }));
    this.addToast({ type: 'info', title: mode === 'delete' ? 'Đã xóa bài học' : 'Đã lưu trữ bài học' });
  }

  upsertQuestion(question) {
    const newId = question.id ?? `q-${Date.now()}`;
    const fullQuestion = { ...question, id: newId };
    this.updateState((prev) =>
      question.id
        ? { ...prev, questions: prev.questions.map((q) => (q.id === question.id ? fullQuestion : q)) }
        : { ...prev, questions: [fullQuestion, ...prev.questions] },
    );
    this.persistRemote(() =>
      question.id
        ? courseService.updateQuestion(question.id, fullQuestion)
        : courseService.createQuestion(fullQuestion),
    );
    this.addToast({
      type: 'success',
      title: question.id ? 'Đã cập nhật câu hỏi' : 'Đã thêm câu hỏi vào ngân hàng đề',
    });
  }

  deleteQuestion(questionId) {
    this.updateState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== questionId),
    }));
    this.persistRemote(() => courseService.deleteQuestion(questionId));
    this.addToast({ type: 'info', title: 'Đã xóa câu hỏi' });
  }

  updateBossConfig(courseId, chapterId, patch) {
    this.updateState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id !== courseId
          ? c
          : {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id === chapterId ? { ...ch, boss: { ...ch.boss, ...patch } } : ch,
              ),
            },
      ),
    }));
    this.addToast({ type: 'success', title: 'Đã cập nhật thông số Boss' });
  }

  voteProposal(proposalId, decision, comment) {
    const voterId = this.state.currentUserId;
    const proposal = this.state.proposals.find((p) => p.id === proposalId);
    const course = this.state.courses.find((c) => c.id === proposal?.courseId);
    if (this.state.role !== 'lecturer' || proposal?.status !== 'pending' ||
        !course?.collaboratorIds.includes(voterId) || proposal.votes[voterId] ||
        !['approved', 'rejected'].includes(decision) || (decision === 'rejected' && !comment?.trim())) {
      return;
    }
    const target = course.chapters.find((ch) => ch.id === proposal.chapterId)
      ?.lessons.find((lesson) => lesson.id === proposal.lessonId);
    if (target?.status !== 'published' || target.moderation?.status === 'locked') return;
    let outcomeToast = { type: 'info', title: 'Đã ghi nhận biểu quyết' };

    this.updateState((prev) => {
      const proposal = prev.proposals.find((p) => p.id === proposalId);
      if (!proposal || proposal.status !== 'pending') return prev;
      const course = prev.courses.find((c) => c.id === proposal.courseId);
      const collaboratorIds = course?.collaboratorIds ?? [];

      const nextVotes = {
        ...proposal.votes,
        [voterId]: { decision, comment: comment?.trim() || undefined, votedAt: nowFormatted() },
      };

      const hasRejection = Object.values(nextVotes).some((v) => v.decision === 'rejected');
      const allApproved =
        collaboratorIds.length > 0 &&
        collaboratorIds.every((id) => nextVotes[id]?.decision === 'approved');

      const nextStatus = hasRejection ? 'rejected' : allApproved ? 'approved' : 'pending';
      let nextCourses = prev.courses;

      if (nextStatus === 'approved') {
        const voterName = prev.lecturers.find((l) => l.id === voterId)?.name ?? 'Giảng viên';
        nextCourses = prev.courses.map((c) =>
          c.id !== proposal.courseId
            ? c
            : {
                ...c,
                updatedAt: nowFormatted(),
                chapters: c.chapters.map((ch) =>
                  ch.id !== proposal.chapterId
                    ? ch
                    : {
                        ...ch,
                        lessons: ch.lessons.map((l) =>
                          l.id === proposal.lessonId
                            ? {
                                ...l,
                                content: proposal.afterContent,
                                version: l.version + 1,
                                versionHistory: [
                                  ...l.versionHistory,
                                  {
                                    version: l.version + 1,
                                    updatedAt: nowFormatted(),
                                    updatedBy: `Đồng thuận 100% (${voterName})`,
                                    summary: proposal.summary,
                                    content: proposal.afterContent,
                                  },
                                ],
                              }
                            : l,
                        ),
                      },
                ),
              },
        );
        outcomeToast = {
          type: 'success',
          title: 'Đạt 100% đồng thuận — Phiên bản mới đã được công bố!',
        };
      } else if (nextStatus === 'rejected') {
        outcomeToast = {
          type: 'warning',
          title: 'Đề xuất bị từ chối (Rejected)',
          message: 'Giữ nguyên nội dung gốc.',
        };
      } else {
        const remaining = collaboratorIds.filter((id) => !nextVotes[id]).length;
        outcomeToast = {
          type: 'info',
          title: 'Đã ghi nhận phiếu Đồng ý',
          message: `Còn ${remaining} giảng viên chưa biểu quyết.`,
        };
      }

      return {
        ...prev,
        courses: nextCourses,
        proposals: prev.proposals.map((p) =>
          p.id === proposalId ? { ...p, votes: nextVotes, status: nextStatus } : p,
        ),
      };
    });

    this.addToast(outcomeToast);
  }

  sendModerationWarning({ courseId, chapterId, lessonId, type, reason }) {
    const actorName = `${this.state.demoAdmin.name} (Admin)`;
    const timestamp = nowFormatted();
    let targetLabel = lessonId;

    this.updateState((prev) => {
      const nextCourses = prev.courses.map((c) =>
        c.id !== courseId
          ? c
          : {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id !== chapterId
                  ? ch
                  : {
                      ...ch,
                      lessons: ch.lessons.map((l) => {
                        if (l.id !== lessonId) return l;
                        targetLabel = `${c.title} › Chương ${ch.order} › ${l.title}`;
                        return {
                          ...l,
                          moderation: {
                            ...l.moderation,
                            status: l.moderation.status === 'locked' ? 'locked' : 'warned',
                            warnings: [
                              {
                                id: `warn-${Date.now()}`,
                                type,
                                message: reason,
                                actorName,
                                createdAt: timestamp,
                              },
                              ...l.moderation.warnings,
                            ],
                          },
                        };
                      }),
                    },
              ),
            },
      );
      const logEntry = {
        id: `mod-log-${Date.now()}`,
        action: type,
        targetLabel,
        courseId,
        chapterId,
        lessonId,
        reason,
        actorName,
        timestamp,
      };
      this.persistRemote(() => governanceService.createModerationLog(logEntry));
      return { ...prev, courses: nextCourses, moderationLogs: [logEntry, ...prev.moderationLogs] };
    });
    this.addToast({
      type: 'warning',
      title: type === 'warning' ? 'Đã gửi cảnh báo cho giảng viên' : 'Đã gửi nhắc nhở rà soát',
    });
  }

  lockLessonContent({ courseId, chapterId, lessonId, reason }) {
    const actorName = `${this.state.demoAdmin.name} (Admin)`;
    const timestamp = nowFormatted();
    let targetLabel = lessonId;

    this.updateState((prev) => {
      const nextCourses = prev.courses.map((c) =>
        c.id !== courseId
          ? c
          : {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id !== chapterId
                  ? ch
                  : {
                      ...ch,
                      lessons: ch.lessons.map((l) => {
                        if (l.id !== lessonId) return l;
                        targetLabel = `${c.title} › Chương ${ch.order} › ${l.title}`;
                        return {
                          ...l,
                          moderation: {
                            ...l.moderation,
                            status: 'locked',
                            reason,
                            lockedBy: actorName,
                            lockedAt: timestamp,
                          },
                        };
                      }),
                    },
              ),
            },
      );
      const logEntry = {
        id: `mod-log-${Date.now()}`,
        action: 'lock',
        targetLabel,
        courseId,
        chapterId,
        lessonId,
        reason,
        actorName,
        timestamp,
      };
      this.persistRemote(() => governanceService.createModerationLog(logEntry));
      return { ...prev, courses: nextCourses, moderationLogs: [logEntry, ...prev.moderationLogs] };
    });
    this.addToast({
      type: 'error',
      title: 'Đã khóa phần kiến thức',
      message: 'Dữ liệu & lịch sử phiên bản được giữ nguyên.',
    });
  }

  unlockLessonContent({ courseId, chapterId, lessonId, reason }) {
    const actorName = `${this.state.demoAdmin.name} (Admin)`;
    const timestamp = nowFormatted();
    let targetLabel = lessonId;

    this.updateState((prev) => {
      const nextCourses = prev.courses.map((c) =>
        c.id !== courseId
          ? c
          : {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id !== chapterId
                  ? ch
                  : {
                      ...ch,
                      lessons: ch.lessons.map((l) => {
                        if (l.id !== lessonId) return l;
                        targetLabel = `${c.title} › Chương ${ch.order} › ${l.title}`;
                        return {
                          ...l,
                          moderation: {
                            ...l.moderation,
                            status: 'normal',
                            reason: undefined,
                            lockedBy: undefined,
                            lockedAt: undefined,
                          },
                        };
                      }),
                    },
              ),
            },
      );
      const logEntry = {
        id: `mod-log-${Date.now()}`,
        action: 'unlock',
        targetLabel,
        courseId,
        chapterId,
        lessonId,
        reason,
        actorName,
        timestamp,
      };
      this.persistRemote(() => governanceService.createModerationLog(logEntry));
      return { ...prev, courses: nextCourses, moderationLogs: [logEntry, ...prev.moderationLogs] };
    });
    this.addToast({ type: 'success', title: 'Đã mở khóa nội dung kiến thức' });
  }
}
export const appStore = new AppStore();
