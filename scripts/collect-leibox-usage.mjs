import { readFile, writeFile } from 'node:fs/promises';
import { isLibraryComponent } from '../public/component-taxonomy.mjs';

const seedFile = new URL('../public/seed.json', import.meta.url);
const origin = 'https://leibox.pantoria.cn';
const composerId = 'leibox-deep-agent-composer';
const composerUrl = origin + '/ai/packages/deep-agent-composer/react.json';
const manifests = /^https:\/\/leibox\.pantoria\.cn\/ai\/components\/[a-z0-9-]+\.json$/;
const seed = JSON.parse(await readFile(seedFile, 'utf8'));

async function readManifest(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(response.status + ' ' + url);
  return response.json();
}

function describePackage(row, manifest, sourceUrl) {
  if (row.id === composerId) {
    if (manifest.framework !== 'react' || manifest.slug !== 'deep-agent-composer') throw new Error(sourceUrl);
    return { sourceUrl, dependencies: manifest.dependencies, files: manifest.files.map(file => file.path || file.name),
      install: manifest.install, usage: 'Download the React package from ' + sourceUrl + ' and follow its usage example.',
      howItWorks: 'LeiBox provides a React implementation of Deep Agent Composer.', licenseText: manifest.source.license };
  }
  if (origin + manifest.detailPath !== sourceUrl || manifest.slug !== sourceUrl.split('/').at(-1).slice(0, -5)) {
    throw new Error('Manifest identity mismatch: ' + sourceUrl);
  }
  const { source, distribution, packages } = manifest;
  const usage = { sourceUrl, howItWorks: manifest.description?.en, licenseText: source?.license };
  if (distribution.canRedistributeSource && distribution.installFromThisSite && packages.react) {
    const pkg = packages.react;
    if (pkg.url !== '/ai/packages/' + manifest.slug + '/react.json') throw new Error('Unexpected registry path: ' + sourceUrl);
    usage.install = 'Get the LeiBox React package from ' + origin + pkg.url + '. ' + distribution.notice.en;
    usage.dependencies = pkg.dependencies;
    usage.files = pkg.files;
    usage.usage = pkg.usage;
    if (source.implementation) usage.howItWorks += '\n\n' + source.implementation;
  } else {
    usage.usage = distribution.notice.en;
    if (source.url?.startsWith('https://canvasui.dev/')) usage.usage += '\n' + source.url;
  }
  return usage;
}

let collected = 0;
for (const row of seed.filter(isLibraryComponent)) {
  const sourceUrl = row.id === composerId ? composerUrl : row.sourceDetail;
  if (row.id !== composerId && !manifests.test(sourceUrl)) continue;
  if (row.upstreamUsage && row.upstreamUsage.sourceUrl !== sourceUrl) continue;
  const usage = describePackage(row, await readManifest(sourceUrl), sourceUrl);
  // Other reviewed materials and the original author's identity belong to the saved record.
  row.upstreamUsage = { ...row.upstreamUsage, ...usage };
  if (row.id === composerId) row.sourceDetail = sourceUrl;
  collected++;
}
await writeFile(seedFile, JSON.stringify(seed, null, 2) + '\n');
console.log('已核对 ' + collected + ' 份 LeiBox 上游资料。');
