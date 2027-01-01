import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseRole, tableRow, withNetwiz } from './netwiz.mjs';

test('device creation and edits persist after reload with the same id', async () => {
  await withNetwiz(async ({ page, apiUrl, go }) => {
    await go();
    await chooseRole(page, 'guest', 'admin');
    await go('admin-device-config');
    await tableRow(page, 'PC-01').waitFor();
    const name = 'PC kiểm thử lưu';
    const dialog = page.getByRole('dialog');
    await page.getByRole('button', { name: 'Thêm thiết bị', exact: true }).click();
    await dialog.getByLabel('Tên mẫu').fill(name);
    await dialog.getByLabel('IPv4 mặc định').fill('192.168.1.91');
    await dialog.getByRole('button', { name: 'Lưu', exact: true }).click();
    await tableRow(page, name).waitFor();
    const findDevice = async () => (await (await fetch(apiUrl + '/devices')).json()).find((device) => device.name === name);
    const created = await findDevice();
    assert.equal(created.ip, '192.168.1.91');

    await page.reload();
    await tableRow(page, name).getByRole('button', { name: 'Sửa', exact: true }).click();
    await dialog.getByLabel('IPv4 mặc định').fill('192.168.1.92');
    await dialog.getByRole('button', { name: 'Lưu', exact: true }).click();
    await tableRow(page, name).getByText('192.168.1.92').waitFor();
    await page.reload();
    await tableRow(page, name).getByText('192.168.1.92').waitFor();
    const edited = await findDevice();
    assert.equal(edited.id, created.id);
    assert.equal(edited.ip, '192.168.1.92');
  });
});
