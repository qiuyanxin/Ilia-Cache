import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildDesignBookmarkHtmlPreviews } from '../scripts/build-designbookmark-previews.mjs';
import { designBookmarkCopyForRecord } from '../public/designbookmark-copy.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');

test('55 份 DesignBookmark HTML 保留作者脚本、出处及字体许可，可从固定来源离线重建', async () => {
  const fixtures = 'scripts/preview-fixtures/designbookmark-html/';
  const manifest = JSON.parse(await read(fixtures + 'manifest.json'));
  const records = JSON.parse(await read('public/seed.json'));
  const official = records.map(designBookmarkCopyForRecord).filter(copy => copy?.format === 'html');
  assert.deepEqual(new Set(official.map(copy => copy.codeUrl)), new Set(Object.values(manifest.components).map(row => row.copyUrl)));
  assert.equal(await buildDesignBookmarkHtmlPreviews({ check: true }), 55);
  for (const [slug, row] of Object.entries(manifest.components)) {
    const original = await read(fixtures + 'sources/' + slug + '.html');
    const preview = await read('public/component-public-previews/designbookmark/' + slug + '.html');
    const scripts = html => [...html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)].map(match => match[0]);
    assert.deepEqual(scripts(preview), scripts(original), slug);
    assert.match(preview.split('\n')[0], /by DesignBookmark/);
    assert.ok(preview.includes(`<meta name="ilia-source" content="${row.copyUrl}">`), slug);
    assert.ok(preview.includes(`<meta name="ilia-source-sha256" content="${row.sha256}">`), slug);
    assert.match(preview, /SIL Open Font License, Version 1\.1/i, slug);
    assert.doesNotMatch(preview, /(?:src|href)=["']https?:\/\/|url\(["']?https?:\/\//i, slug);
    const imageCount = (original.match(/url\(https:\/\/designbookmark\.com\/motion-src\/shared\/img\//g) || []).length;
    assert.equal((preview.match(/url\(data:image\/webp;base64,/g) || []).length, imageCount, slug);
  }
});
