import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { reviewedSourcePreview } from '../public/component-source-previews.mjs';

const commit = 'adbd2adde0a299a3956ea288fb444ec01891ca41';
const sourceRoot = 'https://github.com/uiverse-io/galaxy/blob/main/';
const seedFile = new URL('../public/seed.json', import.meta.url);
const seed = JSON.parse(await readFile(seedFile, 'utf8'));
const destination = new URL('../public/component-public-previews/uiverse/', import.meta.url);
const packageRoot = new URL('../public/component-packages/', import.meta.url);
const upstream = process.argv[2];
if (!upstream || execFileSync('git', ['-C', upstream, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== commit) {
  throw new Error('请传入固定版本 ' + commit + ' 的 Uiverse Galaxy 仓库。');
}

const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
// Read immutable Git objects so uncommitted changes in the upstream checkout cannot enter a release.
const originalFile = file => execFileSync('git', ['-C', upstream, 'show', `${commit}:${file}`], { encoding: 'utf8' });
const license = originalFile('LICENSE');
const permalink = 'https://github.com/uiverse-io/galaxy/blob/' + commit + '/';
await mkdir(destination, { recursive: true });
const reviewed = seed.filter(row => row.sourceShort === 'Uiverse' && row.sourcePageUrl?.startsWith(sourceRoot) &&
  reviewedSourcePreview(row) === `/component-public-previews/uiverse/${row.id}.html`);
for (const row of reviewed) {
  const file = row.sourcePageUrl.slice(sourceRoot.length);
  const name = basename(file);
  if (!/^[\w-]+\/[\w.-]+\.html$/.test(file) || !/^interaction-[a-z0-9-]+$/.test(row.id) ||
      name !== `${row.primarySourceAuthor}_${row.id.slice('interaction-'.length)}.html` || !row.originalName) throw new Error(row.id);
  const source = originalFile(file);
  if (!/<style>/i.test(source) || /<(?:script|iframe)\b|url\(\s*["']?(?:https?:|\/\/)|(?:src|href)=["'](?:https?:|\/\/)/i.test(source)) {
    throw new Error(row.id + ' 的源码需要单独审核外部文件或脚本。');
  }
  const sourceUrl = permalink + file;
  const origin = { author: row.primarySourceAuthor, sourcePageUrl: sourceUrl, commit, path: file, license: 'MIT', licenseUrl: permalink + 'LICENSE' };
  const files = [{ name, content: source }, { name: 'LICENSE', content: license },
    { name: 'ORIGIN.json', content: JSON.stringify(origin, null, 2) + '\n' }];
  await writeFile(new URL(row.id + '.json', packageRoot), JSON.stringify({ id: row.id, files }, null, 2) + '\n');
  Object.assign(row, { sourcePolicy: 'bundled-source', license: 'MIT', filePackage: row.id,
    sourceFiles: files.map(({ name }) => ({ name })), upstreamUsage: { sourceUrl, files: [name] } });
  const credit = escapeHtml(sourceUrl + '\n\n' + license);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<title>${escapeHtml(row.originalName)}</title>
<style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#f3f4f6;color:#191a20;font:16px system-ui;padding:16px;box-sizing:border-box}</style>
</head><body>${source}<template id="third-party-licenses">${credit}</template></body></html>`;
  await writeFile(new URL(row.id + '.html', destination), html);
}
await writeFile(seedFile, JSON.stringify(seed, null, 2) + '\n');
console.log('已生成 ' + reviewed.length + ' 个 Uiverse Galaxy 源码包与交互预览。');
