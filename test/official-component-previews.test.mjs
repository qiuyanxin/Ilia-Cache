import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildPublicCatalog } from '../lib/public-catalog.mjs';
import { displayedComponentPreview, interactiveComponentPreview, officialPreviewForRecord, officialSourceForRecord, reviewedDisplayRecord, transitionDemoForRecord } from '../public/official-component-previews.mjs';
import { designBookmarkCopyForRecord } from '../public/designbookmark-copy.mjs';
import { sourceName, sourcePage } from '../public/component-taxonomy.mjs';
import { renderOfficialFramePreview } from '../public/component-detail-preview.mjs';
import { documentPreviewThumbnail } from '../public/component-card.mjs';
import { componentMedia } from '../public/component-media.mjs';
import { isBundledComponentPreview } from '../public/official-component-previews.mjs';
import { installTransitionStageLinks, isAuthorDocumentPreview, isVerifiedComponentFrame, verifiedComponentFrame } from '../public/component-iframe-verified.mjs';
import { iliaLeiBoxPreviews } from '../public/component-source-previews.mjs';
import { leiboxPorts } from '../public/leibox-source-packages.mjs';
import { referenceMedia } from '../public/component-workspace.mjs';

const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url), 'utf8'));
const byId = new Map(seed.map(row => [row.id, row]));
const catalog = new Map(buildPublicCatalog(seed).components.map(row => [row.id, row]));

test('目录只使用交互预览或来源，官方图片与视频归入参考素材', () => {
  const approved = seed.filter(officialPreviewForRecord);
  const previews = approved.map(officialPreviewForRecord);
  assert.equal(new Set(previews.map(item => item.url)).size, previews.length);
  for (const row of catalog.values()) {
    assert.ok(['html', 'external'].includes(row.preview.kind), row.id);
    assert.equal('poster' in row.preview, false, row.id);
  }
  for (const row of approved) {
    const publicRow = catalog.get(row.id);
    const preview = officialPreviewForRecord(row);
    if (preview.kind === 'html') {
      const chosen = publicRow.preview.url;
      assert.ok(chosen === preview.url || isBundledComponentPreview(chosen), row.id);
    }
    else assert.equal(preview.url, publicRow.referencePreview?.url, row.id);
  }

  assert.deepEqual(catalog.get('reactbits-shape-grid').referencePreview, {
    kind: 'image', ratio: 1200 / 630, url: 'https://reactbits.dev/og/backgrounds/shape-grid.jpg',
  });
  assert.deepEqual(catalog.get('designbookmark-exposure-slider').preview, {
    kind: 'html', url: '/component-public-previews/smoothui/exposure-slider.html',
  });
});

test('卡什卡包进入公开目录，工作台使用自包含交互预览', async () => {
  const id = 'ilia-kash-card-pack';
  const row = byId.get(id);
  const { preview, sourcePolicy, files } = catalog.get(id);
  assert.equal(row.thumbnailFrame, '/motion/kash-card-pack/preview.html');
  assert.deepEqual(preview, {kind: 'html', url: '/motion/kash-card-pack/preview.html'});
  assert.equal(sourcePolicy, 'source-link-only');
  assert.deepEqual(files, []);
  const html = await readFile(new URL('../public' + row.thumbnailFrame, import.meta.url), 'utf8');
  assert.doesNotMatch(html, /\/api\/assets\/|<script\b[^>]*\bsrc=|<link\b[^>]*\bhref=/i);
  assert.equal(catalog.get(id).referencePreview.url, '/component-public-previews/ilia-kash-card-pack.webp');
});

