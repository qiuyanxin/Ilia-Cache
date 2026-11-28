const librariesRepo = 'https://github.com/Jakubantalik/Libraries.dev';
const reactRegistry = 'https://reactbits.dev/r/';
const reactLicense = 'https://github.com/DavidHDev/react-bits/blob/a30a9da9b40a91c5672fc8cd77785719e8e5b1e6/LICENSE.md';
const dissolveSource = 'https://www.npmjs.com/package/dissolve-ui/v/0.0.6';
const accordionSource = 'https://bencho.dev/blocks/image-accordion';
const counterSource = 'https://transitions.dev/detail.html?t=spinning-counter';
const counterRevision = 'ec4d48f5aa49a068fc89cbc07d69fa378a9b67f1';
const counterGuide = 'https://github.com/Jakubantalik/transitions.dev/blob/' + counterRevision + '/skills/transitions-dev/';
const holoSource = 'https://github.com/qiuyanxin/Ilia-Cache/tree/main/public/motion/holo-pack';
const holoFiles = 'https://raw.githubusercontent.com/qiuyanxin/Ilia-Cache/main/public/motion/holo-pack/';
const holoInstructions = {
  'zh-CN': ['能运行原生 CSS 和 JavaScript 的网页，无需安装依赖。',
    '将 index.html、pack.css、pack.js 放在同一个目录，用本地 HTTP 服务打开 index.html。移植时保留按钮、卡包模板和脚本中的焦点逻辑。',
    '按 Enter 拆包，检查五张卡片、卡片按下状态和重播后的焦点。',
    'Chrome 在开启减少动态效果的情况下，已验证键盘拆包、五张卡片、选中状态和重播焦点。'],
  en: ['A browser with vanilla CSS and JavaScript. No dependencies need installation.',
    'Place index.html, pack.css, and pack.js together and open index.html over local HTTP. Keep the buttons, pack template, and focus logic when adapting it.',
    'Press Enter to open the pack and check all five cards, the pressed state, and focus after replay.',
    'Chrome in reduced-motion mode verified keyboard activation, five cards, selection, and focus after replay.'],
  it: ['Un browser con CSS e JavaScript nativi, senza dipendenze da installare.',
    'Salva index.html, pack.css e pack.js nella stessa cartella e apri index.html via HTTP locale. Mantieni pulsanti, template e logica del focus.',
    'Premi Invio per aprire il pacchetto e controlla le cinque schede, lo stato di selezione e il focus dopo il riavvio.',
    'Chrome con movimento ridotto ha verificato l’apertura da tastiera, le cinque schede, la selezione e il focus dopo il riavvio.'],
};

// Each package version below was downloaded from npm, checksum-checked and inspected.
const libraries = {
  'leibox-border-beam': ['border-beam', '1.4.1', 'beam', 'BorderBeam', true, [
    '让 active 跟随真实加载状态，确认外框动效随状态开启和停止。',
    'Drive active with the real loading state and confirm the border starts and stops with it.',
    'Collega active allo stato di caricamento reale e verifica che l’animazione del bordo si avvii e si arresti con lo stato.',
  ]],
  'leibox-thinking-orbs': ['thinking-orbs', '0.3.2', 'orbs', 'ThinkingOrb', false, [
    '切换 working 和 searching，确认粒子球按实际状态变换并有可访问的状态文本。',
    'Switch between working and searching, and verify that the orb follows the real state with accessible status text.',
    'Alterna working e searching e verifica che la sfera segua lo stato reale con un testo di stato accessibile.',
  ]],
  'leibox-voice-glow': ['voice-glow', '0.5.0', 'voice', 'VoiceBeam', true, [
    '通过用户点击启停麦克风，向 VoiceBeam 传入获准的媒体流，验证声音驱动辉光和停止后的状态。',
    'Start and stop the microphone from a user click and pass the permitted media stream to VoiceBeam. Check that sound drives the glow and stopping clears it.',
    'Avvia e arresta il microfono con un clic e passa il flusso autorizzato a VoiceBeam. Controlla che il suono attivi il bagliore e che l’arresto lo spenga.',
  ]],
  'leibox-bot-avatars': ['bot-avatars', '0.2.2', 'avatars', 'BotAvatar', false, [
    '用真实任务状态切换 default 和 working，确认头像有对应的动效和停留态。',
    'Switch default and working with the actual task state and check the resulting avatar animation and rest state.',
    'Alterna default e working secondo lo stato reale e controlla l’animazione e lo stato di riposo dell’avatar.',
  ]],
  'leibox-liquid-metal': ['metal-fx', '2.0.11', 'metal', 'MetalFx', true, [
    '在支持 WebGL 2 的浏览器验证金属效果，并验证目标按钮仍可点击及纯内容回退。',
    'Check the metal effect in a WebGL 2 browser, confirm the button remains clickable, and check the plain-content fallback.',
    'Verifica l’effetto in un browser con WebGL 2, controlla che il pulsante resti cliccabile e verifica la resa di riserva.',
  ]],
};

