import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildComponentHandoff } from '../lib/component-handoff.mjs';
import { buildPublicCatalog } from '../lib/public-catalog.mjs';
import { getComponentUsage } from '../public/component-usage.mjs';

const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url), 'utf8'));
const catalog = new Map(buildPublicCatalog(seed).components.map(row => [row.id, row]));
const run = (id, action, options = {}) => {
  const record = catalog.get(id);
  assert.ok(record, id);
  return buildComponentHandoff({
    record,
    summary: { id, title: record.title, detailUrl: 'https://ilia-cache.com' + record.path },
    files: record.files, action, ...options,
  });
};
const primary = result => result.artifacts.find(item => item.id === result.acquisition.artifactId);

test('curated recipes use the reviewed entry, command, example and locale', () => {
  const stack = run('builtin-stack-panel', 'integrate', { locale: 'en',
    target: { framework: 'react', language: 'typescript', styling: 'tailwindcss', version: '19.2.0' } });
  assert.equal(stack.status, 'ready');
  assert.equal(stack.acquisition.method, 'registry');
  assert.equal(primary(stack).url, 'https://kokonutui.com/r/stack-panel.json');
  assert.ok(stack.acquisition.steps.includes('npx shadcn@4.23.1 add https://kokonutui.com/r/stack-panel.json'));
  assert.match(stack.artifacts.find(item => item.role === 'guide' && item.text)?.text, /SettingsPanel/);
  assert.match(stack.verification.evidence, /React 19/);
  assert.equal(stack.presentation.locale, 'en');
  assert.match(stack.presentation.instruction, /^Integrate /);

  const packageResult = run('paper-shaders', 'integrate');
  assert.equal(packageResult.acquisition.method, 'package');
  assert.equal(packageResult.acquisition.packageName, '@paper-design/shaders-react');
  assert.equal(packageResult.acquisition.packageVersion, '0.0.82');
  assert.equal(primary(packageResult).license, 'Apache-2.0');
  assert.equal(run('transitions-card-resize', 'integrate').acquisition.method, 'link');
});

test('known conflicts and unknown target constraints do not return ready', () => {
  const conflict = run('builtin-stack-panel', 'integrate', { target: { language: 'javascript' } });
  assert.equal(conflict.reason.code, 'incompatible');
  assert.equal(conflict.status, 'blocked');
  assert.equal(conflict.acquisition, undefined);
  const unknown = run('leibox-upload-tile', 'integrate', { target: { styling: 'tailwindcss' } });
  assert.equal(unknown.reason.code, 'unverified');
  assert.equal(run('builtin-stack-panel', 'integrate', { target: { version: 'latest' } }).reason.code, 'unverified');
});

test('a source-checked alternative uses its pinned registry entry without claiming a runtime test', () => {
  const result = run('reactbits-fade-content', 'integrate', { locale: 'en',
    target: { framework: 'react', language: 'javascript', styling: 'css' } });
  assert.equal(result.status, 'ready');
  assert.equal(result.acquisition.method, 'registry');
  assert.match(primary(result).url, /raw\.githubusercontent\.com\/DavidHDev\/react-bits\/[a-f0-9]{40}\/public\/r\/FadeContent-JS-CSS\.json$/);
  assert.equal(result.verification.evidence, undefined);
  assert.ok(result.verification.checks.length);
  assert.equal(result.requirements.target.language, 'javascript');
  assert.equal(result.artifacts.some(item => item.fileName), false);
});

test('SplitText JS/CSS records its tested React version and a pinned registry fallback', () => {
  const target = { framework: 'react', language: 'javascript', styling: 'css', version: '19.1.0' };
  const result = run('reactbits-split-text', 'integrate', { locale: 'en', target });
  assert.equal(result.status, 'ready');
  assert.match(primary(result).url, /\/SplitText-JS-CSS\.json$/);
  assert.match(result.verification.evidence, /React 19\.1\.0 in Chromium/);
  assert.match(result.artifacts.find(item => item.id === 'pinned-registry-fallback')?.url,
    /api\.github\.com\/repos\/DavidHDev\/react-bits\/contents\/public\/r\/SplitText-JS-CSS\.json\?ref=[a-f0-9]{40}$/);
  assert.equal(run('reactbits-split-text', 'integrate', { target: { ...target, version: '19.2.0' } }).reason.code,
    'unverified');
});

