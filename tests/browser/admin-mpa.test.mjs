import test from 'node:test';
import assert from 'node:assert/strict';
import { withNetwiz } from './netwiz.mjs';
import { createInitialDemoState } from '../../src/data/mockData.js';
import { dashboard } from '../../src/features/admin/pages/AdminDashboard/AdminDashboard.logic.js';
import { selectLessons } from '../../src/features/admin/pages/ContentModeration/ContentModeration.logic.js';

test('Admin projections never read notes or expose nested private fields', () => {
  const state = createInitialDemoState();
  Object.defineProperty(state, 'notes', { get() { throw Error('private'); } });
  state.courses[0].chapters[0].lessons[0].notes = [{ private: true, text: 'SECRET' }];
  const rows = selectLessons(state);
  assert.doesNotMatch(JSON.stringify([rows, dashboard(state)]), /SECRET/);
  assert.equal(selectLessons(state, 'all', 'CHƯƠNG 4').length, 2);
  assert.equal(selectLessons(state, 'normal', rows[0].title).length, 1);
});

test('Admin MPA guards, metrics, filters, decisions and reload', () =>
  withNetwiz(async ({ page, appUrl, apiUrl }) => {
    const key = 'netwiz_superhero_demo_v3_state';
    const admin = appUrl + '/pages/admin/';
    await page.route('https://fonts.**', route => route.abort());
    await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
    const state = createInitialDemoState();
    state.notes = [{ visibility: 'private', content: 'SECRET' }];
    for (const role of ['guest', 'student', 'lecturer']) {
      await page.evaluate(([key, data]) => localStorage.setItem(key, JSON.stringify(data)),
        [key, { ...state, role }]);
      for (const path of ['dashboard', 'moderation']) {
        await page.goto(admin + path + '.html');
        await page.waitForURL('**/403.html?from=*');
      }
    }
    const click = name => page.getByRole('button', { name, exact: true }).click();
    const users = await (await fetch(apiUrl + '/users')).json();
    const student = users.find(user => user.role === 'student');
    const response = await fetch(apiUrl + '/users/' + student.id, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disabled: true }),
    });
    assert.ok(response.ok);
    // Seed the admin identity before page scripts run, independent of pending 403 requests.
    await page.addInitScript(([key, data]) => {
      if (location.pathname.endsWith('/admin/dashboard.html') && !sessionStorage.getItem('seed-admin')) {
        localStorage.setItem(key, JSON.stringify(data));
        sessionStorage.setItem('seed-admin', '1');
      }
    }, [key, { ...state, role: 'admin', currentUserId: state.demoAdmin.id }]);
    await page.goto(admin + 'dashboard.html');
    await page.locator('.admin-metrics div').filter({ hasText: 'Đã vô hiệu hóa' })
      .locator('dd').filter({ hasText: /^1$/ }).waitFor();
    await page.waitForSelector('dd');
    assert.deepEqual(await page.locator('dd').allTextContents(), [String(users.length),'1','1','3','1','3','7','13','1','0']);
    await click('Kiểm duyệt nội dung');
    await page.waitForURL(admin + 'moderation.html');
    const search = page.getByRole('searchbox');
    await search.fill('ZZZ-no-match');
    await page.getByText('Không tìm thấy học liệu phù hợp.').waitFor();
    await search.fill('Chương 1');
    await page.locator('.review-lesson').first().waitFor();
    await search.fill('');
    await page.getByRole('tab', { name: 'Bình thường' }).click();
    const courseCard = page.locator('.review-course').first();
    const toggle = courseCard.locator(':scope > .review-actions button').first();
    await toggle.click();
    const first = courseCard.locator('.review-lesson').first();
    const original = await first.locator('h4').innerText();
    await first.getByText('Xem chi tiết').click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    assert.equal(await dialog.locator('input,textarea,[contenteditable]').count(), 0);
    assert.doesNotMatch(await page.locator('body').innerText(), /SECRET/);
    await page.keyboard.press('Escape');
    for (const [name, status] of [['Cảnh báo','warned'], ['Khóa','locked'], ['Khôi phục','normal']]) {
      await page.waitForFunction(async () => (await import('/src/store/appStore.js')).appStore.apiStatus === 'connected');
      await first.getByRole('button', { name, exact: true }).click();
      if (status !== 'normal') {
        await dialog.locator('textarea').fill('  ');
        await click('Xác nhận');
        await dialog.getByRole('alert').getByText('Vui lòng nhập lý do kiểm duyệt.').waitFor();
        await dialog.locator('textarea').fill('Kiểm tra ' + name);
      }
      const saved = page.waitForResponse(r => r.url() === apiUrl + '/moderationLogs' && r.request().method() === 'POST');
      await click('Xác nhận');
      assert.equal((await (await saved).json()).moderation.status, status);
      await page.reload();
      await toggle.click();
      await first.waitFor();
      assert.equal(await first.locator('h4').innerText(), original);
      const log = (await (await fetch(apiUrl + '/moderationLogs')).json()).at(-1);
      assert.equal(log.moderation.status, status);
      const expected = { warned: 'Cảnh báo', locked: 'Đã khóa', normal: 'Bình thường' }[status];
      assert.match(await first.locator('p').innerText(), new RegExp('^' + expected));
      const course = await (await fetch(apiUrl + '/courses/' + log.courseId)).json();
      const lesson = course.chapters.find(c => c.id === log.chapterId).lessons.find(l => l.id === log.lessonId);
      assert.equal(lesson.content, state.courses[0].chapters[0].lessons[0].content);
    }
    const originalCourse = await courseCard.locator('h2').innerText();
    for (const [name, status] of [['Cảnh báo','warned'], ['Khóa','locked'], ['Khôi phục','normal']]) {
      await courseCard.locator(':scope > .review-actions').getByRole('button', { name, exact: true }).click();
      await dialog.locator('textarea').fill('QA toàn khóa');
      await click('Xác nhận');
      await dialog.waitFor({state:'hidden'});
      await page.reload();
      assert.equal(await courseCard.locator('h2').innerText(), originalCourse);
      assert.ok(await courseCard.locator(':scope > .review-status.' + (status === 'warned' ? 'flagged' : status)).count());
      const log = (await (await fetch(apiUrl + '/moderationLogs')).json()).at(-1);
      assert.equal(log.scope, 'course');
      assert.equal(log.moderation.status, status);
      await toggle.click();
      await first.locator('.review-status.normal').waitFor();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['moderation','dashboard']) {
      await page.goto(admin + path + '.html');
      await page.waitForSelector('#page-root h1');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('.admin-events li').first().filter({ hasText: 'Khôi phục' }).waitFor();
  }));
