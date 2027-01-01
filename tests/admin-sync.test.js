import assert from 'node:assert/strict';
import test from 'node:test';
import { AppStore } from '../src/store/appStore.js';
import { dashboard } from '../src/features/admin/pages/AdminDashboard/AdminDashboard.logic.js';

function session(t) {
  const store = new AppStore();
  const { demoStudent, demoAdmin, lecturers, courses } = store.state;
  const db = {
    users: [demoStudent, demoAdmin, ...lecturers], meta: {},
    courses: structuredClone(courses), moderationLogs: [],
  };
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => data.get(key) ?? null, setItem: (k, v) => data.set(k, v),
  } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  t.mock.method(globalThis, 'fetch', async url =>
    Response.json(db[new URL(url).pathname.slice(1)] ?? []));
  store.updateState({ ...store.state, role: 'admin', currentUserId: demoAdmin.id });
  return { store, db };
}

test('Dashboard counts an API course created after the session started', async t => {
  const { store, db } = session(t);
  db.courses.push({ id: 'qa', chapters: [], collaboratorIds: [] });
  await store.syncFromApi();
  assert.equal(store.apiStatus, 'connected');
  assert.equal(Object.fromEntries(dashboard(store.state).metrics)['Khóa học'], db.courses.length);
});
