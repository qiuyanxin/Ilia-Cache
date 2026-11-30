import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const smoothRevision = '3f7b18f4ecf979e0b614c8636739fc512b9fa6c3';
export const smoothSlugs = ['ai-task-list', 'exposure-slider', 'music-toggle', 'scrubber', 'siri-orb', 'unlock-face-id'];
const pinnedTree = 'https://github.com/educlopez/smoothui/blob/' + smoothRevision + '/';
const directory = new URL('../public/', import.meta.url);
const json = value => JSON.stringify(value, null, 2) + '\n';
const hash = value => createHash('sha256').update(value).digest('hex');

async function collect(checkout, registryDirectory) {
  const show = path => execFileSync('git', ['-C', checkout, 'show', smoothRevision + ':' + path], { encoding:'utf8' });
  const license = show('LICENSE');
  assert.match(license, /MIT License[\s\S]*Copyright \(c\) 2024 Eduardo Calvo/);
  const seedPath = new URL('seed.json', directory);
  const packages = [];
  for (const slug of smoothSlugs) {
    const componentPage = 'https://smoothui.dev/docs/components/' + slug;
    const registryUrl = 'https://smoothui.dev/r/' + slug + '.json';
    const sourcePath = 'packages/smoothui/components/' + slug + '/index.tsx';
    const examplePath = 'apps/docs/examples/' + slug + '.tsx';
    const guidePath = 'apps/docs/content/docs/components/' + slug + '.mdx';
    const registry = JSON.parse(await readFile(resolve(registryDirectory, slug + '.json'), 'utf8'));
    assert.equal(registry.name, slug);
    assert.equal(registry.files.length, 1);
    const [source] = registry.files;
    assert.equal(source.target, 'components/smoothui/' + slug + '/index.tsx');
    assert.equal(source.content, show(sourcePath).replace('"@repo/smoothui-utils"', '"@/lib/utils"'));
    const example = show(examplePath);
    const guide = show(guidePath);
    const docs = guide.split(/^---\s*$/m).slice(2).join('---').trim();
    const title = guide.match(/^title:\s*(.+)$/m)?.[1];
    assert.ok(title && docs);
    const registryDependencies = registry.registryDependencies ?? [];
    const exampleOnly = slug === 'unlock-face-id' ? ['https://smoothui.dev/r/smooth-button.json'] : [];
    const origin = {
      author: 'Eduardo Calvo', title, componentPage, registryUrl, commit: smoothRevision,
      sourceUrl: pinnedTree + sourcePath, exampleUrl: pinnedTree + examplePath, guideUrl: pinnedTree + guidePath,
      license: 'MIT', licenseUrl: pinnedTree + 'LICENSE', target: source.target,
      dependencies: registry.dependencies ?? [], registryDependencies, exampleOnly,
      sha256: { 'index.tsx': hash(source.content), 'example.tsx': hash(example), 'guide.mdx': hash(guide), LICENSE: hash(license) },
    };
    const usage = example.replaceAll('"@repo/smoothui/components/', '"@/components/smoothui/');
    const note = exampleOnly.map(url => '// Example dependency: npx shadcn@latest add ' + url + '\n').join('');
    const id = 'designbookmark-' + slug;
    const files = [
      { name:'index.tsx', content:source.content },
      { name:'example.tsx', content:example },
      { name:'guide.mdx', content:guide },
      { name:'LICENSE', content:license },
      { name:'ORIGIN.json', content:json(origin) },
    ];
    const upstreamUsage = {
      sourceUrl: registryUrl, install: 'npx shadcn@latest add ' + registryUrl, usage: note + usage.trim(),
      dependencies: [...origin.dependencies, ...registryDependencies], files:['index.tsx'],
      howItWorks: docs.split(/^## Props\s*$/m)[0].trim(), licenseText: license.trim() + '\n\n' + origin.licenseUrl,
    };
    packages.push({id, componentPage, files, upstreamUsage});
  }
  // Validate all six before updating the tracked catalog; keep unrelated concurrent edits.
  const seed = JSON.parse(await readFile(seedPath, 'utf8'));
  for (const {id, componentPage, files, upstreamUsage} of packages) {
    const row = seed.find(entry => entry.id === id);
    assert.equal(row?.sourceShort, 'SmoothUI');
    assert.equal(row.sourcePageUrl, componentPage);
    Object.assign(row, { license:'MIT', sourcePolicy:'bundled-source', filePackage:id,
      sourceFiles:files.map(({name}) => ({name})), upstreamUsage });
    await writeFile(new URL('component-packages/' + id + '.json', directory), json({id, files}));
  }
  await writeFile(seedPath, json(seed));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [, , checkout, registryDirectory] = process.argv;
  if (!checkout || !registryDirectory) throw new Error('需要 SmoothUI 的 Git 检出与六条官方注册表 JSON 所在目录。');
  await collect(checkout, registryDirectory);
}