test('网址和组件记录必须吻合，沙箱中不可用的原站预览继续指向来源', () => {
  const exposure = byId.get('designbookmark-exposure-slider');
  assert.equal(officialPreviewForRecord({...exposure, sourcePageUrl: 'https://smoothui.dev/docs/components/scrubber'}), null);
  assert.equal(officialPreviewForRecord({...exposure, sourcePageUrl: 'https://smoothui.dev.example.org/docs/components/exposure-slider'}), null);
  assert.equal(officialPreviewForRecord({...exposure, id: 'arbitrary'}), null);

  const art = byId.get('motion-prompt-193');
  assert.equal(officialPreviewForRecord({...art, license: 'unknown'}), null);
  assert.equal(officialPreviewForRecord({...art, sourcePageUrl: 'https://showheyohtaki.github.io/motion-prompt/#194'}), null);

  const siri = byId.get('designbookmark-siri-orb');
  assert.equal(officialPreviewForRecord(siri), null);
  assert.deepEqual(catalog.get(siri.id).preview, {kind: 'html', url: '/component-public-previews/smoothui/siri-orb.html'});
});

test('Stack Panel 使用固定源码构建的沙箱预览并保留官方源码获取方式', () => {
  const row = byId.get('builtin-stack-panel');
  const projected = catalog.get(row.id);
  const preview = projected.preview;
  assert.deepEqual(preview, {
    kind: 'html', url: '/component-public-previews/kokonut-stack-panel.html',
    ratio: 880 / 456,
  });
  assert.equal(officialPreviewForRecord({ ...row, sourceShort: '其他来源' }), null);
  assert.equal(officialPreviewForRecord({ ...row, sourcePageUrl: 'https://kokonutui.com/docs/navigation' }), null);
  assert.equal(officialPreviewForRecord({ id: row.id, url: row.url, builtinNative: 'stack-panel' }).url, preview.url);
  assert.match(componentMedia(row, { workbench: true }), /sandbox="allow-scripts" data-src="\/component-public-previews\/kokonut-stack-panel\.html"/);
  assert.match(renderOfficialFramePreview({ title: row.name, url: preview.url }), /<iframe .*sandbox="allow-scripts"/);
  assert.match(renderOfficialFramePreview({ title: row.name, url: 'https://example.org' + preview.url }), /data-start-official-preview/);
  assert.equal(projected.sourcePolicy, 'bundled-source');
  assert.deepEqual(projected.files, ['stack-panel.tsx', 'LICENSE', 'ORIGIN.json']);
});

test('已核实的 Kokonut 组件保留官方安装提示词、用法、依赖、源码和 MIT 声明', async () => {
  const components = [...catalog.values()].filter(row => row.sourceName === 'Kokonut UI');
  assert.equal(components.length, 25);
  for (const row of components) {
    const slug = row.sourcePageUrl.split('/').at(-1);
    const { install, prompt, usage, dependencies, sourceUrl, licenseText } = row.upstreamUsage;
    assert.equal(install, 'npx shadcn@latest add https://kokonutui.com/r/' + slug + '.json');
    assert.ok(prompt.includes(install));
    assert.ok(usage.includes('@/components/kokonutui/' + slug));
    assert.ok(usage.includes('Props'));
    assert.ok(dependencies.some(value => value.includes('React 19')));
    assert.equal(row.sourcePolicy, 'bundled-source');
    assert.deepEqual(row.files, [slug + '.tsx', 'LICENSE', 'ORIGIN.json']);
    const bundle = JSON.parse(await readFile(new URL('../public/component-packages/' + row.id + '.json', import.meta.url)));
    const files = Object.fromEntries(bundle.files.map(file => [file.name, file.content]));
    const origin = JSON.parse(files['ORIGIN.json']);
    assert.equal(origin.sourceUrl, sourceUrl);
    assert.equal(origin.componentPage, row.sourcePageUrl);
    assert.match(files[slug + '.tsx'], /@license: MIT/);
    assert.ok(licenseText.includes(files.LICENSE.trim()));
    assert.ok(licenseText.includes(origin.licenseUrl));
  }
});

