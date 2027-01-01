import { computeShellViewModel } from '../components/layout/AcademyShell/AcademyShell.logic.js';
import { mountAcademyShell } from '../components/layout/AcademyShell/AcademyShell.ui.js';
import { mountToastContainer } from '../components/ui/DataFeedback/ToastContainer.ui.js';
import { hydrateIcons } from '../components/ui/icons.ui.js';
import { appStore as store } from '../store/appStore.js';
import { evaluateRouteAccess } from './guard.logic.js';
import { defaultRouteForRole } from './routes.js';
import { navigateTo, resolveRouteUrl } from './links.js';
import { initThemeSync } from './themeSync.ui.js';

export function bootPage({ routeId, createLogic, mountUI }) {
  const access = () => evaluateRouteAccess({ routeId, currentRole: store.state.role ?? 'guest' });
  const { allowed, redirectTo } = access();
  if (!allowed) {
    window.location.replace(resolveRouteUrl(redirectTo, { from: routeId }));
    return;
  }
  const stopTheme = initThemeSync(store);

  const shellVM = () =>
    computeShellViewModel({
      state: store.state,
      apiStatus: store.apiStatus,
      theme: store.theme,
      calmMode: store.calmMode,
      activeRouteId: routeId,
      resolveUrl: resolveRouteUrl,
    });
  const shell = mountAcademyShell(
    {
      headerEl: document.getElementById('shell-header'),
      footerEl: document.getElementById('shell-footer'),
    },
    shellVM(),
    {
      onRole: (role) => (role === 'guest' ? store.logout() : store.loginAs(role)),
      onLecturer: (id) => store.switchActiveLecturer(id),
      onReset: () => store.resetDemoData(),
      onTheme: () => store.toggleTheme(),
      onCalm: () => store.toggleCalmMode(),
      onSync: () => store.syncFromApi(),
    },
  );
  const stops = ['state', 'display', 'api'].map((topic) =>
    store.subscribeEvent('change:' + topic, () => shell.update(shellVM())),
  );
  const toast = mountToastContainer(document.getElementById('toast-root'), {
    getToasts: () => store.toasts,
    onDismiss: (id) => store.dismissToast(id),
    subscribeToasts: (fn) => store.subscribeEvent('change:toasts', fn),
  });
  hydrateIcons();
  const query = Object.fromEntries(new URLSearchParams(window.location.search));
  const logic = createLogic({ store, query, navigateTo });
  const ui = mountUI(document.getElementById('page-root'), logic.actions);
  const unsubscribe = logic.subscribe((vm) => ui.update(vm));
  const stopRole = store.subscribeEvent('change:role', () => {
    if (!access().allowed)
      window.location.replace(resolveRouteUrl(defaultRouteForRole(store.state.role)));
  });
  const sync = (event) => store.reloadFromStorage(event.key);
  const checkSession = () => store.refreshSession();
  window.addEventListener('focus', checkSession);
  window.addEventListener('storage', sync);
  void store.syncFromApi();
  return function destroy() {
    window.removeEventListener('focus', checkSession);
    window.removeEventListener('storage', sync);
    stops.forEach((stop) => stop());
    shell.destroy();
    toast.destroy();
    stopTheme();
    stopRole();
    unsubscribe();
    ui.destroy?.();
    logic.destroy?.();
  };
}
