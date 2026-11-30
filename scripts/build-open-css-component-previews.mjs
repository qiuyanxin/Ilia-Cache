import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const names = ['spinkit', 'threeDots', 'nes', 'win98', 'win7', 'haas', 'arslan', 'themeToggles', 'themeSwitcher', 'themeCycle', 'pixelBit'];
const manifestFile = process.argv[2];
if (!manifestFile) throw new Error('请传入记录固定上游目录的 JSON，键名为 ' + names.join('、') + '。');
const upstream = JSON.parse(await readFile(manifestFile, 'utf8'));
for (const name of names) {
  if (typeof upstream[name] !== 'string' || !upstream[name]) throw new Error('缺少上游目录 ' + name + '。');
}
const { spinkit, threeDots, nes, win98, win7, haas, arslan, themeToggles, themeSwitcher, themeCycle, pixelBit } = upstream;

const seedFile = new URL('../public/seed.json', import.meta.url);
const seed = JSON.parse(await readFile(seedFile, 'utf8'));
const records = new Map(seed.map(record => [record.id, record]));
const destination = new URL('../public/component-public-previews/open-css/', import.meta.url);
const packages = new URL('../public/component-packages/', import.meta.url);
const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

async function verifiedFile(directory, file, hash) {
  const contents = await readFile(resolve(directory, file), 'utf8');
  if (createHash('sha256').update(contents).digest('hex') !== hash) {
    throw new Error(file + ' 与固定的上游文件不一致。');
  }
  return contents;
}

async function source(group) {
  const css = await Promise.all(group.styles.map(([file, hash]) => verifiedFile(group.directory, file, hash)));
  const license = await readFile(resolve(group.directory, 'LICENSE'), 'utf8');
  if (!license.includes(group.copyright) || !license.includes('Permission is hereby granted')) {
    throw new Error(group.artifact + ' 缺少上游 MIT 版权声明。');
  }
  return { css: css.join('\n'), license };
}

