import { existsSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTE_TABLE } from '../src/mpa/routes.js';
import { evaluateRouteAccess } from '../src/mpa/guard.logic.js';
import { reorderItems } from '../src/domain/listReorder.js';
import { processIncomingFiles } from '../src/domain/fileIntake.js';
import { stepForward, stepBackward, extractLayerInspectData } from '../src/domain/packetFlow.js';
import * as graph from '../src/domain/topologyGraph.js';
import { AppStore } from '../src/store/appStore.js';

test('30 routes and four roles', () => {
  assert.equal(Object.keys(ROUTE_TABLE).length, 30);
  for (const { id, access, path } of Object.values(ROUTE_TABLE)) {
    assert.ok(existsSync(path), path);
    for (const currentRole of ['guest', 'student', 'lecturer', 'admin']) {
      assert.equal(
        evaluateRouteAccess({ routeId: id, currentRole }).redirectTo,
        access === 'public' || access === currentRole ? null : '403',
      );
    }
  }
  assert.equal(evaluateRouteAccess({ routeId: 'constructor' }).redirectTo, '404');
});
test('role events, unsubscribe and local persistence', () => {
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) },
  });
  const store = new AppStore();
  let changes = 0;
  const stop = store.subscribeEvent('change:role', () => changes++);
  store.loginAs('student');
  store.toggleLessonComplete('test');
  assert.equal(new AppStore().state.role, 'student');
  stop();
  store.logout();
  assert.equal(changes, 1);
});
test('reorder immutable', () => {
  const a = Object.freeze([1, 2, 3]);
  assert.deepEqual(reorderItems(a, 0, 2), [2, 3, 1]);
  assert.deepEqual(reorderItems(a, 0, 2, 'swap'), [3, 2, 1]);
  assert.equal(reorderItems(a, -1, 2), a);
});
test('file validation and totals', () => {
  const f = { name: 'a.png', webkitRelativePath: 'x/a.png', size: 4, type: 'image/png' };
  const result = processIncomingFiles({
    accept: { 'image/*': ['.png'] },
    rawFiles: [f, f, { name: 'a.exe', size: 1 }, { ...f, size: 9 }],
    maxSize: 5,
  });
  assert.equal(result.rejections.length, 3);
  assert.deepEqual(result.stats, { fileCount: 1, folderCount: 1, totalBytes: 4 });
});
test('graph edges and anchored zoom', () => {
  const start = { nodes: [{ id: 1 }, { id: 2 }], links: [] };
  const next = graph.addLink(start, { id: 'a', fromId: 1, toId: 2 });
  assert.equal(graph.addLink(next, { id: 'b', fromId: 2, toId: 1 }).links.length, 1);
  assert.deepEqual(graph.removeNode(next, 1).links, []);
  assert.equal(start.links.length, 0);
  const point = { clientX: 30, clientY: 40, rect: { left: 2, top: 3 }, view: { x: 4, y: 5, zoom: 1 } };
  assert.deepEqual(
    graph.screenToWorld(point),
    graph.screenToWorld({ ...point, view: graph.zoomAtPoint({ ...point, nextZoomRaw: 4 }) }),
  );
});
test('packet playback boundaries', () => {
  assert.equal(stepForward([1, 2], 1, { loop: true }), 0);
  assert.equal(stepBackward([1], 0), 0);
  assert.equal(extractLayerInspectData({ layers: [{ id: 1, value: 'Frame' }] }, 1).pdu, 'Frame');
});
