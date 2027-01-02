import test from 'node:test';
import assert from 'node:assert/strict';
import { withNetwiz } from './netwiz.mjs';
import { createInitialDemoState } from '../../src/data/mockData.js';

const key = 'netwiz_superhero_demo_v3_state';
const accounts = '/pages/admin/user-management.html';
const devices = '/pages/admin/device-config.html';
const button = (parent, name) => parent.getByRole('button', { name, exact: true });
const field = (page, name) => page.locator('form [name="' + name + '"]');
const row = (page, value) => page.locator('tbody tr').filter({ hasText: value });
const dialog = page => page.getByRole('dialog');
const json = async (api, path) => (await fetch(api + '/' + path)).json();
async function setup(page, appUrl) {
  await page.route('https://fonts.**', route => route.abort());
  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
  const state = createInitialDemoState();
  await page.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)),
    [key, { ...state, role: 'admin', currentUserId: state.demoAdmin.id }]);
}
async function save(page, label = 'Lưu') {
  await button(dialog(page), label).click();
  await dialog(page).waitFor({ state: 'hidden' });
}

test('Both admin URLs reject other roles and allow admin', () =>
  withNetwiz(async ({ page, appUrl }) => {
    await setup(page, appUrl);
    for (const role of ['guest', 'student', 'lecturer', 'admin']) {
      await page.evaluate(([k, role]) => {
        localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), role }));
      }, [key, role]);
      for (const path of [accounts, devices]) {
        await page.goto(appUrl + path);
        if (role === 'admin') {
          await page.locator('#page-root h1').waitFor();
          assert.equal(page.url(), appUrl + path);
        } else {
          await page.waitForURL('**/403.html?from=*');
        }
      }
    }
  }));

test('Create accounts, reject duplicates and keep identity through edits', () =>
  withNetwiz(async ({ page, appUrl, apiUrl }) => {
    await setup(page, appUrl);
    await page.goto(appUrl + accounts);
    for (const [role, title] of [['student','sinh viên'],['lecturer','giảng viên']]) {
      const email = role + '@demo.edu';
      const code = role + '-99';
      await button(page, 'Thêm ' + title).click();
      const submit = button(dialog(page), 'Lưu');
      for (const [name, value, error] of [
        ['name', '   ', 'nhập họ tên'],
        ['name', 'Đỗ Mỹ Hạnh', 'nhập email'],
        ['email', email, 'nhập mã'],
        ['code', code, null],
        ['email', 'a@', 'không hợp lệ'],
        ['email', 'ADMIN.QA@netwiz.edu.vn', 'đã được sử dụng'],
        ['email', email, null],
        ['code', 'ADM-001', 'đã được sử dụng'],
      ]) {
        await field(page, name).fill(value);
        if (error) {
          await submit.click();
          await dialog(page).getByText(error, { exact: false }).waitFor();
        }
      }
      await field(page,'code').fill(code);
      await save(page);
      const first = (await json(apiUrl, 'users')).find(u => u.email === email);
      assert.equal(first.role, role);
      await page.reload();
      await button(row(page,email),'Sửa').click();
      await field(page,'name').fill('Tên mới');
      await save(page);
      await page.reload();
      await row(page,email).getByText('Tên mới').waitFor();
      assert.equal((await json(apiUrl,'users')).find(u => u.email === email).id, first.id);
    }
  }));

test('Soft deletion, protected accounts and eligible role changes', () =>
  withNetwiz(async ({ page, appUrl, apiUrl }) => {
    await setup(page, appUrl);
    const email = 'eligible@demo.edu';
    await fetch(apiUrl + '/users', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'QA Demo', role: 'student', code: 'QA-01', email }),
    });
    await page.goto(appUrl + accounts);
    const target = row(page,email);
    await target.waitFor();
    assert.equal(await row(page,'ADM-001').getByRole('button').count(), 1);
    for (const [action, next] of [['Vô hiệu hóa','Kích hoạt lại'],['Kích hoạt lại','Vô hiệu hóa']]) {
      await button(target, action).click();
      await save(page,'Xác nhận');
      await page.reload();
      await button(target, next).waitFor();
      const record = (await json(apiUrl,'users')).find(u => u.email === email);
      assert.equal(record.disabled, action === 'Vô hiệu hóa');
    }
    await button(target, 'Sửa').click();
    await field(page, 'role').selectOption('lecturer');
    await save(page);
    await page.reload();
    await target.getByText('Giảng viên', { exact: true }).waitFor();
    await button(row(page, 'GV-0102'), 'Sửa').click();
    await field(page,'role').selectOption('student');
    await button(dialog(page),'Lưu').click();
    await dialog(page).getByText(/đang phụ trách/).waitFor();
  }));

