export const lecturerId = (state) => state.activeLecturerId || state.currentUserId;
export const ownClasses = (state) =>
  state.classrooms.filter((item) => item.lecturerId === lecturerId(state));
export const ownCourses = (state) =>
  state.courses.filter((course) => course.collaboratorIds.includes(lecturerId(state)));

export const average = (values) =>
  values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;

export function lecturerPage(store, getViewModel, actions) {
  const listeners = new Set();
  const refresh = () => {
    const vm = getViewModel();
    listeners.forEach((listener) => listener(vm));
  };

  return {
    getViewModel,
    refresh,
    actions,
    subscribe(listener) {
      listeners.add(listener);
      const stop = store.subscribeEvent('change:state', () => listener(getViewModel()));
      listener(getViewModel());
      return () => {
        listeners.delete(listener);
        stop();
      };
    },
  };
}

export function legacyList(key, fallback = []) {
  try {
    const items = JSON.parse(globalThis.localStorage?.getItem(key) ?? 'null');
    return Array.isArray(items) ? items : fallback;
  } catch {
    return fallback;
  }
}
