import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { reviewedLibraryBundles } from '../lib/component-handoff-more-official.mjs';
import { buildComponentPreview } from '../preview-builder.mjs';
import { smoothRevision, smoothSlugs } from './collect-smoothui-packages.mjs';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'public/component-public-previews');
const reactLicenses = ['react/LICENSE', 'react-dom/LICENSE', 'scheduler/LICENSE', 'tailwindcss/LICENSE'];
const motionLicenses = [
  'motion/LICENSE.md', 'framer-motion/LICENSE.md', 'motion-utils/LICENSE.md', 'motion-dom/LICENSE.md',
];
const registryLicenses = [
  ...reactLicenses, ...motionLicenses, 'class-variance-authority/LICENSE', 'lucide-react/LICENSE',
  'clsx/license', 'tailwind-merge/LICENSE.md',
];
const kokonutRevision = '01e2206261ffa08a94f42db46fa41551b63820d5';
const kokonutSlugs = [
  'ai-loading', 'ai-text-loading', 'ai-tool-approval', 'ai-voice', 'bell-button',
  'boarding-pass', 'card-field', 'cart-button', 'command-button', 'detent-dial',
  'dynamic-text', 'hold-button', 'liquid-glass-card', 'marker-text', 'morph-popover', 'notification-stack',
  'page-flip', 'signature-pad', 'slide-to-confirm', 'smooth-tab', 'toolbar',
  'type-writer', 'undo-button', 'wheel-picker',
];
const kokonutProps = {
  'detent-dial': 'size={200}',
  'dynamic-text': 'className="font-semibold text-3xl text-zinc-900 tracking-tight dark:text-zinc-100"',
  'hold-button': 'completeLabel="Published" children="Hold to publish"',
  'liquid-glass-card': 'autoPlay={false}',
  'smooth-tab': 'items={[{id:"overview",title:"Info",content:<p>Project overview</p>},{id:"activity",title:"Feed",content:<p>Recent activity</p>},{id:"team",title:"Team",content:<p>Project team</p>}]}',
  'type-writer': 'textClassName="text-[clamp(1.25rem,8cqw,2.5rem)]"',
};
const stageCss = `
  html { color-scheme: light dark; }
  body { background: #f3f4f6; }
  #preview { min-height: calc(100dvh - 2rem); font-size: 1rem; grid-template-columns: minmax(0,1fr); }
  .ilia-stage { width: min(100%, 40rem); min-width: 0; display: grid; grid-template-columns: minmax(0,1fr); place-items: center; }
  .ilia-stage > * { max-width: 100%; min-width: 0; }
  .effect { display:grid; justify-items:center; gap: 1.25rem; }
  .effect-panel { width: min(15rem, 100%); min-height: 6rem; display:grid; place-items:center; padding: 1rem;
    border-radius: 1rem; border: 1px solid #64748b50; background: light-dark(#f8fafc, #1d2430); }
  .effect-control { border: 1px solid #64748b80; border-radius: .625rem; padding: .4rem .8rem; cursor: pointer; }
  .effect-control:focus-visible { outline: 2px solid #5484ef; outline-offset: 3px; }
  @media (max-width: 360px) { body { padding-inline: .5rem; } }
  @media (prefers-color-scheme: dark) { body { background: #17191d; } }
`;