test('Bencho Image compare 的详情加载交互预览，目录卡片不使用海报', () => {
  const row = byId.get('4cbfeca4-e4db-402e-8b1f-a1aa0aa96012');
  const { preview, files } = catalog.get(row.id);
  assert.deepEqual(preview, {
    kind: 'html', url: '/component-public-previews/bencho-image-compare.html',
  });
  assert.deepEqual(files, ['Compare.tsx','Compare.css','bencho-tokens.css','LICENSE','ORIGIN.json']);
  assert.match(renderOfficialFramePreview({ title: row.name, url: preview.url }), /<iframe .*sandbox="allow-scripts"/);
  assert.doesNotMatch(componentMedia({ ...row, catalogPreview: preview }), /<img|<video/);
  for (const id of [row.id, 'leibox-image-accordion', 'leibox-card-swap']) {
    const { upstreamUsage } = catalog.get(id);
    for (const key of ['install', 'usage', 'code', 'howItWorks', 'prompt', 'licenseText']) {
      assert.ok(upstreamUsage[key], id + ': ' + key);
    }
    assert.match(upstreamUsage.licenseText, /Lorenzo Cabra/);
  }
});

test('三条旧归档仅在出处与归档特征相符时使用已核对的来源和预览', () => {
  const cardSwapUrl = 'https://leibox.pantoria.cn/docs/animations/card-swap';
  const holoUrl = 'https://github.com/qiuyanxin/Ilia-Cache/tree/main/public/motion/holo-pack';
  const cardSwap = {
    id: 'leibox-card-swap', url: cardSwapUrl, sourcePageUrl: cardSwapUrl, primarySourceUrl: '',
    sourceShort: 'User-provided React source', primarySourceAuthor: 'User-provided React source',
    sourcePageKind: 'collection', created: '2026-11-21T15:01:07.622Z', collectionSource: { url: cardSwapUrl },
    sourceDetail: 'https://leibox.pantoria.cn/ai/components/card-swap.json',
    provenance: { kind: 'project-source', provider: 'LeiBox', implementation: 'User-provided CardSwap React snippet adapted to a shared DOM core with six native framework entries.' },
    license: 'No upstream author or code license was supplied. The bundled demonstration photos were generated for this adaptation.',
    note: '个人备注', favorite: true,
  };
  const historical = [
    cardSwap,
    { id:'ilia-holo-pack', url:holoUrl, sourcePageUrl:holoUrl, primarySourceUrl:holoUrl,
      sourceShort:'原创', primarySourceAuthor:'Ilia', thumbnailFrame:'/motion/holo-pack/index.html', created:'2026-11-25T21:30:16+08:00' },
    { id:'6f95b3eb1f49', url:'https://leibox.pantoria.cn/docs/animations/tactile-push-button',
      source:'LeiBox · 用户参考', previewDate:'2026-11-21', license:'待核实' },
  ];
  for (const record of historical) {
    const current = byId.get(record.id);
    Object.freeze(record);
    assert.equal(sourceName(record), sourceName(current));
    assert.equal(sourcePage(record), sourcePage(current));
    assert.equal(reviewedDisplayRecord(record).primarySourceAuthor, current.primarySourceAuthor);
    assert.deepEqual(interactiveComponentPreview(record), interactiveComponentPreview(current));
    const edited = { ...record, componentRevision:'local-edit', files:[{ name:'mine.html', content:'Custom' }] };
    assert.equal(reviewedDisplayRecord(edited), edited);
  }
  assert.equal(cardSwap.sourceShort, 'User-provided React source');
  assert.equal(reviewedDisplayRecord(cardSwap).note, cardSwap.note);
  assert.equal(reviewedDisplayRecord(cardSwap).favorite, true);
  for (const fields of [{ url:'' }, { primarySourceUrl:'https://example.org' }, { sourceDetail:'' }, { provenance:{} }, { filePackage:'local-fork' }]) {
    const personal = { ...cardSwap, ...fields };
    assert.equal(reviewedDisplayRecord(personal), personal);
    assert.notEqual(sourceName(personal), 'Bencho');
    assert.equal(interactiveComponentPreview(personal), null);
  }
});

