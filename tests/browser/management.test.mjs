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
  await page.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)),
    [key, { ...createInitialDemoState(), role: 'admin' }]);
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
