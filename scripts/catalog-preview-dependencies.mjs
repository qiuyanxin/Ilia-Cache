import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const fixture = fileURLToPath(new URL('./preview-fixtures/catalog-dependencies/', import.meta.url));
const installedLock = join(fixture, 'node_modules/.package-lock.json');

export function prepareCatalogPreviewDependencies() {
  const locked = JSON.parse(readFileSync(join(fixture, 'package-lock.json'), 'utf8')).packages;
  if (existsSync(installedLock)) {
    const installed = JSON.parse(readFileSync(installedLock, 'utf8')).packages;
    const matches = Object.entries(locked).every(([path, expected]) => {
      if (!path || (expected.optional && !installed[path])) return true;
      return installed[path]?.version === expected.version && installed[path]?.integrity === expected.integrity &&
        existsSync(join(fixture, path, 'package.json'));
    });
    if (matches) return;
  }
  const npm = process.env.npm_execpath;
  const args = ['ci', '--ignore-scripts', '--no-audit', '--no-fund'];
  execFileSync(npm ? process.execPath : 'npm', npm ? [npm, ...args] : args,
    { cwd: fixture, stdio: 'inherit', shell: !npm && process.platform === 'win32' });
}
