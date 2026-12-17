import { constants } from 'node:fs';
import { lstat, readFile, realpath } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getComponentRecord } from '../component-records.mjs';
import { validPublicWebUrl } from '../public/catalog.mjs';
import { allowsComponentSource, componentCategory } from '../public/component-taxonomy.mjs';
import { reviewedDisplayRecord } from '../public/official-component-previews.mjs';
import { localMediaAttachment } from '../public/reference-media-model.mjs';
import { matchesWorkbenchSource, workbenchPromptKey } from '../public/workbench-examples.mjs';
import { buildComponentHandoff } from './component-handoff.mjs';
import { buildPublicCatalog, projectPublicComponentBundle } from './public-catalog.mjs';

const publicRoot = new URL('../public/', import.meta.url);
const packages = new URL('component-packages', publicRoot);
let publicComponents;

function reviewedComponents() {
  return publicComponents ??= readFile(new URL('seed.json', publicRoot), 'utf8')
    .then(source => buildPublicCatalog(JSON.parse(source)).components)
    .then(components => new Map(components.map(record => [record.id, record])));
}

// Resolve the registered example by reviewed ID only. A saved record cannot supply a prompt or filename.
async function publicComponentPrompt(reviewed) {
  const key = workbenchPromptKey(reviewed.id);
  if (typeof key !== 'string' || !/^[a-z]+$/.test(key)) return;
  const file = new URL('studio/examples/' + key + '.txt', publicRoot);
  try {
    if (await realpath(file) !== fileURLToPath(file) || !(await lstat(file)).isFile()) return;
    const prompt = (await readFile(file, { encoding: 'utf8', flag: constants.O_RDONLY | constants.O_NOFOLLOW })).trim();
    if (prompt && !/\b(?:[a-z][a-z0-9+.-]*:\/\/|www\.|mailto:)|(?:^|[\s"'=(])\/\/[a-z0-9.-]+\.[a-z]+/i.test(prompt)) return prompt;
  } catch (error) {
    if (!['ENOENT', 'ENOTDIR', 'ELOOP', 'EACCES', 'EPERM'].includes(error.code)) throw error;
  }
}

// Serve current upstream documentation to saved records without writing over personal fields.
export async function publishedComponentMaterial(id, source) {
  const reviewed = (await reviewedComponents()).get(id);
  if (!reviewed?.upstreamUsage || reviewed.sourcePageUrl !== source) return null;
  const { upstreamUsage } = reviewed;
  const files = await publicPackageFiles(reviewed);
  return {
    upstreamUsage,
    ...(files.length
      ? { files, packagePath:'/component-packages/'+encodeURIComponent(id)+'.json' } : {}),
  };
}

async function publicPackageFiles(reviewed) {
  if (reviewed?.sourcePolicy !== 'bundled-source') return [];
  const packageFile = new URL('component-packages/' + reviewed.id + '.json', publicRoot);
  try {
    if (!(await lstat(packages)).isDirectory()) return [];
    const file = await lstat(packageFile);
    if (!file.isFile() || file.size > 64 * 1024 * 1024) return [];
    const bundle = JSON.parse(await readFile(packageFile, 'utf8'));
    return projectPublicComponentBundle(reviewed, bundle).files;
  } catch (error) {
    if (error.code && error.code !== 'ENOENT') throw error;
    return [];
  }
}

function selectedPreview(candidate, pageUrl) {
  if (!['image', 'video'].includes(candidate?.kind)) return undefined;
  const url = localMediaAttachment.test(candidate.url) ? new URL(candidate.url, pageUrl).href :
    validPublicWebUrl(candidate.url);
  const sourcePageUrl = validPublicWebUrl(candidate.sourcePageUrl);
  return url && sourcePageUrl ? { kind: candidate.kind, url, sourcePageUrl } : undefined;
}

export async function workbenchComponentHandoff(id, { action, locale, url }) {
  const local = reviewedDisplayRecord(await getComponentRecord(id));
  const candidate = (await reviewedComponents()).get(id);
  const reviewed = matchesWorkbenchSource(local, candidate?.sourcePageUrl) ? candidate : undefined;
  const category = reviewed?.category || componentCategory(local);
  const view = category === '音效' || local.soundRecipe ? 'sounds' : 'components';
  const summary = { id, category, detailUrl: new URL('/#/' + view + '/' + encodeURIComponent(id), url).href };
  if (action === 'reference') summary.referencePreview = selectedPreview(local.referencePreview, url);
  // Old seed links can acquire a later public package. Personal edits and locally restricted packages keep their policy.
  const savedSourceLink = reviewed?.sourcePolicy === 'bundled-source' && local.sourcePolicy === 'source-link-only' &&
    !local.filePackage && !local.sourceFiles?.length && reviewed.originalName && reviewed.originalName === local.originalName &&
    reviewed.sourceName === local.sourceShort && reviewed.sourceAuthor && reviewed.sourceAuthor === local.primarySourceAuthor;
  const canReadFiles = (action === 'integrate' || action === 'reuse') &&
    (savedSourceLink || allowsComponentSource(local, { allowUnclassified: true }));
  const files = canReadFiles ? (await publicPackageFiles(reviewed)).map(file => file.name) : [];
  return buildComponentHandoff({
    record: reviewed || local, summary, files, action, locale, scope: 'local', markdownUrl: url.href,
    reviewedUsage: reviewed?.upstreamUsage,
    reviewedPrompt: action === 'generate' && reviewed ? await publicComponentPrompt(reviewed) : undefined,
  });
}
