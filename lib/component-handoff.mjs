import { getComponentUsage } from '../public/component-usage.mjs';
import { resolveWorkspaceLocale } from '../public/i18n.mjs';
import { localizedRecord } from '../public/catalog-i18n.mjs';
import { getVerifiedComponentRoutes } from './component-handoff-sources.mjs';
import { getMoreOfficialComponentRoutes } from './component-handoff-more-official.mjs';
import { getLeiBoxComponentRoutes } from './leibox-component-handoff.mjs';
import { getMotionArtstyleHandoff } from './motion-artstyle-handoff.mjs';
import { leiboxPorts } from '../public/leibox-source-packages.mjs';
import { isApprovedSourceLandingPage, reviewedPublicFiles } from './public-catalog.mjs';

const copy = {
  'zh-CN': {
    useEntry: entry => `保留各文件的相对位置，在项目中打开 ${entry}，核对所用依赖和资源。`,
    useDemo: '在浏览器中打开 preview.html。这是可运行的授权演示源码，接入时可复用其中的 HTML、样式与交互。',
    useReact: entry => `将 ${entry} 和随附文件加入 React 项目，保留它们的导入关系、样式与依赖。`,
    useHostGuide: '按 ILIA-USAGE.md 的示例接入宿主，并验证键盘操作。',
    checkComponent: '构建并打开使用该组件的页面，对照预览核对显示和交互。',
    integrate: name => `按交接步骤在当前项目接入 ${name}，并完成验收检查。`,
    generate: name => `只用随附的 Ilia 英文提示词生成 ${name}，保留许可说明。`,
    promptStep: '将 ilia-prompt 的完整正文交给编程助手。无需访问来源页面。',
    promptCheck: '核对预览、交互、窄屏和键盘操作。保留提示词内的署名和许可。',
    reuse: name => `使用 ${name} 的授权原文件，保留附带的许可和出处。`,
    reference: name => `查看 ${name} 的参考资料，核对来源和可见效果。`,
    unverified: '现有证据不足以确认符合当前请求的路径。',
    incompatible: '已核实的路径与指定的目标条件不兼容。',
    restricted: '现有许可与访问范围未确认可按要求复用原件。',
    unavailable: '交接所需的已登记文件或入口目前无法取得。',
    unsupported_action: '这条组件尚无经过核实的生成配方。',
    openReference: '打开交接中的详情或来源，查看现有示例和许可说明。',
    readReference: '阅读所附说明，结合当前任务确定可参考的部分。',
    checkReference: '核对来源、示例和实际可观察的行为。',
    useFiles: '通过 Ilia MCP 读取交接列出的文件，保留 LICENSE 和 ORIGIN.json。',
    useWorkbenchFiles: '从链接的 Ilia JSON 源码包取得列出的文件，保留 LICENSE 和 ORIGIN.json。',
    useHtml: '在浏览器打开 index.html 对照实际效果，按页面结构移植需要的 HTML、CSS 和 JavaScript。按需对照 snippet.txt 与 pattern.json。',
    useCanvas: '加载附件列出的官方共享脚本，再加载组件文本中的 JavaScript。逐帧清理 Canvas，调用文件声明的 CELLS 索引，保留原始时间参数。代码绘制 Canvas 演示，需要真实拖动或点击时，在目标项目接入事件。',
    checkHtml: '在目标页面触发动效，检查其实际结果、时间与缓动和已授权演示一致。',
    checkCanvas: '在支持 Canvas 2D 的浏览器播放完整周期，核对关键帧和原始时间参数。',
    checkReuse: '核对所用文件、许可和署名与登记的原件一致。',
    browser: '可运行 HTML、CSS 和 JavaScript 的浏览器页面。',
    canvas: '支持 Canvas 2D 的浏览器。',
    checkTarget: '把交接列出的依赖和配置与当前项目核对。',
    splitEvidence: '使用 React 19.1.0 和 Chromium 在桌面和窄屏测试了 JS/CSS 变体。滚动后逐字入场并执行完成回调。开启减少动态效果时，视口外的标题立即完成。',
    splitChecks: ['将标题滚动到视口中，确认字母逐步入场并执行完成回调。', '开启减少动态效果后，检查初始位于视口外的标题立即完成。'],
    splitFallback: '若原始下载地址不可访问，从附带的同一提交 GitHub Contents API 入口读取并解码 content，取得原注册表 JSON。',
  },
  en: {
    useEntry: entry => `Keep the relative file paths, open ${entry} in your project and resolve its dependencies and assets.`,
    useDemo: 'Open preview.html in a browser. It contains the runnable, licensed demo source. Reuse its markup, styles and interactions in your project.',
    useReact: entry => `Add ${entry} and its companion files to your React project. Preserve their imports, styles and dependencies.`,
    useHostGuide: 'Follow the host example in ILIA-USAGE.md and verify its keyboard behavior.',
    checkComponent: 'Build and open the page using the component. Compare its appearance and interactions with the preview.',
    integrate: name => `Integrate ${name} into the current project using these steps and run the checks.`,
    generate: name => `Generate ${name} using the supplied Ilia Prompt and retain its notices.`,
    promptStep: 'Give your coding assistant the complete ilia-prompt text. No source page is required.',
    promptCheck: 'Check the preview, interactions, narrow screens and keyboard input. Keep all credits and license notices.',
    reuse: name => `Use the authorized original files for ${name} and retain their license and attribution.`,
    reference: name => `Open the reference for ${name} and verify the source and observable behavior.`,
    unverified: 'The available evidence does not establish a path for this request.',
    incompatible: 'The verified path conflicts with a specified target requirement.',
    restricted: 'The current license and access scope do not establish permission to reuse the original as requested.',
    unavailable: 'A registered file or entry point required for this handoff is unavailable.',
    unsupported_action: 'This component has no verified generation recipe.',
    openReference: 'Open the supplied detail or source page to review the example and licensing terms.',
    readReference: 'Read the supplied notes and identify the details relevant to the current task.',
    checkReference: 'Check the source, example, and observable behavior.',
    useFiles: 'Read the listed files through Ilia MCP and retain LICENSE and ORIGIN.json.',
    useWorkbenchFiles: 'Get the listed files from the linked Ilia JSON bundle and retain LICENSE and ORIGIN.json.',
    useHtml: 'Open index.html in a browser to review the implementation, then adapt the required HTML, CSS, and JavaScript. Consult snippet.txt and pattern.json as needed.',
    useCanvas: 'Load the linked official helper, then load the component text as JavaScript. Clear the canvas each frame and call the CELLS index declared in the file. Preserve the source timings. The code draws a Canvas demo. Wire any live dragging or clicking to the project’s events.',
    checkHtml: 'Trigger the animation and compare its behavior, timing, and easing with the authorized demo.',
    checkCanvas: 'Play a full cycle in a browser with Canvas 2D and check the key frames and source timings.',
    checkReuse: 'Check that the files, license, and attribution match the registered originals.',
    browser: 'A browser page that can run HTML, CSS, and JavaScript.',
    canvas: 'A browser with Canvas 2D support.',
    checkTarget: 'Check the listed dependencies and configuration against the current project.',
    splitEvidence: 'The JS/CSS variant ran with React 19.1.0 in Chromium at desktop and narrow widths. Scrolling triggered staggered text and its completion callback. Reduced-motion mode completed the offscreen heading immediately.',
    splitChecks: ['Scroll the heading into view and check the staggered letters and completion callback.', 'Enable reduced motion and check that the initially offscreen heading completes immediately.'],
    splitFallback: 'If the raw URL is unavailable, read and decode content from the linked GitHub Contents API for the same commit to recover the registry JSON.',
  },
  it: {
    useEntry: entry => `Mantieni i percorsi relativi dei file, apri ${entry} nel progetto e verifica le dipendenze e le risorse.`,
    useDemo: 'Apri preview.html nel browser. Contiene il codice sorgente della demo eseguibile concessa in licenza. Riusa il markup, gli stili e le interazioni nel progetto.',
    useReact: entry => `Aggiungi ${entry} e i file associati al progetto React, mantenendo importazioni, stili e dipendenze.`,
    useHostGuide: 'Segui l’esempio di integrazione in ILIA-USAGE.md e verifica il funzionamento da tastiera.',
    checkComponent: 'Compila e apri la pagina che usa il componente. Confronta aspetto e interazioni con l’anteprima.',
    integrate: name => `Integra ${name} nel progetto corrente seguendo questi passaggi ed esegui le verifiche.`,
    generate: name => `Genera ${name} con il prompt Ilia in inglese, conservando gli avvisi.`,
    promptStep: 'Fornisci il testo completo di ilia-prompt al tuo assistente. Non serve aprire la fonte.',
    promptCheck: 'Controlla anteprima, interazioni, schermi piccoli e tastiera. Mantieni crediti e licenze.',
    reuse: name => `Usa i file originali autorizzati di ${name} e conserva licenza e attribuzione.`,
    reference: name => `Apri il riferimento per ${name} e controlla la fonte e il comportamento osservabile.`,
    unverified: 'Le informazioni disponibili non confermano un percorso adatto a questa richiesta.',
    incompatible: 'Il percorso verificato è incompatibile con un requisito indicato per il progetto.',
    restricted: 'La licenza e le condizioni di accesso attuali non confermano il permesso di riutilizzare l’originale come richiesto.',
    unavailable: 'Manca un file registrato o un punto di accesso necessario per queste istruzioni.',
    unsupported_action: 'Per questo componente non è disponibile una procedura di generazione verificata.',
    openReference: 'Apri la pagina di dettaglio o la fonte indicata per consultare l’esempio e la licenza.',
    readReference: 'Leggi le note fornite e individua i dettagli pertinenti per il progetto.',
    checkReference: 'Controlla la fonte, l’esempio e il comportamento osservabile.',
    useFiles: 'Leggi i file elencati tramite Ilia MCP e conserva LICENSE e ORIGIN.json.',
    useWorkbenchFiles: 'Ottieni i file elencati dal pacchetto JSON Ilia e conserva LICENSE e ORIGIN.json.',
    useHtml: 'Apri index.html nel browser per consultare l’implementazione, poi adatta l’HTML, il CSS e il JavaScript necessari. Consulta snippet.txt e pattern.json secondo necessità.',
    useCanvas: 'Carica lo script ufficiale condiviso, poi carica il testo del componente come JavaScript. Pulisci il canvas a ogni fotogramma e richiama l’indice di CELLS dichiarato nel file. Mantieni i tempi originali. Il codice disegna una demo Canvas. Collega eventuali trascinamenti o clic agli eventi del progetto.',
    checkHtml: 'Avvia l’animazione e confronta il comportamento, i tempi e la curva di accelerazione con la demo autorizzata.',
    checkCanvas: 'Riproduci un ciclo completo in un browser con supporto Canvas 2D e controlla i fotogrammi chiave e i tempi originali.',
    checkReuse: 'Controlla che i file, la licenza e l’attribuzione corrispondano agli originali registrati.',
    browser: 'Una pagina nel browser con supporto per HTML, CSS e JavaScript.',
    canvas: 'Un browser con supporto per Canvas 2D.',
    checkTarget: 'Controlla che le dipendenze e la configurazione elencate corrispondano al progetto.',
    splitEvidence: 'La variante JS/CSS è stata eseguita con React 19.1.0 e Chromium a larghezza desktop e ridotta. Lo scorrimento ha attivato la comparsa progressiva del testo e il callback di completamento. Con movimento ridotto, il titolo fuori dall’area visibile è stato completato subito.',
    splitChecks: ['Scorri fino al titolo e controlla la comparsa progressiva delle lettere e il callback di completamento.', 'Attiva il movimento ridotto e controlla che il titolo inizialmente fuori dall’area visibile venga completato subito.'],
    splitFallback: 'Se l’indirizzo raw non è accessibile, leggi e decodifica content dall’API Contents di GitHub indicata per lo stesso commit per ottenere il JSON del registro.',
  },
};