test('已核源码预览文件在仓库里，iframe 必须匹配审核时的组件与地址', async () => {
  const sources = [...catalog.values()].filter(row => row.preview.kind === 'html' && isBundledComponentPreview(row.preview.url));
  assert.ok(sources.length > 70);
  for (const row of sources) {
    const html = await readFile(new URL('../public' + row.preview.url, import.meta.url), 'utf8');
    assert.match(html, /<!doctype html>/i, row.id);
    if (iliaLeiBoxPreviews.has(row.id)) {
      assert.equal(row.sourcePolicy, 'source-link-only');
      assert.deepEqual(row.files, []);
      assert.equal(verifiedComponentFrame(row), null);
      assert.deepEqual(displayedComponentPreview({ ...row, catalogPreview: {kind:'html', url:'https://example.org/old'} }), row.preview);
      assert.doesNotMatch(html, /pantoria|<script[^>]+src=|<iframe/i, row.id);
    } else if (leiboxPorts.has(row.id)) {
      const notices = JSON.parse(html.match(/<script type="application\/json" id="source-notices">([^<]*)<\/script>/)[1]);
      assert.equal(notices.license, row.license, row.id);
      assert.ok(notices.implementation && notices.notice, row.id);
      assert.equal(notices.package, 'https://leibox.pantoria.cn/ai/packages/' + leiboxPorts.get(row.id).slug + '/vanilla.json');
    } else if (row.id === 'builtin-swipe-deck' || row.id === 'leibox-ascii-object') {
      const key = row.id === 'builtin-swipe-deck' ? 'deck' : 'ascii';
      assert.equal(row.preview.url, '/component-public-previews/ilia/' + key + '.html');
      assert.equal(row.sourcePolicy, 'source-link-only');
      assert.deepEqual(row.files, []);
      assert.equal(html, await readFile(new URL('../public/studio/examples/' + key + '.html', import.meta.url), 'utf8'));
      if (key === 'deck') assert.equal(html, await readFile(new URL('../public/motion/swipe-deck.html', import.meta.url), 'utf8'));
      assert.doesNotMatch(html, /motion-src|pantoria|canvasui[.]dev|data:image\/webp/i);
      assert.deepEqual(displayedComponentPreview({ ...row, catalogPreview: {kind:'html', url:'https://example.org/old'} }), row.preview);
    } else if (row.sourceName === 'DesignBookmark' && row.id !== 'builtin-command-button') {
      const copy = designBookmarkCopyForRecord(row);
      assert.equal(copy.independentPreview, true, row.id);
      assert.equal(row.sourcePolicy, 'source-link-only', row.id);
      assert.deepEqual(row.files, [], row.id);
      assert.doesNotMatch(html, /ilia-source-sha256|designbookmark\.com|motion-src/i, row.id);
    } else if (/Apache/i.test(row.license)) assert.match(html, /Apache License/i, row.id);
    else if (row.id === 'interaction-research-wai-switch-button') assert.match(html, /Permission to copy, modify, and distribute this work/);
    else if (row.id === 'interaction-research-svisciano-wordpress') assert.match(html, /GNU GENERAL PUBLIC LICENSE/i);
    else if (row.id !== 'ilia-kash-card-pack') assert.match(html, /MIT License|Permission is hereby granted/i, row.id);
  }
  const entry = byId.get('reactbits-animated-content');
  assert.equal(verifiedComponentFrame(entry), 'https://reactbits.dev/animations/animated-content');
  assert.equal(verifiedComponentFrame({ ...entry, sourcePageUrl: 'https://reactbits.dev/animations/blob-cursor' }), null);
  const referencePath = '/component-public-previews/ilia-kash-card-pack.webp';
  assert.match(referenceMedia({ kind: 'image', url: referencePath }, '原图'), /<img /);
  const releasePath = '/ilia-ui/releases/' + 'a'.repeat(64) + referencePath;
  assert.ok(referenceMedia({ kind: 'image', url: releasePath }, '图片').includes(releasePath));
  assert.equal(referenceMedia({ kind: 'image', url: '/component-posters/../data/private.webp' }, '错误路径'), '');
});

