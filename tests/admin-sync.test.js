import assert from 'node:assert/strict';
import { teachingCourses } from '../src/features/lecturer/lecturerData.logic.js';
import { roleRestriction } from '../src/features/admin/pages/UserManagement/UserForm.logic.js';
import { createCatalog } from '../src/features/admin/pages/catalog.logic.js';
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

test('Lecturer sees assigned course and edited metadata without losing local lessons', async t => {
  const { store, db } = session(t);
  const currentUserId = store.state.lecturers[0].id;
  const course = { id: 'qa', code: 'QA', title: 'First', chapters: [], collaboratorIds: [currentUserId] };
  db.courses.push(course);
  await store.syncFromApi();
  store.loginAs('lecturer', currentUserId);
  const assigned = () => teachingCourses(store.state).find(row => row.id === course.id);
  assert.equal(assigned().title, 'First');
  assigned().chapters.push({ id: 'local', lessons: [] });
  Object.assign(course, { title: 'Revised', updatedAt: '2030-01-01T00:00:00Z' });
  await store.syncFromApi();
  assert.equal(assigned().title, 'Revised');
  assert.equal(assigned().chapters[0].id, 'local');
  assert.ok(!teachingCourses({ ...store.state, currentUserId: 'other' }).includes(assigned()));
});

test('Only active students and lecturers without dependencies may change role', () => {
  for (const role of ['student', 'lecturer', 'admin', 'guest']) {
    for (const disabled of [false, true]) {
      const user = { id: 'qa', role, disabled };
      assert.equal(!roleRestriction(user, [], []), !disabled && ['student', 'lecturer'].includes(role));
      assert.ok(roleRestriction(user, [], [{ collaboratorIds: ['qa'] }]));
      assert.ok(roleRestriction(user, [{ lecturerId: 'qa', students: [user] }], []));
    }
  }
});

test('Quick role selection handles unavailable accounts without bypassing explicit IDs', t => {
  const { store, db } = session(t);
  const [first, second] = store.state.lecturers;
  store.state.lecturers = [];
  assert.equal(store.loginAs('lecturer'), false);
  store.state.demoAccounts = db.users.map(u => ({ ...u, disabled: u.role === 'lecturer' }));
  assert.equal(store.loginAs('lecturer'), false);
  store.state.demoAccounts.find(u => u.id === second.id).disabled = false;
  assert.equal(store.loginAs('lecturer', first.id), false);
  store.loginAs('lecturer');
  assert.equal(store.currentUser.id, second.id);
});

for (const change of [{ disabled: true }, { role: 'lecturer' }]) {
  test('Refresh an existing student session after ' + JSON.stringify(change), async t => {
    const { store, db } = session(t);
    await store.syncFromApi();
    store.loginAs('student');
    const other = new AppStore();
    assert.equal(other.state.role, 'student');
    db.users = db.users.map(u => u.id === other.state.currentUserId ? { ...u, ...change } : u);
    await other.syncFromApi();
    assert.equal(other.state.role, 'guest');
    store.reloadFromStorage();
    assert.equal(store.state.role, 'guest');
  });
}

test('Returning to a tab rechecks the active account', async t => {
  const { store, db } = session(t);
  await store.syncFromApi();
  store.loginAs('student');
  await store.refreshSession();
  assert.equal(store.state.role, 'student');
  db.users = db.users.map(u => ({ ...u, disabled: true }));
  await store.refreshSession();
  assert.equal(store.state.role, 'guest');
});

test('Paging clamps the last page and resets on filter changes', async () => {
  let list = Array.from({ length: 21 }, (_, i) => String(i));
  const catalog = createCatalog(async () => list, (item, f) => item.includes(f.query || ''), 10);
  let vm;
  const stop = catalog.subscribe(value => { vm = value; });
  await catalog.actions.load();
  catalog.actions.move(2);
  assert.deepEqual(vm.rows, ['20']);
  list = list.slice(0, 20);
  await catalog.actions.load();
  assert.equal(vm.page, 2);
  catalog.actions.filter('query', '19');
  assert.deepEqual(vm.rows, ['19']);
  assert.equal(vm.page, 1);
  catalog.actions.reset();
  assert.equal(vm.pages, 2);
  stop();
});

test('Device and course pages are independent and summaries use every match', async () => {
  const make = () => createCatalog(async () => Array.from({ length: 31 }, (_, i) => i), () => true);
  const devices = make(), courses = make();
  let left, right;
  const stopA = devices.subscribe(vm => { left = vm; });
  const stopB = courses.subscribe(vm => { right = vm; });
  await Promise.all([devices.actions.load(), courses.actions.load()]);
  devices.actions.move(1);
  assert.equal(left.rows[0], 10);
  assert.equal(left.results.length, 31);
  assert.equal(right.page, 1);
  stopA();
  stopB();
});