const libraries = [
  ['border-beam', '1.4.1', 'BorderBeam', `
    const [active, setActive] = useState(true);
    return <div className="effect"><BorderBeam active={active} size="md">
      <div className="effect-panel">Animated border</div>
    </BorderBeam><button className="effect-control" onClick={() => setActive(!active)}>{active ? 'Pause glow' : 'Play glow'}</button></div>;`],
  ['distortion-waves', '0.1.0', 'DistortionWave', `
    const source = useRef<HTMLButtonElement>(null);
    const [revealed, setRevealed] = useState(false);
    return <div className="effect"><DistortionWave source={source} revealed={revealed}
      revealedContent={<div className="effect-panel" style={{ background: '#155e75', color: '#fff' }}>Receipt ready</div>}>
      <div className="effect-panel">Review order</div>
    </DistortionWave><button ref={source} className="effect-control" onClick={() => setRevealed(!revealed)}>{revealed ? 'Review again' : 'Confirm'}</button></div>;`],
  ['thinking-orbs', '0.3.2', 'ThinkingOrb', `
    const [listening, setListening] = useState(false);
    return <div className="effect"><ThinkingOrb state={listening ? 'listening' : 'working'} size={64} />
      <button className="effect-control" onClick={() => setListening(!listening)}>Mode: {listening ? 'Listening' : 'Working'}</button></div>;`],
  ['voice-glow', '0.3.0', 'VoiceBeam', `
    const [active, setActive] = useState(false);
    return <div className="effect"><VoiceBeam level={() => active ? .42 + Math.sin(performance.now() / 275) * .31 : 0} active={active}>
      <div className="effect-panel">Voice activity</div>
    </VoiceBeam><button className="effect-control" onClick={() => setActive(!active)}>{active ? 'Stop simulated voice' : 'Simulate voice'}</button></div>;`],
  ['bot-avatars', '0.2.2', 'BotAvatar', `
    const [round, setRound] = useState(false);
    return <div className="effect"><BotAvatar type={round ? 'flower' : 'clover'} size={128} />
      <button className="effect-control" onClick={() => setRound(!round)}>Change avatar</button></div>;`],
  ['metal-fx', '2.0.11', 'MetalFx', `
    const [circle, setCircle] = useState(false);
    return <div className="effect"><MetalFx variant={circle ? 'circle' : 'button'}>
      <button className="effect-control" onClick={() => setCircle(!circle)}>{circle ? '●' : 'Switch shape'}</button>
    </MetalFx></div>;`],
];
const libraryIntegrities = {
  'border-beam': 'YyugmKjrhkg1PBC1ZKX7JvFo/zYzha6NXOq24VWrnvBYmDRvGCgFS9oxZoKJ+oS9Kn436l1etYGlAdGiWK+3ag==',
  'distortion-waves': 'Y+UgvTq+KtvPOp26piB940ikKKWIf3MOMA8PoaFrSwOskbCDjNSwWW8vo0x6UvB2a9IjNGLBgu+f9+ORm0/sYg==',
  'thinking-orbs': 'QZFeBaPEzqhjiZoXy961EvDgaXk2WgXacF3Rbz+Sj5IfzDzBvTC86vdREUHniBffYibJFKSwbfllxLUdI/Xv6g==',
  'voice-glow': 'PLw6BMo9WCwniSGjlpX3gr5ReponCDFLis37Q8XLfHMyMfv2DNTNzYS0kkYZKS2ohzdaGq1T5jxCyqwA1jqbIQ==',
  'bot-avatars': 'EszpDsXfbO7SD3Jv/g8/7mt3I4EpN4WuDy6Uk3reuzIgU+dl4iKtk+fuIzGgfXjOraF1jQqUjaDOdcql1khXHQ==',
  'metal-fx': 'BdAdXXmJmqVbPxwjb3mN5TmS9r1+fde4RhGdK6In3ktT53/oLNFIwM2idRxR9KmVCa+7Yod1i0tR9nljsfLH1g==',
};
const radix = [
  ['react-slot', '1.2.4', 'Jl+bCv8HxKnlTLVrcDE8zTMJ09R9/ukw4qBs/oZClOfoQk/cOTbDn+NceXfV7j09YPVQUryJPHurafcSg6EVKA=='],
  ['react-compose-refs', '1.1.2', 'z4eqJvfiNnFMHIIvXP3CY57y2WJs5g2v3X0zm9mEJkrkNv4rDxu+sg9Jh8EkXyeqBkB7SOcboo9dMVqhyrACIg=='],
];

const safeText = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const localFiles = (content, demo, extension = 'tsx') => [
  { name: 'component.' + extension, content },
  { name: 'preview.tsx', content: demo },
  { name: 'stage.css', content: stageCss },
];

