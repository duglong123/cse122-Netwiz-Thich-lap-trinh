import test from 'node:test';
import assert from 'node:assert/strict';
import { createTopologyEditorLogic } from '../src/features/student/pages/TopologyEditor/TopologyEditor.logic.js';

test('Changing or losing the device catalog leaves saved topology snapshots intact', async t => {
  const data = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  const device = { id: 'qa', name: 'Lab PC', type: 'PC', ip: '10.10.1.9' };
  async function open(loadDevices) {
    const editor = createTopologyEditorLogic({ store: { addToast() {} }, loadDevices });
    const stop = editor.subscribe(() => {});
    t.after(stop);
    await new Promise(resolve => setImmediate(resolve));
    return editor;
  }
  const first = await open(async () => [device]);
  const choice = first.getViewModel().board.devices.find(d => d.templateId === device.id);
  first.actions.onRequestAddNode({ ...choice, x: 170, y: 200 });
  first.actions.saveTopology();
  const id = first.getViewModel().savedItems[0].id;
  device.name = 'Changed';
  device.ip = '10.10.1.10';
  for (const load of [async () => [device], async () => { throw new Error('offline'); }]) {
    const reopened = await open(load);
    reopened.actions.requestLoadSaved(id);
    const board = reopened.getViewModel().board;
    assert.ok(board.devices.length);
    assert.equal(board.nodes.find(n => n.label === 'Lab PC').ip, '10.10.1.9');
  }
});
