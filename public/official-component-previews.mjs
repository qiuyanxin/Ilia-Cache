import { isMotionPromptRecord, motionPreviewForRecord } from './motion-prompt-preview/index.mjs';
import { designBookmarkCopyForRecord } from './designbookmark-copy.mjs';
import { verifiedComponentFrame } from './component-iframe-verified.mjs';
import { iliaLeiBoxPreviews, isReviewedSourcePreview, reviewedSourcePreview } from './component-source-previews.mjs';

// Dedicated upstream frames verified to render with sandbox="allow-scripts".
const smoothPreviews = new Map([
  ['designbookmark-exposure-slider', 'exposure-slider'],
  ['designbookmark-unlock-face-id', 'unlock-face-id'],
  ['designbookmark-scrubber', 'scrubber'],
  ['designbookmark-ai-task-list', 'ai-task-list'],
  ['designbookmark-music-toggle', 'music-toggle'],
]);

// Original sites that expose the actual demo in a top-level browser tab.
const separateDemos = new Map([
  ['interaction-research-coyote-goo', ['https://coyoteconcept.com/lab/goo', 'https://coyoteconcept.com/lab/goo']],
  ['interaction-research-lightswind-theme', ['https://lightswind.com/components/toggle-theme', 'https://lightswind.com/components/toggle-theme']],
  ['interaction-research-josh-theme-app', ['https://www.joshwcomeau.com/react/dark-mode/', 'https://www.joshwcomeau.com/react/dark-mode/']],
  ['interaction-mahozad-theme', ['https://mahozad.ir/theme-switch/', 'https://mahozad.ir/theme-switch/']],
]);
export function originalDemoUrl(record, { workbench = false } = {}) {
  const copy = designBookmarkCopyForRecord(record);
  if (copy) return workbench ? undefined : copy.demoUrl;
  const demo = separateDemos.get(record?.id);
  const source = record?.sourcePageUrl || record?.url;
  return demo && demo[0] === source ? demo[1] : undefined;
}

// Public selection IDs from the pinned Sound Lab Interface and Video catalogs.
const soundLab = 'https://reactbits.dev/tools/sound-lab';
const soundIds = new Set(`
pebble felt nib dew bead notch halo clasp unclasp check bloom crest shrug nudge chime
lantern ping ripple swish breeze sweep glide keycap chiclet thock dawn dusk seal puff
plush boop tink pluck dot petal marble daylight nightfall rocker spring settle shake hint
undo arrive cue signal tine flick unfold fold drawer enter erase fill release plug unplug
ember advance retreat tab leaf dive popover pickup place snap shuffle hover rebound stack
mark pulse uplink downlink second summit orbit dispatch bubble ellipsis wink callout
receipt huddle roll hold tally wrap shutter skip level coin glimmer upgrade confetti heart
streak treasure tide spiral throttle aurora swell strain upswing thunder slam anvil timber
crystal braam distant swoop whip spin twin gale silk backdraft rewind slowdown wipe zoom
dissolve portal ding spark wand stroke glint focus plunge descent sink quake fall dip
gravity bitflip snow data scramble tracking corrupt zap pixel nebula calm drizzle studio
highland deep nocturne caption appear tickertape slide counter banner stamp vanish cork
fizz blop balloon sprout squeak burble herald emblem verdict uplift enigma circuit
punchline finale heartbeat clockwork unease stalk suspense dread siren countdown ascent
lift glow velvet cushion haze gust pass drift inhale exhale shimmer stardust reveal
`.trim().split(/\s+/));

export function officialSourceForRecord(record) {
  record = reviewedDisplayRecord(record);
  const transition = record && transitionDemoForRecord(record);
  if (transition) return transition;
  if (isBenchoCardSwap(record)) return cardSwapSource;
  if (!record || (record.sourceShort || record.sourceName) !== 'React Bits') return null;
  const id = /^reactbits-sound-([a-z0-9-]+)$/.exec(record.id)?.[1];
  if (!soundIds.has(id)) return null;
  const exactSource = soundLab + '#sound=' + id;
  const source = record.sourcePageUrl || record.url;
  return source === soundLab || source === exactSource ? exactSource : null;
}

const correctedTransitionSlugs = {
  modal: 'modal-open-close',
  'input-clear-dissolve': 'input-clear-with-dissolve',
  'skeleton-reveal': 'skeleton-loader-and-reveal',
  tooltip: 'tooltip-open-close',
  'card-tilt': '3d-tilt',
  'plus-menu-morph': 'gooey-plus-menu',
  toast: 'toast-open-close',
  'matrix-loader': 'matrix-dot-loader',
};

