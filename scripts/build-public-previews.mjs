import { createHash } from 'node:crypto';
import { componentExamples } from '../public/studio/items.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildComponentPreview } from '../preview-builder.mjs';

const fixtureUrl = new URL('./preview-fixtures/counter.tsx', import.meta.url);
const defaultDirectory = fileURLToPath(new URL('../public/imported-react/', import.meta.url));
const kokonutFixture = new URL('./preview-fixtures/kokonut-stack-panel/', import.meta.url);
const imageCompareFixture = new URL('./preview-fixtures/bencho-image-compare/', import.meta.url);
const imageAccordionFixture = new URL('./preview-fixtures/bencho-image-accordion/', import.meta.url);
const cardSwapFixture = new URL('./preview-fixtures/bencho-card-swap/', import.meta.url);
const publicPreviewDirectory = fileURLToPath(new URL('../public/component-public-previews/', import.meta.url));
const reactRuntimeLicenses = [
  'react/LICENSE',
  'react-dom/LICENSE',
  'scheduler/LICENSE',
];
const kokonutLicenses = [
  ...reactRuntimeLicenses,
  'lucide-react/LICENSE',
  'motion/LICENSE.md',
  'framer-motion/LICENSE.md',
  'motion-dom/LICENSE.md',
  'motion-utils/LICENSE.md',
  'clsx/license',
  'tailwind-merge/LICENSE.md',
  'tailwindcss/LICENSE',
];

export async function buildPublicPreviews(outputDirectory = defaultDirectory) {
  const content = await readFile(fixtureUrl, 'utf8');
  const result = await buildComponentPreview({
    files: [{ name: 'counter.tsx', content }],
    framework: 'react',
  });

  if (result.status !== 'ready') {
    throw new Error(result.message || '公开 React 示例构建失败。');
  }

  await mkdir(outputDirectory, { recursive: true });
  const output = resolve(outputDirectory, 'ilia-preview-counter.html');
  await writeFile(output, result.preview.srcdoc, 'utf8');
  return output;
}

