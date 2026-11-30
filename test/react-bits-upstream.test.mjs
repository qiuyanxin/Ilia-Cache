import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { getReactBitsUpstreamUsage } from '../lib/component-handoff-more-official.mjs';
import { buildPublicCatalog } from '../lib/public-catalog.mjs';
import { isLibraryComponent } from '../public/component-taxonomy.mjs';

const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url), 'utf8'));

test('React Bits 的四种安装方式、文件路径和依赖与固定注册表一致', () => {
  const rows = seed.filter(row => row.sourceShort === 'React Bits' && isLibraryComponent(row))
    .sort((a, b) => a.id.localeCompare(b.id, 'en'));
  const published = new Map(buildPublicCatalog(rows).components.map(row => [row.id, row]));
  const metadata = rows.map(row => {
    const entry = published.get(row.id);
    assert.equal(entry.sourcePolicy, 'official-source-only');
    assert.deepEqual(entry.files, []);
    const usage = entry.upstreamUsage;
    assert.ok(!usage.prompt && !usage.code);
    assert.deepEqual(usage.usage.match(/^npx .+$/gm), ['TS-CSS','JS-CSS','TS-TW','JS-TW']
      .map(variant => 'npx shadcn@latest add https://raw.githubusercontent.com/DavidHDev/react-bits/' +
        'a30a9da9b40a91c5672fc8cd77785719e8e5b1e6/public/r/' + row.originalName + '-' + variant + '.json'));
    assert.equal(usage.install, 'npx shadcn@latest add ' + usage.sourceUrl);
    return [row.id, usage.dependencies, [...usage.files].sort()];
  });
  assert.equal(rows.length, 148);
  // Derived independently from public/r/registry.json (Git blob 9ef15514ee510e83a5b77d5b3b4d9af74dd7b395).
  // Includes targets, paths and dependencies for 592 items, without fetching or publishing component source.
  assert.equal(createHash('sha256').update(JSON.stringify(metadata)).digest('hex'),
    'efa86fe920e2021978c686f7bcdf6b57f63b4dba501d9ca629377f948267c2d1');
  assert.equal(getReactBitsUpstreamUsage({ ...rows[0], sourcePageUrl: 'https://example.org/other' }), undefined);
  assert.equal(getReactBitsUpstreamUsage(seed.find(row => row.id === 'reactbits-sound-pebble')), undefined);
});