const spinSource = 'https://github.com/tobiasahlin/SpinKit/blob/742a71277c49b69053b5beb9fad80d720840a2ab/';
const dotsSource = 'https://github.com/nzbin/three-dots/blob/d6d6f51af17e015ecadf21f76ce4af081a44b3de/';
const nesSource = 'https://github.com/nostalgic-css/NES.css/blob/b1cc9944aae3274461c747d7ad1cab31df45e78c/';
const win98Source = 'https://github.com/jdan/98.css/blob/b1d7a907371bbe523d6f64e3af97f714fdbd6d6a/';
const win7Source = 'https://github.com/khang-nd/7.css/blob/76d29abe7e76598fc521e707933f9ffa1b320259/';
const haasSource = 'https://github.com/lukehaas/css-loaders/blob/c7fdf5ac73c71fec3142414adf8d592c7d2c6bf4/';
const arslanSource = 'https://github.com/arslanagayev/theme-toggle-animation/blob/309b2a717cdc252b19dbe63b3a8ba0762dd2cfb3/';
const switcherSource = 'https://github.com/georapbox/theme-switcher/blob/b7911b1b29d29cb3dec47ec2310823ccf577a266/';
const cycleSource = 'https://github.com/georapbox/theme-toggle-element/blob/3b3ac8d4c59e1c1c2d36c176a453654da23ae57d/';
const pixelBitSource = 'https://github.com/luisnavarrete12/pixel-bit/blob/49edde16c3e6e53b8c00ac5614a263970a6e153a/';
const loader = (className, children = '') => `<div role="status" aria-label="Loading"><div class="${className}" aria-hidden="true">${children}</div></div>`;
const groups = [
  {
    directory: spinkit,
    styles: [['spinkit.css', '815541240caae9f1fad3299a9f343e777acb24de1795e0a3ada4802699694183']],
    artifact: spinSource + 'spinkit.css',
    usage: spinSource + 'examples.html',
    licenseUrl: spinSource + 'LICENSE',
    copyright: 'Tobias Ahlin',
    entries: [
      ['interaction-spinkit-plane', loader('sk-plane')],
      ['interaction-spinkit-chase', loader('sk-chase', '<div class="sk-chase-dot"></div>'.repeat(6))],
      ['interaction-spinkit-grid', loader('sk-grid', '<div class="sk-grid-cube"></div>'.repeat(9))],
    ],
  },
  {
    directory: threeDots,
    styles: [['dist/three-dots.css', 'd0dcf6a5abf933f7fce9158f7122afb72e1f269a90a0cd4d4195c887c988bf7c']],
    artifact: dotsSource + 'dist/three-dots.css',
    usage: dotsSource + 'docs/index.html',
    licenseUrl: dotsSource + 'LICENSE',
    copyright: 'Zongbin',
    entries: [
      ['interaction-three-dots-elastic', loader('dot-elastic')],
      ['interaction-three-dots-flashing', loader('dot-flashing')],
    ],
  },
  {
    directory: nes,
    styles: [['css/nes.min.css', 'c0b52769a408118ac6ca92d8940e77dba8ab92e97809c43658484f81ea83b756']],
    artifact: 'https://registry.npmjs.org/nes.css/-/nes.css-2.3.0.tgz',
    usage: nesSource + 'docs/script.js',
    licenseUrl: nesSource + 'LICENSE',
    copyright: 'BcRikko',
    prepareStyles: nesButtonRules,
    entries: [['interaction-nes-primary', '<button type="button" class="nes-btn is-primary">Primary</button>']],
  },
  {
    directory: win98,
    styles: [['style.css', '22f66e3d607eb6406b2832ae096716d8c1124d2a8124723adb287402dfdf82fa']],
    artifact: win98Source + 'style.css',
    usage: win98Source + 'docs/index.html.ejs',
    licenseUrl: win98Source + 'LICENSE',
    copyright: 'Jordan Scales',
    prepareStyles: win98ButtonRules,
    entries: [['interaction-research-jdan-win98', '<button type="button" class="default">OK</button>']],
  },
  {
    directory: win7,
    styles: [
      ['gui/_variables.scss', '673c250057a9086bf4ee3f0b1fa29f9aa88974f531e7335f1ae387f7cb7a7ee4'],
      ['gui/_button.scss', '01a4f7f3ea4db3dc74d42e5dd44285022e2a115f61b0ca2dae834949283fc694'],
    ],
    artifact: win7Source + 'gui/_button.scss',
    usage: win7Source + 'docs/components/button.ejs',
    licenseUrl: win7Source + 'LICENSE',
    copyright: 'Khang Nguyen Duy',
    entries: [['interaction-research-khang-win7', '<button type="button">Click me</button>']],
  },
  {
    directory: haas,
    styles: [['css/load8.css', '743a5540b34dc7d84c10a499a74967b2f0cf037c716b96f9e77cff07c4afec49']],
    artifact: haasSource + 'css/load8.css',
    usage: haasSource + 'README.md',
    licenseUrl: haasSource + 'LICENSE',
    copyright: 'Luke Haas',
    entries: [['interaction-research-haas-spinners', '<main class="load8"><div class="loader" role="status">Loading...</div></main>']],
  },
  {
    directory: arslan,
    styles: [
      ['reel/theme.css', '03f79ac529ca0ba324920ade39a604dc086a152363732d2b5247cb4b0d621b1d'],
      ['style.css', 'e941ad9175bd2595d9c67e0ddf686f6e401c19f111c690289d016450983fa205'],
    ],
    artifact: arslanSource + 'script.js',
    usage: arslanSource + 'index.html',
    licenseUrl: arslanSource + 'LICENSE',
    copyright: 'Arslan Agayev',
    entries: [['interaction-research-arslan-theme-transition']],
    loadDemo: loadArslanDemo,
  },
  {
    directory: themeToggles,
    styles: [['css/eclipse.css', 'c419abc2c9b14b0a27a32a9354e0484a039f81494198c80d67b567799db44967']],
    artifact: 'https://registry.npmjs.org/theme-toggles/-/theme-toggles-4.10.1.tgz',
    usage: 'https://www.npmjs.com/package/theme-toggles/v/4.10.1',
    licenseUrl: 'https://www.npmjs.com/package/theme-toggles/v/4.10.1',
    copyright: 'Alfie Jones',
    entries: [['interaction-alfie-eclipse']],
    loadDemo: loadEclipseDemo,
  },
  {
    directory: themeSwitcher,
    styles: [],
    artifact: switcherSource + 'src/theme-switcher.js',
    usage: switcherSource + 'README.md',
    licenseUrl: switcherSource + 'LICENSE',
    copyright: 'George Raptis',
    entries: [['interaction-georapbox-theme-switcher']],
    async loadDemo() {
      const script = await verifiedFile(themeSwitcher, 'src/theme-switcher.js', '9b338f85cc62eec68c04253a78d39d9badb720e5ccc4e2741998386b32095587');
      return { demo: '<theme-switcher no-storage></theme-switcher>', script: script + '\nThemeSwitcher.define();' };
    },
  },
  {
    directory: themeCycle,
    styles: [],
    artifact: cycleSource + 'src/theme-toggle.js',
    usage: cycleSource + 'README.md',
    licenseUrl: cycleSource + 'LICENSE',
    copyright: 'George Raptis',
    entries: [['interaction-georapbox-theme-toggle']],
    async loadDemo() {
      const script = await verifiedFile(themeCycle, 'src/theme-toggle.js', 'ef2db72933633bd5b63a9f97f2668a15643fe8afcee3bd0f9b8be66ec0b1e4f9');
      return { demo: '<theme-toggle no-storage></theme-toggle>', script: script + '\nThemeToggle.defineCustomElement();' };
    },
  },
  {
    directory: pixelBit,
    styles: [['dist/pixel-bit.css', '2548539650c4c7b7fc4b49d41b47367f53012a139b17faba20e948f67abf6f68']],
    artifact: pixelBitSource + 'dist/pixel-bit.css',
    usage: pixelBitSource + 'index.html',
    licenseUrl: pixelBitSource + 'LICENSE',
    copyright: 'Luis Navarrete',
    entries: [['interaction-research-pixel-bit', `<main class="pb pixel-bit-examples">
      <button type="button">Continue</button>
      <button type="button" class="pb-accent">Save</button>
      <button type="button" class="pb-danger">Delete</button>
      <button type="button" class="pb-success">Confirm</button>
      <button type="button" disabled>Locked</button>
    </main>`]],
  },
];

