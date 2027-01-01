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

test('lecturer lifecycle and role changes apply to the same account', async () => {
  await withNetwiz(async ({ page, go }) => {
    await go();
    await chooseRole(page, 'guest', 'admin');
    await go('admin-user-management');
    const dialog = page.getByRole('dialog');
    const click = (name, root = page) => root.getByRole('button', { name, exact: true }).click();
    const save = () => click('Lưu', dialog);
    await click('Sửa', tableRow(page, 'quan.nm@netwiz.edu.vn'));
    await dialog.getByLabel('Vai trò').selectOption('student');
    await save();
    await dialog.getByText(/chưa thể đổi vai trò/).waitFor();
    await click('Hủy', dialog);

    const email = 'role.qa@example.test';
    const row = tableRow(page, email);
    await click('Thêm giảng viên');
    await dialog.getByLabel('Họ tên').fill('GV thử');
    await dialog.getByLabel('Email').fill(email);
    await dialog.getByLabel('Mã giảng viên').fill('GV-QA');
    await save();
    await click('Sửa', row);
    await dialog.getByLabel('Họ tên').fill('GV đổi vai');
    await save();
    await row.getByText('GV đổi vai').waitFor();
    page.on('dialog', (confirmation) => confirmation.accept());
    await click('Vô hiệu hóa', row);
    await row.getByText('Đã vô hiệu hóa').waitFor();
    await page.reload();
    await click('Kích hoạt lại', row);
    await row.getByText('Đang hoạt động').waitFor();
    for (const role of ['student', 'lecturer']) {
      await click('Sửa', row);
      await dialog.getByLabel('Vai trò').selectOption(role);
      await save();
      await row.getByText(role, { exact: true }).waitFor();
      await page.reload();
      await row.getByText(role, { exact: true }).waitFor();
      await click('Admin');
      await page.getByText((role === 'student' ? 'Student' : 'Lecturer') + ' – GV đổi vai', { exact: true }).click();
      await page.waitForURL((url) => url.hash === '#/' + role + '-dashboard');
      await go(role === 'student' ? 'lecturer-dashboard' : 'student-dashboard');
      await page.getByText(/HTTP 403/).first().waitFor();
      await chooseRole(page, role, 'admin');
      await go('admin-user-management');
    }
  });
});