const compatibility = {
  'builtin-stack-panel': { framework: 'react', language: 'typescript', styling: 'tailwindcss', tested: [19] },
  '4cbfeca4-e4db-402e-8b1f-a1aa0aa96012': { framework: 'react', language: 'typescript', styling: 'css', tested: [19] },
  'reactbits-split-text': { framework: 'react', language: 'typescript', styling: 'css', tested: [19] },
  'transitions-card-resize': { framework: 'vanilla', styling: 'css' },
  'leibox-upload-tile': { framework: 'react' },
  'leibox-distortion-waves': { framework: 'react', minimum: 18 },
  'leibox-ascii-object': { framework: 'react', language: 'typescript' },
  'designbookmark-siri-orb': { framework: 'react', language: 'typescript', styling: 'tailwindcss' },
  'paper-shaders': { framework: 'react', versions: [18, 19] },
};

const evidence = {
  'builtin-stack-panel': [
    '临时 React 19 和 Tailwind CSS 4 项目实测了子页、返回和焦点恢复。',
    'A React 19 and Tailwind CSS 4 test project verified child navigation, return, and focus restoration.',
    'Un progetto di prova React 19 e Tailwind CSS 4 ha verificato la navigazione nelle sottopagine, il ritorno e il ripristino del focus.',
  ],
  '4cbfeca4-e4db-402e-8b1f-a1aa0aa96012': [
    '临时 React 19 项目实测拖动分隔柄改变两张图的显示比例。',
    'A React 19 test project verified that dragging the divider changed the visible image proportions.',
    'Un progetto di prova React 19 ha verificato che il trascinamento del divisore cambia le proporzioni visibili delle immagini.',
  ],
  'reactbits-split-text': [
    'React 19 临时项目实测滚动入场和完成回调。',
    'A React 19 test project verified the scroll-triggered entrance and completion callback.',
    'Un progetto di prova React 19 ha verificato l’entrata allo scorrimento e il callback di completamento.',
  ],
  'transitions-card-resize': [
    '临时页面实测按钮触发宽度从 120px 过渡到约 240px。',
    'A test page verified the button-triggered width change from 120px to about 240px.',
    'Una pagina di prova ha verificato che il pulsante fa passare la larghezza da 120px a circa 240px.',
  ],
  'leibox-upload-tile': [
    '临时项目验证了模拟上传进度、移除按钮与删除行为。',
    'A test project verified simulated upload progress, the remove button, and removal.',
    'Un progetto di prova ha verificato l’avanzamento di un caricamento simulato, il pulsante di rimozione e la rimozione.',
  ],
  'leibox-distortion-waves': [
    '临时项目验证确认按钮切换页面及动效期间生成 Canvas。',
    'A test project verified that Confirm changed the view and the effect rendered a canvas.',
    'Un progetto di prova ha verificato il cambio di vista tramite Conferma e la comparsa di un canvas durante l’effetto.',
  ],
  'leibox-ascii-object': [
    '使用自制 SVG 在 Chromium 软件 WebGL 下渲染了字符图案。',
    'A custom SVG rendered as a character graphic in Chromium with software WebGL.',
    'Un SVG creato per la prova è stato visualizzato come grafica di caratteri in Chromium con WebGL software.',
  ],
  'designbookmark-siri-orb': [
    '临时项目实测 idle 切到 listening 时缩放发生变化。',
    'A test project verified that the scale changed when switching from idle to listening.',
    'Un progetto di prova ha verificato il cambio di scala passando da idle a listening.',
  ],
  'paper-shaders': [
    '临时项目渲染了 MeshGradient WebGL Canvas，实测连续帧画面变化。',
    'A test project rendered the MeshGradient WebGL canvas and observed changes across frames.',
    'Un progetto di prova ha visualizzato il canvas WebGL MeshGradient e rilevato variazioni tra fotogrammi.',
  ],
  'motion-prompt-001': [
    '独立 Canvas 测试在 0.85 秒渲染出通知徽标。',
    'A standalone Canvas fixture rendered the notification badge at 0.85 seconds.',
    'Una prova Canvas autonoma ha mostrato il badge di notifica dopo 0,85 secondi.',
  ],
  'ilia-motion-pop': [
    '独立页面验证了新按钮执行 450ms 弹簧入场。',
    'A standalone page verified the 450 ms spring entrance on a new button.',
    'Una pagina autonoma ha verificato l’entrata a molla di 450 ms su un nuovo pulsante.',
  ],
  'motion-prompt-025': [
    'Chrome 158 使用官方 camera helper 绘制 539 × 208 Canvas，0.7 秒和 2.9 秒的相机帧确实不同。',
    'Chrome 158 rendered a 539 × 208 canvas using the official camera helper. Frames at 0.7 s and 2.9 s differed.',
    'Chrome 158 ha disegnato un canvas di 539 × 208 con il supporto ufficiale. I fotogrammi a 0,7 e a 2,9 secondi erano diversi.',
  ],
  'ilia-motion-count': [
    'Chrome 158 实测数字递增且可重播。当前演示收尾显示 12,468，配置的目标值是 12,480。',
    'Chrome 158 verified counting and replay. The current demo ends at 12,468 with a configured target of 12,480.',
    'Chrome 158 ha verificato il conteggio e la ripetizione. La demo termina a 12.468 con un obiettivo impostato a 12.480.',
  ],
  'transitions-success-check': [
    'Chrome 158 触发了五段 500 毫秒动画。减少动态效果时动画为零，原样式下图标在触发前已可见。',
    'Chrome 158 triggered five 500 ms animations. Reduced motion ran zero animations and the original CSS showed the icon before the trigger.',
    'Chrome 158 ha eseguito cinque animazioni da 500 ms. Con movimento ridotto il CSS originale mostra l’icona prima dell’azione e senza animazioni.',
  ],
  'reactbits-sound-pebble': [
    'React 19.3.1 和 Chrome 158 实测 JS 变体。点击按钮后 Web Audio 播放上下文运行，并获得约 0.326 秒的非静音缓冲区。',
    'The JS variant ran with React 19.3.1 and Chrome 158. A button click started Web Audio with a non-silent buffer of about 0.326 seconds.',
    'La variante JS è stata provata con React 19.3.1 e Chrome 158. Un clic ha avviato Web Audio con un buffer non silenzioso di circa 0,326 secondi.',
  ],
};

