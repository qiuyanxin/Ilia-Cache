import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildPublicCatalog } from '../lib/public-catalog.mjs';
import { isMotionPromptRecord, motionPreviewForRecord } from '../public/motion-prompt-preview/index.mjs';

const publicRoot = new URL('../public/', import.meta.url);
const rows = JSON.parse(await readFile(new URL('seed.json', publicRoot), 'utf8'));
const catalog = buildPublicCatalog(rows);

test('每个 Motion Prompt 组件都有本地运行文件，公开目录返回 Canvas 预览', async () => {
  const source = rows.filter(isMotionPromptRecord);
  assert.equal(source.length, 240);
  const previews = source.map(motionPreviewForRecord).filter(Boolean);
  assert.equal(previews.length, 240);
  const digests = new Set();
  for (const preview of previews) {
    const url = new URL(preview.url, 'https://ilia.example.com');
    const id = url.searchParams.get('id');
    const pack = url.searchParams.get('pack');
    if (pack === 'artstyle') {
      assert.equal(preview.poster, undefined);
    } else {
      assert.equal(preview.poster, '/motion-prompt-preview/posters/' + id + '.webp');
      const poster = await readFile(new URL(preview.poster.slice(1), publicRoot));
      assert.equal(poster.toString('ascii', 0, 4), 'RIFF');
      assert.equal(poster.toString('ascii', 8, 12), 'WEBP');
      digests.add(createHash('sha256').update(poster).digest('hex'));
    }
    await access(new URL('motion-prompt-preview/packs/' + pack + '/pack.js', publicRoot));
    const record = catalog.components.find(entry => entry.id === 'motion-prompt-' + id);
    assert.deepEqual(record.preview, { kind: 'html', url: preview.url, ratio: preview.ratio });
  }
  assert.equal(digests.size, 216, '已有截图对应各自的 Canvas 实际帧');
});

test('画风包运行官方 Canvas 切换效果，来源或许可不符的输入不会生成预览', async () => {
  const artstyle = rows.find(record => record.id === 'motion-prompt-193');
  assert.equal(isMotionPromptRecord(artstyle), true);
  assert.deepEqual(motionPreviewForRecord(artstyle), {
    kind: 'html', url: '/motion-prompt-preview/index.html?pack=artstyle&id=193', ratio: 539 / 208,
  });
  const names = ['base', 'base-08', 'base-23', ...Array.from({ length: 24 }, (_, i) => 'style-' + String(i + 1).padStart(2, '0'))];
  for (const name of names) {
    const image = await readFile(new URL(`motion-prompt-preview/packs/artstyle/img/${name}.webp`, publicRoot));
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  }
  const ordinary = rows.find(record => record.id === 'motion-prompt-059');
  const preview = motionPreviewForRecord(ordinary);
  const assetPrefix = '/ilia-ui/releases/example';
  assert.deepEqual(motionPreviewForRecord(ordinary, { assetPrefix }), {
    ...preview, url: assetPrefix + preview.url, poster: assetPrefix + preview.poster,
  });
  assert.equal(motionPreviewForRecord({ ...ordinary, license: 'unknown' }), null);
  assert.equal(motionPreviewForRecord({ ...ordinary, sourcePolicy: 'source-link-only' }), null);
  assert.equal(isMotionPromptRecord({ ...ordinary, sourcePageUrl: 'https://example.org/#059' }), false);
});