test('逐音色入口使用原站分享链接，音色在公开目录使用原站播放器', () => {
  const lab = 'https://reactbits.dev/tools/sound-lab';
  const engine = byId.get('reactbits-sound-engine');
  const sounds = seed.filter(row => row.sourcePageUrl === lab && row !== engine);
  assert.equal(sounds.length, 200);
  for (const sound of sounds) {
    const url = lab + '#sound=' + sound.id.slice('reactbits-sound-'.length);
    const projected = catalog.get(sound.id);
    assert.equal(officialSourceForRecord(sound), url, sound.id);
    assert.equal(officialSourceForRecord(projected), url, sound.id);
    assert.equal(projected.sourcePageUrl, url, sound.id);
    assert.deepEqual(projected.preview, {kind: 'html', url}, sound.id);
    assert.deepEqual(officialPreviewForRecord(sound), {kind: 'html', url}, sound.id);
    assert.equal('soundRecipe' in projected, false, sound.id);
  }
  assert.equal(officialSourceForRecord(engine), null);
  assert.deepEqual(catalog.get(engine.id).preview, {kind: 'html', url: lab});

  const pebble = byId.get('reactbits-sound-pebble');
  assert.equal(officialSourceForRecord({...pebble, sourcePageUrl: lab + '#sound=halo'}), null);
  assert.equal(officialSourceForRecord({...pebble, sourcePageUrl: 'https://reactbits.dev.example.org/tools/sound-lab'}), null);
  assert.equal(officialSourceForRecord({...pebble, id: 'reactbits-sound-unreviewed'}), null);
  assert.equal(officialSourceForRecord({...pebble, sourceShort: 'Another source'}), null);
});


test('点阵加载的旧链接定位到当前组件，也保留点阵专用封面', () => {
  const row = byId.get('transitions-matrix-loader');
  const current = 'https://transitions.dev/detail.html?t=matrix-dot-loader';
  const legacy = { ...row, sourcePageUrl: 'https://transitions.dev/detail.html?t=matrix-loader' };
  assert.equal(transitionDemoForRecord(row), current);
  assert.equal(officialSourceForRecord(legacy), current);
  assert.equal(officialPreviewForRecord(legacy).url, '/component-posters/transitions-matrix-loader.jpg');
  assert.equal(transitionDemoForRecord({ ...row, sourcePageUrl: 'https://transitions.dev/detail.html?t=card-resize' }), null);
});

test('Transitions.dev 的 34 条预览使用作者舞台，出处仍指向详情', () => {
  const rows = [...catalog.values()].filter(row => row.sourceName === 'Transitions.dev');
  assert.equal(rows.length, 34);
  for (const row of rows) {
    const target = row.sourcePageUrl + '#detail-stage';
    assert.equal(row.preview.url, target, row.id);
    assert.equal(isVerifiedComponentFrame(target), true, row.id);
    assert.equal(isVerifiedComponentFrame(row.sourcePageUrl + '#unreviewed'), false, row.id);
  }
});

test('React Bits 卡片保留原站 iframe 并标明作者文档，详情可直接试用', () => {
  const row = byId.get('reactbits-carousel');
  const url = verifiedComponentFrame(row);
  const thumbnail = componentMedia({ ...row, catalogPreview: { kind: 'html', url } });
  assert.match(thumbnail, /class="component-document-thumb"/);
  assert.match(thumbnail, /<iframe [^>]*src="https:\/\/reactbits.dev\/components\/carousel"/);
  for (const [locale, label] of [['en', 'Demo in author docs'], ['zh', '作者文档内演示']]) {
    assert.ok(documentPreviewThumbnail(url, '<iframe></iframe>', locale).includes(label));
    const detail = renderOfficialFramePreview({ title: 'Carousel', url, locale });
    assert.ok(detail.includes('component-document-frame') && detail.includes(label));
    assert.match(detail, /<iframe[^>]+sandbox="allow-scripts allow-same-origin"/);
  }
  assert.equal(documentPreviewThumbnail('https://example.com/components/carousel', 'frame'), 'frame');
  assert.equal(documentPreviewThumbnail('https://reactbits.dev/tools/sound-lab', 'frame'), 'frame');
});

