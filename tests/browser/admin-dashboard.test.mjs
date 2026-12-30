import { test } from 'node:test';
import { chooseRole, withNetwiz } from './netwiz.mjs';

test('dashboard shows the API account count and reports a failed request', async () => {
  await withNetwiz(async ({ page, go, apiUrl }) => {
    await go();
    await chooseRole(page, 'guest', 'admin');
    const count = (await (await fetch(apiUrl + '/users')).json()).length;
    const card = page.locator('.admin-stat-content').filter({ hasText: 'Người dùng' });
    await card.getByText(String(count), { exact: true }).waitFor();
    await go('admin-device-config');
    await page.getByRole('heading', { name: 'Danh mục chương trình học' }).waitFor();
    await page.route(apiUrl + '/users', (route) => route.abort());
    await go('admin-dashboard');
    await card.getByText('Không tải được số tài khoản').waitFor();
  });
});
