import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildComponentHandoff } from '../lib/component-handoff.mjs';
import { buildPublicCatalog, projectPublicComponentBundle } from '../lib/public-catalog.mjs';

test('Solar Eclipse Toggle 使用可交付的作者 JS、CSS 和两份演示原件', async () => {
  const id = 'interaction-research-zachleat-color';
  const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url)));
  const entry = seed.find(row => row.id === id);
  const [record] = buildPublicCatalog([entry]).components;
  assert.equal(record.sourcePolicy, 'bundled-source');
  const bundle = JSON.parse(await readFile(new URL('../public/component-packages/' + id + '.json', import.meta.url)));
  const { files } = projectPublicComponentBundle(record, bundle);
  const contents = Object.fromEntries(files.map(({ name, content }) => [name, content]));
  const origin = JSON.parse(contents['ORIGIN.json']);
  assert.equal(origin.commit, 'e055c4c04f9c239f6e091921535ef00835c6b26c');
  assert.equal(origin.demoIconLicense.license, 'CC BY 4.0');
  for (const [name, hash] of Object.entries(origin.sha256)) {
    assert.equal(createHash('sha256').update(contents[name]).digest('hex'), hash, name);
  }
  assert.match(contents.LICENSE, /Copyright \(C\) 2026 Zach Leatherman/);
  assert.match(contents['demo.html'], /<solar-eclipse-toggle>/);
  assert.match(contents['demo-default-dark.html'], /data-theme-default="dark"/);
  assert.match(contents['README.md'], /npm install @zachleat\/solar-eclipse-toggle/);
  const preview = await readFile(new URL('../public' + record.preview.url, import.meta.url), 'utf8');
  assert.ok(preview.includes(contents['solar-eclipse-toggle.js']));
  assert.ok(preview.includes(contents['solar-eclipse-toggle.css']));
  assert.doesNotMatch(preview, /<script\b[^>]* src=|<link\b[^>]* href=/);
  for (const action of ['integrate', 'reuse']) {
    const result = buildComponentHandoff({
      record, summary: { id, detailUrl: 'https://iliacache.org' + record.path },
      action, scope: 'public', locale: 'en', files: record.files, target: { framework: 'html' },
    });
    assert.equal(result.status, 'ready');
  }
});