test('原站重置初始滚动后只定位一次，也处理先于模块加载的舞台', () => {
  const url = 'https://transitions.dev/detail.html?t=card-resize#detail-stage';
  const navigate = [];
  const frame = src => ({
    tagName: 'IFRAME', src, getAttribute: () => src,
    contentWindow: { location: { set href(value) { navigate.push(value); } } },
  });
  const first = frame(url), late = frame(url);
  let onLoad;
  installTransitionStageLinks({
    defaultView: { performance: { getEntriesByType: () => [{ initiatorType: 'iframe', name: url.split('#')[0] }] } },
    querySelectorAll: () => [first],
    addEventListener(event, callback, capture) {
      assert.equal(event, 'load');
      assert.equal(capture, true);
      onLoad = callback;
    },
  });
  onLoad({ target: first });
  onLoad({ target: late });
  onLoad({ target: late });
  onLoad({ target: frame('https://example.com/#detail-stage') });
  assert.deepEqual(navigate, [url, url]);
});

test('公开目录区分可单独打开运行的演示和仅有出处的条目', () => {
  assert.deepEqual(catalog.get('interaction-research-lightswind-theme').preview, {
    kind: 'external', label: 'original-demo', url: 'https://lightswind.com/components/toggle-theme',
  });
  assert.equal(catalog.get('interaction-anandita-toggle').preview.label, undefined);
  assert.equal(catalog.get('interaction-research-codrops-progress-button').preview.url, 'https://codrops.com/Development/ProgressButtonStyles/');
});

