import { ROUTE_TABLE } from './routes.js';
export function resolveRouteUrl(routeId, queryParams = {}) {
  const prefix = document.documentElement.dataset.root || '.';
  const entry = ROUTE_TABLE[Object.hasOwn(ROUTE_TABLE, routeId) ? routeId : '404'];
  const query = new URLSearchParams(queryParams).toString();
  return prefix + '/' + entry.path + (query ? '?' + query : '');
}
export function navigateTo(routeId, queryParams) {
  window.location.href = resolveRouteUrl(routeId, queryParams);
}
