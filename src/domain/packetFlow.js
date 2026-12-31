export const getStepAt = (steps, index) => steps[index] ?? null;
export const stepForward = (steps, index, { loop = false } = {}) =>
  loop && index >= steps.length - 1 ? 0 : Math.max(0, Math.min(index + 1, steps.length - 1));
export const stepBackward = (steps, index) => Math.max(0, Math.min(index - 1, steps.length - 1));

export function extractLayerInspectData(step, selectedLayerId) {
  if (!step) return null;
  const layer = step.layers?.find((l) => l.id === selectedLayerId) ?? step;
  return {
    layerId: layer.layer ?? layer.id,
    title: layer.title ?? layer.name,
    pdu: layer.pdu ?? layer.value,
    headers: layer.headers ?? layer.telemetry ?? [],
    explanation: layer.explanation ?? layer.note,
    code: layer.cliSnippet ?? layer.code,
  };
}
