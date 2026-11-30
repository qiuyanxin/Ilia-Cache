import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const fixtures = fileURLToPath(new URL('./preview-fixtures/designbookmark-html/', import.meta.url));
const output = fileURLToPath(new URL('../public/component-public-previews/designbookmark/', import.meta.url));
const fontLinks = /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\n<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\n<link href="https:\/\/fonts\.googleapis\.com\/css2\?family=(Inter|Geist\+Mono):wght@(400;500;600|400;500|100\.\.900)&display=swap" rel="stylesheet">/;
const fontFiles = { Inter: 'Inter', 'Geist+Mono': 'GeistMono' };
const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'";

function verify(bytes, entry) {
  const actual = createHash('sha256').update(bytes).digest('hex');
  if (actual !== entry.sha256) throw new Error(`来源内容变更，请复查 ${entry.url}，目前 SHA-256 为 ${actual}`);
  return bytes;
}

async function download(entry) {
  const headers = new URL(entry.url).hostname === 'api.github.com' ? { Accept: 'application/vnd.github.raw+json' } : {};
  const response = await fetch(entry.url, { headers, redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${entry.url} HTTP ${response.status}`);
  return verify(Buffer.from(await response.arrayBuffer()), entry);
}

function render(html, source, assets, bytes) {
  const links = html.match(fontLinks);
  if (!links) throw new Error('需要复查字体依赖：' + source.url);
  const [, family, weights] = links;
  const font = fontFiles[family];
  const fontUrl = 'data:font/woff2;base64,' + bytes.get(font + '.woff2').toString('base64');
  const fontName = family.replace('+', ' ');
  const fontNotice = bytes.get(font + '-OFL.txt').toString();
  // Google Fonts serves the same variable file for the weights used by each demo.
  const range = weights.split(/;|\.\./);
  const style = `@font-face{font-family:"${fontName}";font-style:normal;font-weight:${range[0]} ${range.at(-1)};font-display:swap;src:url("${fontUrl}") format("woff2")}`;
  const metadata = [
    `<meta name="ilia-source" content="${source.url}">`,
    `<meta name="ilia-source-sha256" content="${source.sha256}">`,
    `<meta http-equiv="Content-Security-Policy" content="${policy}">`,
    `<style data-ilia-font="${fontName}">\n/* ${fontNotice} */\n${style}\n</style>`,
  ].join('\n');
  let result = html.replace(links[0], () => metadata);
  for (const [name, asset] of Object.entries(assets)) {
    if (name.endsWith('.webp') && result.includes(asset.url)) {
      result = result.replaceAll(asset.url, 'data:image/webp;base64,' + bytes.get(name).toString('base64'));
    }
  }
  return result;
}

export async function buildDesignBookmarkHtmlPreviews({ check = false, refresh = false } = {}) {
  const manifest = JSON.parse(await readFile(join(fixtures, 'manifest.json'), 'utf8'));
  const assets = Object.entries(manifest.assets).map(([name, info]) => ({ ...info, name, path: join(fixtures, 'assets', name) }));
  const sources = Object.entries(manifest.components).map(([slug, info]) => ({
    name: slug + '.html', path: join(fixtures, 'sources', slug + '.html'), url: info.copyUrl, sha256: info.sha256,
  }));
  const entries = [...assets, ...sources];
  const bytes = new Map();
  for (let offset = 0; offset < entries.length; offset += 5) {
    await Promise.all(entries.slice(offset, offset + 5).map(async entry => {
      bytes.set(entry.name, refresh ? await download(entry) : verify(await readFile(entry.path), entry));
    }));
  }
  // A changed upstream file must be reviewed before any local fixture is replaced.
  if (refresh) for (const entry of entries) await writeFile(entry.path, bytes.get(entry.name));
  if (!check) await mkdir(output, { recursive: true });
  for (const entry of sources) {
    const html = render(bytes.get(entry.name).toString(), entry, manifest.assets, bytes);
    const target = join(output, entry.name);
    if (!check) await writeFile(target, html);
    else if (await readFile(target, 'utf8') !== html) throw new Error('源码预览需要重建：' + entry.name);
  }
  return sources.length;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flag = process.argv[2];
  if (process.argv.length > 3 || (flag && !['--check', '--refresh'].includes(flag))) {
    throw new Error('用法：node scripts/build-designbookmark-previews.mjs [--check | --refresh]');
  }
  const count = await buildDesignBookmarkHtmlPreviews({ check: flag === '--check', refresh: flag === '--refresh' });
  console.log(`DesignBookmark 的 ${count} 份独立 HTML 已${flag === '--check' ? '核对' : '构建'}。`);
}
