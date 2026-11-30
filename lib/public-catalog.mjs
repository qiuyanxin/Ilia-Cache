import { interactiveComponentPreview, originalDemoUrl, officialPreviewForRecord, officialSourceForRecord } from '../public/official-component-previews.mjs';
import { componentDetailPath } from '../public/component-document.mjs';
import { isComponentRecord } from '../public/component-taxonomy.mjs';
import { leiboxPorts } from '../public/leibox-source-packages.mjs';
import { reviewedSourcePreview } from '../public/component-source-previews.mjs';
import { getReactBitsUpstreamUsage, reviewedLibraryBundles } from './component-handoff-more-official.mjs';

const policies = new Set(['bundled-source', 'official-source-only', 'source-link-only']);
const recordId = /^[a-z0-9][a-z0-9_-]{0,120}$/;
const motionId = /^motion-prompt-(\d{3})$/;
const packageFile = /^[A-Za-z0-9][A-Za-z0-9._-]{0,140}$/;
const iliaMotionIds = new Set([
  'pop', 'split', 'mask', 'magnetic', 'parallax', 'count', 'blur', 'draw', 'squash', 'marquee',
  'flip', 'shine', 'knockout', 'folder', 'bubbles', 'inlineimg', 'expandgrid', 'splitview', 'dualspeed', 'stickydate',
].map(name => 'ilia-motion-' + name));
const iliaMotionFiles = ['snippet.txt', 'index.html', 'pattern.json', 'LICENSE', 'ORIGIN.json'];
const iliaMotionSource = 'https://github.com/qiuyanxin/Ilia-Cache/blob/main/public/component-packages/';

function reviewedIliaMotion(row) {
  return iliaMotionIds.has(row.id) && row.license === 'Ilia 原创授权' &&
    row.primarySourceKind === 'original' && row.primarySourceAuthor === 'Ilia' &&
    row.sourceShort === '原创' && row.sourcePageUrl === iliaMotionSource + row.id + '.json';
}

export const publicTopics = [
  { id: 'dark-mode-toggle', title: 'Dark mode toggle UI', description: 'Dark mode toggle switch examples with live previews and copyable code.', path: '/components/dark-mode-toggle', examples: ['icon-switch', 'labeled-switch'] },
  { id: 'theme-toggle', title: 'Theme toggle', description: 'Theme toggler implementations for a saved preference or system theme.', path: '/components/theme-toggle', examples: ['system-selector', 'fade-switch'] },
];

const string = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

