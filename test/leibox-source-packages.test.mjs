import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildComponentHandoff } from '../lib/component-handoff.mjs';
import { buildPublicCatalog, reviewedPublicFiles } from '../lib/public-catalog.mjs';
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

test('英文预览固定作者运行时和素材来源，各组件的分发权限独立', async () => {
  for (const slug of ['album-cover-tunnel', 'ai-brand-cover-cards', 'deep-agent-composer', 'reasoning-effort-slider']) {
    const record = catalog.get('leibox-' + slug);
    const file = await readFile(new URL(record.preview.url.slice(1), publicRoot), 'utf8');
    assert.match(file, /<html lang="en">/);
    assert.match(file, /<script src="https:\/\/leibox\.pantoria\.cn\/assets\/motion\/[a-f\d]+\.js" integrity="sha384-/);
    assert.match(file, /<link rel="stylesheet" href="https:\/\/leibox\.pantoria\.cn\/assets\/motion\/[a-f\d]+\.css" integrity="sha384-/);
    assert.doesNotMatch(file, /data:image\//);
  }
});
