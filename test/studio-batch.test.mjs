import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildPublicCatalog } from '../lib/public-catalog.mjs';
import { implementationFor } from '../public/studio/workbench.mjs';

const read = path => readFile(new URL('../public/' + path, import.meta.url), 'utf8');
const seed = JSON.parse(await read('seed.json'));
const catalog = new Map(buildPublicCatalog(seed).components.map(row => [row.id, row]));

for (const [id, key, notice] of [
  ['interaction-afraid-eel-50', 'toggle', 'Uiverse.io'],
  ['builtin-swipe-deck', 'deck'],
  ['leibox-ascii-object', 'ascii'],
  ['interaction-research-shadcn-mode-menu', 'theme', 'shadcn'],
]) {
  test(key + ' keeps the reference separate from the offline implementation', async () => {
    const entry = catalog.get(id);
    assert.equal(implementationFor(id).key, key);
    const html = await read('studio/examples/' + key + '.html');
    const prompt = await read('studio/examples/' + key + '.txt');
    assert.match(prompt, /offline/i);
    assert.doesNotMatch(prompt, /https?:|\bvisit the\b|\.\.\//i);
    assert.doesNotMatch(html, /<iframe\b|<script[^>]*\bsrc=|\bimport\s*\(|new WebSocket|XMLHttpRequest/i);
    if (notice) {
      assert.equal(entry.sourcePolicy, 'bundled-source');
      const { files } = JSON.parse(await read('component-packages/' + id + '.json'));
      const license = files.find(f => f.name === 'LICENSE').content;
      assert.ok(license.includes(notice));
      assert.ok(html.includes(license));
      return;
    }
    assert.equal(entry.sourcePolicy, 'source-link-only');
    assert.deepEqual(entry.files, []);
    assert.ok(!entry.upstreamUsage?.prompt);
    assert.equal(entry.preview.url, '/component-public-previews/ilia/' + key + '.html');
    assert.ok(html.includes('name="ilia-implementation" content="' + key + '-v1"'));
    assert.equal(await read(entry.preview.url.slice(1)), html);
  });
}
