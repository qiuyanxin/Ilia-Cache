import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildComponentHandoff } from '../lib/component-handoff.mjs';
import { buildPublicCatalog, projectPublicComponentBundle } from '../lib/public-catalog.mjs';

const root = new URL('../public/', import.meta.url);
const seed = JSON.parse(await readFile(new URL('seed.json', root)));

test('SmoothUI 六个组件公开原件，并兼容现有收藏的官方安装入口', async () => {
  const records = buildPublicCatalog(seed).components.filter(row => row.sourceName === 'SmoothUI');
  assert.equal(records.length, 6);
  for (const record of records) {
    assert.equal(record.sourcePolicy, 'bundled-source');
    const asset = JSON.parse(await readFile(new URL('component-packages/' + record.id + '.json', root)));
    const bundle = projectPublicComponentBundle(record, asset);
    const files = Object.fromEntries(bundle.files.map(file => [file.name, file.content]));
    assert.deepEqual(Object.keys(files), ['index.tsx','example.tsx','guide.mdx','LICENSE','ORIGIN.json']);
    const origin = JSON.parse(files['ORIGIN.json']);
    for (const [name, expected] of Object.entries(origin.sha256)) {
      assert.equal(createHash('sha256').update(files[name]).digest('hex'), expected);
    }
    assert.equal(origin.commit, '3f7b18f4ecf979e0b614c8636739fc512b9fa6c3');
    assert.equal(record.upstreamUsage.install, 'npx shadcn@latest add ' + origin.registryUrl);
    assert.ok(record.upstreamUsage.usage.includes('@/components/smoothui/' + record.id.slice('designbookmark-'.length)));
    assert.ok(!record.upstreamUsage.prompt);
    assert.match(files.LICENSE, /Copyright \(c\) 2024 Eduardo Calvo/);
    for (const sourcePolicy of ['bundled-source','source-link-only']) {
      const result = buildComponentHandoff({
        record:{ ...record, sourcePolicy }, summary:{ id:record.id, detailUrl:'https://iliacache.org' + record.path },
        action:'integrate', scope:'public', locale:'en', files:sourcePolicy === 'bundled-source' ? record.files : [],
        target:{ framework:'react', language:'typescript', styling:'tailwindcss' },
      });
      assert.equal(result.acquisition?.method, 'registry');
      assert.equal(result.artifacts.find(item => item.id === result.acquisition.artifactId).url, origin.registryUrl);
    }
  }
});
