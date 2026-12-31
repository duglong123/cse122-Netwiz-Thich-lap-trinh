const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(3000);
    const errors = [];
    page.on('pageerror', (e) => {
      console.log(e);
      errors.push(e.message);
    });
    const goto = (n) =>
      page.goto('http://127.0.0.1:5173/pages/shared/' + n + '.html?from=admin-dashboard');
    const click = (name) => page.getByRole('button', { name, exact: true }).click();
    await goto(403);
    await page.getByText(/Quản trị \(admin-dashboard\)/).waitFor();
    await click('Cài đặt hiển thị');
    await click('Giao diện sáng');
    await click('Calm Mode');
    await page.reload();
    await page.locator('html[data-theme=light][data-calm=true]').waitFor();
    await click('Đổi vai trò');
    await click('Sinh viên');
    await page.getByText('Sinh viên', { exact: true }).last().waitFor();
    await goto(404);
    await page.locator('h1').waitFor();
    await click('Khôi phục dữ liệu');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[role=dialog]').count(), 0);
    await click('Khôi phục dữ liệu');
    await click('Khôi phục');
    await page.getByText(/Đã khôi phục dữ liệu/).waitFor();
    await page.setViewportSize({ width: 360, height: 780 });
    await click('Menu');
    assert(await page.locator('.nw-shell-mobile-nav').isVisible());
    await page.keyboard.press('Escape');
    assert(!(await page.locator('.nw-shell-mobile-nav').isVisible()));
    for (const role of ['Sinh viên', 'Giảng viên', 'Quản trị viên', 'Khách']) {
      await click('Đổi vai trò');
      await click(role);
      for (const width of [320, 390, 1024, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.equal(overflow, 0, role + ' at ' + width);
      }
    }
    await click('Về trang chủ');
    await page.waitForURL('**/index.html');
    assert.deepEqual(errors, []);
    console.log('Chrome 403/404 OK');
    await goto(404);
    await page.locator('h1').waitFor();
    await page.evaluate(async () => {
      const root = document.createElement('div');
      document.body.prepend(root);
      window.qa = { root, events: [] };
      window.qa.mount = async (name, props, student = false) => {
        window.qa.widget?.destroy();
        const path = student ? 'features/student/components' : 'components/ui';
        const mod = await import('/src/' + path + '/' + name + '/' + name + '.ui.js');
        const events = new Proxy(
          {},
          { get: (_, key) => (payload) => window.qa.events.push([key, payload]) },
        );
        window.qa.widget = mod['create' + name](root, props, events);
      };
    });
    const mount = (name, props, student) =>
      page.evaluate(([n, p, s]) => window.qa.mount(n, p, s), [name, props, student]);
    const last = () => page.evaluate(() => window.qa.events.at(-1));
    const items = [
      { id: 1, label: 'One' },
      { id: 2, label: 'Two' },
    ];
    await mount('Tabs', { items, activeId: 1 });
    await page.getByRole('tab', { name: 'One' }).focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    assert.deepEqual(await last(), ['onTabSelect', 2]);
    await mount('Dropdown', { items, label: 'Choose' });
    await click('Choose');
    await click('Two');
    assert.deepEqual(await last(), ['onSelect', 2]);
    await mount('Modal', { isOpen: true, title: 'Example' });
    await page.keyboard.press('Escape');
    assert.equal((await last())[0], 'onClose');
    await mount('SortableList', { items });
    await page.locator('.nw-sortable-move-btn').nth(1).click();
    assert.deepEqual(await last(), ['onRequestMove', { fromIndex: 0, toIndex: 1, shiftKey: false }]);
    await mount('FileDropzone', { allowFolders: true });
    await page
      .locator('input[type=file]')
      .first()
      .setInputFiles({ name: 'demo.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') });
    assert.equal((await last())[0], 'onFilesDropped');
    await mount('ImageFigure', {
      src: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40"/>',
      alt: 'demo',
    });
    await click('Phóng to demo');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[role=dialog]').count(), 0);
    await mount('MissionPanel', { missions: [{ id: 3, title: 'Test mission' }] }, true);
    await page.getByText('Test mission').click();
    await click('Chọn nhiệm vụ');
    assert.deepEqual(await last(), ['onSelectMission', 3]);
    await mount(
      'NetworkInspector',
      {
        isPlaying: true,
        intervalMs: 40,
        inspect: { pdu: 'Frame', headers: [{ key: 'TTL', value: 32 }] },
      },
      true,
    );
    await page.waitForFunction(() => window.qa.events.at(-1)[0] === 'onTickNext');
    await page.evaluate(async () => {
      const geometry = await import('/src/domain/topologyGraph.js');
      await window.qa.mount('TopologyBoard', {
        geometry,
        devices: [{ type: 'PC', label: 'PC' }],
        nodes: [
          { id: 'a', x: 50, y: 50, label: 'A' },
          { id: 'b', x: 350, y: 50, label: 'B' },
        ],
        links: [],
      });
    });
    await click('Nối');
    const nodes = page.locator('.nw-topo-node-card');
    await nodes.first().click();
    await nodes.last().click();
    assert.deepEqual(await last(), ['onRequestConnect', { fromId: 'a', toId: 'b' }]);
    await click('Chọn');
    const { x, y } = await nodes.first().boundingBox();
    await page.mouse.move(x + 20, y + 20);
    await page.mouse.down();
    await page.mouse.move(x + 70, y + 80, { steps: 5 });
    await page.mouse.up();
    assert.equal((await last())[0], 'onRequestMoveNode');
    await page.evaluate(() => window.qa.widget.destroy());
    assert.deepEqual(errors, []);
    console.log('Chrome widgets OK');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
