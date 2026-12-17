import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { buildDesignBookmarkHtmlPreviews } from '../scripts/build-designbookmark-previews.mjs';
import { designBookmarkCopyForRecord, designBookmarkMotionPath, isDesignBookmarkSourcePreview } from '../public/designbookmark-copy.mjs';
import { items } from '../public/studio/items.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const records = JSON.parse(await read('public/seed.json'));
const keyById = new Map(items.map(item => [item.id, item.key]));

test('55 份 DesignBookmark 独立预览来自同一 ID 的 Ilia 示例，原件目录只保留 MIT Command Button', async () => {
  const independent = records.filter(row => designBookmarkCopyForRecord(row)?.format === 'html');
  assert.equal(independent.length, 55);
  assert.equal(await buildDesignBookmarkHtmlPreviews({ check: true }), 55);
  await assert.rejects(buildDesignBookmarkHtmlPreviews({ refresh: true }), /不支持下载/);
  await assert.rejects(readdir(new URL('scripts/preview-fixtures/designbookmark-html/', root)), { code: 'ENOENT' });
  assert.deepEqual(await readdir(new URL('public/component-public-previews/designbookmark/', root)), ['command-button.html']);
  for (const row of independent) {
    const { independentPreview, previewPath, sourceUrl } = designBookmarkCopyForRecord(row);
    assert.equal(independentPreview, true, row.id);
    assert.equal(isDesignBookmarkSourcePreview(previewPath), true, row.id);
    const slug = new URL(sourceUrl).hash.slice(4);
    assert.equal(isDesignBookmarkSourcePreview('/component-public-previews/designbookmark/' + slug + '.html'), false);
    const html = await read('public' + previewPath);
    assert.equal(html, await read('public/studio/examples/' + keyById.get(row.id) + '.html'), row.id);
    assert.doesNotMatch(html, /ilia-source-sha256|designbookmark\.com|motion-src|(?:src|href)=["']https?:|url\(["']?https?:|\bfetch\(/i, row.id);
    const motionPath = designBookmarkMotionPath(row.id);
    if (row.id === 'builtin-pull-cord') {
      const cord = await read('public' + motionPath);
      assert.match(cord, /workspace-pull-cord-v1/);
      assert.match(cord, /ResizeObserver/);
      assert.match(cord, /motion:theme/);
      assert.match(cord, /ilia:release-cord/);
      assert.match(cord, /ilia:theme/);
      assert.doesNotMatch(cord, /loop\(\d+/);
    } else if (motionPath) assert.equal(await read('public' + motionPath), html, row.id);
  }
});

test('旧的 motion-library 移除五组内嵌源码，保留授权组件和 Ilia 预览入口', async () => {
  const library = JSON.parse(await read('public/motion-library.json'));
  assert.equal(library.length, 7);
  for (const row of library) {
    if (['builtin-command-button', 'builtin-stack-panel'].includes(row.id)) {
      assert.ok(row.files.length, row.id);
      continue;
    }
    assert.equal(row.sourcePolicy, 'source-link-only');
    assert.equal(row.files, undefined);
    assert.equal(row.previewUrl, designBookmarkMotionPath(row.id));
    assert.equal(await read('public' + row.previewUrl), await read('public/studio/examples/' + keyById.get(row.id) + '.html'));
  }
});