// Each unit has four live items listed in the official registry index. Some display pages changed URLs.
const reactBits = {
  'reactbits-crtwarp': ['CRTWarp', 'https://reactbits.dev/backgrounds/crtwarp', 'https://www.reactbits.dev/backgrounds/crt-warp', []],
  'reactbits-evil-eye': ['EvilEye', 'https://reactbits.dev/backgrounds/evil-eye', null, ['ogl@^1.0.11']],
  'reactbits-flying-button': ['FlyingButton', 'https://reactbits.dev/micro/flying-button', null, []],
};

const variants = [
  ['TS-CSS', 'typescript', 'css'],
  ['JS-CSS', 'javascript', 'css'],
  ['TS-TW', 'typescript', 'tailwindcss'],
  ['JS-TW', 'javascript', 'tailwindcss'],
];

const copy = {
  'zh-CN': {
    index: 0,
    react18: '浏览器端 React 18 或更新版本。',
    reactDom: '已安装兼容的 react-dom 18 或更新版本。',
    npm: '按上游示例导入具名导出并接入项目状态。',
    check: '构建目标项目并在浏览器运行组件。',
    registry: '通过已初始化的 shadcn 项目安装上游条目。按项目包管理器处理声明的依赖。',
    reactVariant: (variant, styling) => '支持 ' + variant + ' 的 React 项目。' + (styling === 'css' ? '保留组件同目录的 CSS。' : '配置 Tailwind CSS。'),
    deps: '需要的依赖',
    reactUse: '按官方示例导入组件并保留上游署名。打开浏览器核对交互和控制台。',
    dissolveSetup: '支持 TSX 的浏览器端 React 项目，已安装 react 和 react-dom。',
    dissolveSteps: ['导入生成的 ThinkingOrb，保留 CLI 写入的核心文件和辅助代码。若命令生成了 dissolve.css，将它添加到全局样式入口。', '让 state 跟随实际任务状态。'],
    dissolveVerify: '构建后在 idle、thinking 和 done 间切换，确认状态动画完整且结束后稳定。',
    benchoSetup: '准备支持 TSX 与 CSS 的浏览器端 React 项目，以及项目有权使用的图片。',
    benchoSteps: ['导入 Accordion，保留 Accordion.css 和安装器加入的 bencho-tokens.css。', '在 SHOTS 列表中用项目有权使用的图像替换占位图，并按用途补充替代文字。'],
    benchoVerify: '构建后悬停不同图片，确认指向的面板展开、相邻面板收缩，并检查键盘交互。',
    counterSetup: '可编辑 HTML、CSS 和原生 JavaScript 的网页。',
    counterSteps: ['从固定版本的官方指南取得该条目的 HTML、CSS 和 JavaScript。将原始 CSS 变量和减少动态效果的处理应用到目标页面。', '将计数器接到真实数字变化，避免把演示的默认值带入业务。'],
    counterVerify: '触发多位数变化，核对最终数字，并验证减少动态效果模式。',
  },
  en: {
    index: 1,
    react18: 'A browser-side React project on React 18 or later.',
    reactDom: 'A compatible react-dom version 18 or later is installed.',
    npm: 'Import the named export as shown upstream and connect it to the project state.',
    check: 'Build the project and run the component in a browser.',
    registry: 'Install the upstream item in an initialized shadcn project. Resolve its declared dependencies with the project package manager.',
    reactVariant: (variant, styling) => 'A React project supporting ' + variant + '. ' + (styling === 'css' ? 'Keep the component CSS beside it.' : 'Configure Tailwind CSS.'),
    deps: 'Required dependencies',
    reactUse: 'Import the component following its example and preserve upstream attribution. Check its behavior and the browser console.',
    dissolveSetup: 'A browser-side React project with TSX support, react, and react-dom.',
    dissolveSteps: ['Import the generated ThinkingOrb and keep the core and support files created by the CLI. If the command creates dissolve.css, load it from the global CSS entry.', 'Drive state from the actual task state.'],
    dissolveVerify: 'Build and switch among idle, thinking, and done. Check the complete transitions and final rest state.',
    benchoSetup: 'A browser-side React project with TSX and CSS support, plus images cleared for the project.',
    benchoSteps: ['Import Accordion and retain Accordion.css and the installed bencho-tokens.css.', 'Replace the SHOTS placeholders with images cleared for the project and add alternative text appropriate to the content.'],
    benchoVerify: 'Build and hover different images. Check that the pointed panel opens and its neighbors contract, and check keyboard interaction.',
    counterSetup: 'A web page with editable HTML, CSS, and vanilla JavaScript.',
    counterSteps: ['Get the individual HTML, CSS, and JavaScript from the pinned official guide. Preserve the CSS variables and reduced-motion handling in the target page.', 'Connect the counter to real numeric changes and replace the demo values with project values.'],
    counterVerify: 'Trigger a change across multiple digits. Check the final number and reduced-motion behavior.',
  },
  it: {
    index: 2,
    react18: 'Un progetto React lato browser con React 18 o successivo.',
    reactDom: 'Una versione compatibile di react-dom, 18 o successiva.',
    npm: 'Importa l’esportazione nominata come nell’esempio ufficiale e collegala allo stato del progetto.',
    check: 'Compila il progetto ed esegui il componente nel browser.',
    registry: 'Installa la voce ufficiale in un progetto shadcn inizializzato. Risolvi le dipendenze dichiarate con il gestore del progetto.',
    reactVariant: (variant, styling) => 'Un progetto React compatibile con ' + variant + '. ' + (styling === 'css' ? 'Mantieni il CSS accanto al componente.' : 'Configura Tailwind CSS.'),
    deps: 'Dipendenze richieste',
    reactUse: 'Importa il componente seguendo l’esempio e conserva l’attribuzione. Controlla il comportamento e la console del browser.',
    dissolveSetup: 'Un progetto React lato browser con supporto TSX, react e react-dom.',
    dissolveSteps: ['Importa ThinkingOrb e conserva i file di supporto creati dalla CLI. Se il comando genera dissolve.css, caricalo dal foglio di stile globale.', 'Collega state allo stato reale dell’attività.'],
    dissolveVerify: 'Compila e alterna idle, thinking e done. Controlla le transizioni e lo stato finale.',
    benchoSetup: 'Un progetto React lato browser con TSX e CSS e immagini utilizzabili nel progetto.',
    benchoSteps: ['Importa Accordion e conserva Accordion.css e bencho-tokens.css installato.', 'Sostituisci i segnaposto in SHOTS con immagini utilizzabili nel progetto e aggiungi testi alternativi adeguati.'],
    benchoVerify: 'Compila e passa il puntatore su immagini diverse. Verifica l’apertura del pannello, il restringimento degli altri e l’uso da tastiera.',
    counterSetup: 'Una pagina con HTML, CSS e JavaScript nativo modificabili.',
    counterSteps: ['Prendi HTML, CSS e JavaScript della singola voce dalla guida ufficiale fissata. Conserva le variabili CSS e la riduzione del movimento.', 'Collega il contatore a variazioni reali e sostituisci i valori dimostrativi con quelli del progetto.'],
    counterVerify: 'Attiva una variazione di più cifre e controlla il numero finale e la modalità a movimento ridotto.',
  },
};

