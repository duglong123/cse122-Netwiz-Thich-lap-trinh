import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createInitialDemoState } from '../data/mockData';
import {
  courseService,
  fetchBootstrapData,
  governanceService,
  noteService,
  userService,
} from '../services/api';
import { nowFormatted, shortTimestamp } from '../utils/date';

const STORAGE_KEY = 'netwiz_superhero_demo_v3_state';
const CALM_KEY = 'netwiz_v3_calm_mode';
const THEME_KEY = 'netwiz_v3_theme';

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

export const AppContext = createContext(null);

function parseHashRoute(hash) {
  if (!hash) return null;
  const cleaned = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!cleaned) return null;
  if (cleaned.startsWith('shared-note/')) {
    const noteId = cleaned.slice('shared-note/'.length);
    return noteId ? { page: 'shared-note', noteId } : { page: 'shared-note' };
  }
  return { page: cleaned };
}

function syncHash(hashPath) {
  if (typeof window === 'undefined') return;
  if (window.location.pathname.includes('/Design/page-preview')) return;
  const target = hashPath.startsWith('#') ? hashPath : `#/${hashPath.replace(/^\/+/, '')}`;
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
}

function defaultPageForRole(role) {
  switch (role) {
    case 'student':
      return 'student-dashboard';
    case 'lecturer':
      return 'lecturer-dashboard';
    case 'admin':
      return 'admin-dashboard';
    default:
      return 'landing';
  }
}