const knownTarget = ['framework', 'language', 'styling'];
const actions = new Set(['integrate', 'reuse', 'generate', 'reference']);
const motionPacks = ['motion', 'camera', 'ui', 'lp', 'photo', 'motion2', 'lp2', 'camera2', '', 'diagram'];
const filePattern = /^[A-Za-z0-9][A-Za-z0-9._-]{0,140}$/;
const motionOrigin = 'https://showheyohtaki.github.io/motion-prompt/';
const iliaOrigin = 'https://github.com/qiuyanxin/Ilia-Cache/blob/main/public/component-packages/';
const clean = value => typeof value === 'string' ? value.trim() : '';
const normalize = value => ({ js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript',
  tailwind: 'tailwindcss', 'tailwind-css': 'tailwindcss', 'plain-css': 'css', html: 'vanilla',
})[value] || value;

function safeUrl(value, scope) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return;
    if (scope === 'public' && (!url.hostname.includes('.') || /^[\d.[\]:]+$/.test(url.hostname) ||
        /\.(?:localhost|local|internal|test|invalid|example)\.?$/i.test(url.hostname))) return;
    return url.href;
  } catch {}
}

function compatibilityError(config, target = {}) {
  let uncertain = false;
  for (const key of knownTarget) {
    if (!target[key]) continue;
    if (!config?.[key]) { uncertain = true; continue; }
    if (normalize(target[key]) !== config[key]) return 'incompatible';
  }
  if (target.version) {
    const version = /^v?(\d+)(?:\.\d+){0,2}$/.exec(target.version);
    const major = version ? Number(version[1]) : null;
    const wasTested = config?.testedVersions?.includes(target.version.replace(/^v/, ''));
    if (major === null) uncertain = true;
    else if ((config?.versions && !config.versions.includes(major)) ||
      (config?.minimum && major < config.minimum)) return 'incompatible';
    else if (!config?.versions && !config?.minimum && !config?.tested?.includes(major) && !wasTested) uncertain = true;
  }
  return uncertain ? 'unverified' : null;
}

