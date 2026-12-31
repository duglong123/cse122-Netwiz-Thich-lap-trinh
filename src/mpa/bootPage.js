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
  // Mount shared shell and toasts here.
  const query = Object.fromEntries(new URLSearchParams(window.location.search));
  const logic = createLogic({ store, query, navigateTo });
  const ui = mountUI(document.getElementById('page-root'), logic.actions);
  const unsubscribe = logic.subscribe((vm) => ui.update(vm));
  const stopRole = store.subscribeEvent('change:role', () => {
    if (!access().allowed)
      window.location.replace(resolveRouteUrl(defaultRouteForRole(store.state.role)));
  });
  const sync = (event) => store.reloadFromStorage(event.key);
  window.addEventListener('storage', sync);
  void store.syncFromApi();
  return function destroy() {
    window.removeEventListener('storage', sync);
    stopTheme();
    stopRole();
    unsubscribe();
    ui.destroy?.();
    logic.destroy?.();
  };
}
