import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseRole, tableRow, withNetwiz } from './netwiz.mjs';

test('device list can recover from an offline API and a missing devices endpoint', async () => {
  await withNetwiz(async ({ page, apiUrl, go }) => {
    await go();
    await chooseRole(page, 'guest', 'admin');
    const endpoint = apiUrl + '/devices';
    let failure = 'offline';
    await page.route(endpoint, (route) => {
      if (failure === 'offline') return route.abort('connectionrefused');
      return route.fulfill({ status: 404, json: { error: 'Not found' } });
    });
    await go('admin-device-config');
    await page.getByText(/Không thể tải danh mục thiết bị/).waitFor();
    const add = page.getByRole('button', { name: 'Thêm thiết bị', exact: true });
    assert.equal(await add.isDisabled(), true);
    const retry = page.getByRole('button', { name: 'Thử lại', exact: true });
    failure = 'missing';
    await retry.click();
    await page.getByText(/Mock API chưa có danh mục/).waitFor();
    await page.unroute(endpoint);
    await retry.click();
    await tableRow(page, 'PC-01').waitFor();
    assert.equal(await add.isEnabled(), true);
  });
});
