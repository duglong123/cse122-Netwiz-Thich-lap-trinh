const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const base = process.env.NETWIZ_TEST_URL || 'http://127.0.0.1:5173';
const routes = ['dashboard', 'classrooms', 'grading', 'knowledge', 'topology-builder', 'exercise-build', 'proposals', 'analytics'];

async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/*', (route) =>
      route.request().url().startsWith(base + '/') ? route.continue() : route.abort());
    const go = async (route) => {
      await page.goto(base + '/pages/lecturer/' + route + '.html');
      await page.locator('#page-root h1').waitFor();
    };
    const button = (name) => page.getByRole('button', { name, exact: true });
    const click = (name) => button(name).click();
    const tab = (name) => page.getByRole('tab', { name, exact: true }).click();
    const data = () => page.evaluate(() => JSON.parse(localStorage.getItem('netwiz_superhero_demo_v3_state')));
    const lecturer = async (id) => {
      const person = (await data()).lecturers.find((item) => item.id === id);
      await click('Đổi vai trò');
      await click(person.name);
    };

    for (const route of routes) {
      await go(route);
      await page.waitForURL('**/403.html?from=*');
    }
    await click('Đổi vai trò');
    await click('Giảng viên');
    for (const route of routes) {
      await go(route);
      assert.match(page.url(), /pages\/lecturer\//);
      for (const width of [360, 1280]) {
        await page.setViewportSize({ width, height: 850 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, route + ' at ' + width);
      }
    }

    await go('classrooms');
    await click('Tạo lớp');
    await page.getByLabel('Tên lớp').fill('Lớp kiểm thử');
    await page.getByLabel('Mã lớp').fill('nw-qa');
    await page.getByLabel('Học kỳ').fill('2026–2027');
    await click('Lưu');
    assert((await data()).classrooms.some((item) => item.code === 'NW-QA'));
    await click('Lưu trữ lớp');
    assert.equal((await data()).classrooms.find((item) => item.code === 'NW-QA').status, 'archived');

    await page.goto(base + '/pages/lecturer/grading.html?submissionId=S24031');
    await page.locator('.nw-topo-viewport').waitFor();
    assert.equal(await button('Đặt lại').count(), 0);
    await page.getByLabel('Điểm / 30').fill('28');
    await page.getByLabel('Nhận xét').fill('');
    await click('Yêu cầu làm lại');
    await page.getByRole('alert').getByText('Nhập nhận xét hướng dẫn làm lại.').waitFor();
    await page.getByLabel('Nhận xét').fill('Bổ sung cấu hình IP.');
    await click('Yêu cầu làm lại');
    assert.equal((await data()).submissions.find((item) => item.id === 'S24031').score, 28);

    await go('proposals');
    async function propose(text) {
      await click('Tạo đề xuất');
      const lessonId = await page.getByLabel('Bài học', { exact: true }).inputValue();
      await page.getByLabel('Nội dung sau chỉnh sửa').fill(text);
      await page.getByLabel('Lý do đề xuất').fill(text);
      await click('Gửi đề xuất');
      return { id: (await data()).proposals[0].id, lessonId };
    }
    const findLesson = (state, id) => state.courses.flatMap((course) => course.chapters)
      .flatMap((chapter) => chapter.lessons).find((lesson) => lesson.id === id);
    const card = (summary) => page.locator('section').filter({ has: page.getByText(summary, { exact: true }) }).first();
    const approved = await propose('Nội dung kiểm thử đồng thuận');
    const original = findLesson(await data(), approved.lessonId).content;
    await lecturer('lec-02');
    await card('Nội dung kiểm thử đồng thuận').getByRole('button', { name: 'Đồng ý', exact: true }).click();
    assert.equal((await data()).proposals.find((item) => item.id === approved.id).status, 'pending');
    assert.equal(findLesson(await data(), approved.lessonId).content, original);
    await lecturer('lec-03');
    await card('Nội dung kiểm thử đồng thuận').getByRole('button', { name: 'Đồng ý', exact: true }).click();
    assert.equal(findLesson(await data(), approved.lessonId).content, 'Nội dung kiểm thử đồng thuận');
    await lecturer('lec-01');
    const rejected = await propose('Nội dung kiểm thử từ chối');
    await lecturer('lec-02');
    const rejection = card('Nội dung kiểm thử từ chối');
    await rejection.getByLabel('Nhận xét biểu quyết').fill('Bổ sung ví dụ trước khi công bố.');
    await rejection.getByRole('button', { name: 'Từ chối', exact: true }).click();
    assert.equal((await data()).proposals.find((item) => item.id === rejected.id).status, 'rejected');
    assert.equal(findLesson(await data(), rejected.lessonId).content, 'Nội dung kiểm thử đồng thuận');
    await lecturer('lec-01');

    await go('knowledge');
    await page.getByLabel('Chương', { exact: true }).selectOption('ch-3');
    const items = page.locator('.nw-sortable-item');
    const order = () => items.locator('strong').allTextContents();
    const before = await order();
    assert(before.length >= 3);
    async function drag(shift) {
      const source = items.nth(0).getByRole('button', { name: 'Kéo để di chuyển' });
      const target = items.nth(2);
      await target.scrollIntoViewIfNeeded();
      await source.scrollIntoViewIfNeeded();
      if (shift) await page.keyboard.down('Shift');
      const start = await source.boundingBox();
      const end = await target.boundingBox();
      await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
      await page.mouse.down();
      await page.mouse.move(end.x + 10, end.y + 10, { steps: 12 });
      await page.mouse.move(end.x + 12, end.y + 12);
      await page.mouse.up();
      if (shift) await page.keyboard.up('Shift');
    }
    await drag(false);
    assert.deepEqual((await order()).slice(0, 3), [before[1], before[2], before[0]]);
    await drag(true);
    assert.deepEqual((await order()).slice(0, 3), [before[0], before[2], before[1]]);
    await items.nth(0).getByRole('button', { name: 'Xuống', exact: true }).focus();
    await page.keyboard.press('Enter');
    const moved = await order();
    assert.deepEqual(moved.slice(0, 3), [before[2], before[0], before[1]]);
    await page.reload();
    await page.getByLabel('Chương', { exact: true }).selectOption('ch-3');
    assert.deepEqual(await order(), moved);

    await go('topology-builder');
    await page.getByLabel('Tiêu đề', { exact: true }).fill('Tô pô kiểm thử');
    await click('Xuất bản');
    await page.getByRole('alert').getByText(/sửa mọi lỗi cấu hình/).waitFor();
    await click('Mạng LAN phòng thực hành · Nháp');
    await click('Xuất bản');
    assert.equal((await data()).topologyTemplates[0].status, 'published');
    await page.reload();
    await button('Mạng LAN phòng thực hành · Đã xuất bản').waitFor();

    await go('exercise-build');
    await click('Thêm câu hỏi');
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Câu hỏi', { exact: true }).fill('Câu hỏi kiểm thử');
    await dialog.getByLabel('Mục tiêu kiến thức').fill('qa');
    await dialog.getByLabel('Phương án (mỗi dòng một đáp án)').fill('Một\nHai');
    await dialog.getByLabel('Lời giải').fill('Đáp án đầu tiên.');
    await dialog.getByRole('button', { name: 'Lưu', exact: true }).click();
    const exercise = page.locator('section').filter({
      has: page.getByRole('heading', { name: 'Câu hỏi kiểm thử', exact: true }),
    }).last();
    await exercise.getByRole('button', { name: 'Xem trước', exact: true }).click();
    await dialog.getByRole('button', { name: 'Một', exact: true }).click();
    await dialog.getByText('Chính xác. Đáp án đầu tiên.').waitFor();
    await page.keyboard.press('Escape');
    await exercise.getByRole('button', { name: 'Vô hiệu hóa', exact: true }).click();
    assert.equal((await data()).questions.find((item) => item.prompt === 'Câu hỏi kiểm thử').status, 'disabled');
    await tab('Cấu hình Boss');
    await page.getByLabel('Số câu mỗi lượt', { exact: false }).fill('2');
    await click('Lưu');
    assert.equal((await data()).courses[0].chapters[0].boss.questionCount, 2);
    assert.deepEqual(errors, []);
    console.log('Lecturer Chrome OK: 8 routes, RBAC, 360/1280 px, and main workflows.');
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
