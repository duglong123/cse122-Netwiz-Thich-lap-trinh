import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';

function collectPages(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = join(dir, entry.name);
    return entry.isDirectory() ? collectPages(file) : file.endsWith('.html') ? [file] : [];
  });
}

export default defineConfig({
  base: './',
  build: { rollupOptions: { input: ['index.html', ...collectPages('pages')] } },
});
