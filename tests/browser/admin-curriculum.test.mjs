import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseRole, tableRow, withNetwiz } from './netwiz.mjs';

test('admin creates a course with a unique code', async () => {
  await withNetwiz(async ({ page, go, apiUrl }) => {
    await go();
    await chooseRole(page, 'guest', 'admin');
    await go('admin-device-config');
    const dialog = page.getByRole('dialog');
    const save = () => dialog.getByRole('button', { name: 'Lưu', exact: true }).click();
    await page.getByRole('button', { name: 'Tạo khóa học' }).click();
    await dialog.getByLabel('Mã khóa học').fill(' cn-101 ');
    await dialog.getByLabel('Tên khóa học').fill('Khóa kiểm thử');
    await save();
    await dialog.getByText('Mã khóa học đã tồn tại.').waitFor();
    await dialog.getByLabel('Mã khóa học').fill('qa-52');
    await save();
    await tableRow(page, 'QA-52').waitFor();
    await page.reload();
    await tableRow(page, 'QA-52').getByText('Khóa kiểm thử').waitFor();
    const courses = await (await fetch(apiUrl + '/courses')).json();
    assert.equal(courses.filter((item) => item.code === 'QA-52').length, 1);
  });
});