export function transitionDemoForRecord(record) {
  if ((record.sourceShort || record.sourceName) !== 'Transitions.dev') return null;
  const slug = /^transitions-([a-z0-9-]+)$/.exec(record.id)?.[1];
  if (!slug) return null;
  const source = record.sourcePageUrl || record.url;
  const base = 'https://transitions.dev/detail.html?t=';
  const current = base + (Object.hasOwn(correctedTransitionSlugs, slug) ? correctedTransitionSlugs[slug] : slug);
  return source === current || source === base + slug ? current : null;
}

function savedTransitionPoster(record, source, sourceName) {
  if (sourceName !== 'Transitions.dev') return null;
  const slug = /^transitions-([a-z0-9-]+)$/.exec(record.id)?.[1];
  if (!slug || !transitionDemoForRecord({ ...record, sourcePageUrl: source })) return null;
  const url = '/component-posters/transitions-' + slug + '.jpg';
  return record.localPoster === url || (record.preview?.kind === 'image' && record.preview.url === url)
    ? { kind: 'image', url } : null;
}

// Screenshots of the repository's own running adaptations. Original source stays linked.
const localDemoFrames = new Map([
  ['ilia-kash-card-pack', 'https://github.com/qiuyanxin/Ilia-Cache/tree/main/public/motion/kash-card-pack', 960, 700],
  ['builtin-pull-cord', 'https://designbookmark.com/motion#db-pull-cord', 640, 420],
  ['builtin-sidebar-collapse', 'https://designbookmark.com/motion#db-sidebar-collapse', 560, 716],
  ['builtin-bottom-bar', 'https://designbookmark.com/motion#db-bottom-bar', 666, 320],
  ['builtin-word-roll', 'https://designbookmark.com/motion#db-word-roll', 560, 320],
  ['builtin-roll-links', 'https://designbookmark.com/motion#db-roll-links', 560, 520],
  ['builtin-copy-button', 'https://designbookmark.com/motion#db-copy-button', 760, 320],
  ['builtin-command-button', 'https://designbookmark.com/motion#db-command-button', 880, 320],
  ['builtin-file-drop', 'https://designbookmark.com/motion#db-file-drop', 840, 540],
  ['builtin-spring-dropdown', 'https://designbookmark.com/motion#db-spring-dropdown', 840, 320],
  ['builtin-spinning-counter', 'https://transitions.dev/detail.html?t=spinning-counter', 840, 402],
].map(([id, source, width, height]) => [id, { source, ratio: width / height }]));

const stackPanelSource = 'https://kokonutui.com/docs/navigation/stack-panel';
const stackPanelPreview = '/component-public-previews/kokonut-stack-panel.html';
const imageCompareSource = 'https://bencho.dev/blocks/image-compare';
const imageComparePreview = '/component-public-previews/bencho-image-compare.html';
const imageAccordionPreview = '/component-public-previews/bencho-image-accordion.html';
const cardSwapSource = 'https://bencho.dev/blocks/card-swap';
const cardSwapPreview = '/component-public-previews/bencho-card-swap.html';

const oldCardSwap = 'https://leibox.pantoria.cn/docs/animations/card-swap';
const oldHolo = 'https://github.com/qiuyanxin/Ilia-Cache/tree/main/public/motion/holo-pack';
const tactileButton = 'https://leibox.pantoria.cn/docs/animations/tactile-push-button';
const oldCardSwapAuthor = 'User-provided React source';

