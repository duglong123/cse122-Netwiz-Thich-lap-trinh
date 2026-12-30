import { test } from 'node:test';
import { chooseRole, withNetwiz } from './netwiz.mjs';

const adminRoutes = [
  ['admin-user-management', 'Quản lý người dùng'],
  ['admin-device-config', 'Cấu hình thiết bị mẫu'],
];

test('admin routes enforce role access and unknown routes show 404', async () => {
  await withNetwiz(async ({ page, go }) => {
    await go();
    for (const [from, to] of [
      ['guest', 'student'], ['student', 'lecturer'], ['lecturer', 'admin'],
    ]) {
      for (const [route] of adminRoutes) {
        await go(route);
        await page.getByText(/HTTP 403/).first().waitFor();
      }
      await chooseRole(page, from, to);
    }
    for (const [route, heading] of adminRoutes) {
      await go(route);
      await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    }
    await go('qa-unknown-netwiz-route');
    await page.getByText(/HTTP 404/).first().waitFor();
  });
});
