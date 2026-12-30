import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseRole, tableRow, withNetwiz } from './netwiz.mjs';

test('student account survives create, edit, disable and reactivate across reloads', async () => {
  await withNetwiz(async ({ page, apiUrl, go }) => {
    await go();
    await chooseRole(page, 'guest', 'admin');
    await go('admin-user-management');
    const email = 'student.qa@example.test';
    const editedName = 'Sinh viên đã chỉnh sửa';
    const dialog = page.getByRole('dialog');
    const button = (name, root = page) => root.getByRole('button', { name, exact: true });

    await button('Thêm sinh viên').click();
    await dialog.getByLabel('Họ tên').fill('Sinh viên kiểm thử');
    await dialog.getByLabel('Email').fill(email);
    await dialog.getByLabel('Mã sinh viên').fill('QA-SV-01');
    await button('Lưu', dialog).click();
    await tableRow(page, email).waitFor();
    const findAccount = async () => (await (await fetch(apiUrl + '/users')).json()).find((user) => user.email === email);
    const created = await findAccount();
    assert.equal(created.role, 'student');

    await page.reload();
    await button('Sửa', tableRow(page, email)).click();
    await dialog.getByLabel('Họ tên').fill(editedName);
    await button('Lưu', dialog).click();
    await tableRow(page, editedName).waitFor();
    await page.reload();
    await tableRow(page, editedName).waitFor();
    assert.equal((await findAccount()).id, created.id);

    page.on('dialog', (confirmation) => confirmation.accept());
    await button('Vô hiệu hóa', tableRow(page, email)).click();
    await button('Kích hoạt lại', tableRow(page, email)).waitFor();
    await page.reload();
    await tableRow(page, email).getByText('Đã vô hiệu hóa', { exact: true }).waitFor();
    assert.equal((await findAccount()).disabled, true);

    await button('Kích hoạt lại', tableRow(page, email)).click();
    await button('Vô hiệu hóa', tableRow(page, email)).waitFor();
    await page.reload();
    await tableRow(page, email).getByText('Đang hoạt động', { exact: true }).waitFor();
    assert.equal((await findAccount()).disabled, false);
  });
});
