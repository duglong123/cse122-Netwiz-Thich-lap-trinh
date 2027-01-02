import assert from 'node:assert/strict';
import { roleRestriction } from '../src/features/admin/pages/UserManagement/UserForm.logic.js';
import { createCatalog } from '../src/features/admin/pages/catalog.logic.js';
import test from 'node:test';
import { createLogic } from '../src/features/admin/pages/AdminDashboard/AdminDashboard.logic.js';
import { createInitialDemoState } from '../src/data/mockData.js';

test('Only Dashboard sees fresh account and course counts. Shared state is unchanged', async t => {
  const state = createInitialDemoState();
  const before = structuredClone(state);
  const db = {
    users: [{ role: 'student', disabled: true }, { role: 'admin' }],
    moderationLogs: [],
    courses: [...state.courses, { id: 'qa', chapters: [] }],
  };
  t.mock.method(globalThis, 'fetch', async url => Response.json(db[new URL(url).pathname.slice(1)]));
  const store = { state, subscribeEvent: () => () => {} };
  let metrics;
  const stop = createLogic({ store }).subscribe(vm => { metrics = Object.fromEntries(vm.metrics); });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(metrics['Khóa học'], db.courses.length);
  assert.equal(metrics['Tổng tài khoản'], 2);
  assert.equal(metrics['Đã vô hiệu hóa'], 1);
  assert.deepEqual(state, before);
  stop();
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