test('Device validation, failed write, retry, edit and reload', () =>
  withNetwiz(async ({ page, appUrl, apiUrl }) => {
    await setup(page, appUrl);
    await page.goto(appUrl + devices);
    const table = page.locator('table').first();
    await table.waitFor();
    await button(page,'Thêm thiết bị').click();
    await field(page,'name').fill('QA Router');
    await field(page,'type').selectOption('Router');
    await field(page,'ip').fill('999.0.0.1');
    await button(dialog(page),'Lưu').click();
    await dialog(page).getByText(/IPv4 không hợp lệ/).waitFor();
    await field(page,'ip').fill('10.0.0.1');
    const url = apiUrl + '/devices';
    await page.route(url, route => route.request().method() === 'POST'
      ? route.fulfill({ status: 503 }) : route.continue());
    await button(dialog(page),'Lưu').click();
    await button(dialog(page),'Thử lưu lại').waitFor();
    assert.equal(await field(page,'name').inputValue(), 'QA Router');
    await page.unroute(url);
    await save(page,'Thử lưu lại');
    const match = async () => (await json(apiUrl,'devices')).filter(d => d.name === 'QA Router');
    const [first] = await match();
    assert.equal(first.type, 'Router');
    await page.reload();
    await button(row(page,'QA Router'),'Sửa').click();
    await field(page,'ip').fill('10.0.0.2');
    await save(page);
    await page.reload();
    await row(page,'QA Router').getByText('10.0.0.2').waitFor();
    assert.deepEqual(await match(), [{ ...first, ip: '10.0.0.2' }]);
  }));

test('Course creation and metadata updates preserve lessons and collaborators', () =>
  withNetwiz(async ({ page, appUrl, apiUrl }) => {
    await setup(page, appUrl);
    const [before] = await json(apiUrl,'courses');
    await page.goto(appUrl + devices);
    await button(page,'Tạo khóa học').click();
    await field(page,'code').fill(before.code.toLowerCase());
    await field(page,'title').fill('Kiểm tra danh mục');
    await button(dialog(page),'Lưu').click();
    await dialog(page).getByText(/đã tồn tại/).waitFor();
    await field(page,'code').fill('qa-42');
    const lecturer = await field(page,'lecturer').inputValue();
    await save(page);
    await page.reload();
    await row(page,'QA-42').waitFor();
    const created = (await json(apiUrl,'courses')).find(c => c.code === 'QA-42');
    assert.deepEqual(created.chapters, []);
    assert.deepEqual(created.collaboratorIds, [lecturer]);
    assert.equal(created.isPublic, false);
    await button(row(page,before.code),'Sửa khóa học').click();
    await field(page,'title').fill('Tên khóa đã sửa');
    await save(page);
    await page.reload();
    await row(page,'Tên khóa đã sửa').waitFor();
    const after = await json(apiUrl,'courses/' + before.id);
    assert.equal(after.title, 'Tên khóa đã sửa');
    for (const k of ['chapters','collaboratorIds','isPublic','enrolledCount'])
      assert.deepEqual(after[k], before[k]);
  }));

test('Retry both lists and check page width at five viewports', () =>
  withNetwiz(async ({ page, appUrl, apiUrl }) => {
    await setup(page, appUrl);
    for (const [path, endpoint] of [[accounts,'users'],[devices,'devices']]) {
      const url = apiUrl + '/' + endpoint;
      await page.route(url, route => route.abort());
      await page.goto(appUrl + path);
      await button(page,'Thử lại').waitFor();
      await page.unroute(url);
      await button(page,'Thử lại').click();
      await page.locator('tbody tr').first().waitFor();
      for (const width of [320,390,768,1024,1440]) {
        await page.setViewportSize({width,height:844});
        const size = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(size <= width, path + ' overflows ' + width + 'px: ' + size);
      }
    }
  }));