// Read-only corrections for exact entries from earlier public catalogs. Keep personal
// edits and file-backed variants under their saved identity.
export function reviewedDisplayRecord(record) {
  if (!record || record.componentRevision || record.customFiles || record.filePackage ||
      record.files?.length || record.sourceFiles?.length || record.sourceRevision || record.localSource ||
      (record.sourceUrl && record.sourceUrl !== record.url)) return record;
  if (record.id === 'leibox-card-swap' && record.url === oldCardSwap &&
      (!record.sourcePageUrl || record.sourcePageUrl === oldCardSwap) && !record.primarySourceUrl &&
      record.created === '2026-11-21T15:01:07.622Z' && record.sourceShort === oldCardSwapAuthor &&
      record.primarySourceAuthor === oldCardSwapAuthor && record.collectionSource?.url === oldCardSwap &&
      record.sourceDetail === 'https://leibox.pantoria.cn/ai/components/card-swap.json' &&
      record.provenance?.implementation === 'User-provided CardSwap React snippet adapted to a shared DOM core with six native framework entries.' &&
      record.provenance.provider === 'LeiBox' && record.provenance.kind === 'project-source' &&
      record.license === 'No upstream author or code license was supplied. The bundled demonstration photos were generated for this adaptation.') {
    return { ...record, sourceShort:'Bencho', primarySourceAuthor:'Lorenzo Cabra · Bencho', license:'MIT',
      primarySourceUrl:cardSwapSource, sourcePageUrl:cardSwapSource, sourcePageKind:'primary' };
  }
  if (record.id === 'ilia-holo-pack' && record.url === oldHolo && record.primarySourceUrl === oldHolo &&
      record.sourcePageUrl === oldHolo && record.sourceShort === '原创' && record.primarySourceAuthor === 'Ilia' &&
      record.thumbnailFrame === '/motion/holo-pack/index.html' && record.created === '2026-11-25T21:30:16+08:00') {
    return { ...record, sourceShort:'Holo', primarySourceAuthor:'Holo', primarySourceKind:'互动设计参考',
      primarySourceUrl:'https://holo.yashb.xyz/', sourcePageUrl:'https://holo.yashb.xyz/' };
  }
  if (record.id === '6f95b3eb1f49' && record.url === tactileButton && !record.sourceShort &&
      !record.sourcePageUrl && !record.primarySourceUrl && !record.primarySourceAuthor &&
      record.previewDate === '2026-11-21' && record.source === 'LeiBox · 用户参考' && record.license === '待核实') {
    return { ...record, sourceShort:'少荃', primarySourceAuthor:'少荃 (Douyin: 宝龙体育优品小铺)',
      sourcePageUrl:tactileButton, sourcePageKind:'collection',
      license:'Community submission by 少荃 (Douyin: 宝龙体育优品小铺). No separate license was supplied.' };
  }
  return record;
}

function isBenchoCardSwap(record) {
  if (record?.id !== 'leibox-card-swap') return false;
  const source = record.sourcePageUrl || record.url;
  const sourceName = record.sourceShort || record.sourceName;
  return sourceName === 'Bencho' && source === cardSwapSource;
}

export function isBundledComponentPreview(url) {
  if (typeof url === 'string' && /^\/ilia-ui\/releases\/[a-f0-9]{64}\/motion\/kash-card-pack\/preview(?:\.en)?\.html$/.test(url)) return true;
  if (url === imageComparePreview) return true;
  if (url === imageAccordionPreview) return true;
  if (url === cardSwapPreview) return true;
  if (url === '/motion/kash-card-pack/preview.html') return true;
  if (isReviewedSourcePreview(url)) return true;
  return url === stackPanelPreview;
}

/** Shared catalog policy for playable previews. Reference images stay separate. */
export function interactiveComponentPreview(record, options) {
  record = reviewedDisplayRecord(record);
  const motion = motionPreviewForRecord(record, options);
  if (motion) return { kind: 'html', url: motion.url, ratio: motion.ratio };

  const built = reviewedSourcePreview(record);
  if (built) return { kind: 'html', url: built };

  const official = officialPreviewForRecord(record);
  if (official?.kind === 'html') return { kind: 'html', url: official.url, ...(official.ratio ? { ratio: official.ratio } : {}) };

  const frame = verifiedComponentFrame(record);
  if (frame) return { kind: 'html', url: frame };

  const source = record?.sourcePageUrl || record?.url;
  if (record?.id === 'ilia-kash-card-pack' && source === localDemoFrames.get(record.id).source) {
    return { kind: 'html', url: '/motion/kash-card-pack/preview.html' };
  }
  return null;
}

// Older catalog snapshots opened DesignBookmark in a new tab or loaded the
// workbench proxy. Use the reviewed on-disk files for these entries too.
export function displayedComponentPreview(record, options) {
  if ((record.id === 'leibox-ascii-object' || iliaLeiBoxPreviews.has(record.id)) && reviewedSourcePreview(record))
    return interactiveComponentPreview(record, options);
  if (record.catalogPreview && !designBookmarkCopyForRecord(record)) return record.catalogPreview;
  return interactiveComponentPreview(record, options);
}

const canvasDemos = new Set([
  'ascii-object', 'asciify', 'frost', 'glass', 'glass-object', 'glyph-rain',
  'particle-object', 'particle-scroll', 'liquid-object',
]);