async function render(family, slug, title, files, sources, dependencies) {
  const result = await buildComponentPreview({ files, framework: 'react' });
  if (result.status !== 'ready') throw new Error(`${slug}: ${result.message}`);
  const licenses = await Promise.all(dependencies.map(async path =>
    path + '\n' + await readFile(join(root, 'node_modules', path), 'utf8')));
  const notice = safeText([...sources, ...licenses].join('\n\n'));
  const html = result.preview.srcdoc
    .replace('<html lang="zh-CN">', '<html lang="en">')
    .replace('<meta name="viewport"', `<title>${safeText(title)}</title>` +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; base-uri \'none\'; form-action \'none\'">' +
      '<meta name="viewport"')
    .replace('</html>', () => `<template id="third-party-licenses">${notice}</template></html>`);
  await mkdir(join(output, family), { recursive: true });
  await writeFile(join(output, family, slug + '.html'), html);
}

async function radixSlots(archiveDirectory) {
  const work = archiveDirectory || await mkdtemp(join(tmpdir(), 'ilia-kokonut-radix-'));
  try {
    if (!archiveDirectory) {
      await run('npm', ['pack', '--ignore-scripts', '--registry=https://registry.npmjs.org', '--pack-destination', work,
        ...radix.map(([name, version]) => `@radix-ui/${name}@${version}`)], { cwd: root });
    }
    const extract = async ([name, version, integrity], path) => {
      const tarball = join(work, `radix-ui-${name}-${version}.tgz`);
      if (createHash('sha512').update(await readFile(tarball)).digest('base64') !== integrity) {
        throw new Error('Archive does not match the reviewed Radix release: ' + tarball);
      }
      return (await run('tar', ['-xOzf', tarball, 'package/' + path])).stdout;
    };
    const [slot, refs, notice] = await Promise.all([
      extract(radix[0], 'dist/index.mjs'), extract(radix[1], 'dist/index.mjs'), extract(radix[0], 'LICENSE'),
    ]);
    return {
      files: [
        { name: 'radix-slot.js', content: slot.replace('"@radix-ui/react-compose-refs"', '"./radix-compose-refs"') },
        { name: 'radix-compose-refs.js', content: refs },
      ],
      notice: `Radix UI Slot and Compose Refs\nhttps://github.com/radix-ui/primitives\n${notice}`,
    };
  } finally {
    if (!archiveDirectory) await rm(work, { recursive: true, force: true });
  }
}

async function kokonut(checkout, radixArchives) {
  const show = async path => (await run('git', ['-C', checkout, 'show', `${kokonutRevision}:${path}`], { maxBuffer: 2e6 })).stdout;
  const license = await show('LICENSE');
  for (const slug of kokonutSlugs) {
    const path = `components/kokonutui/${slug}.tsx`;
    const source = await show(path);
    const demo = `import Component from './component';
      export default function Preview() { return <main className="ilia-stage"><Component ${kokonutProps[slug] || ''} /></main>; }`;
    const files = localFiles(source, demo);
    const sources = [`Kokonut UI · Dorian Baffier\nhttps://github.com/kokonut-labs/kokonutui/blob/${kokonutRevision}/${path}\n${license}`];
    if (slug === 'liquid-glass-card') {
      const [button, card, slots] = await Promise.all([show('components/ui/button.tsx'), show('components/ui/card.tsx'), radixSlots(radixArchives)]);
      files.push(
        { name: 'components/ui/button.tsx', content: button.replace('"@radix-ui/react-slot"', '"@/radix-slot"') },
        { name: 'components/ui/card.tsx', content: card },
        ...slots.files,
      );
      files.push({ name: 'card-stage.css', content: '@media(max-width:300px){.ilia-stage{overflow-x:clip}}' });
      sources.push(slots.notice);
    }
    await render('kokonut', slug, `Kokonut UI · ${slug}`, files, sources, registryLicenses);
  }
}