function matches(record, sourceName, policy, urls) {
  const source = record.sourcePageUrl || record.primarySourceUrl || record.upstreamUrl;
  return record.sourcePageKind === 'primary' && record.sourcePolicy === policy &&
    (record.sourceName || record.sourceShort) === sourceName && (!source || urls.includes(source));
}

function libraryRoute(record, item, text) {
  const [name, release, page, component, needsDom, checks] = item;
  const sourceUrl = librariesRepo + '/tree/main/packages/' + name;
  if (!matches(record, 'Libraries.dev', 'source-link-only', [sourceUrl])) return [];
  const version = name + '@' + release;
  return [{
    title: 'Libraries.dev ' + component,
    method: 'npm',
    sourceUrl,
    documentationUrl: 'https://libraries.dev/' + page,
    artifactUrl: 'https://www.npmjs.com/package/' + name + '/v/' + release,
    command: 'npm install ' + version,
    version,
    license: 'MIT',
    licenseUrl: librariesRepo + '/blob/main/packages/' + name + '/LICENSE',
    compatible: { framework: 'react', minimum: 18 },
    prerequisites: needsDom ? [text.react18, text.reactDom] : [text.react18],
    steps: [text.npm, "import { " + component + " } from '" + name + "';"],
    verify: [text.check, checks[text.index]],
  }];
}