function targetRequirements(config, prerequisites) {
  const target = Object.fromEntries(knownTarget.filter(key => config?.[key]).map(key => [key, config[key]]));
  if (config?.versions?.length === 1) target.version = String(config.versions[0]);
  return { prerequisites, ...(Object.keys(target).length && { target }) };
}

function approvedSource(record) {
  return record.sourcePageUrl || record.primarySourceUrl || record.url || '';
}

function verifiedBundle(record, id, files) {
  if (record.sourcePolicy !== 'bundled-source') return null;
  const author = record.sourceAuthor || record.primarySourceAuthor;
  const sourceName = record.sourceName || record.sourceShort;
  const source = approvedSource(record);
  const number = /^motion-prompt-(\d{3})$/.exec(id)?.[1];
  if (number && Number(number) >= 1 && Number(number) <= 240 && sourceName === 'Motion Prompt' &&
      record.license === 'MIT' && (!source || source === motionOrigin + '#' + number)) {
    const entry = id + '.txt';
    return {
      entry, source: motionOrigin + '#' + number, mediaType: 'text/plain',
      files: [entry, 'LICENSE', 'ORIGIN.json', ...(files.has('PROMPT.md') ? ['PROMPT.md'] : [])],
      pack: motionPacks[Math.floor((Number(number) - 1) / 24)],
      framework: 'vanilla', language: 'javascript',
    };
  }
  if (/^ilia-motion-(?:pop|split|mask|magnetic|parallax|count|blur|draw|squash|marquee|flip|shine|knockout|folder|bubbles|inlineimg|expandgrid|splitview|dualspeed|stickydate)$/.test(id) &&
      author === 'Ilia' && record.license === 'Ilia 原创授权' && (!source || source === iliaOrigin + id + '.json')) {
    return {
      entry: 'index.html', source: iliaOrigin + id + '.json', mediaType: 'text/html',
      files: ['index.html', 'snippet.txt', 'pattern.json', 'LICENSE', 'ORIGIN.json'],
      framework: 'vanilla', styling: 'css', html: true,
    };
  }
  const published = reviewedPublicFiles(record);
  const browserScript = { 'interaction-mahozad-theme': 'theme-switch.js',
    'interaction-research-zachleat-color': 'solar-eclipse-toggle.js' }[id];
  if (browserScript && published.includes(browserScript)) return {
    registered: true, entry: browserScript, files: published, source: record.upstreamUsage?.sourceUrl || source,
    framework: 'vanilla', language: 'javascript', styling: 'css', mediaType: 'text/javascript', usage: record.upstreamUsage,
  };
  const port = leiboxPorts.get(id);
  if (port && published.includes(port.entry)) return { registered: true, entry: port.entry, files: published,
    source: port.source,
    framework: 'vanilla', language: 'typescript', mediaType: 'text/typescript',
    usage: { install: 'https://leibox.pantoria.cn/ai/packages/' + port.slug + '/vanilla.json',
      usage: 'import { mount } from "./' + port.component + '";\nconst demo = mount(container);\n// Clean up when unmounting: demo.destroy();' } };
  const entry = published.find(name => /\.(?:html|tsx|jsx)$/i.test(name));
  if (!entry) return null;
  const html = entry.endsWith('.html');
  return { registered: true, entry, files: published, source: record.upstreamUsage?.sourceUrl || source,
    html, mediaType: html ? 'text/html' : entry.endsWith('.tsx') ? 'text/tsx' : 'text/jsx',
    framework: html ? 'vanilla' : 'react', ...(html ? { styling: 'css' } : { language: entry.endsWith('.tsx') ? 'typescript' : 'javascript' }),
    ...compatibility[id], usage: record.upstreamUsage };
}

