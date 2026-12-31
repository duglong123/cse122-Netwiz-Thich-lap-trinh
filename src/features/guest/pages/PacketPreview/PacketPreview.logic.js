import { PACKET_SCENARIOS, TCP_IP_LAYERS } from '../../../../constants/packetScenarios.js';
import {
  extractLayerInspectData,
  getStepAt,
  stepBackward,
  stepForward,
} from '../../../../domain/packetFlow.js';

const GUEST_SCENARIOS = PACKET_SCENARIOS.filter((s) => s.guestPreview);

export function createPacketPreviewLogic({ store, navigateTo }) {
  let activeScenarioId = GUEST_SCENARIOS[0]?.id || '';
  let stepIndex = 0;
  let isPlaying = false;
  let takeawayOpen = true;
  const listeners = new Set();

  function getScenario() {
    return GUEST_SCENARIOS.find((s) => s.id === activeScenarioId) || GUEST_SCENARIOS[0] || null;
  }

  function getViewModel() {
    const scenario = getScenario();
    const steps = scenario?.steps || [];
    const totalSteps = steps.length;
    const safeIndex = totalSteps > 0 ? Math.min(stepIndex, totalSteps - 1) : 0;
    const currentStep = getStepAt(steps, safeIndex);
    const calmMode = Boolean(store.calmMode);
    const progressPct = totalSteps > 0 ? Math.round(((safeIndex + 1) / totalSteps) * 100) : 0;

    return {
      isEmpty: !scenario || !currentStep,
      calmMode,
      intervalMs: calmMode ? 2400 : 1800,
      scenarios: GUEST_SCENARIOS.map((item) => ({
        id: item.id,
        title: item.title,
        level: item.level,
        selected: item.id === scenario?.id,
      })),
      scenario: scenario
        ? {
            id: scenario.id,
            title: scenario.title,
            protocol: scenario.protocol,
            nodes: scenario.nodes,
          }
        : null,
      stepIndex: safeIndex,
      totalSteps,
      progressPct,
      isPlaying,
      takeawayOpen,
      atStart: safeIndex === 0,
      atEnd: safeIndex >= totalSteps - 1,
      currentStep,
      inspect: extractLayerInspectData(currentStep, currentStep?.layer),
      layerStates: TCP_IP_LAYERS.map((layer) => ({
        id: layer.id,
        shortLabel: layer.shortLabel,
        pdu: layer.pdu,
        colorVar: layer.colorVar,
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
        if (!GUEST_SCENARIOS.some((s) => s.id === id)) return;
        activeScenarioId = id;
        stepIndex = 0;
        isPlaying = false;
        notify();
      },
      selectLayer(layerId) {
        const scenario = getScenario();
        const idx = (scenario?.steps || []).findIndex((st) => st.layer === layerId);
        if (idx < 0) return;
        isPlaying = false;
        stepIndex = idx;
        notify();
      },
      prevStep() {
        const steps = getScenario()?.steps || [];
        isPlaying = false;
        stepIndex = stepBackward(steps, stepIndex);
        notify();
      },
      nextStep() {
        const steps = getScenario()?.steps || [];
        isPlaying = false;
        stepIndex = stepForward(steps, stepIndex);
        notify();
      },
      togglePlay() {
        const steps = getScenario()?.steps || [];
        if (steps.length <= 1) return;
        if (!isPlaying && stepIndex >= steps.length - 1) {
          stepIndex = 0;
        }
        isPlaying = !isPlaying;
        notify();
      },
      tickStep() {
        const steps = getScenario()?.steps || [];
        if (!isPlaying || steps.length <= 1) return;
        if (stepIndex >= steps.length - 1) {
          isPlaying = false;
        } else {
          stepIndex = stepForward(steps, stepIndex);
        }
        notify();
      },
      resetSteps() {
        isPlaying = false;
        stepIndex = 0;
        notify();
      },
      toggleTakeaway() {
        takeawayOpen = !takeawayOpen;
        notify();
      },
      openDiscovery() {
        navigateTo('discovery');
      },
      openLogin() {
        navigateTo('login');
      },
    },
    destroy() {
      unsubDisplay();
      listeners.clear();
    },
  };
}
