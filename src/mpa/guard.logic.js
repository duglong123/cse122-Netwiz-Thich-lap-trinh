import { ROUTE_TABLE } from './routes.js';
export function evaluateRouteAccess({ routeId, currentRole }) {
  if (!Object.hasOwn(ROUTE_TABLE, routeId)) return { allowed: false, redirectTo: '404' };
  const { access } = ROUTE_TABLE[routeId];
  const allowed = access === 'public' || access === currentRole;
  return { allowed, redirectTo: allowed ? null : '403' };
}
