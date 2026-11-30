import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { leiboxPorts } from '../public/leibox-source-packages.mjs';

const publicRoot = new URL('../public/', import.meta.url);
const fitHeight = `
const fit = () => {
  const frame = demo.root?.querySelector('.motion-frame');
  const scale = frame?.offsetWidth ? frame.getBoundingClientRect().width / frame.offsetWidth : 1;
  demo.update?.({ height: Math.round(innerHeight / (scale || 1)) });
};
fit();
new ResizeObserver(fit).observe(document.documentElement);`;

export async function buildLeiboxPreviews() {
  await mkdir(new URL('component-public-previews/leibox/', publicRoot), { recursive: true });
  for (const [id, port] of leiboxPorts) {
    const pack = JSON.parse(await readFile(new URL('component-packages/' + id + '.json', publicRoot), 'utf8'));
    const files = new Map(pack.files.map(file => [file.name, file.content]));
    const evidence = JSON.parse(files.get('ORIGIN.json'));
    if (evidence.component !== id || evidence.sourcePage !== port.source || evidence.license !== port.license ||
        !evidence.distribution.canRedistributeSource || !evidence.distribution.installFromThisSite) {
      throw new Error('LeiBox package authorization mismatch: ' + id);
    }
    for (const name of port.files.filter(name => /\.(ts|js)$/.test(name))) {
      if (createHash('sha256').update(files.get(name)).digest('hex') !== evidence.files[name]) {
        throw new Error('LeiBox source digest mismatch: ' + id + '/' + name);
      }
    }
    const sourceFiles = {
      name: 'leibox-package',
      setup(build) {
        build.onResolve({ filter: /^\.\// }, ({ path }) => {
          const basename = path.slice(2);
          const name = [basename, basename + '.ts', basename + '.js'].find(name => files.has(name));
          if (!name) throw new Error('Missing package import: ' + id + '/' + basename);
          return { path: name, namespace: 'upstream' };
        });
        build.onLoad({ filter: /.*/, namespace: 'upstream' }, ({ path }) => ({
          contents: files.get(path), loader: path.endsWith('.ts') ? 'ts' : 'js',
        }));
      },
    };
    const preserveViewport = ['ascii-sharks', 'shader-flood'].includes(port.slug);
    const contents = 'import { mount } from "./' + port.entry + '";\nconst demo = mount(document.querySelector("main"));\n' +
      (preserveViewport ? '' : fitHeight);
    const result = await build({ stdin: { contents, loader: 'ts' }, bundle: true, write: false, format: 'iife',
      target: 'es2022', minify: true, legalComments: 'inline', plugins: [sourceFiles] });
    const script = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
    const notices = new Set();
    for (const name of Object.keys(evidence.files)) {
      for (const [comment] of files.get(name).matchAll(/\/\*[\s\S]*?\*\//g)) {
        if (/copyright|licen[cs]e|permission|attribution/i.test(comment)) notices.add(comment);
      }
    }
    const attribution = JSON.stringify({ implementation: evidence.implementation, designAuthor: evidence.designAuthor,
      designReference: evidence.designReference, license: port.license, package: evidence.package,
      notice: evidence.distribution.notice.en, includedNotices: [...notices] }).replaceAll('<', '\\u003c');
    const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; worker-src blob:">
<title>${port.component}</title><style>html,body,main{margin:0;width:100%;height:100%}main{display:grid;align-content:center;overflow:hidden}</style></head>
<body><main></main><script type="application/json" id="source-notices">${attribution}</script><script>${script}</script></body></html>\n`;
    await writeFile(new URL(port.url.slice(1), publicRoot), page);
  }
  return leiboxPorts.size;
}

export async function buildHostedLeiboxPreviews() {
  const directory = new URL('./preview-fixtures/leibox/', import.meta.url);
  const entries = JSON.parse(await readFile(new URL('hosted-renderers.json', directory), 'utf8'));
  const adapter = (await readFile(new URL('english-labels.mjs', directory), 'utf8')).replace('export function', 'function');
  for (const [slug, { mountId, title, assets, labels }] of Object.entries(entries)) {
    // The author's art and runtime stay hosted by the publisher. Subresource
    // integrity binds the English adapter to the exact reviewed implementation.
    const attributes = ({ url, integrity }) => `"${url}" integrity="${integrity}" crossorigin="anonymous"`;
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' https://leibox.pantoria.cn; style-src 'unsafe-inline' https://leibox.pantoria.cn; img-src data: blob: https://leibox.pantoria.cn; font-src data: https://leibox.pantoria.cn">
<title>${title}</title><link rel="stylesheet" href=${attributes(assets.css)}></head>
<body><div id="${mountId}"></div><script src=${attributes(assets.js)}></script>
<script>${adapter}\nlocalizePreview(${JSON.stringify(labels)});</script></body></html>\n`;
    await writeFile(new URL('component-public-previews/leibox/' + slug + '.html', publicRoot), html);
  }
  return Object.keys(entries).length;
}