function canvasVideo(record, source, sourceName) {
  if (sourceName !== 'Canvas UI') return null;
  const slug = /^leibox-([a-z0-9-]+)$/.exec(record.id)?.[1];
  if (!canvasDemos.has(slug) || source !== 'https://canvasui.dev/docs/components/' + slug) return null;
  return { kind: 'video', url: 'https://canvasui.dev/assets/videos/' + slug + '.webm' };
}

const librariesPreviews = new Map([
  ['distortion-waves', 'distortion-waves', 'posters/distortion-waves-main-card.jpg'],
  ['border-beam', 'border-beam', 'beam-main-card.mp4'],
  ['thinking-orbs', 'thinking-orbs', 'orb-main-card.mp4'],
  ['voice-glow', 'voice-glow', 'voice-main-card.mp4'],
  ['bot-avatars', 'bot-avatars', 'bots-main-card.mp4'],
  ['liquid-metal', 'metal-fx', 'metal-main-card.mp4'],
].map(([id, slug, asset]) => ['leibox-' + id, { slug, asset }]));

export function officialPreviewForRecord(record) {
  if (!record) return null;
  record = reviewedDisplayRecord(record);
  const source = record.sourcePageUrl || record.url;
  const sourceName = record.sourceShort || record.sourceName;
  const soundSource = sourceName === 'React Bits' ? officialSourceForRecord(record) : null;
  if (soundSource || (record.id === 'reactbits-sound-engine' && sourceName === 'React Bits' && source === soundLab)) {
    return { kind: 'html', url: soundSource || soundLab };
  }

  const legacyStackPanel = !sourceName && record.builtinNative === 'stack-panel';
  if (record.id === 'builtin-stack-panel' && source === stackPanelSource &&
      (sourceName === 'Kokonut UI' || legacyStackPanel)) {
    return {
      kind: 'html', url: stackPanelPreview,
      poster: '/component-public-previews/kokonut-stack-panel.webp', ratio: 880 / 456,
    };
  }

  const localDemo = localDemoFrames.get(record.id);
  if (localDemo && localDemo.source === source) {
    return { kind: 'image', url: '/component-public-previews/' + record.id + '.webp', ratio: localDemo.ratio };
  }

  if (sourceName === 'Bencho' && record.id === '4cbfeca4-e4db-402e-8b1f-a1aa0aa96012' && source === imageCompareSource) {
    return { kind: 'html', url: imageComparePreview };
  }

  if (sourceName === 'Bencho' && record.id === 'leibox-image-accordion' && source === 'https://bencho.dev/blocks/image-accordion') {
    return { kind: 'html', url: imageAccordionPreview };
  }

  if (isBenchoCardSwap(record)) {
    return { kind: 'html', url: cardSwapPreview };
  }

  const poster = savedTransitionPoster(record, source, sourceName);
  if (poster) return poster;

  const canvas = canvasVideo(record, source, sourceName);
  if (canvas) return canvas;

  const library = librariesPreviews.get(record.id);
  if (library && sourceName === 'Libraries.dev' &&
      source === 'https://github.com/Jakubantalik/Libraries.dev/tree/main/packages/' + library.slug) {
    return { kind: library.asset.endsWith('.mp4') ? 'video' : 'image',
      url: 'https://libraries.dev/assets/videos/' + library.asset };
  }


  if (record.id === 'reactbits-shape-grid' && sourceName === 'React Bits' &&
      source === 'https://reactbits.dev/backgrounds/shape-grid') {
    return { kind: 'image', url: 'https://reactbits.dev/og/backgrounds/shape-grid.jpg', ratio: 1200 / 630 };
  }

  const smoothSlug = smoothPreviews.get(record.id);
  if (smoothSlug && sourceName === 'SmoothUI' && source === 'https://smoothui.dev/docs/components/' + smoothSlug) {
    return { kind: 'html', url: 'https://smoothui.dev/preview/' + smoothSlug + '?embed=1' };
  }

  if (!isMotionPromptRecord(record) || record.sourcePolicy !== 'bundled-source' || record.license !== 'MIT') return null;
  const number = Number(record.id.slice(-3));
  if (number < 193 || number > 216) return null;

  // Motion Prompt's official artstyle pack maps its scene number to a
  // style-NN.webp output and explicitly grants MIT for these authored images.
  const style = String(number - 192).padStart(2, '0');
  const url = 'https://showheyohtaki.github.io/motion-prompt/packs/artstyle/img/style-' + style + '.webp';
  return { kind: 'image', url, ratio: 1078 / 416 };
}
