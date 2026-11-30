import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildBenchoImageComparePreview, buildKokonutStackPanelPreview, buildPublicPreviews } from '../scripts/build-public-previews.mjs';

test('公开预览写入自包含 React 示例，保留目录内其他预览', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'ilia-preview-build-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const existing = path.join(directory, 'existing-preview.html');
  await writeFile(existing, '已有预览', 'utf8');

  const output = await buildPublicPreviews(directory);
  assert.equal(output, path.join(directory, 'ilia-preview-counter.html'));
  const html = await readFile(output, 'utf8');
  assert.match(html, /<div id="preview"><\/div><script>/);
  assert.match(html, /\.bg-slate-900/);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=|<link\b[^>]*\bhref=/i);
  assert.equal(await readFile(existing, 'utf8'), '已有预览');
});

test('公开 Stack Panel 预览使用固定 MIT 源码和自包含的许可声明', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'ilia-stack-panel-build-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const upstream = await readFile(new URL('../scripts/preview-fixtures/kokonut-stack-panel/stack-panel.tsx', import.meta.url));
  assert.equal(createHash('sha256').update(upstream).digest('hex'),
    '77a45a4b7edba88d08d74c8ce3565afcef13de0aa0548d363db7fd9849eb2e2c');

  const output = await buildKokonutStackPanelPreview(directory);
  const html = await readFile(output, 'utf8');
  assert.match(html, /Kokonut UI Stack Panel/);
  assert.match(html, /Content-Security-Policy" content="default-src 'none';/);
  assert.match(html, /<div id="preview"><\/div><script>/);
  assert.match(html, /<template id="third-party-licenses">[\s\S]*?MIT License[\s\S]*?lucide-react\/LICENSE/);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=|<link\b[^>]*\bhref=/i);
});

test('Bencho Image compare 打包官方组件、演示样式及完整 MIT 许可', async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'ilia-bencho-preview-build-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const output = await buildBenchoImageComparePreview(directory);
  const html = await readFile(output, 'utf8');
  assert.match(html, /<title>Bencho Image Compare<\/title>/);
  assert.match(html, /aria-valuenow/);
  assert.match(html, /\.cmp-knob/);
  assert.match(html, /\.compare-scene-before/);
  assert.match(html, /<template id="third-party-licenses">[\s\S]*?MIT License[\s\S]*?Copyright \(c\) 2026 Lorenzo Cabra/);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=|<link\b[^>]*\bhref=/i);
});
