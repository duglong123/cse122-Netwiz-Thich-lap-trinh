import { defaultRouteForRole, ROUTE_TABLE } from '../../../../mpa/routes.js';
import { ROLE_META } from '../../../../components/layout/AcademyShell/AcademyShell.logic.js';

export function createForbiddenPageLogic({ store, query, navigateTo }) {
  const from = query.from || '';
  const known = Object.hasOwn(ROUTE_TABLE, from);
  function getViewModel() {
    const role = store.state.role;
    return {
      role: ROLE_META[role],
      from: known ? ROUTE_TABLE[from].title + ' (' + from + ')' : from || 'Không xác định',
      showLogin: role === 'guest',
    };
  }
  return {
    getViewModel,
    subscribe(fn) {
      fn(getViewModel());
      return store.subscribeEvent('change:state', () => fn(getViewModel()));
    },
    actions: {
      home: () => navigateTo(defaultRouteForRole(store.state.role)),
      login: () => navigateTo('login', known ? { redirect: from } : {}),
    },
  };
}