test('licensed bundles use the exact entry and matching helper, and require attribution files', () => {
  const motion = run('motion-prompt-061', 'integrate');
  assert.equal(primary(motion).fileName, 'motion-prompt-061.txt');
  assert.ok(motion.artifacts.some(({ url }) => url === 'https://showheyohtaki.github.io/motion-prompt/api/v1/kit/ui.js'));
  assert.equal(run('motion-prompt-061', 'integrate', { files: ['motion-prompt-061.txt'] }).reason.code, 'unavailable');
  const html = run('ilia-motion-folder', 'integrate');
  assert.equal(primary(html).fileName, 'index.html');
  assert.equal(primary(html).license, 'Ilia 原创授权');
  for (const locale of ['zh-CN', 'en', 'it']) {
    const pop = run('ilia-motion-pop', 'integrate', { locale, target: { framework: 'html' } });
    const guide = getComponentUsage('ilia-motion-pop', locale);
    assert.equal(primary(pop).fileName, 'snippet.txt');
    assert.deepEqual(pop.acquisition.steps, guide.steps);
    assert.deepEqual(pop.verification.checks, guide.verify);
  }
  const artstyle = run('motion-prompt-193', 'integrate');
  assert.equal(artstyle.status, 'ready');
  assert.equal(primary(artstyle).fileName, 'motion-prompt-193.txt');
  assert.match(artstyle.artifacts.find(({ id }) => id === 'shared-canvas-helper').url, /artstyle\.js$/);
  assert.match(artstyle.artifacts.find(({ id }) => id === 'style-sample').url, /style-01\.webp$/);
  assert.match(run('motion-prompt-200', 'integrate').artifacts.find(({ id }) => id === 'base-sketch').url,
    /base-08\.webp$/);
  assert.equal(run('motion-prompt-193', 'generate').reason.code, 'unsupported_action');
  assert.equal(run('motion-prompt-193', 'reuse').status, 'ready');
  const markdown = run('motion-prompt-193', 'integrate', { scope: 'local',
    markdownUrl: 'http://127.0.0.1:4317/component-usage/motion-prompt-193.md' });
  assert.equal(markdown.artifacts.find(({ id }) => id === 'ilia-json-bundle').url,
    'http://127.0.0.1:4317/component-packages/motion-prompt-193.json');
  assert.equal(artstyle.artifacts.find(({ id }) => id === 'ilia-json-bundle'), undefined);
  assert.equal(run('ilia-motion-folder', 'reuse', { output: { mediaType: 'image/png' } }).reason.code, 'incompatible');
});

test('a reference remains available without treating a preview as source or reusable media', () => {
  const id = 'leibox-blister-dropdown';
  assert.equal(run(id, 'reference').status, 'ready');
  assert.equal(run(id, 'integrate', { target: { framework: 'swiftui' } }).reason.fallbackAction, 'reference');
  assert.equal(run(id, 'reuse').reason.code, 'restricted');
  assert.equal(run(id, 'generate').reason.code, 'unsupported_action');
  const record = { id: 'private', name: 'A test record', description: 'An approved summary',
    preview: { kind: 'video', url: 'https://other.example.com/private.mp4' },
    sourcePageUrl: 'http://127.0.0.1:4317/private' };
  const privateSummary = { id: record.id, detailUrl: record.sourcePageUrl };
  privateSummary.referencePreview = { kind: 'video', url: 'http://127.0.0.1:4317/api/assets/selected.mp4',
    sourcePageUrl: 'https://source.example.com/video' };
  const pub = buildComponentHandoff({ record, summary: privateSummary, action: 'reference' });
  assert.equal(pub.acquisition.method, 'inline');
  assert.equal(pub.resource.detailUrl, undefined);
  assert.doesNotMatch(JSON.stringify(pub), /private\.mp4|127\.0\.0\.1/);
  const local = buildComponentHandoff({ record, summary: privateSummary, action: 'reference', scope: 'local' });
  assert.equal(primary(local).url, record.sourcePageUrl);
  assert.equal(local.artifacts.find(item => item.role === 'preview')?.url, privateSummary.referencePreview.url);
  const reuse = buildComponentHandoff({ record, summary: privateSummary, action: 'reuse', scope: 'local' });
  assert.doesNotMatch(JSON.stringify(reuse), /selected\.mp4/);
});

