import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { prepareCatalogPreviewDependencies } from './catalog-preview-dependencies.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const modules = join(root, 'scripts/preview-fixtures/catalog-dependencies/node_modules');
const library = join(root, 'public/component-packages');
const output = join(root, 'public/component-public-previews/catalog');
const read = path => readFile(path, 'utf8');

async function liquidButtonRuntime(script) {
  // Resolve the author's esm.sh imports against the pinned npm lockfile for offline previews.
  const entry = script.replaceAll(/(["'])https:\/\/esm\.sh\/(.+?)\1/g, (_, quote, spec) => {
    const name = spec.replace(/@\d[\w.-]*$/, '');
    return quote + name + quote;
  });
  // Vector2D's argument parser inspects constructor.name when computing pointer distances.
  const result = await build({ stdin: { contents: entry, resolveDir: modules, loader: 'js' },
    bundle: true, write: false, minify: true, keepNames: true, legalComments: 'inline' });
  const licenses = await Promise.all(['svg.js/LICENSE.txt', '@georgedoescode/generative-utils/LICENSE',
    'debounce/LICENSE', 'debounce/CONTRIBUTORS', '@fontsource-variable/nunito/LICENSE']
    .map(async path => path + '\n' + await read(join(modules, path))));
  // The published npm tarball declares ISC in package.json and does not ship a LICENSE file.
  const vector = JSON.parse(await read(join(modules, '@georgedoescode/vector2d/package.json')));
  if (vector.license !== 'ISC' || vector.version !== '1.0.1') throw new Error('Unexpected vector2d license or version');
  licenses.push(vector.name + '@' + vector.version + ' · https://www.npmjs.com/package/@georgedoescode/vector2d/v/1.0.1\nCopyright (c) 2020 George Francis. ISC License.\n' +
    'Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.\n' +
    'THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.');
  const font = await readFile(join(modules, '@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2'));
  return { js: result.outputFiles[0].text, licenses, fontCss: `@font-face{font-family:Nunito;font-style:normal;font-weight:200 1000;src:url(data:font/woff2;base64,${font.toString('base64')}) format('woff2')}` };
}

export async function buildWobblyButtonPreview() {
  prepareCatalogPreviewDependencies();
  const archive = JSON.parse(await read(join(library, 'interaction-research-george-wobbly.json')));
  const files = Object.fromEntries(archive.files.map(file => [file.name, file.content]));
  const origin = JSON.parse(files['ORIGIN.json']);
  const { js, licenses, fontCss } = await liquidButtonRuntime(files['script.js']);
  const notices = [origin.source, files.LICENSE, ...licenses].join('\n\n').replaceAll('-->', '--&gt;');
  const html = files['index.html'].replace(/^<link[^>]*https:\/\/fonts\.[^>]*>\s*/gm, '')
    .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + fontCss + files['style.css'] + '</style>')
    .replace('<script type="module" src="script.js"></script>', () => '<script>' + js.replaceAll('</script', '<\\/script') + '</script>')
    .replace('</body>', () => '<!-- ' + notices + ' -->\n</body>');
  const path = join(output, 'george-wobbly.html');
  await writeFile(path, html);
  return path;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await buildWobblyButtonPreview();
