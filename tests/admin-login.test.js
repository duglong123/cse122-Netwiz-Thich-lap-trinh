import test from 'node:test';
import assert from 'node:assert/strict';
import { AppStore } from '../src/store/appStore.js';
import { createLoginPageLogic } from '../src/features/guest/pages/LoginPage/LoginPage.logic.js';
import { dashboard } from '../src/features/admin/pages/AdminDashboard/AdminDashboard.logic.js';

test('Dashboard totals and demo login follow managed roles and status', async () => {
  const store = new AppStore();
  const routes = [];
  const account = { id: 'qa', email: 'qa@demo.edu', name: 'QA', role: 'student', disabled: true };
  store.state = { ...store.state, role: 'guest', demoAccounts: [account] };
  const login = createLoginPageLogic({ store, navigateTo: route => routes.push(route) });
  const submit = () => login.actions.submitLogin({ account: account.email, password: 'demo-123' });
  assert.equal(Object.fromEntries(dashboard(store.state).metrics)['Đã vô hiệu hóa'], 1);
  assert.equal(await submit(), false);
  assert.equal(store.state.role, 'guest');
  assert.deepEqual(routes, []);
  store.state.demoAccounts = [{ ...account, disabled: false, role: 'lecturer' }];
  assert.equal(store.loginAs('student', account.id), false);
  assert.equal(await submit(), true);
  assert.equal(store.currentUser.id, 'qa');
  assert.equal(store.state.role, 'lecturer');
  assert.deepEqual(routes, ['lecturer-dashboard']);
});
