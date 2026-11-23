import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { buildPublicCatalog } from '../lib/public-catalog.mjs';

const run = promisify(execFile);
const script = fileURLToPath(new URL('../scripts/build-public-library.mjs', import.meta.url));
const id = 'motion-prompt-001';
const origin = 'https://showheyohtaki.github.io/motion-prompt/#001';
const names = [id + '.txt', 'LICENSE', 'ORIGIN.json'];
const record = {
  id, name: '动画样例', url: origin, caseType: '组件', componentCategory: '动效与镜头',
  sourceShort: 'Motion Prompt', sourcePageUrl: origin, sourcePageKind: 'primary',
  sourcePolicy: 'bundled-source', license: 'MIT', filePackage: id, sourceFiles: names.map(name => ({ name })),
  note: 'private-library-note', source: 'private-library-folder', sourceDetail: 'private-library-path',
  favorite: true, archived: false, created: '2020-01-01T12:14:16Z', importedAt: 'private-import-time',
  previewDate: 'private-preview-time', catalogAddedOn: '2026-11-30', description: '组件的公开说明。',
  usage: [{ project: 'private' }], previewCandidates: [{ url: '/api/assets/private.png' }],
  media: [{ type: 'image', url: '/api/assets/private.png' }],
};
const bundle = { id, files: [
  { name: names[0], content: 'render synthetic example' },
  { name: 'LICENSE', content: 'MIT test fixture' },
  { name: 'ORIGIN.json', content: JSON.stringify({ source: origin, license: 'MIT' }) },
] };

async function prepare(t) {
  const dir = await mkdtemp(join(tmpdir(), 'ilia-export-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const input = join(dir, 'reviewed.json');
  const packages = join(dir, 'packages');
  const output = join(dir, 'release');
  await mkdir(packages);
  const restricted = {
    ...record, id: 'reactbits-sample', url: 'https://reactbits.dev/backgrounds/aurora', sourcePageUrl: '',
    filePackage: 'reactbits-sample', sourcePolicy: 'official-source-only',
  };
  await writeFile(input, JSON.stringify({ resources: [record, restricted] }));
  await writeFile(join(packages, 'reactbits-sample.json'), JSON.stringify({ id: restricted.id, files: [{ name: 'private.txt', content: 'test fixture' }] }));
  const packagePath = join(packages, id + '.json');
  const build = (destination = output) => run(process.execPath, [script, '--reviewed-input', input, '--output', destination]);
  return { dir, output, packagePath, build };
}

test('reviewed export publishes exactly the allowed source in a complete independent directory', async t => {
  const { output, packagePath, build } = await prepare(t);
  await writeFile(packagePath, JSON.stringify({ ...bundle, files: [...bundle.files, { name: 'unlisted.txt', content: 'omitted' }] }));
  await build();
  const seed = JSON.parse(await readFile(join(output, 'seed.json'), 'utf8'));
  const projected = buildPublicCatalog(seed);
  assert.deepEqual(projected.components.map(entry => [entry.id, entry.files]), [[id, names], ['reactbits-sample', []]]);
  for (const key of ['usage', 'favorite', 'archived', 'note', 'importedAt', 'previewDate', 'sourceDetail']) {
    assert.equal(Object.hasOwn(seed[0], key), false, key);
  }
  assert.equal(seed[0].source, origin);
  assert.equal(seed[0].created, '2026-11-30');
  assert.equal(seed[0].description, record.description);
  assert.doesNotMatch(JSON.stringify([seed, projected]), /private-library|private-import-time|private-preview-time|2020-01-01/);
  assert.equal(Object.hasOwn(seed[0], 'previewCandidates'), false);
  assert.deepEqual(seed[0].media, []);
  assert.deepEqual(await readdir(join(output, 'component-packages')), [id + '.json']);
  assert.deepEqual(JSON.parse(await readFile(join(output, 'component-packages', id + '.json'), 'utf8')), bundle);
  await assert.rejects(build(), error => /公开导出目录已存在/.test(error.stderr));
});

test('missing, malformed and duplicate package data leave any prior export intact', async t => {
  const { dir, output, packagePath, build } = await prepare(t);
  await assert.rejects(build(), error => /已审核源码包无法读取/.test(error.stderr));
  await assert.rejects(readdir(output), { code: 'ENOENT' });
  await writeFile(packagePath, JSON.stringify(bundle));
  await build();
  const seed = join(output, 'seed.json');
  const before = await readFile(seed);
  const candidate = join(dir, 'candidate');
  for (const invalid of ['{', JSON.stringify({ ...bundle, files: [...bundle.files, bundle.files[0]] }),
    JSON.stringify({ ...bundle, files: bundle.files.map(file => file.name === 'LICENSE' ? { ...file, content: '  ' } : file) })]) {
    await writeFile(packagePath, invalid);
    await assert.rejects(build(candidate), error => /源码包/.test(error.stderr));
    await assert.rejects(readdir(candidate), { code: 'ENOENT' });
    assert.deepEqual(await readFile(seed), before);
  }
});

test('发布目录只携带公共内容，默认库不含使用记录或收藏设置', async () => {
  for (const name of ['seed', 'motion-library', 'motionsites-pages']) {
    const catalog = JSON.parse(await readFile(new URL('../public/' + name + '.json', import.meta.url), 'utf8'));
    const rows = Array.isArray(catalog) ? catalog : catalog.records;
    for (const row of rows) {
      for (const key of ['favorite', 'usage', 'archived', 'mediaFetched', 'mediaError', 'importedAt', 'previewDate']) {
        assert.ok(!Object.hasOwn(row, key), name + '/' + row.id + '/' + key);
      }
      if (row.created) assert.match(row.created, /^\d{4}-\d{2}-\d{2}$/);
    }
  }
});

test('个人导入的说明使用网站目录摘要，源码组件保留已审核的作者说明', async t => {
  const { dir, output, packagePath, build } = await prepare(t);
  const input = join(dir, 'reviewed.json');
  const state = JSON.parse(await readFile(input, 'utf8'));
  const original = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url), 'utf8'));
  const officialNote = original.find(row => row.id === id).note;
  assert.ok(officialNote);
  state.resources[0].note = officialNote;
  const personalSite = {
    id: 'website-example', name: 'Mobbin', kind: '网站', url: 'https://mobbin.com/',
    source: 'Obsidian · private-library-folder', description: 'private-library-annotation',
    sourcePolicy: 'source-link-only',
  };
  state.resources.push(personalSite, { ...personalSite, id: 'other-site', url: 'https://unlisted-website.org/' });
  await writeFile(input, JSON.stringify(state));
  await writeFile(packagePath, JSON.stringify(bundle));
  await build();
  const rows = JSON.parse(await readFile(join(output, 'seed.json'), 'utf8'));
  assert.equal(rows[0].note, officialNote);
  assert.equal(rows[2].source, personalSite.url);
  assert.ok(rows[2].description);
  assert.equal(Object.hasOwn(rows[3], 'description'), false);
  assert.doesNotMatch(JSON.stringify(rows), /private-library/);
});