test('new source handoffs distinguish the reviewed implementation and original design', () => {
  const id = 'leibox-blister-dropdown';
  const variant = run(id, 'integrate', { locale: 'en', target: { framework: 'vue' } });
  assert.equal(variant.status, 'ready');
  assert.equal(variant.resource.source.primaryUrl, 'https://x.com/AdelineAstraOS/status/2119070206308094176');
  assert.equal(primary(variant).url, 'https://leibox.pantoria.cn/ai/packages/blister-dropdown/vue.json');
  assert.equal(primary(variant).mediaType, 'application/json');
  assert.equal(primary(variant).license, undefined);
  assert.equal(variant.verification.evidence, undefined);
  assert.doesNotMatch(JSON.stringify(variant), /fileName/);
  const wrongSource = { ...catalog.get(id), sourcePageUrl: 'https://example.com/other-project' };
  assert.equal(run(id, 'integrate', { record: wrongSource }).reason.code, 'unverified');

  const beam = run('leibox-border-beam', 'integrate');
  assert.equal(beam.acquisition.packageName, 'border-beam');
  assert.equal(beam.acquisition.packageVersion, '1.4.1');
  const holo = run('ilia-holo-pack', 'integrate');
  assert.equal(holo.status, 'blocked');
  assert.equal(holo.reason.fallbackAction, 'reference');
  assert.equal(holo.resource.source.primaryUrl, 'https://holo.yashb.xyz/');
  assert.equal(run('ilia-holo-pack', 'reuse').reason.code, 'restricted');
  const holoReference = run('ilia-holo-pack', 'reference');
  assert.equal(holoReference.status, 'ready');
  assert.equal(holoReference.resource.source.primaryUrl, 'https://holo.yashb.xyz/');
  assert.ok(holoReference.artifacts.every(({ role }) => role !== 'source'));
  const orbit = run('leibox-orbit-not-found', 'integrate', { target: { framework: 'react' } });
  assert.equal(orbit.status, 'ready');
  assert.match(primary(orbit).url, /\/tree\/[a-f0-9]{40}\/src\/components\/not-found-experiments$/);
  assert.ok(orbit.artifacts.some(({ url }) => url?.endsWith('/demos/orbit-not-found')));
  assert.equal(run('leibox-orbit-not-found', 'integrate', { target: { framework: 'vue' } }).reason.code, 'incompatible');
  const composer = run('leibox-deep-agent-composer', 'integrate', { target: { framework: 'react', version: '19.3.1' } });
  assert.match(primary(composer).url, /\/deep-agent-composer\/react\.json$/);
  assert.match(composer.verification.evidence, /Chrome 158/);
  const composerHtml = run('leibox-deep-agent-composer', 'integrate', { target: { framework: 'vanilla' } });
  assert.match(primary(composerHtml).url, /\/deep-agent-composer\.html$/);
  assert.equal(run('leibox-deep-agent-composer', 'reuse').reason.code, 'restricted');
});

test('official Copy code uses the direct source and keeps the file out of the Ilia MCP inventory', () => {
  const id = 'designbookmark-db-expand-card';
  for (const action of ['integrate', 'reuse']) {
    const result = run(id, action, { locale: 'en' });
    assert.equal(result.status, 'ready');
    assert.equal(result.acquisition.method, 'link');
    assert.equal(primary(result).url, 'https://designbookmark.com/motion-src/code/db-expand-card.txt');
    assert.equal(primary(result).role, 'source');
    assert.equal(primary(result).license, undefined);
    assert.ok(result.artifacts.every(item => !item.fileName));
    assert.match(result.acquisition.steps.join(' '), /Copy code/);
  }
  const cmd = run('builtin-command-button', 'integrate', { target: { framework: 'react', language: 'typescript' } });
  assert.equal(cmd.status, 'ready');
  assert.equal(primary(cmd).url, 'https://designbookmark.com/motion-src/code/db-command-button.txt');
  const mismatched = { ...catalog.get(id), sourcePageUrl: 'https://designbookmark.com/motion#db-pull-cord' };
  assert.equal(run(id, 'integrate', { record: mismatched }).status, 'blocked');
});

