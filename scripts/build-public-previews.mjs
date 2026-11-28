import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildComponentPreview } from '../preview-builder.mjs';

const fixtureUrl = new URL('./preview-fixtures/counter.tsx', import.meta.url);
const defaultDirectory = fileURLToPath(new URL('../public/imported-react/', import.meta.url));
const kokonutFixture = new URL('./preview-fixtures/kokonut-stack-panel/', import.meta.url);
const publicPreviewDirectory = fileURLToPath(new URL('../public/component-public-previews/', import.meta.url));
const dependencyLicenses = [
  'react/LICENSE',
  'react-dom/LICENSE',
  'scheduler/LICENSE',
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

export async function buildKokonutStackPanelPreview(outputDirectory = publicPreviewDirectory) {
  const names = ['preview.tsx', 'stack-panel.tsx'];
  const files = await Promise.all(names.map(async name => ({
    name, content: await readFile(new URL(name, kokonutFixture), 'utf8'),
  })));
  const result = await buildComponentPreview({ files, framework: 'react' });
  if (result.status !== 'ready') throw new Error(result.message || 'Stack Panel 预览构建失败。');

  const upstreamLicense = await readFile(new URL('LICENSE', kokonutFixture), 'utf8');
  const dependencies = await Promise.all(dependencyLicenses.map(async path => {
    const license = await readFile(new URL('../node_modules/' + path, import.meta.url), 'utf8');
    return path + '\n' + license;
  }));
  const licenses = ['Kokonut UI Stack Panel — Dorian Baffier\n' +
    'https://github.com/kokonut-labs/kokonutui/blob/dd1237fd589d7e91629cb3abb67670d37e232e04/LICENSE\n' +
    upstreamLicense, ...dependencies].join('\n\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const html = result.preview.srcdoc
    .replace('<html lang="zh-CN">', '<html lang="en">')
    .replace('<meta name="viewport"', '<title>Kokonut UI Stack Panel</title>' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">' +
      '<meta name="viewport"')
    .replace('</html>', () => '<template id="third-party-licenses">' + licenses + '</template></html>');
  await mkdir(outputDirectory, { recursive: true });
  const output = resolve(outputDirectory, 'kokonut-stack-panel.html');
  await writeFile(output, html, 'utf8');
  return output;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await Promise.all([buildPublicPreviews(), buildKokonutStackPanelPreview()]);
  console.log('已生成公开 React 示例和 Kokonut UI Stack Panel 预览。');
}