function nesButtonRules(css) {
  const start = css.indexOf('}.nes-btn{') + 1;
  const end = css.indexOf('.nes-btn.is-success{');
  const border = css.match(/\.nes-balloon,\.nes-balloon\.is-dark,\.nes-btn,[^{]+\{(border-style:solid;border-width:4px)\}/)?.[1];
  if (start <= 0 || end <= start || !border) throw new Error('未能定位 NES.css 的官方主按钮样式。');
  return '.nes-btn{' + border + '}\n' + css.slice(start, end);
}

function win98ButtonRules(css) {
  const variables = css.slice(0, css.indexOf('@font-face'));
  const start = css.indexOf('\nbutton,\ninput[type="submit"]');
  const end = css.indexOf('\n.window {', start);
  if (!variables || start < 0 || end <= start) throw new Error('未能定位 98.css 的按钮样式。');
  return variables + css.slice(start, end);
}

async function loadArslanDemo() {
  const [html, js] = await Promise.all([
    verifiedFile(arslan, 'index.html', '78c18f3f4974b079fdd8633bbb2799595e7d9e5aa583b2b71abd4213d3564c26'),
    verifiedFile(arslan, 'script.js', 'e0809b2db9d7410fccc60db2e0d14d16519287246036fec51eb7546dc5cb03fc'),
  ]);
  const demo = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0];
  const end = js.indexOf('/* ---------- Reel mode ---------- */');
  if (!demo || end < 0) throw new Error('未能定位日夜开关演示。');
  const script = js.slice(js.indexOf('\n') + 1, end);
  return { demo, script: 'const isAutoplay = false;\n' + script };
}

