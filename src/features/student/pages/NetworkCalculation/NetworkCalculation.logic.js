import {
  SUBNET_EXERCISES,
  calculateSubnet,
  evaluateExerciseSubmission,
} from '../../../../domain/subnetCalculator.js';

const SUBMISSIONS_STORAGE_KEY = 'netwiz_student_calc_submissions_v1';

export const CALC_DIFFICULTIES = ['Tất cả', 'Cơ bản', 'Trung cấp', 'Nâng cao'];
export const CIDR_PRESETS = [24, 26, 27, 28, 30];
export const CHEATSHEET_ROWS = [
  { cidr: '/24', mask: '255.255.255.0', block: '256 (octet 4)', hosts: '254' },
  { cidr: '/25', mask: '255.255.255.128', block: '128', hosts: '126' },
  { cidr: '/26', mask: '255.255.255.192', block: '64', hosts: '62' },
  { cidr: '/27', mask: '255.255.255.224', block: '32', hosts: '30' },
  { cidr: '/28', mask: '255.255.255.240', block: '16', hosts: '14' },
  { cidr: '/29', mask: '255.255.255.248', block: '8', hosts: '6' },
  { cidr: '/30', mask: '255.255.255.252', block: '4', hosts: '2' },
];

function loadSubmissions() {
  try {
    const raw = globalThis.localStorage?.getItem(SUBMISSIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveSubmissions(submissions) {
  try {
    globalThis.localStorage?.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(submissions));
  } catch {
    /* ignore storage errors */
  }
}

function getExerciseStatus(record) {
  if (!record) return 'idle';
  if (record.status === 'passed') return 'passed';
  if (record.status === 'retry') return 'retry';
  if (record.status === 'draft') return 'draft';
  return 'idle';
}

function statusMeta(status) {
  switch (status) {
    case 'passed':
      return { label: 'Đạt', tone: 'green', icon: 'CheckCircle2', iconClass: 'snc-status--passed' };
    case 'retry':
      return { label: 'Cần làm lại', tone: 'red', icon: 'AlertCircle', iconClass: 'snc-status--retry' };
    case 'draft':
      return { label: 'Đang nháp', tone: 'yellow', icon: 'FileEdit', iconClass: 'snc-status--draft' };
    default:
      return { label: 'Chưa làm', tone: 'muted', icon: 'Circle', iconClass: 'snc-status--idle' };
  }
}

function difficultyTone(difficulty) {
  if (difficulty === 'Cơ bản') return 'green';
  if (difficulty === 'Trung cấp') return 'blue';
  return 'yellow';
}

function buildLabeledOctets(octets, prefix) {
  return (octets || []).map((octet, octetIdx) =>
    octet.split('').map((bit, bitIdx) => ({
      bit,
      role: octetIdx * 8 + bitIdx < prefix ? 'network' : 'host',
    })),
  );
}

export function createNetworkCalculationLogic({ store }) {
  let activeTab = 'exercises';
  let focusMode = false;
  let navCollapsed = false;
  let difficultyFilter = 'Tất cả';

  let submissions = loadSubmissions();
  let selectedId = SUBNET_EXERCISES[0].id;
  let answers = submissions[selectedId]?.answers ? { ...submissions[selectedId].answers } : {};
  let fieldErrors = {};
  let hintLevel = 0;

  let ipInput = '192.168.10.45';
  let prefixInput = 26;
  let showCheatsheet = false;
  const listeners = new Set();

  function getSelectedExercise() {
    return SUBNET_EXERCISES.find((ex) => ex.id === selectedId) || SUBNET_EXERCISES[0];
  }

  function getViewModel() {
    const filteredExercises =
      difficultyFilter === 'Tất cả'
        ? SUBNET_EXERCISES
        : SUBNET_EXERCISES.filter((ex) => ex.difficulty === difficultyFilter);

    const selectedExercise = getSelectedExercise();
    const currentIndex = SUBNET_EXERCISES.findIndex((ex) => ex.id === selectedExercise.id);
    const nextExercise =
      currentIndex >= 0 && currentIndex < SUBNET_EXERCISES.length - 1
        ? SUBNET_EXERCISES[currentIndex + 1]
        : null;

    const passedCount = SUBNET_EXERCISES.filter(
      (ex) => getExerciseStatus(submissions[ex.id]) === 'passed',
    ).length;
    const progressPct = Math.round((passedCount / SUBNET_EXERCISES.length) * 100);

    const currentRecord = submissions[selectedExercise.id] || null;
    const currentStatus = getExerciseStatus(currentRecord);
    const calcResult = calculateSubnet(ipInput, prefixInput);

    return {
      activeTab,
      focusMode,
      navCollapsed,
      showNavigator: activeTab === 'exercises' && !focusMode && !navCollapsed,
      difficultyFilter,
      difficulties: CALC_DIFFICULTIES,
      passedCount,
      totalExercises: SUBNET_EXERCISES.length,
      progressPct,
      tabs: [
        { id: 'exercises', label: `Bài tập thực hành (${passedCount}/${SUBNET_EXERCISES.length})` },
        { id: 'calculator', label: 'Máy tính Subnet & Bit' },
      ],
      exerciseList: filteredExercises.map((ex) => {
        const st = getExerciseStatus(submissions[ex.id]);
        return {
          id: ex.id,
          title: ex.title,
          difficulty: ex.difficulty,
          category: ex.category,
          active: ex.id === selectedExercise.id,
          statusMeta: statusMeta(st),
        };
      }),
      selectedExercise: {
        ...selectedExercise,
        index: currentIndex,
        difficultyTone: difficultyTone(selectedExercise.difficulty),
        statusMeta: statusMeta(currentStatus),
        givenEntries: Object.entries(selectedExercise.given),
      },
      answers,
      fieldErrors,
      hintLevel,
      revealedHints: selectedExercise.hints.slice(0, hintLevel),
      currentResult: currentRecord?.result || null,
      nextExerciseId: nextExercise?.id || null,
      calculator: {
        ipInput,
        prefixInput,
        presets: CIDR_PRESETS,
        showCheatsheet,
        cheatsheetRows: CHEATSHEET_ROWS,
        result: calcResult,
        binaryRows: calcResult.valid
          ? [
              {
                label: 'IP Address',
                decimalValue: calcResult.ip,
                octets: buildLabeledOctets(calcResult.binaryIp, calcResult.prefix),
              },
              {
                label: 'Subnet Mask',
                decimalValue: calcResult.mask,
                octets: buildLabeledOctets(calcResult.binaryMask, calcResult.prefix),
              },
              {
                label: 'Network Address (IP AND Mask)',
                decimalValue: calcResult.network,
                octets: buildLabeledOctets(calcResult.binaryNetwork, calcResult.prefix),
              },
            ]
          : [],
      },
    };
  }

  function notify() {
    const vm = getViewModel();
    listeners.forEach((fn) => fn(vm));
  }

  return {
    getViewModel,
    subscribe(fn) {
      listeners.add(fn);
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      setTab(tab) {
        activeTab = tab === 'calculator' ? 'calculator' : 'exercises';
        notify();
      },
      toggleFocusMode() {
        focusMode = !focusMode;
        notify();
      },
      toggleNavCollapsed() {
        navCollapsed = !navCollapsed;
        notify();
      },
      setDifficultyFilter(diff) {
        difficultyFilter = diff;
        notify();
      },
      selectExercise(id) {
        if (!SUBNET_EXERCISES.some((ex) => ex.id === id)) return;
        selectedId = id;
        const saved = submissions[id];
        answers = saved?.answers ? { ...saved.answers } : {};
        fieldErrors = {};
        hintLevel = 0;
        notify();
      },
      setAnswer(key, value) {
        answers = { ...answers, [key]: String(value ?? '') };
        if (fieldErrors[key]) {
          const next = { ...fieldErrors };
          delete next[key];
          fieldErrors = next;
        }
        notify();
      },
      saveDraft() {
        const ex = getSelectedExercise();
        const prev = submissions[ex.id];
        submissions = {
          ...submissions,
          [ex.id]: {
            status: prev?.status === 'passed' ? 'passed' : 'draft',
            answers: { ...answers },
            result: prev?.result || null,
            updatedAt: new Date().toISOString(),
          },
        };
        saveSubmissions(submissions);
        store.addToast({
          type: 'info',
          title: 'Đã lưu nháp',
          message: `Tiến độ bài "${ex.title}" đã được lưu cục bộ.`,
        });
        notify();
      },
      submitExercise() {
        const ex = getSelectedExercise();
        const missing = {};
        ex.fields.forEach((f) => {
          if (!String(answers[f.key] ?? '').trim()) {
            missing[f.key] = 'Vui lòng nhập giá trị trước khi nộp bài.';
          }
        });
        if (Object.keys(missing).length > 0) {
          fieldErrors = missing;
          notify();
          return false;
        }
        const result = evaluateExerciseSubmission(ex, answers);
        submissions = {
          ...submissions,
          [ex.id]: {
            status: result.passed ? 'passed' : 'retry',
            answers: { ...answers },
            result,
            updatedAt: new Date().toISOString(),
          },
        };
        saveSubmissions(submissions);
        fieldErrors = {};
        store.addToast({
          type: result.passed ? 'success' : 'warning',
          title: result.passed ? 'Chính xác!' : 'Chưa khớp hoàn toàn',
          message: result.passed
            ? `Bạn đã hoàn thành bài "${ex.title}".`
            : 'Hãy xem đối chiếu từng trường và hướng dẫn giải bên dưới.',
        });
        notify();
        return result.passed;
      },
      resetExercise() {
        const ex = getSelectedExercise();
        answers = {};
        fieldErrors = {};
        hintLevel = 0;
        const next = { ...submissions };
        delete next[ex.id];
        submissions = next;
        saveSubmissions(submissions);
        notify();
      },
      revealHint() {
        const ex = getSelectedExercise();
        hintLevel = Math.min(ex.hints.length, hintLevel + 1);
        notify();
      },
      setIpInput(val) {
        ipInput = String(val ?? '');
        notify();
      },
      setPrefixInput(val) {
        const n = Number(val);
        prefixInput = Number.isInteger(n) ? Math.max(0, Math.min(32, n)) : 24;
        notify();
      },
      toggleCheatsheet() {
        showCheatsheet = !showCheatsheet;
        notify();
      },
    },
    destroy() {
      listeners.clear();
    },
  };
}