async function smoothUi(checkout, tokenFile) {
  const show = async path => (await run('git', ['-C', checkout, 'show', `${smoothRevision}:${path}`], { maxBuffer: 2e6 })).stdout;
  const license = await show('LICENSE');
  const tokensUrl = 'https://smoothui.dev/r/tokens.json';
  const response = tokenFile ? null : await fetch(tokensUrl, { redirect: 'error', signal: AbortSignal.timeout(8000) });
  const tokens = tokenFile ? await readFile(tokenFile, 'utf8') : await response.text();
  if (createHash('sha256').update(tokens).digest('hex') !==
      '80e0cdb8a08a20a4165ad5bd57cc37ec242c38dd5eec0422e54a222fe1a535be') {
    throw new Error('SmoothUI tokens differ from the reviewed registry response.');
  }
  const { cssVars } = JSON.parse(tokens);
  const stockTokens = {
    background: 'light-dark(#f8fafc,#17191d)', foreground: 'light-dark(#15171b,#f8fafc)',
    muted: 'light-dark(#e8e9ee,#303138)', 'muted-foreground': 'light-dark(#51545d,#c9cad2)',
    brand: '#bc5894', destructive: 'light-dark(#a62121,#f58e8e)',
  };
  const vars = pairs => Object.entries(pairs).map(([key, value]) => `--${key}:${value};`).join('\n');
  const tokenCss = `:root{${vars({ ...stockTokens, ...cssVars.light })}}
    @media(prefers-color-scheme:dark){:root{${vars(cssVars.dark)}}}`;
  const theme = { ...Object.fromEntries(Object.keys(stockTokens).map(name => [`color-${name}`, `var(--${name})`])), ...cssVars.theme };
  const utilities = Object.entries(theme).filter(([key]) => key.startsWith('color-')).flatMap(([key, value]) => {
    const slug = key.slice(6);
    return [`.text-${slug}{color:${value}}`, `.bg-${slug}{background-color:${value}}`, `.border-${slug}{border-color:${value}}`];
  }).join('\n');
  const resolveImports = source => source.replaceAll('"@repo/smoothui-utils"', '"@/lib/utils"')
    .replaceAll('"@repo/smoothui/components/', '"@/components/');
  for (const slug of smoothSlugs) {
    const path = `packages/smoothui/components/${slug}/index.tsx`;
    const example = `apps/docs/examples/${slug}.tsx`;
    const files = [
      { name: `components/${slug}/index.tsx`, content: resolveImports(await show(path)) },
      { name: 'demo.tsx', content: resolveImports(await show(example)) },
      { name: 'stage.css', content: stageCss + tokenCss + utilities +
        (slug === 'exposure-slider' ? '.ilia-stage [style*="mask-image"]{overflow:clip;}' : '') },
      { name: 'preview.tsx', content: `import Demo from './demo';
        export default function Preview() { return <main className="ilia-stage"><Demo /></main>; }` },
    ];
    const extras = slug === 'siri-orb' ? ['ai-core/index.tsx'] : slug === 'unlock-face-id' ?
      ['smooth-button/index.tsx', 'smooth-button/smooth-button.base.tsx'] : [];
    for (const path of extras) files.push({ name: `components/${path}`, content: resolveImports(await show(`packages/smoothui/components/${path}`)) });
    await render('smoothui', slug, `SmoothUI · ${slug}`, files, [
      `SmoothUI · Eduardo Calvo\nhttps://github.com/educlopez/smoothui/blob/${smoothRevision}/${path}\n${tokensUrl}\n${license}`,
    ], registryLicenses);
  }
}

