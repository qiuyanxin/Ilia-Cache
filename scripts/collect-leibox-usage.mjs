import { readFile, writeFile } from 'node:fs/promises';
import { iliaLeiBoxPreviews } from '../public/component-source-previews.mjs';
import { isLibraryComponent } from '../public/component-taxonomy.mjs';

const seedFile = new URL('../public/seed.json', import.meta.url);
const origin = 'https://leibox.pantoria.cn';
const manifests = /^https:\/\/leibox\.pantoria\.cn\/ai\/components\/[a-z0-9-]+\.json$/;
const seed = JSON.parse(await readFile(seedFile, 'utf8'));

async function readManifest(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(response.status + ' ' + url);
  return response.json();
}

function describePackage(manifest, sourceUrl) {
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
  // Preserve attribution and source links without requesting the original packages.
  if (iliaLeiBoxPreviews.has(row.id)) continue;
  const sourceUrl = row.sourceDetail;
  if (!manifests.test(sourceUrl)) continue;
  if (row.upstreamUsage && row.upstreamUsage.sourceUrl !== sourceUrl) continue;
  const usage = describePackage(await readManifest(sourceUrl), sourceUrl);
  // Other reviewed materials and the original author's identity belong to the saved record.
  row.upstreamUsage = { ...row.upstreamUsage, ...usage };
  collected++;
}
await writeFile(seedFile, JSON.stringify(seed, null, 2) + '\n');
console.log('已核对 ' + collected + ' 份 LeiBox 上游资料。');