test('Bounded rendering at 100, 500 and 1000 rows per catalog', () =>
  withNetwiz(async ({ page, appUrl, apiUrl }) => {
    await setup(page, appUrl);
    let count;
    for (const path of ['users', 'devices', 'courses']) {
      const seed = await json(apiUrl, path);
      await page.route(apiUrl + '/' + path, route => {
        const rows = Array.from({ length: count }, (_, i) => ({
          ...seed[0], id: 'qa-' + i, name: 'Sample ' + i, code: 'QA-' + i,
          title: 'Sample ' + i, chapters: [], email: i + '@demo.edu',
        }));
        if (path === 'users') rows[0] = seed.find(user => user.role === 'admin');
        return route.fulfill({ json: rows });
      });
    }
    for (count of [100, 500, 1000]) {
      for (const path of [accounts, devices]) {
        const start = Date.now();
        await page.goto(appUrl + path, { waitUntil: 'domcontentloaded' });
        const pagers = page.locator('.catalog-pager');
        const expected = path === accounts ? 1 : 2;
        await pagers.nth(expected - 1).getByText('Trang 1 / ' + count / 10, { exact: true }).waitFor();
        for (let i = 0; i < expected; i++) {
          const table = page.locator('.catalog-table').nth(i);
          await table.waitFor();
          assert.equal(await table.locator('tbody tr').count(), 10);
        }
        console.log(path, count, 'rows per catalog, navigation to tables (ms)', Date.now() - start);
        await button(pagers.first(), 'Trang sau').click();
        await page.locator('table').first().getByText('Sample 10', { exact: true }).waitFor();
        if (expected === 2) assert.match(await pagers.last().innerText(), /Trang 1 /);
        const search = page.locator('.catalog-filters input').first();
        await search.fill('Sample ' + (count - 1));
        assert.equal(await page.locator('table').first().locator('tbody tr').count(), 1);
        await search.fill('');
        assert.match(await pagers.first().innerText(), /Trang 1 /);
      }
    }
  }));

test('Admin creates a course on mobile and Dashboard counts it', () =>
  withNetwiz(async ({ page, appUrl, apiUrl }) => {
    await setup(page, appUrl);
    await page.setViewportSize({ width: 390, height: 680 });
    await page.goto(appUrl + devices);
    await button(page,'Tạo khóa học').click();
    assert.equal(await dialog(page).evaluate(el => el.scrollWidth <= el.clientWidth), true);
    await page.getByLabel('Mã khóa học', { exact: true }).fill('AZ-39');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.name), 'title');
    await field(page,'title').fill('Lớp mạng thử nghiệm');
    await save(page);
    const total = (await json(apiUrl, 'courses')).length;
    await page.goto(appUrl + '/pages/admin/dashboard.html');
    await page.locator('dt').filter({ hasText: /^Khóa học$/ }).locator('..').locator('dd')
      .filter({ hasText: new RegExp('^' + total + '$') }).waitFor();
  }));

test('Device disable, restore and confirmed deletion persist in Mock API', () =>
  withNetwiz(async ({ page, appUrl, apiUrl }) => {
    const name = 'QA device lifecycle';
    const response = await fetch(apiUrl + '/devices', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, type: 'Switch', ip: null }),
    });
    assert.ok(response.ok);
    const { id } = await response.json();
    const endpoint = apiUrl + '/devices/' + id;
    await setup(page, appUrl);
    await page.goto(appUrl + devices);
    const target = row(page, name);
    await button(target, 'Vô hiệu hóa').waitFor();
    assert.equal(await button(target, 'Xóa vĩnh viễn').count(), 0);
    for (const [action, disabled] of [
      ['Vô hiệu hóa', true], ['Kích hoạt lại', false], ['Vô hiệu hóa', true],
    ]) {
      await button(target, action).click();
      await save(page, 'Xác nhận');
      await page.reload();
      await button(target, disabled ? 'Kích hoạt lại' : 'Vô hiệu hóa').waitFor();
      assert.equal((await json(apiUrl, 'devices/' + id)).disabled, disabled);
    }
    await page.getByLabel('Trạng thái thiết bị').selectOption('active');
    await target.waitFor({ state: 'hidden' });
    await page.getByLabel('Trạng thái thiết bị').selectOption('disabled');
    await button(target, 'Xóa vĩnh viễn').click();
    await button(dialog(page), 'Hủy').click();
    assert.ok((await fetch(endpoint)).ok);
    await button(target, 'Xóa vĩnh viễn').click();
    await field(page, 'confirmation').fill('Sai tên');
    await button(dialog(page), 'Xóa vĩnh viễn').click();
    await dialog(page).getByText('Tên xác nhận chưa đúng.').waitFor();
    assert.ok((await fetch(endpoint)).ok);
    await field(page, 'confirmation').fill(name);
    await page.route(endpoint, route => route.request().method() === 'DELETE'
      ? route.fulfill({ status: 503 }) : route.continue());
    await button(dialog(page), 'Xóa vĩnh viễn').click();
    await button(dialog(page), 'Thử lưu lại').waitFor();
    assert.ok((await fetch(endpoint)).ok);
    assert.equal(await field(page, 'confirmation').inputValue(), name);
    await page.unroute(endpoint);
    await save(page, 'Thử lưu lại');
    assert.equal((await fetch(endpoint)).status, 404);
    await page.reload();
    await page.locator('table').first().waitFor();
    assert.equal(await target.count(), 0);
  }));
