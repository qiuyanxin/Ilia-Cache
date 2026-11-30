import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { buildComponentHandoff } from '../lib/component-handoff.mjs';
import { buildPublicCatalog, projectPublicComponentBundle } from '../lib/public-catalog.mjs';
import { sourceTabLabel } from '../public/component-source-panel.mjs';
import { buildMahozadThemePreview } from '../scripts/build-public-previews.mjs';

const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url), 'utf8'));
const catalog = new Map(buildPublicCatalog(seed).components.map(row => [row.id, row]));
const referenceIds = ['interaction-anandita-toggle', 'interaction-teymr-soft-slider', 'interaction-astronaut-reading',
  'interaction-astronaut-world', 'interaction-dolza-prismatic', 'interaction-dolza-water',
  'interaction-research-alhasan-assistant-orb', 'interaction-research-murat-island-progress'];

test('references keep the author material separate from a redistributable implementation or author prompt', () => {
  for (const id of referenceIds) {
    const record = catalog.get(id);
    const { upstreamUsage } = record;
    assert.equal(record.preview.kind, 'external', id);
    assert.deepEqual(record.files, []);
    assert.equal(upstreamUsage.prompt, '');
    assert.equal(upstreamUsage.code, undefined);
    assert.equal(sourceTabLabel(upstreamUsage, false, false, 'zh-CN'), '来源资料');
    assert.equal(sourceTabLabel(upstreamUsage, false, false, 'en'), 'Source material');
    const summary = { detailUrl: 'https://iliacache.org' + record.path };
    const handoff = buildComponentHandoff({ record, summary, reviewedUsage: upstreamUsage, action: 'reference' });
    assert.equal(handoff.acquisition.method, 'link');
    assert.equal(handoff.artifacts.find(a => a.id === 'upstream-guide').url, upstreamUsage.sourceUrl);
    assert.equal(handoff.artifacts.find(a => a.id === 'upstream-usage').text, upstreamUsage.usage);
    assert.ok(handoff.artifacts.every(a => a.role !== 'source' && a.role !== 'preview'));
    assert.equal(buildComponentHandoff({ record, action: 'reuse' }).status, 'blocked', id);
  }
  assert.match(catalog.get('interaction-astronaut-reading').upstreamUsage.usage, /Obra Studio/);
  assert.match(catalog.get('interaction-teymr-soft-slider').upstreamUsage.licenseText, /Shoh2008/);
});

test('reference only publishes explicitly reviewed material, rejects private addresses and deduplicates URLs', () => {
  const record = catalog.get('interaction-research-alhasan-assistant-orb');
  const privateUsage = {sourceUrl: 'http://127.0.0.1/private', usage: 'Personal notes'};
  const args = { record: { ...record, upstreamUsage: privateUsage }, action: 'reference' };
  assert.doesNotMatch(JSON.stringify(buildComponentHandoff(args)), /Personal notes|127\.0\.0\.1/);
  assert.doesNotMatch(JSON.stringify(buildComponentHandoff({ ...args, reviewedUsage: privateUsage })), /Personal notes|127\.0\.0\.1/);
  const upstream = record.upstreamUsage;
  const same = buildComponentHandoff({ ...args, reviewedUsage: upstream, summary: { detailUrl: upstream.sourceUrl } });
  assert.equal(same.artifacts.filter(a => a.url === upstream.sourceUrl).length, 1);
});

test('Mahozad uses the same original release in the installed files and the standalone sandbox preview', async t => {
  const id = 'interaction-mahozad-theme';
  const row = seed.find(row => row.id === id);
  const record = catalog.get(id);
  assert.equal(record.sourcePolicy, 'bundled-source');
  assert.equal(record.license, 'Apache-2.0');
  assert.equal(sourceTabLabel(record.upstreamUsage, true, true, 'en'), 'Source code');
  assert.deepEqual(record.preview, { kind: 'html', url: '/component-public-previews/standards/mahozad-theme-switch.html' });
  assert.equal(buildPublicCatalog([{...row, license:'MIT'}]).components[0].sourcePolicy, 'source-link-only');
  const bundle = JSON.parse(await readFile(new URL('../public/component-packages/' + id + '.json', import.meta.url), 'utf8'));
  const files = new Map(projectPublicComponentBundle(record, bundle).files.map(({name,content}) => [name,content]));
  const origin = JSON.parse(files.get('ORIGIN.json'));
  const hash = text => createHash('sha256').update(text).digest('hex');
  assert.equal(hash(files.get('theme-switch.js')), '651c564c0972fdfcc9a0b91271edc806f21afd6f8acb76e31d56c03ae05a17fb');
  assert.equal(hash(files.get('LICENSE')), 'c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4');
  for (const [name, source] of Object.entries(origin.originalFiles)) assert.equal(hash(files.get(name)), source.sha256, name);
  for (const action of ['integrate', 'reuse']) {
    const result = buildComponentHandoff({record, files:record.files, action, locale:'en',
      ...(action === 'integrate' ? {target:{framework:'vanilla', language:'javascript'}} : {})});
    assert.equal(result.status, 'ready');
    const entry = result.artifacts.find(v => v.id === result.acquisition.artifactId);
    assert.equal(entry.fileName, 'theme-switch.js');
    assert.equal(entry.license, 'Apache-2.0');
    assert.doesNotMatch(result.acquisition.steps.join('\n'), /React/);
  }
  const dir = await mkdtemp(join(tmpdir(),'ilia-mahozad-preview-'));
  t.after(() => rm(dir,{recursive:true,force:true}));
  const built = await readFile(await buildMahozadThemePreview(dir), 'utf8');
  assert.ok(built.includes(files.get('theme-switch.js')));
  assert.ok(built.includes(files.get('LICENSE')));
  assert.equal(built, await readFile(new URL('../public' + record.preview.url, import.meta.url),'utf8'));
});