export function publicUrl(value) {
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
        !url.hostname.includes('.') || /^[\d.]+$/.test(url.hostname) ||
        /\.(?:localhost|local|internal|test|invalid|example)\.?$/i.test(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

// These landing pages contain the demo or collection described by the entry.
const sourceLandingPages = new Map([
  ['ilia-holo-pack', 'https://holo.yashb.xyz/'],
  ['interaction-research-temani-loaders', 'https://css-loaders.com/'],
]);

export function isApprovedSourceLandingPage(id, url) {
  return typeof url === 'string' && sourceLandingPages.get(id) === url;
}

function specificSourcePage(value, id) {
  const url = publicUrl(value);
  return url && (url.pathname !== '/' || url.search || url.hash || isApprovedSourceLandingPage(id, url.href))
    ? url.href : null;
}

function reactBitsAsset(value, suffix) {
  const url = publicUrl(value);
  return url?.origin === 'https://reactbits.dev' &&
    /^\/assets\/video\/[a-z\d_-]+\.[a-z]+$/i.test(url.pathname) &&
    suffix.test(url.pathname) ? url.href : null;
}

function publishedReference(row, sourcePageUrl) {
  // React Bits official media is approved by LICENSE_REVIEW.md.
  if (row.sourceShort === 'React Bits' && new URL(sourcePageUrl).origin === 'https://reactbits.dev') {
    const url = reactBitsAsset(row.previewVideo, /\.(?:webm|mp4)$/i);
    const poster = reactBitsAsset(row.previewPoster, /\.(?:webp|png|jpe?g)$/i);
    if (url) return { kind: 'video', url, ...(poster ? { poster } : {}) };
    if (poster) return { kind: 'image', url: poster };
  }
  const media = officialPreviewForRecord(row);
  return media?.kind === 'image' || media?.kind === 'video' ? media : undefined;
}

function publishedUsage(usage, canShareCode) {
  const sourceUrl = publicUrl(usage?.sourceUrl)?.href;
  if (!sourceUrl) return undefined;
  const files = Array.isArray(usage.files) ? usage.files.map(name => string(name, 200)).filter(Boolean) : [];
  const dependencies = Array.isArray(usage.dependencies) ? usage.dependencies.map(name => string(name, 120)).filter(Boolean) : [];
  return { sourceUrl, files, dependencies, install: string(usage.install, 3000), usage: string(usage.usage, 8000),
    ...(canShareCode && usage.code ? { code: string(usage.code, 100000) } : {}), howItWorks: string(usage.howItWorks, 10000), prompt: string(usage.prompt, 100000),
    licenseText: string(usage.licenseText, 15000) };
}

const kokonutCommit = '04542902b71ff74f2e48f38a37b556ba93c0c892';
const kokonutDocs = [
  'ai/ai-loading', 'ai/ai-text-loading', 'ai/ai-tool-approval', 'ai/ai-voice',
  'buttons/bell-button', 'buttons/cart-button', 'buttons/command-button', 'buttons/hold-button',
  'buttons/morph-popover', 'buttons/slide-to-confirm', 'buttons/undo-button',
  'cards/boarding-pass', 'cards/liquid-glass-card', 'cards/notification-stack', 'cards/page-flip',
  'inputs/card-field', 'inputs/detent-dial', 'inputs/signature-pad', 'inputs/wheel-picker',
  'navigation/smooth-tab', 'navigation/stack-panel', 'navigation/toolbar',
  'texts/dynamic-text', 'texts/marker-text', 'texts/type-writer',
];

// Match each reviewed package to its original page, license and distributable files.
const reviewedBundles = new Map([
  ['interaction-argyle-switch', {
    source: 'https://web.dev/articles/building/a-switch-component',
    usageSource: 'https://github.com/argyleink/gui-challenges/tree/82317d0d04c4f38ddf781439e282aa67ecb5b7f6/switch',
    license: 'Apache-2.0 / ISC',
    files: ['index.js', 'style-utils.js', 'style.css', 'index.html', 'switch.js', 'custom-elements.html',
      'postcss.config.js', 'package.json', 'package-lock.json', 'readme.md', 'LICENSE', 'ISC.txt', 'ORIGIN.json'],
  }],
  ['paper-shaders', {source:'https://github.com/paper-design/shaders', license:'Apache-2.0',
    usageSource:'https://shaders.paper.design/mesh-gradient',
    files:['mesh-gradient.tsx', 'mesh-gradient.ts', 'Preview.tsx', 'LICENSE', 'NOTICE', 'ORIGIN.json']}],
  ['interaction-mahozad-theme', { source: 'https://mahozad.ir/theme-switch/', license: 'Apache-2.0',
    usageSource: 'https://github.com/mahozad/theme-switch/tree/248ff9d15ef98ecaeb59a51c81647f5322c37a56',
    files: ['index.html', 'theme-switch.js', 'main.js', 'icon.html', 'styles.css', 'demo.css', 'README.md', 'LICENSE', 'ORIGIN.json'] }],
  ['interaction-research-zachleat-color', {
    source: 'https://www.zachleat.com/web/two-state-dark-mode-toggle/',
    usageSource: 'https://github.com/zachleat/solar-eclipse-toggle/tree/e055c4c04f9c239f6e091921535ef00835c6b26c',
    files: ['solar-eclipse-toggle.js', 'solar-eclipse-toggle.css', 'demo.html', 'demo-default-dark.html', 'README.md', 'package.json', 'LICENSE', 'ORIGIN.json'],
  }],
  ...['ai-task-list', 'exposure-slider', 'music-toggle', 'scrubber', 'siri-orb', 'unlock-face-id'].map(slug => [
    'designbookmark-' + slug, {
      source: 'https://smoothui.dev/docs/components/' + slug,
      usageSource: 'https://smoothui.dev/r/' + slug + '.json',
      files: ['index.tsx', 'example.tsx', 'guide.mdx', 'LICENSE', 'ORIGIN.json'],
    },
  ]),
  ...reviewedLibraryBundles,
  ['builtin-command-button', { source:'https://designbookmark.com/motion#db-command-button',
    usageSource:'https://designbookmark.com/motion-src/code/db-command-button.txt',
    files:['CommandButton.tsx', 'LICENSE', 'ORIGIN.json'], companionFiles:['IliaCommandButtonHost.tsx', 'ILIA-USAGE.md'] }],
  ...kokonutDocs.map(path => {
    const slug = path.split('/')[1];
    const id = slug === 'stack-panel' ? 'builtin-stack-panel' : 'designbookmark-' + slug;
    return [id, {
      source: 'https://kokonutui.com/docs/' + path,
      usageSource: `https://github.com/kokonut-labs/kokonutui/blob/${kokonutCommit}/components/kokonutui/${slug}.tsx`,
      files: [slug + '.tsx', 'LICENSE', 'ORIGIN.json'],
    }];
  }),
  ["interaction-research-mike-x-glass", { source:"https://x.com/bbssppllvv/status/1932325303273271727", usageSource:"https://codepen.io/Mikhail-Bespalov/pen/MYwrMNy", files:["index.html", "style.css", "LICENSE", "ORIGIN.json"] }],
  ["interaction-research-george-wobbly", { source:"https://codepen.io/georgedoescode/pen/yLgExbV", usageSource:"https://codepen.io/georgedoescode/pen/yLgExbV", files:["index.html", "style.css", "script.js", "LICENSE", "ORIGIN.json"] }],
  ["4cbfeca4-e4db-402e-8b1f-a1aa0aa96012", { source:"https://bencho.dev/blocks/image-compare", usageSource:"https://bencho.dev/blocks/image-compare", files:["Compare.tsx", "Compare.css", "bencho-tokens.css", "LICENSE", "ORIGIN.json"] }],
  ["leibox-image-accordion", { source:"https://bencho.dev/blocks/image-accordion", usageSource:"https://bencho.dev/blocks/image-accordion", files:["Accordion.tsx", "Accordion.css", "bencho-tokens.css", "LICENSE", "ORIGIN.json"] }],
  ["leibox-card-swap", { source:"https://bencho.dev/blocks/card-swap", usageSource:"https://bencho.dev/blocks/card-swap", files:["CardSwap.tsx", "CardSwap.css", "bencho-tokens.css", "LICENSE", "ORIGIN.json"] }],
  ["interaction-research-magicui-view-transition", { source:"https://github.com/magicuidesign/magicui", usageSource:"https://magicui.design/r/animated-theme-toggler.json", files:["animated-theme-toggler.tsx", "LICENSE", "ORIGIN.json"] }],
  ["interaction-research-shadcn-mode-menu", { source:"https://github.com/shadcn-ui/ui", usageSource:"https://ui.shadcn.com/r/styles/new-york-v4/mode-toggle.json", files:["mode-toggle.tsx", "button.tsx", "dropdown-menu.tsx", "LICENSE", "ORIGIN.json"] }],
]);

const galaxyRoot = 'https://github.com/uiverse-io/galaxy/blob/';
const galaxyCommit = 'adbd2adde0a299a3956ea288fb444ec01891ca41';

function reviewedUiverseFiles(row) {
  if (row?.license !== 'MIT' || (row.sourceShort || row.sourceName) !== 'Uiverse' || !row.sourcePageUrl?.startsWith(galaxyRoot + 'main/') ||
      reviewedSourcePreview(row) !== `/component-public-previews/uiverse/${row.id}.html`) return null;
  const path = row.sourcePageUrl.slice((galaxyRoot + 'main/').length);
  const name = path.split('/').at(-1);
  if (row.upstreamUsage?.sourceUrl !== `${galaxyRoot}${galaxyCommit}/${path}` ||
      name !== `${row.primarySourceAuthor || row.sourceAuthor}_${row.id.slice('interaction-'.length)}.html`) return null;
  return [name, 'LICENSE', 'ORIGIN.json'];
}

function bundledFiles(row) {
  // Match the tracked, reviewed licence inventory. More collections require an
  // explicit authorization check here and a publication fixture.
  if (row.sourcePolicy !== 'bundled-source' || row.filePackage !== row.id || !Array.isArray(row.sourceFiles)) return [];
  const inventory = new Set(row.sourceFiles.map(file => file?.name));
  const port = leiboxPorts.get(row.id);
  if (port && port.source === row.sourcePageUrl && port.license === row.license && port.files.every(name => inventory.has(name))) return port.files;
  const bundle = reviewedBundles.get(row.id);
  if (bundle && bundle.source === row.sourcePageUrl && row.license === (bundle.license || 'MIT')) {
    if (!bundle.files.every(name => inventory.has(name))) return [];
    return bundle.companionFiles?.every(name => inventory.has(name)) ? [...bundle.files, ...bundle.companionFiles] : bundle.files;
  }
  const uiverseFiles = reviewedUiverseFiles(row);
  if (uiverseFiles) return uiverseFiles.every(name => inventory.has(name)) ? uiverseFiles : [];
  if (row.license === 'MIT' && reviewedSourcePreview(row) === `/component-public-previews/open-css/${row.id}.html`) {
    const files = ['preview.html', 'LICENSE', 'ORIGIN.json'];
    return files.every(name => inventory.has(name)) ? files : [];
  }
  if (reviewedIliaMotion(row)) {
    return iliaMotionFiles.every(name => inventory.has(name)) ? iliaMotionFiles : [];
  }
  if (row.license !== 'MIT' || row.sourceShort !== 'Motion Prompt' || !motionId.test(row.id)) return [];
  const allowed = new Set([row.id + '.txt', 'PROMPT.md', 'LICENSE', 'ORIGIN.json']);
  const names = [...inventory].filter(name => packageFile.test(name) && allowed.has(name));
  return [row.id + '.txt', 'LICENSE', 'ORIGIN.json'].every(name => names.includes(name)) ? names : [];
}

// Projected records use public field names and carry only the approved filenames.
export function reviewedPublicFiles(record) {
  if (!Array.isArray(record.files) || !record.files.every(name => typeof name === 'string')) return [];
  return bundledFiles({ ...record, sourceShort: record.sourceName || record.sourceShort,
    primarySourceAuthor: record.sourceAuthor || record.primarySourceAuthor, filePackage: record.id,
    sourceFiles: record.files.map(name => ({ name })) });
}

/** Select only the files advertised by the published catalog. */
export function projectPublicComponentBundle(record, bundle) {
  const invalid = () => new Error('公开源码包缺少文件或来源许可声明：' + record.id);
  if (record.sourcePolicy !== 'bundled-source' || !record.files?.length ||
      bundle?.id !== record.id || !Array.isArray(bundle.files)) throw invalid();
  const files = new Map();
  for (const file of bundle.files) {
    if (typeof file?.name !== 'string' || typeof file.content !== 'string' || files.has(file.name)) throw invalid();
    files.set(file.name, file.content);
  }
  if (record.files.some(name => !files.has(name)) ||
      ['LICENSE', 'ORIGIN.json'].some(name => !record.files.includes(name) || !files.get(name)?.trim())) throw invalid();
  return { id: record.id, files: record.files.map(name => ({ name, content: files.get(name) })) };
}

/**
 * Input is the tracked public seed. Private library records are never inputs
 * to this projection, including for a component with the same identifier.
 */
export function buildPublicCatalog(seed) {
  if (!Array.isArray(seed)) throw new TypeError('Expected the tracked public seed array.');
  const components = new Map();
  for (const row of seed) {
    if (!isComponentRecord(row) || typeof row.id !== 'string' || !recordId.test(row.id) ||
        !policies.has(row.sourcePolicy) || components.has(row.id)) continue;
    const sourcePageUrl = specificSourcePage(officialSourceForRecord(row) || row.sourcePageUrl, row.id);
    const title = string(row.name, 180);
    if (!title || !sourcePageUrl) continue;
    const category = string(row.componentCategory, 100) || '未分类';
    const sourceName = string(row.sourceShort, 150);
    const description = string(row.description, 600);
    const files = bundledFiles(row);
    // Downgrade inconsistent records rather than advertising an unavailable
    // source distribution permission.
    const sourcePolicy = row.sourcePolicy === 'bundled-source' && !files.length
      ? 'source-link-only' : row.sourcePolicy;
    const referencePreview = publishedReference(row, sourcePageUrl);
    const canShareUpstreamCode = sourcePolicy === 'bundled-source' && reviewedBundles.has(row.id) &&
      reviewedBundles.get(row.id).usageSource === row.upstreamUsage?.sourceUrl;
    const upstreamUsage = publishedUsage(row.upstreamUsage || getReactBitsUpstreamUsage(row), canShareUpstreamCode);
    const demoUrl = originalDemoUrl(row);
    components.set(row.id, {
      id: row.id,
      title,
      originalName: string(row.originalName, 180),
      description: category === '音效' && sourceName === 'React Bits'
        ? description.replace(/；点击卡片试听。$/, '；可在原站试听。') : description,
      category,
      tags: Array.isArray(row.tags) ? row.tags.map(tag => string(tag, 80)).filter(Boolean).slice(0, 30) : [],
      sourceAuthor: string(row.primarySourceAuthor, 150),
      sourceName,
      collectionSource: string(row.collectionSource?.name, 150),
      sourcePageUrl,
      sourcePageKind: row.sourcePageKind === 'primary' ? 'primary' : 'collection',
      sourcePolicy,
      license: string(row.license, 300) || 'unknown',
      preview: interactiveComponentPreview({ ...row, sourcePageUrl, sourcePolicy }) ||
        (demoUrl ? { kind: 'external', label: 'original-demo', url: demoUrl } : { kind: 'external', url: sourcePageUrl }),
      ...(referencePreview ? { referencePreview } : {}),
      ...(upstreamUsage ? { upstreamUsage } : {}),
      prompt: string(row.prompt, 24000),
      path: componentDetailPath(row.id),
      files,
    });
  }
  return { version: 1, components: [...components.values()], topics: publicTopics };
}
