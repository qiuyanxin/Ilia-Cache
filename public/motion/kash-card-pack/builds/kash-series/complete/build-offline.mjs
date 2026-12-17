import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { extname, resolve } from 'node:path';
import { build } from 'esbuild';
import { englishPreview } from './english-preview.mjs';
import { kashPortrait } from '../assets/art.js';

const directory = new URL('./', import.meta.url);
const workspace = new URL('../../../../../../', directory);
const output = new URL('data/builds/kash-series/交付/', workspace);
const mime = { '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const embedded = new Map();

async function inlineAsset(url) {
  const key = url.href;
  if (!embedded.has(key)) {
    const type = mime[extname(url.pathname)];
    if (url.protocol !== 'file:' || !type) throw Error('离线构建无法读取素材 ' + url.href);
    const payload = await readFile(url);
    embedded.set(key, 'data:' + type + ';base64,' + payload.toString('base64'));
  }
  return embedded.get(key);
}

async function replaceAsync(input, regex, convert) {
  const matches = [...input.matchAll(regex)];
  const converted = await Promise.all(matches.map(convert));
  let result = '';
  let end = 0;
  for (const [index, match] of matches.entries()) {
    result += input.slice(end, match.index) + converted[index];
    end = match.index + match[0].length;
  }
  return result + input.slice(end);
}

async function bundlePage(relative, destination, { preview = false } = {}) {
  const pageUrl = new URL(relative, directory);
  let html = await readFile(pageUrl, 'utf8');
  html = await replaceAsync(html, /<link rel="stylesheet" href="([^"]+)">/g, async ([, href]) => {
    const cssUrl = new URL(href, pageUrl);
    const css = await readFile(cssUrl, 'utf8');
    const inlined = await replaceAsync(css, /url\((['"]?)([^)'"]+)\1\)/g, async match => {
      if (match[2].startsWith('data:')) return match[0];
      return 'url("' + await inlineAsset(new URL(match[2], cssUrl)) + '")';
    });
    return '<style>\n' + inlined + '\n</style>';
  });
  html = await replaceAsync(html, /<script type="module" src="([^"]+)"><\/script>/g, async ([, href]) => {
    // Keep the offline bundle identical inside a TypeScript site and a standalone checkout.
    const { outputFiles } = await build({ tsconfigRaw: { compilerOptions: { alwaysStrict: true } }, entryPoints: [fileURLToPath(new URL(href, pageUrl))], absWorkingDir: fileURLToPath(workspace), charset: 'utf8', bundle: true, format: 'iife', write: false });
    const portrait = await inlineAsset(new URL(kashPortrait, pageUrl));
    const js = outputFiles[0].text.replaceAll(kashPortrait, portrait);
    return '<script defer>\naddEventListener("DOMContentLoaded", () => {\n' + js.replaceAll('</script', '<\\/script') + '\n});\n</script>';
  });
  if (preview) {
    html = html.replace(/^\s*<a class="creation-link"[^\n]*\n/m, '\n');
    html = englishPreview(html);
    if (/[一-龥]/u.test(html)) throw Error('Missing Kash preview translation');
  } else if (relative === '../r09/index.html') {
    html = html.replace('<h1>卡什的镭射收藏</h1>', '<h1>卡什的镭射收藏</h1>\n    <p><a href="./打开卡包.html">返回拆卡包</a></p>');
  } else {
    html = html.replace('href="/#/projects"><span>开启今天的创作', 'href="./卡牌图鉴.html"><span>查看卡牌图鉴');
  }
  const licenses = [
    ['Lobster', '../r06/fonts/OFL.txt'],
    ['M PLUS 1p', '../r07/fonts/OFL.txt'],
  ];
  if (relative === './index.html') licenses.push(['Motion Prompt #084', './creation-button.LICENSE.txt']);
  const notices = await Promise.all(licenses.map(async ([name, path]) =>
    name + '\n' + (await readFile(new URL(path, directory), 'utf8')).replaceAll('--', '–')));
  html = html.replace('</head>', '<!--\n' + notices.join('\n\n') + '\n-->\n</head>');
  await mkdir(new URL('.', destination), { recursive: true });
  await writeFile(destination, html);
}

const [option, previewPath] = process.argv.slice(2);
if (option === '--preview') {
  const destination = previewPath ? pathToFileURL(resolve(previewPath)) : new URL('../../../preview.html', directory);
  await bundlePage('./index.html', destination, { preview: true });
  console.log(fileURLToPath(destination));
} else if (option === undefined) {
  await bundlePage('./index.html', new URL('打开卡包.html', output));
  await bundlePage('../r09/index.html', new URL('卡牌图鉴.html', output));
  console.log(fileURLToPath(output));
} else {
  throw Error('用法：node build-offline.mjs [--preview [文件路径]]');
}
