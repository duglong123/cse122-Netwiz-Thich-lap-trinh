import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseRole, withNetwiz } from './netwiz.mjs';

test('admin navigation works at 390, 768 and 1024 pixels', async () => {
  await withNetwiz(async ({ page, go }) => {
    await go();
    await chooseRole(page, 'guest', 'admin');
    for (const width of [390, 768, 1024]) {
      await page.setViewportSize({ width, height: 760 });
      for (const [label, route] of [
        ['Người dùng', 'admin-user-management'],
        ['Thiết bị mẫu', 'admin-device-config'],
        ['Giám sát', 'admin-dashboard'],
      ]) {
        const mobile = width < 1024;
        const nav = page.getByRole('navigation', { name: mobile ? 'Điều hướng di động' : 'Điều hướng chính' });
        if (mobile) {
          const toggle = page.getByRole('button', { name: 'Mở menu', exact: true });
          assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
          await toggle.click();
          assert.equal(await page.getByRole('button', { name: 'Đóng menu', exact: true }).getAttribute('aria-expanded'), 'true');
        }
        await nav.getByRole('button', { name: label, exact: true }).click();
        await page.waitForURL((url) => url.hash === '#/' + route);
        if (mobile) await nav.waitFor({ state: 'hidden' });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `Page overflows at ${width}px on ${route}`);
      }
      if (width < 1024) {
        const toggle = page.getByRole('button', { name: 'Mở menu', exact: true });
        await toggle.focus();
        await page.keyboard.press('Enter');
        const nav = page.getByRole('navigation', { name: 'Điều hướng di động' });
        await nav.getByRole('button', { name: 'Người dùng', exact: true }).focus();
        await page.keyboard.press('Escape');
        await nav.waitFor({ state: 'hidden' });
        assert.equal(await toggle.evaluate((element) => element === document.activeElement), true);
      }
    }
  });
});