async function buildLibraryBundle(review, checkout, extract, metadata, runtimeFiles) {
  const { id, path, revision, name, version, usageSource, files } = review;
  const sourceFile = files[0];
  const raw = 'https://raw.githubusercontent.com/Jakubantalik/Libraries.dev/' + revision + '/' + path;
  let original;
  if (checkout) {
    original = (await run('git', ['-C', checkout, 'show', revision + ':' + path], { maxBuffer: 2e6 })).stdout;
  } else {
    const response = await fetch(raw, { redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('Cannot read the original TypeScript file: ' + raw);
    original = await response.text();
  }
  const readme = await extract('README.md');
  const license = await extract('LICENSE');
  const tarball = 'https://registry.npmjs.org/' + name + '/-/' + name + '-' + version + '.tgz';
  const origin = { author: 'Jakub Antalik', sourcePageUrl: usageSource, sourcePath: path, commit: revision,
    sourceSha256: createHash('sha256').update(original).digest('hex'), package: name + '@' + version,
    tarball, integrity: 'sha512-' + libraryIntegrities[name], runtimeEntry: 'index.es.js' };
  const contents = new Map(runtimeFiles.map(file => [file.name, file.content]));
  contents.set(sourceFile, original);
  contents.set('README.md', readme);
  contents.set('LICENSE', license);
  if (name === 'metal-fx') {
    contents.set('NOTICE', await extract('NOTICE'));
    contents.set('Paper-Shaders-LICENSE.txt', await readFile(join(root, 'node_modules/@paper-design/shaders/LICENSE'), 'utf8'));
  }
  contents.set('ORIGIN.json', JSON.stringify(origin, null, 2) + '\n');
  if (files.length !== contents.size || files.some(file => !contents.get(file))) {
    throw new Error('Package files differ from the reviewed inventory: ' + id);
  }
  const bundle = { id, files: files.map(file => ({ name: file, content: contents.get(file) })) };
  const usage = /```(?:tsx|jsx)\s*\n([\s\S]*?)\n```/.exec(readme)?.[1]?.trim();
  if (!usage) throw new Error('Missing upstream usage example: ' + id);
  const update = { id, sourcePolicy: 'bundled-source', license: 'MIT', filePackage: id, sourceFiles: files.map(name => ({ name })),
    upstreamUsage: { sourceUrl: usageSource, dependencies: Object.entries(metadata.peerDependencies || {}).map(([name, range]) => name + '@' + range),
      install: 'npm install ' + name + '@' + version, files, usage, howItWorks: metadata.description,
      licenseText: name === 'metal-fx' ? 'MIT; the bundled Paper Shaders code retains its Apache-2.0 license and NOTICE.' : license } };
  return { bundle, update };
}

async function librariesDev(archiveDirectory, checkout) {
  const packages = [];
  const work = archiveDirectory || await mkdtemp(join(tmpdir(), 'ilia-libraries-preview-'));
  try {
    if (!archiveDirectory) {
      await run('npm', ['pack', '--ignore-scripts', '--registry=https://registry.npmjs.org', '--pack-destination', work,
        ...libraries.map(([name, version]) => `${name}@${version}`)], { cwd: root });
    }
    for (const [name, version, component, demoBody] of libraries) {
      const tarball = join(work, `${name}-${version}.tgz`);
      if (createHash('sha512').update(await readFile(tarball)).digest('base64') !== libraryIntegrities[name]) {
        throw new Error('Archive does not match the reviewed npm release: ' + tarball);
      }
      const extract = async path => (await run('tar', ['-xOzf', tarball, 'package/' + path], { maxBuffer: 5e6 })).stdout;
      const metadata = JSON.parse(await extract('package.json'));
      if (metadata.name !== name || metadata.version !== version || metadata.license !== 'MIT') {
        throw new Error('Unexpected npm package identity or license: ' + tarball);
      }
      const source = await extract('dist/index.es.js');
      const { stdout: listing } = await run('tar', ['-tzf', tarball]);
      const modules = listing.split('\n').filter(path => /^package\/dist\/[A-Za-z0-9._-]+\.js$/.test(path) && path !== 'package/dist/index.es.js');
      const chunks = await Promise.all(modules.map(async path => ({
        name: path.slice('package/dist/'.length), content: await extract(path.slice('package/'.length)),
      })));
      const demo = `import { useRef, useState } from 'react'; import { ${component} } from './component';
        function Demo() { ${demoBody} }
        export default function Preview() { return <main className="ilia-stage"><Demo /></main>; }`;
      const notices = [`${name}@${version}\nhttps://www.npmjs.com/package/${name}/v/${version}\n${await extract('LICENSE')}`];
      const dependencies = [...reactLicenses];
      if (name === 'metal-fx') {
        notices.push(await extract('NOTICE'));
        dependencies.push('@paper-design/shaders/LICENSE');
      }
      const [id, review] = reviewedLibraryBundles.find(([, item]) => item.name === name && item.version === version);
      packages.push(await buildLibraryBundle({ ...review, id }, checkout, extract, metadata, [
        { name: 'index.es.js', content: source }, ...chunks,
      ]));
      await render('libraries', name, `Libraries.dev · ${component}`, [...localFiles(source, demo, 'js'), ...chunks], notices, dependencies);
    }
    const seedPath = join(root, 'public/seed.json');
    const seed = JSON.parse(await readFile(seedPath, 'utf8'));
    for (const { update } of packages) {
      const row = seed.find(item => item.id === update.id);
      if (!row || row.sourceShort !== 'Libraries.dev') throw new Error('Unknown library component: ' + update.id);
      Object.assign(row, update);
    }
    for (const { bundle } of packages) {
      await writeFile(join(root, 'public/component-packages', bundle.id + '.json'), JSON.stringify(bundle, null, 2) + '\n');
    }
    await writeFile(seedPath, JSON.stringify(seed, null, 2) + '\n');
  } finally {
    if (!archiveDirectory) await rm(work, { recursive: true, force: true });
  }
}

export async function buildPaperShadersPreview() {
  const version = '0.0.82';
  const revision = '14c06ef5c8c7863e8efec89f85243e118c747ca9';
  const files = [];
  const originals = [];
  for (const [pkg, extension, blob] of [
    ['shaders-react', 'tsx', '5d37eaaeb9de0303a27502486f4e997a5cdf8d98'],
    ['shaders', 'ts', '111a0a9f6d00d38a5be49281a190dc2f947a4dad'],
  ]) {
    const directory = join(root, 'node_modules/@paper-design', pkg);
    const metadata = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));
    const map = JSON.parse(await readFile(join(directory, 'dist/shaders/mesh-gradient.js.map'), 'utf8'));
    const name = 'mesh-gradient.' + extension;
    const content = map.sourcesContent[0];
    const checksum = createHash('sha1').update('blob ' + Buffer.byteLength(content) + '\0').update(content).digest('hex');
    if (metadata.version !== version || metadata.license !== 'Apache-2.0' || checksum !== blob ||
        map.sources[0] !== '../../src/shaders/' + name) throw new Error('Unexpected Paper Shaders release: ' + pkg);
    files.push({ name, content });
    originals.push({ file: name, url: 'https://github.com/paper-design/shaders/blob/' + revision + '/packages/' + pkg + '/src/shaders/' + name, gitBlob: blob });
  }
  const demo = `'use client';
import { useEffect, useState } from 'react';
import { MeshGradient, meshGradientPresets } from '@paper-design/shaders-react';

export default function Preview() {
  const [preset, setPreset] = useState(0);
  const [paused, setPaused] = useState(true);
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setPaused(preference.matches);
    updateMotion();
    preference.addEventListener('change', updateMotion);
    const probe = document.createElement('canvas').getContext('webgl2');
    setSupported(Boolean(probe));
    probe?.getExtension('WEBGL_lose_context')?.loseContext();
    return () => preference.removeEventListener('change', updateMotion);
  }, []);
  if (supported === null) return <main aria-busy="true">Loading gradient…</main>;
  if (!supported) return <p>WebGL 2 is required to display this gradient.</p>;
  const current = meshGradientPresets[preset];
  return <main className="gradient-demo">
    <MeshGradient {...current.params} width="100%" height="100%" speed={paused ? 0 : current.params.speed} />
    <div className="gradient-controls">
      <button onClick={() => setPreset((preset + 1) % meshGradientPresets.length)}>Colors: {current.name}</button>
      <button onClick={() => setPaused(!paused)}>{paused ? 'Play' : 'Pause'}</button>
    </div>
  </main>;
}`;
  const css = 'html,body,#preview{margin:0;padding:0;width:100%;height:100%;min-height:100dvh}' +
    '.gradient-demo{height:100dvh;width:100%;position:relative}.gradient-controls{position:absolute;bottom:12px;left:12px;display:flex;gap:6px}' +
    '.gradient-controls button{font:500 13px system-ui;border:1px solid #0004;border-radius:5px;color:#111;background:#fff;padding:5px 8px;cursor:pointer}';
  const license = await readFile(join(root, 'node_modules/@paper-design/shaders/LICENSE'), 'utf8');
  const notice = await readFile(join(root, 'node_modules/@paper-design/shaders/NOTICE'), 'utf8');
  const sourceUrl = 'https://shaders.paper.design/mesh-gradient';
  const origin = { sourceUrl, repository: 'https://github.com/paper-design/shaders', revision, version, originals,
    example: 'Preview.tsx is the Ilia preview wrapper. The MeshGradient and its color presets come from Paper.' };
  files.push({ name: 'Preview.tsx', content: demo }, { name: 'LICENSE', content: license }, { name: 'NOTICE', content: notice },
    { name: 'ORIGIN.json', content: JSON.stringify(origin, null, 2) + '\n' });
  await render('paper', 'mesh-gradient', 'Paper Shaders · Mesh Gradient', [
    { name: 'preview.tsx', content: demo }, { name: 'stage.css', content: css },
  ], [sourceUrl + '\n' + notice + '\n' + license], reactLicenses);
  await writeFile(join(root, 'public/component-packages/paper-shaders.json'),
    JSON.stringify({ id:'paper-shaders', files }, null, 2) + '\n');
}