function knownGuide(record, id, locale) {
  const guide = getComponentUsage(id, locale);
  if (!guide) return;
  const source = approvedSource(record);
  if (source === guide.sourceUrl) return guide;
}

function verifiedRoutes(record, id, locale, strings) {
  return [
    ...getVerifiedComponentRoutes(record, locale),
    ...getMoreOfficialComponentRoutes(record, locale),
    ...getLeiBoxComponentRoutes(record, locale),
  ].map(route => {
    const langIndex = ['zh-CN', 'en', 'it'].indexOf(locale);
    if (id === 'transitions-success-check') return { ...route, runtimeEvidence: evidence[id][langIndex] };
    if (id === 'reactbits-sound-pebble' && route.variant === 'JS') return {
      ...route, compatible: { ...route.compatible, testedVersions: ['19.3.1'] }, runtimeEvidence: evidence[id][langIndex],
    };
    if (id !== 'reactbits-split-text' || route.variant !== 'JS-CSS') return route;
    return {
      ...route,
      compatible: { ...route.compatible, testedVersions: ['19.1.0'] },
      registryFallbackUrl: 'https://api.github.com/repos/DavidHDev/react-bits/contents/public/r/SplitText-JS-CSS.json?ref=' + route.version,
      runtimeEvidence: strings.splitEvidence,
      steps: [...route.steps, strings.splitFallback],
      verify: [...route.verify, ...strings.splitChecks],
    };
  });
}

