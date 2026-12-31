import {
  CUSTOM_PROTOCOL_PRESETS,
  PACKET_SCENARIOS,
  TCP_IP_LAYERS,
  buildCustomPacketScenario,
} from '../../../../constants/packetScenarios.js';
import {
  extractLayerInspectData,
  getStepAt,
  stepBackward,
  stepForward,
} from '../../../../domain/packetFlow.js';
import { isValidIpv4 } from '../../../../domain/topologyValidator.js';

const CUSTOM_STORAGE_KEY = 'netwiz_student_packet_scenarios_v1';
export const SPEED_OPTIONS = [0.75, 1, 1.5];

const INSPECTOR_TABS = [
  { id: 'explain', label: 'Giải thích & Header' },
  { id: 'cli', label: 'Gói tin CLI' },
  { id: 'layers', label: 'So sánh các tầng' },
];

function loadCustomScenarios() {
  try {
    const raw = globalThis.localStorage?.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomScenarios(list) {
  try {
    globalThis.localStorage?.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore storage errors */
  }
}

export function createPacketSimulationLogic({ store }) {
  let customScenarios = loadCustomScenarios();
  let scenarioId = PACKET_SCENARIOS[0].id;
  let stepIndex = 0;
  let isPlaying = false;
  let speed = 1;
  let focusMode = false;
  let showCustomForm = false;
  let activeTab = 'explain';
  let visitedByScenario = {};
  let formErrors = {};
  let formResetSeq = 0;
  const listeners = new Set();

  function allScenarios() {
    return [...PACKET_SCENARIOS, ...customScenarios];
  }

  function getScenario() {
    const list = allScenarios();
    return list.find((s) => s.id === scenarioId) || list[0] || null;
  }

  function markVisited(scId, idx) {
    if (!scId) return;
    const existing = visitedByScenario[scId] || [];
    if (existing.includes(idx)) return;
    visitedByScenario = { ...visitedByScenario, [scId]: [...existing, idx] };
  }

  markVisited(scenarioId, 0);

  function getViewModel() {
    const list = allScenarios();
    const scenario = getScenario();
    const steps = scenario?.steps || [];
    const totalSteps = steps.length;
    const safeIndex = totalSteps > 0 ? Math.min(stepIndex, totalSteps - 1) : 0;
    const currentStep = getStepAt(steps, safeIndex);
    const calmMode = Boolean(store.calmMode);
    const baseMs = calmMode ? 2200 : 1600;
    const intervalMs = Math.round(baseMs / speed);
    const visitedCount = scenario ? (visitedByScenario[scenario.id] || []).length : 0;
    const progressPct = totalSteps > 0 ? Math.round(((safeIndex + 1) / totalSteps) * 100) : 0;

    return {
      isEmpty: !scenario || !currentStep,
      calmMode,
      intervalMs,
      speed,
      speedOptions: SPEED_OPTIONS,
      focusMode,
      showCustomForm,
      activeTab,
      inspectorTabs: INSPECTOR_TABS,
      protocolPresets: Object.values(CUSTOM_PROTOCOL_PRESETS),
      formErrors,
      formResetSeq,
      scenarios: list.map((item) => ({
        id: item.id,
        title: item.title,
        summary: item.summary,
        level: item.level,
        protocol: item.protocol,
        stepCount: item.steps.length,
        isCustom: Boolean(item.isCustom),
        selected: item.id === scenario?.id,
      })),
      scenario,
      stepIndex: safeIndex,
      totalSteps,
      progressPct,
      visitedCount,
      isPlaying,
      atStart: safeIndex === 0,
      atEnd: safeIndex >= totalSteps - 1,
      currentStep,
      inspect: extractLayerInspectData(currentStep, currentStep?.layer),
      layerStates: TCP_IP_LAYERS.map((layer) => ({
        ...layer,
        active: currentStep?.layer === layer.id,
        enabled: steps.some((st) => st.layer === layer.id),
      })),
    };
  }

  function notify() {
    const vm = getViewModel();
    listeners.forEach((fn) => fn(vm));
  }

  const unsubDisplay = store.subscribeEvent('change:display', notify);

  return {
    getViewModel,
    subscribe(fn) {
      listeners.add(fn);
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      selectScenario(id) {
        scenarioId = id;
        stepIndex = 0;
        isPlaying = false;
        markVisited(id, 0);
        notify();
      },
      selectLayer(layerId) {
        const scenario = getScenario();
        const idx = (scenario?.steps || []).findIndex((st) => st.layer === layerId);
        if (idx < 0) return;
        isPlaying = false;
        stepIndex = idx;
        markVisited(scenario.id, idx);
        notify();
      },
      prevStep() {
        const scenario = getScenario();
        const steps = scenario?.steps || [];
        isPlaying = false;
        stepIndex = stepBackward(steps, stepIndex);
        markVisited(scenario?.id, stepIndex);
        notify();
      },
      nextStep() {
        const scenario = getScenario();
        const steps = scenario?.steps || [];
        isPlaying = false;
        stepIndex = stepForward(steps, stepIndex);
        markVisited(scenario?.id, stepIndex);
        notify();
      },
      togglePlay() {
        const scenario = getScenario();
        const steps = scenario?.steps || [];
        if (steps.length <= 1) return;
        if (!isPlaying && stepIndex >= steps.length - 1) {
          stepIndex = 0;
          markVisited(scenario.id, 0);
        }
        isPlaying = !isPlaying;
        notify();
      },
      tickStep() {
        const scenario = getScenario();
        const steps = scenario?.steps || [];
        if (!isPlaying || steps.length <= 1) return;
        if (stepIndex >= steps.length - 1) {
          isPlaying = false;
        } else {
          stepIndex = stepForward(steps, stepIndex);
          markVisited(scenario.id, stepIndex);
        }
        notify();
      },
      resetSteps() {
        const scenario = getScenario();
        isPlaying = false;
        stepIndex = 0;
        markVisited(scenario?.id, 0);
        notify();
      },
      setSpeed(opt) {
        if (!SPEED_OPTIONS.includes(opt)) return;
        speed = opt;
        notify();
      },
      toggleFocusMode() {
        focusMode = !focusMode;
        notify();
      },
      toggleCustomForm() {
        showCustomForm = !showCustomForm;
        if (!showCustomForm) formErrors = {};
        notify();
      },
      setTab(tab) {
        activeTab = ['explain', 'cli', 'layers'].includes(tab) ? tab : 'explain';
        notify();
      },
      getDefaultPayload(protocolId) {
        return CUSTOM_PROTOCOL_PRESETS[protocolId]?.defaultPayload || '';
      },
      createCustomScenario({ srcIp, dstIp, protocol, payload } = {}) {
        const cleanSrc = String(srcIp ?? '').trim();
        const cleanDst = String(dstIp ?? '').trim();
        const cleanPayload = String(payload ?? '').trim();
        const nextErrors = {};

        if (!isValidIpv4(cleanSrc)) {
          nextErrors.srcIp = 'IP nguồn không hợp lệ (ví dụ: 192.168.10.15).';
        }
        if (!isValidIpv4(cleanDst)) {
          nextErrors.dstIp = 'IP đích không hợp lệ (ví dụ: 10.20.30.40).';
        }
        if (isValidIpv4(cleanSrc) && isValidIpv4(cleanDst) && cleanSrc === cleanDst) {
          nextErrors.dstIp = 'IP đích nên khác IP nguồn để mô phỏng truyền qua mạng.';
        }
        if (!cleanPayload) {
          nextErrors.payload = 'Vui lòng nhập nội dung gói tin (Payload).';
        }

        if (Object.keys(nextErrors).length > 0) {
          formErrors = nextErrors;
          store.addToast({
            type: 'error',
            title: 'Chưa thể tạo kịch bản',
            message: 'Kiểm tra lại địa chỉ IPv4 nguồn/đích hoặc nội dung payload.',
          });
          notify();
          return false;
        }

        const created = buildCustomPacketScenario({
          srcIp: cleanSrc,
          dstIp: cleanDst,
          protocol: CUSTOM_PROTOCOL_PRESETS[protocol] ? protocol : 'HTTP',
          payload: cleanPayload,
        });
        customScenarios = [created, ...customScenarios];
        saveCustomScenarios(customScenarios);
        scenarioId = created.id;
        stepIndex = 0;
        isPlaying = false;
        markVisited(created.id, 0);
        formErrors = {};
        showCustomForm = false;
        formResetSeq += 1;
        store.addToast({
          type: 'success',
          title: 'Đã tạo kịch bản mô phỏng mới',
          message: created.title,
        });
        notify();
        return true;
      },
      deleteCustomScenario(id) {
        customScenarios = customScenarios.filter((item) => item.id !== id);
        saveCustomScenarios(customScenarios);
        if (scenarioId === id) {
          scenarioId = PACKET_SCENARIOS[0].id;
          stepIndex = 0;
          isPlaying = false;
          markVisited(scenarioId, 0);
        }
        store.addToast({ type: 'info', title: 'Đã xóa kịch bản tùy chỉnh' });
        notify();
      },
      notifyCopied() {
        store.addToast({ type: 'success', title: 'Đã sao chép lệnh CLI' });
      },
      notifyCopyFailed() {
        store.addToast({
          type: 'warning',
          title: 'Không thể tự động sao chép',
          message: 'Hãy bôi đen đoạn lệnh để sao chép thủ công.',
        });
      },
    },
    destroy() {
      unsubDisplay();
      listeners.clear();
    },
  };
}