export const AppProvider = ({ children }) => {
  const [state, setState] = useState(() => loadPersistedState());
  const [apiStatus, setApiStatus] = useState('loading');
  const [apiError, setApiError] = useState(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const apiConnectedRef = useRef(false);
  apiConnectedRef.current = apiStatus === 'connected';
  const [theme, setTheme] = useState(() => loadInitialTheme());
  const [calmMode, setCalmMode] = useState(() => loadInitialCalm());
  const [page, setPage] = useState(() => {
    const parsed = parseHashRoute(window.location.hash);
    if (parsed) return parsed.page;
    return defaultPageForRole(loadPersistedState().role);
  });
  const [sharedNoteId, setSharedNoteId] = useState(() => {
    const parsed = parseHashRoute(window.location.hash);
    return parsed?.noteId ?? null;
  });
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      if (bgColor) meta.setAttribute('content', bgColor);
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      addToast({
        type: 'info',
        title: next === 'light' ? 'Đã chuyển sang Giao diện Sáng (Daylight Paper)' : 'Đã chuyển sang Giao diện Tối (Soft Slate)',
      });
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-calm', calmMode ? 'true' : 'false');
    try {
      localStorage.setItem(CALM_KEY, String(calmMode));
    } catch {
      // ignore
    }
  }, [calmMode]);

  const toggleCalmMode = () => {
    setCalmMode((prev) => {
      const next = !prev;
      addToast({
        type: 'info',
        title: next ? 'Đã bật chế độ Dịu mắt (Calm Mode)' : 'Đã bật hiệu ứng Academy đầy đủ',
        message: next ? 'Tạm dừng chuyển động nền & tắt film-grain để đọc lâu dễ chịu hơn.' : undefined,
      });
      return next;
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      if (parsed) {
        if (parsed.noteId) setSharedNoteId(parsed.noteId);
        setPage(parsed.page);
      } else {
        setPage(defaultPageForRole(stateRef.current.role));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const addToast = (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const syncFromApi = useCallback(async () => {
    setApiStatus('loading');
    setApiError(null);
    try {
      const remote = await fetchBootstrapData();
      setState(remote);
      setApiStatus('connected');
    } catch (err) {
      setApiStatus('offline');
      setApiError(err instanceof Error ? err.message : 'Mock API không khả dụng');
    }
  }, []);

  useEffect(() => {
    void syncFromApi();
  }, [syncFromApi]);

  const persistRemote = useCallback((task) => {
    if (!apiConnectedRef.current) return;
    task().catch((err) => {
      setApiError(err instanceof Error ? err.message : 'Lỗi đồng bộ Mock API');
      setToasts((prev) => [
        ...prev,
        {
          id: `toast-api-${Date.now()}`,
          type: 'warning',
          title: 'Mock API đồng bộ không thành công',
          message: 'Thay đổi vẫn được lưu cục bộ trong LocalStorage.',
        },
      ]);
    });
  }, []);

  const currentUser =
    state.role === 'guest'
      ? null
      : state.role === 'student'
        ? state.demoStudent
        : state.role === 'admin'
          ? state.demoAdmin
          : state.lecturers.find((l) => l.id === state.currentUserId) || state.lecturers[0];

  const navigate = (nextPage, opts) => {
    if (opts?.courseId || opts?.chapterId || opts?.lessonId) {
      setState((prev) => ({
        ...prev,
        activeCourseId: opts.courseId ?? prev.activeCourseId,
        activeChapterId: opts.chapterId ?? prev.activeChapterId,
        activeLessonId: opts.lessonId ?? prev.activeLessonId,
      }));
    }
    if (nextPage === 'shared-note' && opts?.noteId) {
      setSharedNoteId(opts.noteId);
      syncHash(`#/shared-note/${opts.noteId}`);
    } else {
      syncHash(`#/${nextPage}`);
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const canUseDemoAccount = (account) => {
    if (account && !account.disabled) return true;
    addToast({
      type: 'warning',
      title: account ? 'Tài khoản đã bị vô hiệu hóa' : 'Không tìm thấy tài khoản demo',
    });
    return false;
  };

  const syncDemoAccountStatus = ({ id, disabled }) => {
    const updateStatus = (account) => account?.id === id ? { ...account, disabled } : account;
    setState((prev) => ({
      ...prev,
      demoStudent: updateStatus(prev.demoStudent),
      lecturers: prev.lecturers.map(updateStatus),
    }));
  };

  const loginAs = (role, userId) => {
    const accounts = role === 'student'
      ? [state.demoStudent]
      : role === 'admin'
        ? [state.demoAdmin]
        : state.lecturers;
    const account = userId == null ? accounts[0] : accounts.find((item) => item?.id === userId);
    if (!canUseDemoAccount(account)) return;

    const targetPage = defaultPageForRole(role);
    setState((prev) => ({ ...prev, role, currentUserId: account.id }));
    setPage(targetPage);
    syncHash(`#/${targetPage}`);
    const roleLabel = role === 'student' ? 'Sinh viên' : role === 'lecturer' ? 'Giảng viên' : 'Quản trị viên';
    addToast({ type: 'success', title: `Đăng nhập thành công (${roleLabel})` });
  };

  const registerDemoStudent = (name, email) => {
    if (!canUseDemoAccount(state.demoStudent)) return;

    const newStudent = {
      id: 'stu-01',
      name: name.trim() || 'Học viên Mới',
      email: email.trim() || 'new.sv@netwiz.edu.vn',
      role: 'student',
      title: 'Sinh viên K22 – Hệ thống Thông tin',
      code: `2252${Math.floor(1000 + Math.random() * 8999)}`,
    };
    setState((prev) => ({ ...prev, role: 'student', currentUserId: newStudent.id, demoStudent: newStudent }));
    setPage('student-dashboard');
    syncHash('#/student-dashboard');
    addToast({ type: 'success', title: `Chào mừng ${newStudent.name}!` });
  };

  const logout = () => {
    setState((prev) => ({ ...prev, role: 'guest' }));
    setPage('landing');
    syncHash('#/landing');
    addToast({ type: 'info', title: 'Đã chuyển về chế độ Khách (Guest)' });
  };

  const switchActiveLecturer = (lecturerId) => {
    const found = state.lecturers.find((l) => l.id === lecturerId);
    if (!canUseDemoAccount(found)) return;
    setState((prev) => ({ ...prev, role: 'lecturer', currentUserId: lecturerId }));
    addToast({ type: 'info', title: `Đang thao tác với tư cách ${found.name}` });
  };

  const resetDemoData = () => {
    const fresh = createInitialDemoState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setPage('landing');
    syncHash('#/landing');
    addToast({ type: 'info', title: 'Đã khôi phục dữ liệu Demo V3 về mặc định' });
  };

  const toggleLessonComplete = (lessonId) => {
    setState((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const completedLessonIds = exists
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId];
      const historyItem = !exists
        ? { id: `sh-${Date.now()}`, action: 'Hoàn thành bài học', detail: `Đã hoàn tất (${lessonId})`, timestamp: shortTimestamp() }
        : null;
      return {
        ...prev,
        completedLessonIds,
        hero: !exists ? { ...prev.hero, xp: prev.hero.xp + 25 } : prev.hero,
        studentHistory: historyItem ? [historyItem, ...prev.studentHistory] : prev.studentHistory,
      };
    });
  };

  const completeMission = (missionId, rewardItemId, missionTitle) => {
    setState((prev) => {
      const alreadyCompleted = prev.completedMissionIds.includes(missionId);
      const hasItem = prev.hero.inventoryItemIds.includes(rewardItemId);
      return {
        ...prev,
        completedMissionIds: alreadyCompleted ? prev.completedMissionIds : [...prev.completedMissionIds, missionId],
        hero: {
          ...prev.hero,
          xp: alreadyCompleted ? prev.hero.xp : prev.hero.xp + 60,
          inventoryItemIds: hasItem ? prev.hero.inventoryItemIds : [...prev.hero.inventoryItemIds, rewardItemId],
        },
        studentHistory: [
          { id: `sh-${Date.now()}`, action: `Hoàn thành nhiệm vụ: ${missionTitle}`, detail: 'Nhận vật phẩm mới vào Inventory', timestamp: shortTimestamp() },
          ...prev.studentHistory,
        ],
      };
    });
  };

  const recordBossAttemptResult = ({
    chapterId,
    defeated,
    passedIds,
    wrongEntries,
    accuracy,
    xpEarned,
  }) => {
    setState((prev) => {
      const prevProg = prev.bossProgress[chapterId] ?? {
        chapterId,
        defeated: false,
        attempts: 0,
        passedQuestionIds: [],
        wrongQuestionIds: [],
        bestAccuracy: 0,
      };

      const wrongIdsThisRun = wrongEntries.map((w) => w.questionId);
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
        if (rec.chapterId === chapterId && resolvedIds.has(rec.questionId)) {
          updatedWrongAnswers[i] = { ...rec, status: 'resolved', lastAttemptAt: nowFormatted() };
        }
      }

      for (const entry of wrongEntries) {
        const idx = updatedWrongAnswers.findIndex((r) => r.questionId === entry.questionId);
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
            courseId: prev.activeCourseId,
            chapterId,
            selectedIndex: entry.selectedIndex,
            attempts: 1,
            status: 'needs_review',
            lastAttemptAt: nowFormatted(),
          });
        }
      }

      const chapterObj = prev.courses.find((c) => c.id === prev.activeCourseId)?.chapters.find((ch) => ch.id === chapterId);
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
  };

  const resolveWrongAnswer = (wrongAnswerId) => {
    setState((prev) => {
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
          { id: `sh-${Date.now()}`, action: 'Khắc phục câu trả lời sai', detail: 'Đã trả lời đúng lại câu hỏi trong Wrong Answers', timestamp: shortTimestamp() },
          ...prev.studentHistory,
        ],
      };
    });
    addToast({ type: 'success', title: 'Đã khắc phục câu hỏi!' });
  };

  const createNote = (input) => {
    const newNote = {
      ...input,
      id: `note-${Date.now()}`,
      updatedAt: nowFormatted(),
      authorId: state.demoStudent.id,
      authorName: state.demoStudent.name,
    };
    setState((prev) => ({ ...prev, notes: [newNote, ...prev.notes] }));
    persistRemote(() => noteService.createNote(newNote));
    addToast({
      type: 'success',
      title: 'Đã lưu ghi chú mới',
      message: newNote.visibility === 'private' ? 'Mặc định ở chế độ Riêng tư.' : 'Đang ở chế độ Công khai.',
    });
    return newNote;
  };

  const updateNote = (noteId, patch) => {
    const updatedAt = nowFormatted();
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === noteId ? { ...n, ...patch, updatedAt } : n)),
    }));
    persistRemote(() => noteService.updateNote(noteId, { ...patch, updatedAt }));
  };

  const deleteNote = (noteId) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== noteId) }));
    persistRemote(() => noteService.deleteNote(noteId));
    addToast({ type: 'info', title: 'Đã xóa ghi chú' });
  };

  const createClassroom = ({ name, code, courseId, semester }) => {
    const joinCode = `NW-${Math.floor(1000 + Math.random() * 9000)}`;
    const newClass = {
      id: `cls-${Date.now()}`,
      name,
      code,
      courseId,
      lecturerId: currentUser?.id ?? state.lecturers[0].id,
      joinCode,
      semester,
      students: [],
    };
    setState((prev) => ({ ...prev, classrooms: [newClass, ...prev.classrooms] }));
    persistRemote(() => userService.createClassroom(newClass));
    addToast({ type: 'success', title: `Đã tạo lớp ${name}`, message: `Mã tham gia: ${joinCode}` });
  };

  const updateClassroom = (classroomId, patch) => {
    setState((prev) => ({
      ...prev,
      classrooms: prev.classrooms.map((c) => (c.id === classroomId ? { ...c, ...patch } : c)),
    }));
    addToast({ type: 'success', title: 'Đã cập nhật thông tin lớp học' });
  };

  const enrollStudentToClass = (
    classroomId,
    joinCodeInput,
    studentName,
    studentCode,
  ) => {
    const targetClass = state.classrooms.find((c) => c.id === classroomId);
    if (!targetClass) return false;
    if (joinCodeInput.trim().toUpperCase() !== targetClass.joinCode.toUpperCase()) {
      addToast({ type: 'error', title: 'Mã tham gia không khớp', message: `Mã đúng là ${targetClass.joinCode}` });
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
      learningHistory: [{ id: `h-${Date.now()}`, action: 'Tham gia lớp học', detail: `Mã ${targetClass.joinCode}`, timestamp: shortTimestamp() }],
    };
    setState((prev) => ({
      ...prev,
      classrooms: prev.classrooms.map((c) => (c.id === classroomId ? { ...c, students: [newStu, ...c.students] } : c)),
    }));
    addToast({ type: 'success', title: `Đã thêm ${newStu.name} vào lớp` });
    return true;
  };

  const createCourse = (input) => {
    const newCourseId = `course-${Date.now()}`;
    const chId = `ch-${Date.now()}`;
    const newCourse = {
      id: newCourseId,
      ...input,
      collaboratorIds: [currentUser?.id ?? state.lecturers[0].id],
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
              { id: `sc-${Date.now()}`, prompt: 'Xác nhận khởi tạo chương:', options: ['Kích hoạt', 'Hủy'], correctOption: 'Kích hoạt', explanation: 'Sẵn sàng biên soạn.' },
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
    setState((prev) => ({ ...prev, courses: [newCourse, ...prev.courses], activeCourseId: newCourseId, activeChapterId: chId }));
    persistRemote(() => courseService.createCourse(newCourse));
    addToast({ type: 'success', title: `Đã tạo khóa học ${input.title}` });
  };

  const addChapter = (courseId, title, summary) => {
    setState((prev) => ({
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
                  { id: `sc-${Date.now()}`, prompt: 'Xác nhận triển khai:', options: ['Xác nhận', 'Tạm hoãn'], correctOption: 'Xác nhận', explanation: 'Sẵn sàng thêm bài học.' },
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
    addToast({ type: 'success', title: `Đã thêm chương: ${title}` });
  };

  const saveLessonOrPropose = ({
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
  }) => {
    const course = state.courses.find((c) => c.id === courseId);
    const chapter = course?.chapters.find((ch) => ch.id === chapterId);
    const existingLesson = lessonId ? chapter?.lessons.find((l) => l.id === lessonId) : undefined;
    const isSharedPublishedEdit =
      Boolean(course && course.collaboratorIds.length > 1) &&
      Boolean(existingLesson && existingLesson.status === 'published' && status === 'published');

    const actorId = currentUser?.id ?? state.lecturers[0].id;
    const actorName = currentUser?.name ?? state.lecturers[0].name;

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
        votes: { [actorId]: { decision: 'approved', comment: 'Người đề xuất đồng ý.', votedAt: nowFormatted() } },
      };
      setState((prev) => ({ ...prev, proposals: [proposal, ...prev.proposals] }));
      addToast({ type: 'info', title: 'Đã tạo Đề xuất đồng thuận', message: 'Cần 100% giảng viên đồng ý trước khi công bố.' });
      return { mode: 'proposed' };
    }

    setState((prev) => ({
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
                          { version: l.version + 1, updatedAt: nowFormatted(), updatedBy: actorName, summary: status === 'draft' ? 'Lưu nháp' : 'Cập nhật bài học', content },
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
              versionHistory: [{ version: 1, updatedAt: nowFormatted(), updatedBy: actorName, summary: status === 'draft' ? 'Bản nháp' : 'Công bố mới', content }],
              moderation: { status: 'normal', warnings: [] },
            };
            return { ...ch, lessons: [...ch.lessons, newLesson] };
          }),
        };
      }),
    }));
    addToast({ type: 'success', title: status === 'draft' ? 'Đã lưu bản nháp' : 'Đã lưu nội dung kiến thức' });
    return { mode: 'direct' };
  };

  const reorderLesson = (courseId, chapterId, lessonId, direction) => {
    setState((prev) => ({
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
  };

  const moveLessonToChapter = (courseId, fromChapterId, lessonId, toChapterId) => {
    if (fromChapterId === toChapterId) return;
    setState((prev) => ({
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
          chapters: removed.map((ch) => (ch.id === toChapterId ? { ...ch, lessons: [...ch.lessons, movingLesson] } : ch)),
        };
      }),
    }));
    addToast({ type: 'success', title: 'Đã chuyển bài học sang chương mới' });
  };

  const archiveOrDeleteLesson = (courseId, chapterId, lessonId, mode) => {
    setState((prev) => ({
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
                    : { ...ch, lessons: ch.lessons.map((l) => (l.id === lessonId ? { ...l, status: 'archived' } : l)) },
              ),
            },
      ),
    }));
    addToast({ type: 'info', title: mode === 'delete' ? 'Đã xóa bài học' : 'Đã lưu trữ bài học' });
  };

  const upsertQuestion = (question) => {
    const newId = question.id ?? `q-${Date.now()}`;
    const fullQuestion = { ...question, id: newId };
    setState((prev) =>
      question.id
        ? { ...prev, questions: prev.questions.map((q) => (q.id === question.id ? fullQuestion : q)) }
        : { ...prev, questions: [fullQuestion, ...prev.questions] },
    );
    persistRemote(() =>
      question.id ? courseService.updateQuestion(question.id, fullQuestion) : courseService.createQuestion(fullQuestion),
    );
    addToast({ type: 'success', title: question.id ? 'Đã cập nhật câu hỏi' : 'Đã thêm câu hỏi vào ngân hàng đề' });
  };

  const deleteQuestion = (questionId) => {
    setState((prev) => ({ ...prev, questions: prev.questions.filter((q) => q.id !== questionId) }));
    persistRemote(() => courseService.deleteQuestion(questionId));
    addToast({ type: 'info', title: 'Đã xóa câu hỏi' });
  };

  const updateBossConfig = (courseId, chapterId, patch) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id !== courseId
          ? c
          : { ...c, chapters: c.chapters.map((ch) => (ch.id === chapterId ? { ...ch, boss: { ...ch.boss, ...patch } } : ch)) },
      ),
    }));
    addToast({ type: 'success', title: 'Đã cập nhật thông số Boss' });
  };

  const voteProposal = (proposalId, decision, comment) => {
    const voterId = currentUser?.id ?? state.lecturers[0].id;
    let outcomeToast = { type: 'info', title: 'Đã ghi nhận biểu quyết' };

    setState((prev) => {
      const proposal = prev.proposals.find((p) => p.id === proposalId);
      if (!proposal || proposal.status !== 'pending') return prev;
      const course = prev.courses.find((c) => c.id === proposal.courseId);
      const collaboratorIds = course?.collaboratorIds ?? [];

      const nextVotes = {
        ...proposal.votes,
        [voterId]: { decision, comment: comment?.trim() || undefined, votedAt: nowFormatted() },
      };

      const hasRejection = Object.values(nextVotes).some((v) => v.decision === 'rejected');
      const allApproved = collaboratorIds.length > 0 && collaboratorIds.every((id) => nextVotes[id]?.decision === 'approved');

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
        outcomeToast = { type: 'success', title: 'Đạt 100% đồng thuận — Phiên bản mới đã được công bố!' };
      } else if (nextStatus === 'rejected') {
        outcomeToast = { type: 'warning', title: 'Đề xuất bị từ chối (Rejected)', message: 'Giữ nguyên nội dung gốc.' };
      } else {
        const remaining = collaboratorIds.filter((id) => !nextVotes[id]).length;
        outcomeToast = { type: 'info', title: 'Đã ghi nhận phiếu Đồng ý', message: `Còn ${remaining} giảng viên chưa biểu quyết.` };
      }

      return {
        ...prev,
        courses: nextCourses,
        proposals: prev.proposals.map((p) => (p.id === proposalId ? { ...p, votes: nextVotes, status: nextStatus } : p)),
      };
    });

    addToast(outcomeToast);
  };

  const sendModerationWarning = ({ courseId, chapterId, lessonId, type, reason }) => {
    const actorName = `${state.demoAdmin.name} (Admin)`;
    const timestamp = nowFormatted();
    let targetLabel = lessonId;

    setState((prev) => {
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
                            warnings: [{ id: `warn-${Date.now()}`, type, message: reason, actorName, createdAt: timestamp }, ...l.moderation.warnings],
                          },
                        };
                      }),
                    },
              ),
            },
      );
      const logEntry = { id: `mod-log-${Date.now()}`, action: type, targetLabel, courseId, chapterId, lessonId, reason, actorName, timestamp };
      persistRemote(() => governanceService.createModerationLog(logEntry));
      return { ...prev, courses: nextCourses, moderationLogs: [logEntry, ...prev.moderationLogs] };
    });
    addToast({ type: 'warning', title: type === 'warning' ? 'Đã gửi cảnh báo cho giảng viên' : 'Đã gửi nhắc nhở rà soát' });
  };

  const lockLessonContent = ({ courseId, chapterId, lessonId, reason }) => {
    const actorName = `${state.demoAdmin.name} (Admin)`;
    const timestamp = nowFormatted();
    let targetLabel = lessonId;

    setState((prev) => {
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
                          moderation: { ...l.moderation, status: 'locked', reason, lockedBy: actorName, lockedAt: timestamp },
                        };
                      }),
                    },
              ),
            },
      );
      const logEntry = { id: `mod-log-${Date.now()}`, action: 'lock', targetLabel, courseId, chapterId, lessonId, reason, actorName, timestamp };
      persistRemote(() => governanceService.createModerationLog(logEntry));
      return { ...prev, courses: nextCourses, moderationLogs: [logEntry, ...prev.moderationLogs] };
    });
    addToast({ type: 'error', title: 'Đã khóa phần kiến thức', message: 'Dữ liệu & lịch sử phiên bản được giữ nguyên.' });
  };

  const unlockLessonContent = ({ courseId, chapterId, lessonId, reason }) => {
    const actorName = `${state.demoAdmin.name} (Admin)`;
    const timestamp = nowFormatted();
    let targetLabel = lessonId;

    setState((prev) => {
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
                          moderation: { ...l.moderation, status: 'normal', reason: undefined, lockedBy: undefined, lockedAt: undefined },
                        };
                      }),
                    },
              ),
            },
      );
      const logEntry = { id: `mod-log-${Date.now()}`, action: 'unlock', targetLabel, courseId, chapterId, lessonId, reason, actorName, timestamp };
      persistRemote(() => governanceService.createModerationLog(logEntry));
      return { ...prev, courses: nextCourses, moderationLogs: [logEntry, ...prev.moderationLogs] };
    });
    addToast({ type: 'success', title: 'Đã mở khóa nội dung kiến thức' });
  };

  return (
    <AppContext.Provider
      value={{
        state,
        apiStatus,
        apiError,
        syncFromApi,
        theme,
        toggleTheme,
        calmMode,
        toggleCalmMode,
        page,
        sharedNoteId,
        toasts,
        currentUser,
        navigate,
        loginAs,
        syncDemoAccountStatus,
        registerDemoStudent,
        logout,
        switchActiveLecturer,
        resetDemoData,
        addToast,
        dismissToast,
        toggleLessonComplete,
        completeMission,
        recordBossAttemptResult,
        resolveWrongAnswer,
        createNote,
        updateNote,
        deleteNote,
        createClassroom,
        updateClassroom,
        enrollStudentToClass,
        createCourse,
        addChapter,
        saveLessonOrPropose,
        reorderLesson,
        moveLessonToChapter,
        archiveOrDeleteLesson,
        upsertQuestion,
        deleteQuestion,
        updateBossConfig,
        voteProposal,
        sendModerationWarning,
        lockLessonContent,
        unlockLessonContent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