function guideRoute(guide, license, scope, strings) {
  const packageSpec = ['npm', 'cli'].includes(guide.method) && /^(@?[^@\s]+)@([^@\s]+)$/.exec(guide.version || '');
  const method = packageSpec ? 'package' : guide.method === 'registry' ? 'registry' : 'link';
  const url = safeUrl(guide.artifactUrl || (guide.method === 'official-guide' && guide.documentationUrl) || guide.sourceUrl, scope);
  if (!url || (guide.method === 'registry' && !guide.artifactUrl)) return;
  const licenseUrl = safeUrl(guide.licenseUrl, scope);
  const artifacts = [{
    id: 'upstream', role: guide.method === 'official-guide' ? 'guide' : 'source', url,
    ...((method === 'registry' || guide.method === 'site-package') && { mediaType: 'application/json' }),
    ...(guide.method === 'copy-code' && { mediaType: 'text/plain' }),
    ...(license && { license }), ...(licenseUrl && { licenseUrl }),
  }];
  const docs = safeUrl(guide.documentationUrl, scope);
  if (docs && docs !== url) artifacts.push({ id: 'official-guide', role: 'guide', url: docs });
  const alternate = safeUrl(guide.registryFallbackUrl, scope);
  if (alternate) artifacts.push({ id: 'pinned-registry-fallback', role: 'guide', url: alternate });
  if (guide.example) artifacts.push({ id: 'example', role: 'guide', text: guide.example, mediaType: 'text/plain' });
  for (const extra of guide.additionalArtifacts || []) {
    const extraUrl = safeUrl(extra.url, scope);
    if (extraUrl) artifacts.push({ ...extra, url: extraUrl });
  }
  return {
    acquisition: {
      method, artifactId: 'upstream', steps: [strings.checkTarget, ...(guide.command ? [guide.command] : []), ...guide.steps],
      ...(packageSpec && { packageName: packageSpec[1], packageVersion: packageSpec[2] }),
    },
    artifacts,
  };
}

function bundleRoute(bundle, guide, license, action, strings, localPackage) {
  const { entry, mediaType, files, html, pack } = bundle;
  const integrate = action === 'integrate';
  const example = integrate && !bundle.registered ? guide : undefined;
  const mainFile = example && html ? 'snippet.txt' : entry;
  const installedFiles = files.map((fileName, index) => ({
    id: fileName === mainFile ? 'component-file' : 'bundle-' + index,
    role: fileName === entry || /\.(?:html|[jt]sx?|css)$/.test(fileName) || fileName === 'snippet.txt' ? 'source' : 'guide',
    fileName, ...(fileName === entry && { mediaType }), license,
  }));
  const artifacts = [...installedFiles];
  if (integrate && bundle.artstyle) return {
    acquisition: { method: 'file', artifactId: 'component-file', steps: bundle.artstyle.steps },
    artifacts: [...artifacts, ...bundle.artstyle.artifacts],
    verification: bundle.artstyle.verification,
  };
  if (integrate && pack) artifacts.push({
    id: 'shared-canvas-helper', role: 'source', url: motionOrigin + 'api/v1/kit/' + pack + '.js',
    mediaType: 'text/javascript', license,
  });
  if (localPackage) artifacts.push({
    id: 'ilia-json-bundle', role: 'source', url: localPackage, mediaType: 'application/json', license,
  });
  const useFiles = localPackage ? strings.useWorkbenchFiles : strings.useFiles;
  if (bundle.registered) {
    const useEntry = entry === 'preview.html' ? strings.useDemo : bundle.framework === 'vanilla' ? strings.useEntry(entry) : strings.useReact(entry);
    const steps = [useFiles];
    if (integrate || entry === 'preview.html') steps.push(useEntry);
    if (integrate && bundle.usage?.usage) artifacts.push({ id: 'upstream-usage', role: 'guide', text: bundle.usage.usage });
    if (integrate && bundle.usage?.install) artifacts.push({ id: 'upstream-install', role: 'guide', text: bundle.usage.install });
    return { acquisition: { method: 'file', artifactId: 'component-file', steps }, artifacts,
      verification: { checks: [integrate ? strings.checkComponent : strings.checkReuse] } };
  }
  const steps = !integrate ? [useFiles] : html && example ? example.steps :
    [useFiles, html ? strings.useHtml : strings.useCanvas];
  return {
    acquisition: { method: 'file', artifactId: 'component-file', steps },
    artifacts,
    verification: { checks: !integrate ? [strings.checkReuse] : example?.verify ??
      [html ? strings.checkHtml : strings.checkCanvas] },
  };
}

function sourceFacts(record, summary, trustedSource, version, scope) {
  const collection = record.collectionSource;
  const recordedUrl = approvedSource(record);
  const classifiedUrl = scope === 'local' || isApprovedSourceLandingPage(record.id, recordedUrl)
    ? safeUrl(recordedUrl || summary.upstreamUrl, scope) : undefined;
  const primaryUrl = safeUrl(trustedSource, scope) || (record.sourcePageKind === 'primary' ? classifiedUrl : undefined);
  const collectionUrl = (scope === 'local' ? safeUrl(collection?.url, scope) : undefined) ||
    (record.sourcePageKind === 'collection' ? classifiedUrl : undefined);
  const author = clean(record.sourceAuthor || record.primarySourceAuthor || summary.sourceAuthor);
  const collectionName = clean(typeof collection === 'object' ? collection?.name : collection);
  return Object.fromEntries(Object.entries({ primaryUrl, collectionUrl, author, collectionName, version }).filter(([, value]) => value));
}

