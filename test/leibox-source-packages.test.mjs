import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildComponentHandoff } from '../lib/component-handoff.mjs';
import { buildPublicCatalog, reviewedPublicFiles } from '../lib/public-catalog.mjs';
import { iliaLeiBoxPreviews, reviewedSourcePreview } from '../public/component-source-previews.mjs';
import { componentExamples } from '../public/studio/items.mjs';
import { leiboxPorts } from '../public/leibox-source-packages.mjs';

const publicRoot = new URL('../public/', import.meta.url);
const seed = JSON.parse(await readFile(new URL('seed.json', publicRoot)));
const catalog = new Map(buildPublicCatalog(seed).components.map(record => [record.id, record]));

test('每份可分发的 LeiBox 移植保留原文件、逐组件授权与正确的 Vanilla 入口', async () => {
  for (const [id, port] of leiboxPorts) {
    const record = catalog.get(id);
    assert.equal(record.preview.url, port.url);
    assert.equal(record.license, port.license);
    assert.deepEqual(reviewedPublicFiles(record), port.files);
    assert.deepEqual(reviewedPublicFiles({ ...record, sourcePageUrl: 'https://example.org/' }), []);
    const pack = JSON.parse(await readFile(new URL('component-packages/' + id + '.json', publicRoot)));
    const files = Object.fromEntries(pack.files.map(file => [file.name, file.content]));
    const origin = JSON.parse(files['ORIGIN.json']);
    assert.equal(origin.distribution.canRedistributeSource, true);
    assert.equal(origin.distribution.installFromThisSite, true);
    assert.equal(origin.sourcePage, record.sourcePageUrl);
    assert.equal(origin.package, 'https://leibox.pantoria.cn/ai/packages/' + port.slug + '/vanilla.json');
    for (const source of port.files.filter(name => /\.(js|ts)$/.test(name))) {
      assert.equal(createHash('sha256').update(files[source]).digest('hex'), origin.files[source], id + '/' + source);
    }
    for (const action of ['integrate', 'reuse']) {
      const handoff = buildComponentHandoff({ record, action, files: record.files, locale: 'en' });
      assert.equal(handoff.status, 'ready', id);
      assert.equal(handoff.acquisition.method, 'file', id);
      const entry = handoff.artifacts.find(artifact => artifact.id === handoff.acquisition.artifactId);
      assert.equal(entry.fileName, port.entry);
      assert.equal(entry.mediaType, 'text/typescript');
    }
  }
});

test('八个仅链接条目的旧预览路径提供对应的 Ilia 离线示例，原始来源保留', async () => {
  const ids = [
    'b8c03de3-a582-4489-a7a0-def7eca7afb1',
    'leibox-album-cover-tunnel', 'leibox-ai-brand-cover-cards',
    'leibox-deep-agent-composer', 'leibox-reasoning-effort-slider',
    'leibox-metaball-menu', 'leibox-otp-verification', 'leibox-share-invite',
  ];
  assert.deepEqual([...iliaLeiBoxPreviews.keys()].sort(), ids.sort());
  for (const id of ids) {
    const record = catalog.get(id);
    const { source, url } = iliaLeiBoxPreviews.get(id);
    const saved = seed.find(row => row.id === id);
    for (const field of ['preview', 'previewUrl', 'externalPreview', 'thumbnailFrame', 'reactPreview'])
      assert.ok(!saved[field], id + '/' + field);
    const example = componentExamples.find(item => item.id === id);
    assert.equal(leiboxPorts.has(id), false, id);
    assert.equal(record.sourcePageUrl, source, id);
    assert.equal(example.url, source, id);
    assert.equal(record.preview.url, url, id);
    assert.equal(reviewedSourcePreview({ id, sourcePageUrl: 'https://example.org/changed' }), null, id);
    const html = await readFile(new URL(url.slice(1), publicRoot), 'utf8');
    assert.equal(html, await readFile(new URL('studio/examples/' + example.key + '.html', publicRoot), 'utf8'), id);
    assert.match(html, /<html lang="en">/, id);
    assert.doesNotMatch(html, /https?:\/\/|<script\b[^>]*\bsrc\s*=|<iframe\b|\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/i, id);
  }
});
