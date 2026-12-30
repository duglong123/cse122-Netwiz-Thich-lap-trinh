import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseRole, withNetwiz } from './netwiz.mjs';

test('saved topology keeps the old device values after its template changes', async () => {
  await withNetwiz(async ({ page, apiUrl, go }) => {
    const original = { name: 'PC sơ đồ cũ', type: 'PC', ip: '192.168.1.91' };
    const headers = { 'Content-Type': 'application/json' };
    const response = await fetch(`${apiUrl}/devices`, { method: 'POST', headers, body: JSON.stringify(original) });
    assert.equal(response.status, 201);
    const { id } = await response.json();

    await go();
    await chooseRole(page, 'guest', 'student');
    await go('topology-editor');
    await page.getByLabel('Tên sơ đồ mạng').fill('Sơ đồ giữ nguyên');
    await page.getByLabel('Thêm từ thiết bị mẫu').selectOption(id);
    await page.getByRole('button', { name: 'Lưu nháp', exact: true }).click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('netwiz_student_topologies_v1')));
    const before = saved.find((item) => item.title === 'Sơ đồ giữ nguyên');
    assert.ok(before);
    assert.ok(before.topology.nodes.some((node) => node.label === original.name && node.ip === original.ip));

    const updated = await fetch(`${apiUrl}/devices/${id}`, {
      method: 'PATCH', headers, body: JSON.stringify({ name: 'PC phiên bản mới', ip: '192.168.1.92' }),
    });
    assert.equal(updated.status, 200);
    await page.reload();
    await page.getByRole('button', { name: /Sơ đồ của tôi/ }).click();
    await page.getByRole('button', { name: 'Mở', exact: true }).click();
    await page.getByText(original.name, { exact: true }).waitFor();
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem('netwiz_student_topologies_v1')));
    assert.deepEqual(after.find((item) => item.id === before.id).topology, before.topology);
    await page.getByLabel('Thêm từ thiết bị mẫu').selectOption(id);
    assert.equal(await page.getByLabel('Tên PC').inputValue(), 'PC phiên bản mới');
    assert.equal(await page.getByLabel('Địa chỉ IPv4').inputValue(), '192.168.1.92');
  });
});
