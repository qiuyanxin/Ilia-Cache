import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { items } from '../public/studio/items.mjs';

async function availablePort() {
  const reservation = createServer().listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const { port } = reservation.address();
  reservation.close();
  await once(reservation, 'close');
  return port;
}

test('本机 Markdown 和浏览器素材候选使用工作台 API', { timeout: 20_000 }, async t => {
  const directory = await mkdtemp(join(tmpdir(), 'ilia-workbench-handoff-'));
  let server;
  t.after(async () => {
    if (server?.pid && server.exitCode === null && server.signalCode === null) {
      const exited = once(server, 'exit');
      server.kill();
      await exited;
    }
    await rm(directory, { recursive: true, force: true });
  });

  const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url), 'utf8'));
  const restricted = seed.find(record => record.id === 'leibox-blister-dropdown');
  const bundled = seed.find(record => record.id === 'ilia-motion-pop');
  const linkOnly = seed.find(record => record.id === 'builtin-swipe-deck');
  const mismatch = seed.find(record => record.id === 'builtin-word-roll');
  const privateId = 'local-handoff-fixture';
  const privateSource = 'https://example.com/components/private';
  const privateContents = 'never include this private source';
  const privatePrompt = 'never include this private prompt';
  const privateComponent = {
    id: privateId,
    name: 'Private handoff fixture',
    kind: '案例',
    caseType: '组件',
    sourcePolicy: 'source-link-only',
    sourcePageKind: 'primary',
    sourcePageUrl: privateSource,
    prompt: privatePrompt,
    files: [{ name: 'private.tsx', content: privateContents }],
  };
  await writeFile(join(directory, 'library.json'), JSON.stringify({
    lessons: [],
    resources: [
      privateComponent,
      { ...privateComponent, id: 'archived-handoff-fixture', archived: true },
      { ...restricted, sourcePolicy: 'bundled-source', files: privateComponent.files },
      { ...bundled, sourcePolicy: 'source-link-only' },
      { ...linkOnly, prompt: privatePrompt, key: '../private', upstreamUsage: { prompt: 'unreviewed upstream prompt' } },
      { ...mismatch, sourcePageUrl: privateSource, primarySourceUrl: privateSource, url: privateSource, prompt: privatePrompt },
    ],
  }));

  const port = await availablePort();
  const origin = 'http://127.0.0.1:' + port;
  server = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, PORT: String(port), ILIA_DATA_DIR: directory, ILIA_MCP_WRITE_TOKEN: 'retired-test-token' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  server.stdout.on('data', chunk => { output += chunk; });
  server.stderr.on('data', chunk => { output += chunk; });
  const started = new Promise((resolve, reject) => {
    server.once('error', reject);
    server.once('exit', code => reject(new Error('工作台启动失败 ' + code + '\n' + output)));
    server.stdout.on('data', () => {
      if (output.includes('设计收藏已启动')) resolve();
    });
  });
  await started;

  const legacyPreview = await fetch(origin + '/api/designbookmark-preview/builtin-bottom-bar', { redirect: 'manual' });
  assert.equal(legacyPreview.status, 302);
  assert.equal(legacyPreview.headers.get('location'), '/component-public-previews/ilia/designbookmark/bottom-bar.html');
  for (const path of [legacyPreview.headers.get('location'), '/motion/bottom-bar.html',
    '/component-public-previews/ilia/deck.html', '/component-public-previews/designbookmark/command-button.html']) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-security-policy'), /sandbox allow-scripts; default-src 'none'/, path);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.doesNotMatch(await response.text(), /ilia-source-sha256/);
  }
  for (const path of ['/component-public-previews/designbookmark/bottom-bar.html',
    '/component-public-previews/designbookmark/%62ottom-bar.html', '/component-public-previews/designbookmark/unknown.html']) {
    assert.equal((await fetch(origin + path)).status, 404, path);
  }
  assert.equal((await fetch(origin + '/api/designbookmark-preview/builtin-stack-panel')).status, 404);

  const route = '/component-usage/';
  const guidePath = route + 'builtin-stack-panel.md?lang=en';
  const guide = await fetch(origin + guidePath);
  assert.equal(guide.status, 200);
  assert.equal(guide.headers.get('Content-Type'), 'text/plain; charset=utf-8');
  const guideText = await guide.text();
  assert.match(guideText, /Stack panel[\s\S]*kokonutui\.com\/r\/stack-panel\.json/i);
  assert.doesNotMatch(guideText, /ilia-prompt/);
  const head = await fetch(origin + guidePath, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  assert.equal((await fetch(origin + guidePath, { method: 'POST' })).status, 405);
  assert.equal((await fetch(origin + guidePath + '&action=unsupported')).status, 400);
  assert.equal((await fetch(origin + route + 'archived-handoff-fixture.md')).status, 404);

  // Generate uses the same reviewed Ilia text with or without a licensed source package.
  for (const id of [linkOnly.id, 'builtin-command-button']) {
    const { key } = items.find(item => item.category === 'Components' && item.id === id);
    const expected = (await readFile(new URL('../public/studio/examples/' + key + '.txt', import.meta.url), 'utf8')).trim();
    const generated = await fetch(origin + route + id + '.md?action=generate&lang=en');
    assert.equal(generated.status, 200);
    const text = await generated.text();
    assert.match(text, /Status — `ready`/);
    assert.match(text, /Acquisition method — `recipe`/);
    assert.match(text, /recipe · ilia-prompt/);
    assert.ok(text.replace(/^    /gm, '').includes(expected), id);
    assert.doesNotMatch(text, /never include this private prompt|unreviewed upstream prompt|\/component-packages\//);
  }
  // User files, changed sources, non-component samples and unregistered entries cannot supply recipes.
  for (const id of [privateId, restricted.id, mismatch.id, bundled.id, 'reactbits-click-spark']) {
    const denied = await fetch(origin + route + id + '.md?action=generate&lang=en');
    assert.equal(denied.status, 200, id);
    const text = await denied.text();
    assert.match(text, /Status — `blocked`/, id);
    assert.match(text, /`unsupported_action`/, id);
    assert.doesNotMatch(text, /ilia-prompt|private\.tsx|never include this private/, id);
  }

  const reuse = await fetch(origin + route + 'ilia-motion-folder.md?action=reuse&lang=en');
  assert.equal(reuse.status, 200);
  const reuseText = await reuse.text();
  assert.match(reuseText, /Status — `ready`/);
  assert.match(reuseText, /\/component-packages\/ilia-motion-folder\.json/);
  assert.match(reuseText, /linked Ilia JSON bundle/);
  assert.doesNotMatch(reuseText, /ilia-prompt/);
  assert.doesNotMatch(reuseText, /through Ilia MCP/);
  const bundle = await fetch(origin + '/component-packages/ilia-motion-folder.json');
  assert.equal(bundle.status, 200);
  assert.ok((await bundle.json()).files.some(file => file.name === 'LICENSE'));

  for (const id of [privateId, restricted.id, bundled.id]) {
    const denied = await fetch(origin + route + id + '.md?action=reuse&lang=en');
    assert.equal(denied.status, 200);
    const markdown = await denied.text();
    assert.match(markdown, /Status — `blocked`/);
    assert.doesNotMatch(markdown, /private\.tsx|never include this private source/);
    assert.ok(!markdown.includes(origin + '/component-packages/'));
  }

  const api = origin + '/api/component-records';
  const candidate = {
    kind: 'image',
    url: 'https://example.com/media/private-reference.png',
    sourcePageUrl: privateSource,
  };
  const command = (input, headers = {}) => fetch(api, {
    method: 'POST', body: JSON.stringify(input), headers: { 'Content-Type': 'application/json', ...headers },
  });
  const add = { id: privateId, action: 'addCandidate', candidate };
  assert.equal((await command(add, { Authorization: 'Bearer retired-test-token' })).status, 403);
  assert.equal((await command(add, { Origin: 'https://example.com' })).status, 403);
  const browser = { Origin: origin };
  const added = await command(add, browser);
  assert.equal(added.status, 200);
  const { record } = await added.json();
  const candidateId = record.previewCandidates[0].id;
  assert.equal((await command({ id: privateId, action: 'selectCandidate', candidateId }, browser)).status, 200);
  const lookup = await fetch(api + '?id=' + privateId);
  assert.equal(lookup.status, 200);
  assert.equal((await lookup.json()).record.referencePreview.id, candidateId);

  const reference = await fetch(origin + route + privateId + '.md?action=reference&lang=en');
  const referenceText = await reference.text();
  assert.match(referenceText, /Status — `ready`/);
  assert.ok(referenceText.includes(candidate.url));
  assert.doesNotMatch(referenceText, /private\.tsx|never include this private source/);
  const integration = await fetch(origin + route + privateId + '.md?lang=en');
  assert.ok(!(await integration.text()).includes(candidate.url));
  assert.equal((await fetch(origin + '/api/mcp')).status, 404);
});