test('DesignBookmark 两端及旧卡片、旧详情均使用 55 份 Ilia 独立预览及已授权的 Command Button', () => {
  const originals = [...catalog.values()].filter(row => row.sourceName === 'DesignBookmark');
  assert.equal(originals.length, 56);
  const paths = new Set();
  for (const row of originals) {
    const slug = new URL(row.sourcePageUrl).hash.match(/^#db-([a-z0-9-]+)$/)[1];
    const oldPath = '/component-public-previews/designbookmark/' + slug + '.html';
    const url = slug === 'command-button' ? oldPath
      : slug === 'swipe-deck' ? '/component-public-previews/ilia/deck.html'
        : '/component-public-previews/ilia/designbookmark/' + slug + '.html';
    paths.add(url);
    assert.deepEqual(row.preview, { kind: 'html', url }, row.id);
    const oldProxy = '/api/designbookmark-preview/' + row.id;
    const legacy = { id: row.id, url: row.sourcePageUrl, thumbnailFrame: oldProxy };
    assert.deepEqual(interactiveComponentPreview(legacy), row.preview);
    for (const catalogPreview of [
      undefined, { kind: 'external', label: 'original-demo', url: 'https://designbookmark.com/motion-src/' + slug + '/' },
      { kind: 'html', url: oldProxy }, { kind: 'html', url: oldPath },
    ]) {
      const saved = { ...legacy, catalogPreview };
      assert.deepEqual(displayedComponentPreview(saved), row.preview);
      for (const workbench of [true, false]) {
        const markup = componentMedia(saved, { workbench });
        assert.ok(markup.includes((workbench ? 'data-src' : 'src') + '="' + url + '"'), row.id);
        assert.match(markup, /<iframe\b[^>]*sandbox="allow-scripts"/);
        assert.doesNotMatch(markup, /designbookmark-preview|<img|<video|原站|Interactive preview/);
      }
    }
    assert.ok(renderOfficialFramePreview({title: row.title, url}).includes('src="' + url + '"'));
    assert.equal(designBookmarkCopyForRecord({ id: row.id, url: 'https://example.org/#db-' + slug }), undefined);
  }
  assert.equal(paths.size, 56);
  assert.equal(isBundledComponentPreview('/component-public-previews/designbookmark/swipe-deck.html'), false);
  assert.equal(isBundledComponentPreview('/component-public-previews/designbookmark/db-bottom-bar.html'), false);
  assert.equal(isBundledComponentPreview('/component-public-previews/designbookmark/unlisted.html'), false);
  for (const row of catalog.values()) {
    if (row.collectionSource === 'DesignBookmark' && row.sourceName !== 'DesignBookmark') {
      assert.ok(['Kokonut UI', 'SmoothUI'].includes(row.sourceName), row.id);
      assert.equal(designBookmarkCopyForRecord(row), undefined, row.id);
      assert.ok(isBundledComponentPreview(row.preview.url), row.id);
    }
  }
});


test('只有已登记的 MIT 文件包可在核准的上游资料地址中返回完整代码', () => {
  const bencho = byId.get('4cbfeca4-e4db-402e-8b1f-a1aa0aa96012');
  for (const row of [
    { ...bencho, sourcePolicy: 'source-link-only' },
    { ...bencho, sourcePageUrl: 'https://example.com/fake' },
    { ...bencho, upstreamUsage: { ...bencho.upstreamUsage, sourceUrl: 'https://example.com/wrong-registry' } },
  ]) {
    const published = buildPublicCatalog([row]).components[0];
    assert.ok(published);
    assert.equal(published.upstreamUsage.code, undefined);
  }
  assert.equal([...catalog.values()].filter(r => r.upstreamUsage?.code && r.sourcePolicy !== 'bundled-source').length, 0);
});

test('the catalog distinguishes author documentation from verified standalone demonstrations', () => {
  for (const url of ['https://reactbits.dev/components/carousel', 'https://canvasui.dev/docs/components/glass',
    'https://hidde.blog/dark-light/', 'https://kube.io/blog/liquid-glass-css-svg/']) {
    assert.equal(isAuthorDocumentPreview(url), true, url);
  }
  for (const url of ['https://lea.verou.me/blog/2026/dark-mode-toggles/demo',
    'https://theme-toggle.rdsx.dev/#demo-container', 'https://canvasui.dev/docs/unreviewed']) {
    assert.equal(isAuthorDocumentPreview(url), false, url);
  }
});


test('Orbit 详情通过原站自己的语言菜单切换，同一个预览框可直接返回演示', () => {
  const url = 'https://leibox.pantoria.cn/demos/orbit-not-found';
  for (const locale of ['en', 'zh-CN']) {
    const html = renderOfficialFramePreview({ title: 'Orbit', url, locale });
    assert.match(html, /href="https:\/\/leibox\.pantoria\.cn\/docs\/components\/orbit-not-found" target="ilia-orbit-author-preview"/);
    assert.ok(html.includes('href="' + url + '" target="ilia-orbit-author-preview"'));
    assert.match(html, /<iframe name="ilia-orbit-author-preview"[^>]+src="https:\/\/leibox\.pantoria\.cn\/demos\/orbit-not-found"[^>]+sandbox="allow-scripts allow-same-origin"/);
    assert.match(html, /Switch to English[\s\S]+Open full preview/);
  }
});


test('失效的官方演示不再作为已核实的 iframe', async () => {
  const { componentExamples } = await import('../public/studio/items.mjs');
  for (const id of ['reactbits-evil-eye', 'reactbits-flying-button']) {
    const origin = byId.get(id);
    assert.ok(origin);
    assert.equal(verifiedComponentFrame(origin), null);
    const entry = componentExamples.find((item) => item.id === id);
    assert.match(entry.url, /^https:\/\/github\.com\/DavidHDev\/react-bits\/blob\/[a-f0-9]{40}\/src\/demo\//);
    assert.equal(catalog.get(id).sourcePolicy, 'official-source-only');
    assert.deepEqual(catalog.get(id).files, []);
  }
});
