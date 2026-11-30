import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildPublicCatalog, projectPublicComponentBundle } from '../lib/public-catalog.mjs';

const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url)));
const { components } = buildPublicCatalog(seed);

test('Adam Argyle 的可拖动开关从已核实的公开源码包展示', async () => {
  const id = 'interaction-argyle-switch';
  const record = components.find(item => item.id === id);
  const bundle = JSON.parse(await readFile(new URL('../public/component-packages/' + id + '.json', import.meta.url)));
  const { files } = projectPublicComponentBundle(record, bundle);
  const byName = Object.fromEntries(files.map(file => [file.name, file.content]));
  const origin = JSON.parse(byName['ORIGIN.json']);
  assert.equal(origin.commit, '82317d0d04c4f38ddf781439e282aa67ecb5b7f6');
  assert.match(byName.LICENSE, /Apache License/);
  assert.equal(JSON.parse(byName['package.json']).license, 'ISC');
  assert.equal(record.license, 'Apache-2.0 / ISC');
  assert.equal(record.sourcePolicy, 'bundled-source');
  for (const [name, hash] of Object.entries(origin.sha256)) {
    assert.equal(createHash('sha256').update(byName[name]).digest('hex'), hash, name);
  }
  const html = await readFile(new URL('../public' + record.preview.url, import.meta.url), 'utf8');
  assert.match(html, /<html lang="en">/);
  assert.match(html, /type="checkbox" role="switch"/);
  assert.ok(html.includes(byName['style-utils.js']));
  assert.ok(html.includes(byName['index.js'].slice(byName['index.js'].indexOf('\n'))));
  assert.doesNotMatch(html, /@media \(--motionOK\)|<script\b[^>]*\bsrc=/);
});

test('Josh 的博客按钮保留原站预览，配套 Gatsby 复选框使用独立来源', () => {
  const record = components.find(item => item.id === 'interaction-research-josh-theme-app');
  assert.equal(record.preview.url, 'https://www.joshwcomeau.com/react/dark-mode/');
  assert.deepEqual(record.files, []);
  assert.equal(record.upstreamUsage.sourceUrl, 'https://github.com/joshwcomeau/dark-mode-minimal/tree/5d4d5612667d06f9350f4ba3eea187df8a8231ff');
  assert.match(record.upstreamUsage.usage, /https:\/\/trusting-bose-add650\.netlify\.app/);
});