export function buildComponentHandoff({
  record, summary = {}, files = [], releaseId, action, locale, target, output, markdownUrl,
  scope = 'public', kind, reviewedUsage, reviewedPrompt,
}) {
  if (!actions.has(action)) throw new TypeError('Invalid component handoff action.');
  const id = clean(summary.id || record?.id);
  if (!record || !id || (record.id && record.id !== id)) throw new TypeError('Invalid component handoff record.');
  locale = resolveWorkspaceLocale(locale);
  const strings = copy[locale];
  const langIndex = ['zh-CN', 'en', 'it'].indexOf(locale);
  const detailUrl = safeUrl(summary.detailUrl || record.detailUrl ||
    (['website_url', 'local_url'].includes(summary.preview?.kind) ? summary.preview.url : undefined), scope);
  const shareUrl = safeUrl(markdownUrl, scope);
  const fileNames = new Set(files.filter(name => typeof name === 'string' && filePattern.test(name)));
  const bundle = verifiedBundle(record, id, fileNames);
  const localPackage = bundle && scope === 'local' && shareUrl
    ? new URL('/component-packages/' + encodeURIComponent(id) + '.json', shareUrl).href : undefined;
  if (bundle && action === 'integrate' && !bundle.registered && !bundle.html && !bundle.pack) {
    bundle.artstyle = getMotionArtstyleHandoff(id, locale, localPackage);
  }
  const guide = knownGuide(record, id, locale);
  const sourceRoutes = !bundle || bundle.registered ? verifiedRoutes(record, id, locale, strings) : [];
  const candidates = guide && guide.method !== 'ilia-files'
    ? [{ ...guide, compatible: compatibility[id], executed: true }, ...sourceRoutes] : sourceRoutes;
  const matching = action === 'integrate' && candidates.find(candidate => !compatibilityError(candidate.compatible, target));
  const sourceGuide = matching || guide || sourceRoutes[0];
  const source = sourceFacts(record, summary, sourceGuide?.sourceUrl || bundle?.source,
    sourceGuide?.version || bundle?.artstyle?.version, scope);
  const displayRecord = localizedRecord(record, locale);
  const name = clean(displayRecord.title || displayRecord.name || summary.title);
  const title = name || id;
  const audio = [record.category, record.componentCategory, summary.category].includes('音效') || Boolean(record.soundRecipe);
  if (kind === 'sound' && !audio) throw new TypeError('Invalid sound handoff record.');
  const resource = { id, kind: audio ? 'audio' : 'component', title, ...(detailUrl && { detailUrl }),
    ...(Object.keys(source).length && { source }) };
  const base = { schemaVersion: '1.0', ...(clean(releaseId) && { releaseId }), resource, action };
  const referenceUrl = detailUrl || source.primaryUrl || source.collectionUrl ||
    (scope === 'local' ? safeUrl(summary.upstreamUrl || approvedSource(record), scope) : undefined);
  const description = clean(displayRecord.description || summary.description) ||
    (name && [name, displayRecord.componentCategory || displayRecord.category].filter(Boolean).join(' · '));
  const referencePreview = scope === 'local' && ['image', 'video'].includes(summary.referencePreview?.kind)
    ? safeUrl(summary.referencePreview.url, scope) : undefined;
  // Both hosts explicitly pass material from their published catalog, never a user's edited record.
  const materialUrl = safeUrl(reviewedUsage?.sourceUrl, 'public');
  const canReference = Boolean(referenceUrl || description || referencePreview || materialUrl);
  const presentation = instruction => ({ locale, instruction, ...(shareUrl && { markdownUrl: shareUrl }) });
  const blocked = code => ({
    ...base, status: 'blocked',
    reason: { code, message: strings[code],
      ...(referenceUrl && { helpUrl: referenceUrl }),
      ...(action !== 'reference' && canReference && { fallbackAction: 'reference' }) },
    presentation: presentation(strings[code]),
  });
  const ready = (route, requirements, priorEvidence) => ({
    ...base, status: 'ready', ...(requirements && { requirements }), ...route,
    ...(action === 'integrate' && route.artifacts.some(item => item.fileName === 'ILIA-USAGE.md') && {
      acquisition: { ...route.acquisition, steps: [...route.acquisition.steps, strings.useHostGuide] },
    }),
    verification: { ...route.verification, ...(priorEvidence && { evidence: priorEvidence }) },
    presentation: presentation(strings[action](title)),
  });

  if (action === 'reference') {
    if (!canReference) return blocked('unavailable');
    const artifacts = [];
    if (referenceUrl) artifacts.push({ id: 'reference-link', role: 'guide', url: referenceUrl });
    if (referencePreview) {
      artifacts.push({ id: 'selected-preview', role: 'preview', url: referencePreview });
      const previewSource = safeUrl(summary.referencePreview.sourcePageUrl, scope);
      if (previewSource && previewSource !== referenceUrl && previewSource !== referencePreview) {
        artifacts.push({ id: 'preview-source', role: 'guide', url: previewSource });
      }
    }
    if (materialUrl && !artifacts.some(artifact => artifact.url === materialUrl)) {
      artifacts.push({ id: 'upstream-guide', role: 'guide', url: materialUrl });
    }
    if (description) artifacts.push({ id: 'catalog-description', role: 'guide', text: description, mediaType: 'text/plain' });
    const materialNotes = materialUrl && clean(reviewedUsage.usage);
    if (materialNotes && materialNotes !== description) {
      artifacts.push({ id: 'upstream-usage', role: 'guide', text: materialNotes, mediaType: 'text/plain' });
    }
    const linked = Boolean(referenceUrl || referencePreview || materialUrl);
    return ready({
      acquisition: {
        method: linked ? 'link' : 'inline', artifactId: artifacts[0].id,
        steps: [linked ? strings.openReference : strings.readReference],
      },
      artifacts, verification: { checks: [strings.checkReference] },
    });
  }
  if (action === 'generate') {
    // The caller must bind this text to the reviewed Ilia example. Catalog notes,
    // upstream instructions and private edits are never a generation recipe.
    const prompt = typeof reviewedPrompt === 'string' ? reviewedPrompt.trim() : '';
    if (audio || !prompt || /https?:\/\//i.test(prompt)) return blocked('unsupported_action');
    if (Object.keys(target || {}).length || Object.keys(output || {}).length) return blocked('unverified');
    return ready({
      acquisition: { method: 'recipe', artifactId: 'ilia-prompt', steps: [strings.promptStep] },
      artifacts: [{ id: 'ilia-prompt', role: 'recipe', text: prompt }],
      verification: { checks: [strings.promptCheck] },
    });
  }

  if (bundle && bundle.files.some(file => !fileNames.has(file))) return blocked('unavailable');
  // Keep a tested installation recipe for explicit target requirements and also deliver the licensed files.
  const useTargetGuide = bundle?.registered && matching &&
    (matching.method === 'npm' || Object.keys(target || {}).length > 0);
  if (bundle && !useTargetGuide) {
    const mismatch = compatibilityError(bundle, target);
    if (mismatch) return blocked(mismatch);
    if (action === 'reuse') {
      if (output?.mediaType && output.mediaType !== bundle.mediaType) return blocked('incompatible');
      if (Object.keys(output || {}).some(key => key !== 'mediaType')) return blocked('unverified');
      const requirements = output?.mediaType ? { output: { mediaType: bundle.mediaType } } : undefined;
      return ready(bundleRoute(bundle, guide, record.license, action, strings, localPackage), requirements);
    }
    if (!bundle.registered && !bundle.html && !bundle.pack && !bundle.artstyle) return blocked('unverified');
    if (Object.keys(output || {}).length) return blocked('unverified');
    const requirements = targetRequirements(bundle, bundle.artstyle?.prerequisites ?? guide?.prerequisites ??
      (bundle.registered ? [strings.checkTarget, ...(bundle.usage?.dependencies || [])] : [bundle.html ? strings.browser : strings.canvas]));
    return ready(bundleRoute(bundle, guide, record.license, action, strings, localPackage), requirements, evidence[id]?.[langIndex]);
  }

  if (action === 'reuse') {
    const copy = sourceRoutes.find(candidate => candidate.method === 'copy-code');
    if (!copy) return blocked('restricted');
    const mismatch = compatibilityError(copy.compatible, target);
    if (mismatch) return blocked(mismatch);
    if (output?.mediaType && output.mediaType !== 'text/plain') return blocked('incompatible');
    if (Object.keys(output || {}).some(key => key !== 'mediaType')) return blocked('unverified');
    const route = guideRoute(copy, copy.license, scope, strings);
    if (!route) return blocked('unavailable');
    const response = ready({ ...route, acquisition: { ...route.acquisition, steps: copy.steps.slice(0, 1) },
      verification: { checks: copy.reuseChecks } }, output?.mediaType ? { output } : undefined);
    return { ...response, presentation: presentation(copy.steps[0]) };
  }
  if (!matching) return blocked(candidates.length && candidates.every(candidate =>
    compatibilityError(candidate.compatible, target) === 'incompatible') ? 'incompatible' : 'unverified');
  if (Object.keys(output || {}).length) return blocked('unverified');
  const license = clean(matching.license || record.license);
  const route = guideRoute(matching, license !== 'unknown' ? license : undefined, scope, strings);
  if (!route) return blocked('unavailable');
  if (useTargetGuide) route.artifacts.push(...bundleRoute(bundle, guide, record.license, 'reuse', strings, localPackage).artifacts);
  return ready({ ...route, verification: { checks: matching.verify } },
    targetRequirements(matching.compatible, matching.prerequisites),
    matching.executed ? evidence[id]?.[langIndex] : matching.runtimeEvidence);
}