const commandButtonUrl = 'https://designbookmark.com/motion-src/code/db-command-button.txt';

export async function buildDesignBookmarkPreview(source) {
  const componentId = 'builtin-command-button';
  const bundlePath = join(root, 'public/component-packages', componentId + '.json');
  if (source === undefined) {
    const bundle = JSON.parse(await readFile(bundlePath, 'utf8'));
    source = bundle.files.find(file => file.name === 'CommandButton.tsx')?.content;
  }
  if (typeof source !== 'string' || createHash('sha256').update(source).digest('hex') !==
      'cf4b43c957a4968c24b13ed0e472439ad104e43804a9a12da8b12e2506f01ef1') {
    throw new Error('DesignBookmark source differs from the reviewed MIT revision.');
  }
  const fixture = join(root, 'scripts/preview-fixtures/designbookmark-command-button');
  const host = { name: 'IliaCommandButtonHost.tsx', content: await readFile(join(fixture, 'IliaCommandButtonHost.tsx'), 'utf8') };
  const guide = { name: 'ILIA-USAGE.md', content: await readFile(join(fixture, 'ILIA-USAGE.md'), 'utf8') };
  const demo = `import { useState } from 'react'; import CommandButton from './IliaCommandButtonHost';
    export default function Preview() { const [search, setSearch] = useState('');
      return <main className="ilia-stage" style={{gap:16}}><CommandButton onSearch={setSearch} />
      <output aria-live="polite">{search}</output></main>; }`;
  const license = await readFile(join(root, 'node_modules/react/LICENSE'), 'utf8');
  const mit = license.replace(/Copyright \(c\)[^\n]+/, 'Copyright (c) DesignBookmark');
  const origin = {
    sourcePageUrl: 'https://designbookmark.com/motion#db-command-button',
    sourceUrl: commandButtonUrl,
    sourceSha256: createHash('sha256').update(source).digest('hex'),
    author: 'DesignBookmark',
    license: 'MIT',
    licenseNotice: source.split('\n')[0],
  };
  const original = { name: 'CommandButton.tsx', content: source };
  const files = [
    original,
    { name: 'LICENSE', content: mit },
    { name: 'ORIGIN.json', content: JSON.stringify(origin, null, 2) + '\n' },
    host, guide,
  ];
  await writeFile(bundlePath, JSON.stringify({ id: componentId, files }, null, 2) + '\n');
  await render('designbookmark', 'command-button', 'DesignBookmark · Command Button', [
    original, host, { name: 'preview.tsx', content: demo }, { name: 'stage.css', content: stageCss },
  ], [
    `${source.split('\n')[0]}\n${commandButtonUrl}\n${mit}`,
  ], [...reactLicenses, ...motionLicenses]);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [family, input, extra] = process.argv.slice(2);
  if (family === 'kokonut' && input) await kokonut(resolve(input), extra && resolve(extra));
  else if (family === 'smoothui' && input) await smoothUi(resolve(input), extra && resolve(extra));
  else if (family === 'libraries') await librariesDev(input && resolve(input), extra && resolve(extra));
  else if (family === 'paper') await buildPaperShadersPreview();
  else if (family === 'designbookmark') {
    if (input) await buildDesignBookmarkPreview(await readFile(resolve(input), 'utf8'));
    else {
      const response = await fetch(commandButtonUrl, { redirect: 'error', signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error('DesignBookmark source could not be obtained.');
      await buildDesignBookmarkPreview(await response.text());
    }
  }
  else throw new Error('Usage: node scripts/build-upstream-component-previews.mjs kokonut <checkout> [Radix tarball directory] | smoothui <checkout> [tokens JSON] | libraries [tarball directory] [upstream checkout] | paper | designbookmark [source file]');
}