function reactBitsRoutes(record, item, text) {
  const [name, savedUrl, docs, dependencies] = item;
  if (!matches(record, 'React Bits', 'official-source-only', [savedUrl, docs]) ||
      (record.originalName && record.originalName !== name)) return [];
  return variants.map(([variant, language, styling]) => {
    const artifactUrl = reactRegistry + name + '-' + variant + '.json';
    return {
      title: 'React Bits ' + name,
      method: 'registry',
      sourceUrl: docs || artifactUrl,
      documentationUrl: docs || 'https://reactbits.dev/get-started/installation',
      artifactUrl,
      command: 'npx shadcn@latest add ' + artifactUrl,
      license: 'MIT + Commons Clause',
      licenseUrl: reactLicense,
      variant,
      compatible: { framework: 'react', language, styling },
      dependencies: [...dependencies],
      prerequisites: [
        text.reactVariant(variant, styling),
        ...(dependencies.length ? [text.deps + ' (' + dependencies.join(', ') + ').'] : []),
      ],
      steps: [text.registry, text.reactUse],
      verify: [text.check],
    };
  });
}

export function getMoreOfficialComponentRoutes(record, locale) {
  if (!record) return [];
  const text = Object.hasOwn(copy, locale) ? copy[locale] : copy['zh-CN'];
  if (record.id === 'ilia-holo-pack' && matches(record, '原创', 'source-link-only', [holoSource])) {
    const [setup, step, check, runtimeEvidence] = holoInstructions[locale] || holoInstructions['zh-CN'];
    return [{
      method: 'source-files', sourceUrl: holoSource, documentationUrl: holoSource, artifactUrl: holoFiles + 'index.html',
      additionalArtifacts: ['pack.css', 'pack.js'].map(file => ({ id: file, role: 'source', url: holoFiles + file })),
      compatible: { framework: 'vanilla', language: 'javascript', styling: 'css' },
      prerequisites: [setup], steps: [step], verify: [check], runtimeEvidence,
    }];
  }
  if (Object.hasOwn(libraries, record.id)) return libraryRoute(record, libraries[record.id], text);
  if (Object.hasOwn(reactBits, record.id)) return reactBitsRoutes(record, reactBits[record.id], text);

  if (record.id === 'leibox-thinking-orb' && matches(record, 'dissolve', 'source-link-only', [dissolveSource])) return [{
    title: 'dissolve ThinkingOrb',
    method: 'cli',
    sourceUrl: dissolveSource,
    documentationUrl: 'https://github.com/dissolve-ui/dissolve',
    command: 'npx --yes dissolve-ui@0.0.6 add thinking-orb --web --yes',
    version: 'dissolve-ui@0.0.6',
    license: 'MIT',
    licenseUrl: 'https://github.com/dissolve-ui/dissolve/blob/main/LICENSE',
    compatible: { framework: 'react', language: 'typescript' },
    prerequisites: [text.dissolveSetup],
    steps: [...text.dissolveSteps],
    verify: [text.dissolveVerify],
  }];
  if (record.id === 'leibox-image-accordion' && matches(record, 'Bencho', 'source-link-only', [accordionSource])) return [{
    title: 'Bencho Image Accordion',
    method: 'registry',
    sourceUrl: accordionSource,
    documentationUrl: accordionSource,
    artifactUrl: 'https://bencho.dev/r/image-accordion.json',
    command: 'npx shadcn@latest add https://bencho.dev/r/image-accordion.json',
    license: 'MIT',
    licenseUrl: 'https://github.com/cabralorenzo/bencho/blob/main/LICENSE',
    registryDependencies: ['https://bencho.dev/r/bencho-tokens.json'],
    compatible: { framework: 'react', language: 'typescript', styling: 'css' },
    prerequisites: [text.benchoSetup],
    steps: [text.registry, ...text.benchoSteps],
    verify: [text.benchoVerify],
  }];
  if (record.id === 'builtin-spinning-counter' && matches(record, 'Transitions.dev', 'official-source-only', [counterSource])) return [{
    title: 'Transitions.dev Spinning Counter',
    method: 'official-guide',
    sourceUrl: counterSource,
    documentationUrl: counterGuide + '26-spinning-counter.md',
    version: counterRevision,
    license: 'Transitions.dev License',
    licenseUrl: counterGuide + 'LICENSE.txt',
    compatible: { framework: 'vanilla', language: 'javascript', styling: 'css' },
    prerequisites: [text.counterSetup],
    steps: [...text.counterSteps],
    verify: [text.counterVerify],
  }];
  return [];
}
