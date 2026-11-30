import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { buildPublicFontCatalog, publicFontFiles } from '../lib/public-font-catalog.mjs';

test('公开字体目录保留来源和官方样张链接，排除本机资料及未知字体文件', async () => {
  const rows = JSON.parse(await readFile(new URL('../public/font-catalog.json', import.meta.url), 'utf8'));
  const publicFonts = buildPublicFontCatalog(rows);
  assert.equal(publicFonts.length, rows.length);
  assert.ok(publicFonts.some(font => font.previewUrl));

  const sample = rows.find(font => font.previewUrl);
  const published = new Map(publicFonts.map(font => [font.id, font]));
  for (const font of rows.filter(font => font.source === 'Google Fonts')) {
    assert.deepEqual(published.get(font.id).designers, font.designers);
    assert.deepEqual(published.get(font.id).scripts, font.scripts);
  }
  const nonflowers = rows.find(font => font.id === 'nonflowers');
  assert.equal(published.get(nonflowers.id).note, nonflowers.note);
  assert.equal(buildPublicFontCatalog([{ ...nonflowers, note: '私人笔记' }])[0].note, undefined);
  assert.deepEqual(buildPublicFontCatalog([{ ...sample, fontUrl: '/api/assets/private.woff2', note: '私人笔记' }]),
    buildPublicFontCatalog([sample]));
  assert.deepEqual(buildPublicFontCatalog([{ ...sample, sourceUrl: 'http://localhost:4317/private' }]), []);
  assert.equal(buildPublicFontCatalog([{ ...sample, previewUrl: 'https://example.org/fonts.css?family=Ilia' }])[0].previewUrl, undefined);
});

test('公开字样使用经审核的 WOFF2 文件，保留完整的许可和出处', async () => {
  const base = new URL('../public/', import.meta.url);
  const rows = JSON.parse(await readFile(new URL('font-catalog.json', base), 'utf8'));
  const bundled = rows.filter(row => row.fontUrl);
  const fonts = buildPublicFontCatalog(bundled);
  assert.equal(fonts.length, 3);
  assert.deepEqual(fonts.map(row => [row.id, row.fontUrl, row.localFamily]),
    bundled.map(row => [row.id, row.fontUrl, row.localFamily]));

  const sources = await readFile(new URL('fonts/SOURCES.md', base), 'utf8');
  for (const file of publicFontFiles) {
    const bytes = await readFile(new URL(file, base));
    if (file.endsWith('.woff2')) {
      assert.equal(bytes.toString('ascii', 0, 4), 'wOF2');
      assert.ok(fonts.some(font => font.fontUrl === '/' + file));
    } else if (file.endsWith('.txt')) {
      assert.match(bytes.toString(), /SIL OPEN FONT LICENSE/i);
    }
    if (!file.endsWith('SOURCES.md')) assert.ok(sources.includes(file.slice(6)));
  }
  for (const row of bundled) assert.ok(publicFontFiles.includes(row.fontUrl.slice(1)));

  const row = bundled[0];
  for (const changes of [{ fontUrl: '/api/assets/my-upload.woff2' }, { id: 'other' },
    { sourceUrl: 'https://example.org/font' }, { license: 'unknown' }]) {
    assert.equal(buildPublicFontCatalog([{ ...row, ...changes }])[0].fontUrl, undefined);
  }
  assert.deepEqual(buildPublicFontCatalog([{ ...row, archived: true }]), []);
});
