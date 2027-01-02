import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, copyFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NETWIZ_PLAYWRIGHT || 'playwright');

async function freePort() {
  const socket = createServer();
  try {
    await new Promise((resolve, reject) => {
      socket.once('error', reject);
      socket.listen(0, '127.0.0.1', resolve);
    });
    return socket.address().port;
  } finally {
    socket.close();
  }
}

async function ready(url) {
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // The server is still starting.
    }
    await delay(250);
  }
  throw new Error(`Test server did not respond at ${url}`);
}

export async function withNetwiz(test) {
  const scratch = await mkdtemp(join(tmpdir(), 'netwiz-browser-'));
  const data = join(scratch, 'db.json');
  const servers = [];
  let browser;
  const errors = [];
  try {
    await copyFile(process.env.NETWIZ_TEST_DB || 'db.json', data);
    const apiPort = await freePort();
    const appPort = await freePort();
    const apiUrl = `http://127.0.0.1:${apiPort}`;
    const appUrl = `http://127.0.0.1:${appPort}`;
    const start = (entry, args, env = {}) => {
      const child = spawn(process.execPath, [entry, ...args], {
        env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'pipe'],
      });
      child.stderr.on('data', (chunk) => errors.push(chunk.toString()));
      servers.push(child);
    };
    start('node_modules/json-server/lib/bin.js', [data, '--host', '127.0.0.1', '--port', String(apiPort)]);
    start('node_modules/vite/bin/vite.js', ['--host', '127.0.0.1', '--port', String(appPort), '--strictPort'], { VITE_API_BASE_URL: apiUrl });
    await Promise.all([ready(`${apiUrl}/users`), ready(appUrl)]);
    browser = await chromium.launch(process.env.NETWIZ_CHROME ? { executablePath: process.env.NETWIZ_CHROME } : {});
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.setDefaultTimeout(15_000);
    page.setDefaultNavigationTimeout(60_000);
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await test({ page, apiUrl, appUrl, go: (route = '') => page.goto(`${appUrl}/#/${route}`) });
    assert.deepEqual(pageErrors, []);
  } catch (error) {
    if (errors.length) console.error(errors.join(''));
    throw error;
  } finally {
    await browser?.close();
    await Promise.all(servers.map((child) => new Promise((resolve) => {
      if (child.exitCode !== null || child.signalCode !== null) { resolve(); return; }
      child.once('exit', resolve);
      child.kill();
    })));
    await rm(scratch, { recursive: true, force: true });
  }
}

const roleOptions = {
  guest: ['Khách', 'Guest – Khách'],
  student: ['Sinh viên', 'Student – Nguyễn Minh Anh'],
  lecturer: ['Giảng viên', 'Lecturer – TS. Nguyễn Minh Quân'],
  admin: ['Admin', 'Admin – Phạm Quốc Bảo'],
};

export async function chooseRole(page, from, to) {
  await page.getByRole('button', { name: roleOptions[from][0], exact: true }).click();
  await page.getByText(roleOptions[to][1], { exact: true }).click();
  await page.getByRole('button', { name: roleOptions[to][0], exact: true }).waitFor();
}

export function tableRow(page, value) {
  return page.getByRole('row').filter({ has: page.getByRole('cell', { name: value, exact: true }) });
}