async function loadEclipseDemo() {
  const svg = await verifiedFile(themeToggles, 'assets/svgs/eclipse.svg', '3efdbff55570a7eea36751d06cee07f2ebdadf874d967ca7023dc0de711bc051');
  return {
    demo: `<button class="theme-toggle" type="button" aria-label="Toggle theme" aria-pressed="false">${svg}</button>`,
    script: `const button = document.querySelector('.theme-toggle');
button.addEventListener('click', () => {
  const toggled = button.classList.toggle('theme-toggle--toggled');
  button.setAttribute('aria-pressed', String(toggled));
});`,
  };
}

await mkdir(destination, { recursive: true });
for (const group of groups) {
  const { css: original, license } = await source(group);
  const css = group.prepareStyles ? group.prepareStyles(original) : original;
  if (/<\/style|@import\b/i.test(css)) throw new Error('预览需使用自包含的 CSS。');
  for (const [id, staticDemo] of group.entries) {
    const record = records.get(id);
    if (!record?.sourcePageUrl) throw new Error('找不到组件来源 ' + id);
    const { demo, script } = group.loadDemo ? await group.loadDemo() : { demo: staticDemo };
    const sandboxScript = script ? "script-src 'unsafe-inline'; " : '';
    if (script && /<\/script|^\s*import[\s(]/im.test(script)) throw new Error(id + ' 的预览必须使用独立脚本。');
    const credit = escapeHtml([record.sourcePageUrl, group.artifact, group.usage, group.licenseUrl, license].join('\n\n'));
    const markup = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; ${sandboxScript}style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<title>${escapeHtml(record.originalName)}</title>
<style>
body { margin: 0; min-height: 100dvh; display: grid; place-items: center; background: #f3f4f6; color: #191a20; font: 16px system-ui; }
body:has(> .load8) { background: #245a5e; }
html[data-theme='dark'] body:has(> :is(theme-toggle, theme-switcher)) { background: #191a20; color: #f3f4f6; color-scheme: dark; }
.nes-btn { font: inherit; }
button.theme-toggle { color: inherit; font-size: 48px; }
main.pixel-bit-examples { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; padding: 24px; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-play-state: paused !important; } }
</style>
<style>${css}</style>
</head><body>${demo}${script ? `<script type="module">${script}</script>` : ''}<template id="third-party-licenses">${credit}</template></body></html>`;
    await writeFile(new URL(id + '.html', destination), markup);
    const origin = { author: record.primarySourceAuthor, sourcePageUrl: record.sourcePageUrl,
      artifactUrl: group.artifact, documentationUrl: group.usage, licenseUrl: group.licenseUrl,
      description: 'preview.html is the runnable Ilia example built from the credited upstream code.' };
    const files = [{ name: 'preview.html', content: markup }, { name: 'LICENSE', content: license },
      { name: 'ORIGIN.json', content: JSON.stringify(origin, null, 2) + '\n' }];
    await writeFile(new URL(id + '.json', packages), JSON.stringify({ id, files }, null, 2) + '\n');
    Object.assign(record, { sourcePolicy: 'bundled-source', filePackage: id, license: 'MIT',
      sourceFiles: files.map(({ name }) => ({ name })), upstreamUsage: { sourceUrl: group.artifact,
        files: ['preview.html'], usage: 'Open preview.html in a browser. Upstream usage: ' + group.usage,
        licenseText: license } });
  }
}

await writeFile(seedFile, JSON.stringify(seed, null, 2) + '\n');
console.log('已生成 ' + groups.reduce((count, group) => count + group.entries.length, 0) + ' 个 MIT 组件的预览和源码包。');