async function buildLicensedPreview({
  fixture, names, slug, title, credit, licenseUrl, dependencyLicenses, allowInlineImages = false,
  adaptSource = (_name, content) => content,
}, outputDirectory) {
  const files = await Promise.all(names.map(async name => ({
    name, content: adaptSource(name, await readFile(new URL(name, fixture), 'utf8')),
  })));
  const result = await buildComponentPreview({ files, framework: 'react' });
  if (result.status !== 'ready') throw new Error(result.message || `${title} 预览构建失败。`);

  const upstreamLicense = await readFile(new URL('LICENSE', fixture), 'utf8');
  const dependencies = await Promise.all(dependencyLicenses.map(async path => {
    const license = await readFile(new URL('../node_modules/' + path, import.meta.url), 'utf8');
    return path + '\n' + license;
  }));
  const licenses = [`${title} — ${credit}\n${licenseUrl}\n${upstreamLicense}`, ...dependencies]
    .join('\n\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const imagePolicy = allowInlineImages ? " img-src data:;" : '';
  const html = result.preview.srcdoc
    .replace('<html lang="zh-CN">', '<html lang="en">')
    .replace('<meta name="viewport"', `<title>${title}</title>` +
      `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline';${imagePolicy} base-uri 'none'; form-action 'none'">` +
      '<meta name="viewport"')
    .replace('</html>', () => '<template id="third-party-licenses">' + licenses + '</template></html>');
  await mkdir(outputDirectory, { recursive: true });
  const output = resolve(outputDirectory, slug + '.html');
  await writeFile(output, html, 'utf8');
  return output;
}

export function buildKokonutStackPanelPreview(outputDirectory = publicPreviewDirectory) {
  return buildLicensedPreview({
    fixture: kokonutFixture,
    names: ['preview.tsx', 'stack-panel.tsx'],
    slug: 'kokonut-stack-panel',
    title: 'Kokonut UI Stack Panel',
    credit: 'Dorian Baffier',
    licenseUrl: 'https://github.com/kokonut-labs/kokonutui/blob/dd1237fd589d7e91629cb3abb67670d37e232e04/LICENSE',
    dependencyLicenses: kokonutLicenses,
  }, outputDirectory);
}

export function buildBenchoImageComparePreview(outputDirectory = publicPreviewDirectory) {
  return buildLicensedPreview({
    fixture: imageCompareFixture,
    names: ['preview.tsx', 'preview.css', 'image-compare/Compare.tsx', 'image-compare/Compare.css', 'bencho-tokens.css'],
    slug: 'bencho-image-compare',
    title: 'Bencho Image Compare',
    credit: 'Lorenzo Cabra',
    licenseUrl: 'https://bencho.dev/licence',
    dependencyLicenses: [...reactRuntimeLicenses, 'tailwindcss/LICENSE'],
  }, outputDirectory);
}

export function buildBenchoImageAccordionPreview(outputDirectory = publicPreviewDirectory) {
  return buildLicensedPreview({
    fixture: imageAccordionFixture,
    names: ['preview.tsx', 'preview.css', 'image-accordion/Accordion.tsx', 'image-accordion/Accordion.css', 'bencho-tokens.css'],
    slug: 'bencho-image-accordion',
    title: 'Bencho Image Accordion',
    credit: 'Lorenzo Cabra',
    licenseUrl: 'https://bencho.dev/licence',
    dependencyLicenses: [...reactRuntimeLicenses, 'tailwindcss/LICENSE'],
    allowInlineImages: true,
  }, outputDirectory);
}

export function buildBenchoCardSwapPreview(outputDirectory = publicPreviewDirectory) {
  const component = 'card-swap/CardSwap.tsx';
  const upstreamPhoto = '<img className="csw-photo" src={c.src} alt="" draggable={false} />';
  return buildLicensedPreview({
    fixture: cardSwapFixture,
    names: ['preview.tsx', 'preview.css', component, 'card-swap/CardSwap.css', 'bencho-tokens.css'],
    slug: 'bencho-card-swap',
    title: 'Bencho Card Swap',
    credit: 'Lorenzo Cabra',
    licenseUrl: 'https://bencho.dev/licence',
    dependencyLicenses: [...reactRuntimeLicenses, 'tailwindcss/LICENSE'],
    adaptSource(name, content) {
      if (name !== component) return content;
      if (!content.includes(upstreamPhoto)) throw new Error('Bencho Card Swap 的图片标记已变化。');
      return content.replace(upstreamPhoto, '<div className="csw-photo" data-scene={c.id} aria-hidden="true" />');
    },
  }, outputDirectory);
}

export async function buildMikeLiquidGlassPreview(outputDirectory = publicPreviewDirectory) {
  const source = new URL('../public/component-packages/interaction-research-mike-x-glass.json', import.meta.url);
  const bundle = JSON.parse(await readFile(source, 'utf8'));
  const files = new Map(bundle.files.map(({ name, content }) => [name, content]));
  const origin = JSON.parse(files.get('ORIGIN.json'));
  // Keep the upstream package intact. Only the local illustration may render here.
  const item = componentExamples.find(({ id }) => id === bundle.id);
  if (item?.id !== 'interaction-research-mike-x-glass' || !/^[a-z]+$/.test(item.key))
    throw new Error('Liquid Glass example is not registered');
  const file = new URL('../public/studio/examples/' + item.key + '.html', import.meta.url);
  const html = await readFile(file, 'utf8');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  if (scripts.length !== 1 || !html.includes(files.get('LICENSE').trim()) ||
      !html.includes(origin.codepen) || /<img\b|<iframe\b|\bfetch\s*\(|(?:src=|url\()\s*["']?(?:https?:)?\/\//i.test(html))
    throw new Error('Check Liquid Glass artwork, code and attribution');
  const hash = createHash('sha256').update(scripts[0][1].replace(/\r\n?/g, '\n')).digest('base64');
  const policy = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'sha256-" +
    hash + "'; base-uri 'none'; form-action 'none'";
  const standalone = html.replace('<head>', '<head><meta http-equiv="Content-Security-Policy" content="' + policy + '">');
  if (standalone === html) throw new Error('Liquid Glass CSP is missing');
  const directory = resolve(outputDirectory, 'codepen');
  const output = resolve(directory, 'mike-liquid-glass.html');
  await mkdir(directory, { recursive: true });
  await writeFile(output, standalone, 'utf8');
  return output;
}

export async function buildMahozadThemePreview(outputDirectory = publicPreviewDirectory) {
  const source = new URL('../public/component-packages/interaction-mahozad-theme.json', import.meta.url);
  const bundle = JSON.parse(await readFile(source, 'utf8'));
  const files = new Map(bundle.files.map(({ name, content }) => [name, content]));
  const origin = JSON.parse(files.get('ORIGIN.json'));
  // The original component requires localStorage. Keep each opaque iframe's preference isolated.
  const script = `(function(localStorage){\n${files.get('theme-switch.js')}\n})({
    values: new Map(),
    getItem(key) { return this.values.get(key) ?? null; },
    setItem(key, value) { this.values.set(key, String(value)); }
  });`;
  const standalone = files.get('index.html')
    .replace('<link rel="stylesheet" href="demo.css">', () => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<!-- ${origin.author} · ${origin.sourceUrl}
${files.get('LICENSE')} -->
<style>${files.get('demo.css')}</style>`)
    .replace('<script src="theme-switch.js"></script>', () => `<script>${script}</script>`)
    .replace('</body>', `<script>document.querySelector('theme-switch').shadowRoot.querySelector('button')
  .setAttribute('aria-label', navigator.language.startsWith('zh') ? '切换主题' : 'Switch theme');</script></body>`);
  const directory = resolve(outputDirectory, 'standards');
  const output = resolve(directory, 'mahozad-theme-switch.html');
  await mkdir(directory, { recursive: true });
  await writeFile(output, standalone, 'utf8');
  return output;
}

async function sourcePackageFiles(id) {
  const source = new URL('../public/component-packages/' + id + '.json', import.meta.url);
  const bundle = JSON.parse(await readFile(source, 'utf8'));
  return new Map(bundle.files.map(({ name, content }) => [name, content]));
}

async function writeStandardsPreview(outputDirectory, name, content) {
  const directory = resolve(outputDirectory, 'standards');
  const output = resolve(directory, name + '.html');
  await mkdir(directory, { recursive: true });
  await writeFile(output, content, 'utf8');
  return output;
}

export async function buildArgyleSwitchPreview(outputDirectory = publicPreviewDirectory) {
  const files = await sourcePackageFiles('interaction-argyle-switch');
  const control = files.get('index.html').match(/<label for="switch-1" class="gui-switch">[\s\S]*?<\/label>/)?.[0];
  const importLine = "import {getStyle, getPseudoStyle} from './style-utils.js'";
  const js = files.get('index.js');
  if (!control || !js.startsWith(importLine)) throw new Error('作者的 GUI Switch 默认控件或脚本入口已变更。');
  const styles = files.get('style.css')
    .replace('@custom-media --motionOK (prefers-reduced-motion: no-preference);', '')
    .replaceAll('(--motionOK)', '(prefers-reduced-motion: no-preference)');
  const origin = JSON.parse(files.get('ORIGIN.json'));
  return writeStandardsPreview(outputDirectory, 'argyle-switch', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>GUI Challenges Switch</title>
<!-- Adam Argyle · ${origin.sourceUrl}
Ilia standalone adaptation: default switch from the author's demo, inlined modules and expanded custom media.
${files.get('LICENSE')}
${files.get('ISC.txt')}-->
<style>${styles}</style></head><body><main><section>${control}</section></main>
<script type="module">${files.get('style-utils.js')}
${js.slice(importLine.length)}</script></body></html>
`);
}

export async function buildSolarEclipsePreview(outputDirectory = publicPreviewDirectory) {
  const files = await sourcePackageFiles('interaction-research-zachleat-color');
  const demo = files.get('demo.html');
  const example = demo.match(/<solar-eclipse-toggle>[\s\S]*?<\/solar-eclipse-toggle>/)?.[0];
  if (!example) throw new Error('作者的 Solar Eclipse Toggle 演示中未找到默认示例。');
  // Use the author's localizable text labels without the optional demo icons.
  const control = example.replace(/<svg aria-hidden="true"><use href="#se-icon-[a-z]+"\/><\/svg>/g, '');
  const origin = JSON.parse(files.get('ORIGIN.json'));
  return writeStandardsPreview(outputDirectory, 'solar-eclipse-toggle', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Solar Eclipse Toggle</title>
<!-- ${origin.sourceUrl}
${files.get('LICENSE')}-->
<style>
:root { color-scheme: light; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { color-scheme: dark; } }
:root[data-theme="dark"] { color-scheme: dark; }
body { display: grid; align-content: center; justify-items: center; gap: 1rem; min-height: 100vh; margin: 0; background: Canvas; color: CanvasText; font: 1rem system-ui, sans-serif; }
${files.get('solar-eclipse-toggle.css')}</style></head>
<body>${control}<noscript>Enable JavaScript to try the theme switch.</noscript>
<script type="module">${files.get('solar-eclipse-toggle.js')}</script></body></html>
`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await Promise.all([
    buildPublicPreviews(),
    buildKokonutStackPanelPreview(),
    buildBenchoImageComparePreview(),
    buildBenchoImageAccordionPreview(),
    buildBenchoCardSwapPreview(),
    buildMikeLiquidGlassPreview(),
    buildMahozadThemePreview(),
    buildSolarEclipsePreview(),
    buildArgyleSwitchPreview(),
  ]);
  console.log('已生成公开 React 示例、Kokonut UI Stack Panel 、三项 Bencho 预览及 Liquid Glass 预览。');
}