test('Command Button keeps the original and includes the keyboard host used by its preview', async () => {
  const id = 'builtin-command-button';
  const bundle = JSON.parse(await readFile(new URL('../public/component-packages/' + id + '.json', import.meta.url)));
  const files = new Map(bundle.files.map(file => [file.name, file.content]));
  const origin = JSON.parse(files.get('ORIGIN.json'));
  assert.equal(origin.sourceSha256, 'cf4b43c957a4968c24b13ed0e472439ad104e43804a9a12da8b12e2506f01ef1');
  assert.equal(createHash('sha256').update(files.get('CommandButton.tsx')).digest('hex'), origin.sourceSha256);
  for (const name of ['IliaCommandButtonHost.tsx', 'ILIA-USAGE.md']) {
    assert.equal(files.get(name), await readFile(new URL('../scripts/preview-fixtures/designbookmark-command-button/' + name, import.meta.url), 'utf8'));
  }
  for (const options of [{ locale: 'zh-CN' }, { locale: 'en', target: { framework: 'react' } }]) {
    const result = run(id, 'integrate', options);
    assert.ok(result.acquisition.steps.some(step => step.includes('ILIA-USAGE.md')));
    assert.deepEqual(new Set(result.artifacts.map(item => item.fileName).filter(Boolean)), new Set(files.keys()));
  }
  const legacy = { ...catalog.get(id), files: ['CommandButton.tsx', 'LICENSE', 'ORIGIN.json'] };
  const oldHandoff = run(id, 'integrate', { record: legacy, files: legacy.files });
  assert.equal(oldHandoff.status, 'ready');
  assert.ok(!oldHandoff.acquisition.steps.some(step => step.includes('ILIA-USAGE.md')));
  assert.deepEqual(oldHandoff.artifacts.map(item => item.fileName).filter(Boolean), legacy.files);
});

test('a published index with a placeholder detail origin can still hand off its approved catalog facts', () => {
  const id = 'fae5e50c-9da3-4e6b-8db0-c6d811a693ea';
  const result = run(id, 'reference', { summary: { id, detailUrl: 'http://127.0.0.1:4318/ilia-ui/example' } });
  assert.equal(result.status, 'ready');
  assert.equal(result.resource.detailUrl, undefined);
  assert.equal(result.acquisition.method, 'link');
  assert.equal(primary(result).url, 'https://github.com/leishifu666/LeiBox');
  assert.match(result.artifacts.find(({ id }) => id === 'catalog-description').text, /玻璃文件夹展开/);
});

test('component handoff maps sound entries to audio and uses file permissions from the reviewed record', () => {
  const sound = run('reactbits-sound-pebble', 'integrate', { kind: 'sound',
    target: { framework: 'react', language: 'typescript' } });
  assert.equal(sound.resource.kind, 'audio');
  assert.equal(sound.status, 'ready');
  assert.equal(primary(sound).url, 'https://reactbits.dev/r/SoundPebble-TS.json');
  assert.equal(run('reactbits-sound-pebble', 'reuse', { kind: 'sound' }).reason.code, 'restricted');
  assert.throws(() => run('builtin-stack-panel', 'reference', { kind: 'sound' }), /sound handoff record/);
  const id = 'ilia-motion-folder';
  const result = run(id, 'reuse', { record: { ...catalog.get(id), sourcePolicy: 'official-source-only' } });
  assert.equal(result.reason.code, 'restricted');
  assert.equal(result.artifacts, undefined);
});

test('generate uses only the reviewed Ilia Prompt and cannot grant access to the original', () => {
  const id = 'reactbits-particles';
  const prompt = 'Build a responsive animation.\nKeep the controls accessible.';
  for (const locale of ['en', 'zh-CN', 'it']) {
    const result = run(id, 'generate', { reviewedPrompt: prompt, locale });
    assert.equal(result.status, 'ready');
    assert.equal(result.acquisition.method, 'recipe');
    assert.deepEqual(result.artifacts, [{ id: 'ilia-prompt', role: 'recipe', text: prompt }]);
    assert.equal(primary(result).text, prompt);
    assert.equal(run(id, 'reuse', { reviewedPrompt: prompt, locale }).status, 'blocked');
  }
  for (const value of [undefined, ' ', 'Visit https://example.org', 42]) {
    assert.equal(run(id, 'generate', { reviewedPrompt: value }).reason.code, 'unsupported_action');
  }
  for (const request of [{ target: { framework: 'unknown' } }, { output: { mediaType: 'image/png' } }]) {
    assert.equal(run(id, 'generate', { reviewedPrompt: prompt, ...request }).reason.code, 'unverified');
  }
});
