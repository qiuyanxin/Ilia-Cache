const version = '683ecca0548a1754ada141d10dc3a009d4c59bef';
const repository = 'https://github.com/showheyohtaki/motion-prompt/';
const pinned = 'https://raw.githubusercontent.com/showheyohtaki/motion-prompt/' + version + '/';
const official = 'https://showheyohtaki.github.io/motion-prompt/';
const imageBase = official + 'packs/artstyle/img/';
const license = { license: 'MIT', licenseUrl: pinned + 'LICENSE' };

const copy = {
  'zh-CN': {
    prerequisites: ['支持 Canvas 2D 的浏览器，可加载官方站点的 WebP 图片。'],
    steps: (index, localPackage) => [
      (localPackage ? '在链接的 Ilia JSON 包中读取组件文本、LICENSE 和 ORIGIN.json。'
        : '通过 Ilia MCP 读取组件文本、LICENSE 和 ORIGIN.json。') + '下载附件里的 artstyle.js，保留作者署名与 MIT 许可。',
      '把 artstyle.js 的内容和组件文本中的 JavaScript 依次放在页面 <body> 末尾的同一个内联 <script> 里，再在后面追加 Canvas 播放示例。辅助脚本会从官方站点加载 27 张 WebP。直接用 <script src> 指向 API 的 kit 文件会将图片路径解析到错误的目录。',
      `等待 ready 完成后，用 CELLS[${index}] 在 539 × 208 的 Canvas 上绘制，以秒为单位每 4.7 秒循环。原演示使用作者提供的线稿与画风示例图。`,
    ],
    checks: [
      '开始播放后，检查 0.5–1.35 秒的斜向揭示、缓慢放大，以及 4.0–4.5 秒的淡回线稿。若仍只有空白，检查 27 张图片是否全部加载。',
    ],
    evidence: '在 Chrome 的独立页面验证了全部 24 条。27 张官方 WebP 加载成功，24 条都在 Canvas 上从原线稿切换到各自的示例图并回到线稿。',
  },
  en: {
    prerequisites: ['A browser with Canvas 2D support and access to the official WebP images.'],
    steps: (index, localPackage) => [
      (localPackage ? 'Read the component text, LICENSE and ORIGIN.json in the linked Ilia JSON bundle.'
        : 'Read the component text, LICENSE and ORIGIN.json through Ilia MCP.') + ' Download the linked artstyle.js and retain the author credit and MIT license.',
      'Put the contents of artstyle.js and the JavaScript from the component text in one inline <script> at the end of <body>, in that order, then append the Canvas example. The helper loads 27 WebP files from the official site. A <script src> pointing directly to the API kit resolves the images under the wrong directory.',
      `Wait for ready, then use CELLS[${index}] to draw on a 539 × 208 canvas with a 4.7-second cycle. The original demo uses the author's line drawing and style sample.`,
    ],
    checks: [
      'Play the scene and look for the diagonal reveal at 0.5–1.35 seconds, the slow zoom, and the fade back to the sketch at 4.0–4.5 seconds. If the canvas stays blank, check that all 27 images loaded.',
    ],
    evidence: 'All 24 scenes ran on a standalone page in Chrome. All 27 official WebP files loaded, and each canvas transitioned from the sketch to its own style sample and back.',
  },
  it: {
    prerequisites: ['Un browser con Canvas 2D e accesso alle immagini WebP ufficiali.'],
    steps: (index, localPackage) => [
      (localPackage ? 'Leggi il testo del componente, LICENSE e ORIGIN.json nel pacchetto JSON Ilia indicato.'
        : 'Leggi il testo del componente, LICENSE e ORIGIN.json con Ilia MCP.') + ' Scarica il file artstyle.js indicato e conserva il credito dell’autore e la licenza MIT.',
      'Inserisci il contenuto di artstyle.js e il JavaScript del componente nello stesso <script> inline alla fine di <body>, in quest’ordine, poi aggiungi l’esempio Canvas. Il codice condiviso carica 27 file WebP dal sito ufficiale. Con <script src> puntato direttamente al kit API, i percorsi delle immagini partono dalla cartella sbagliata.',
      `Attendi ready e usa CELLS[${index}] su un canvas da 539 × 208 con un ciclo di 4,7 secondi. La demo originale usa il bozzetto e l’esempio di stile dell’autore.`,
    ],
    checks: [
      'Avvia la demo e controlla la transizione diagonale tra 0,5 e 1,35 secondi, lo zoom lento e la dissolvenza verso il bozzetto tra 4,0 e 4,5 secondi. Se il canvas resta vuoto, controlla che siano state caricate tutte e 27 le immagini.',
    ],
    evidence: 'Tutte le 24 scene sono state eseguite su una pagina autonoma in Chrome. Sono stati caricati tutti i 27 file WebP ufficiali e ogni canvas è passato dal bozzetto al proprio esempio di stile, per poi tornare al bozzetto.',
  },
};

function canvasExample(index) {
  return `ready.then(() => {
  const canvas = document.createElement('canvas');
  canvas.width = CW;
  canvas.height = CH;
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const cell = CELLS[${index}];
  const start = performance.now();

  function draw(now) {
    const seconds = ((now - start) / 1000) % CYC;
    ctx.clearRect(0, 0, CW, CH);
    ctx.save();
    cell(ctx, CW, CH, seconds);
    ctx.restore();
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}).catch(console.error);`;
}

export function getMotionArtstyleHandoff(id, locale, localPackage) {
  const number = Number(/^motion-prompt-(\d{3})$/.exec(id)?.[1]);
  if (!(number >= 193 && number <= 216)) return;
  const index = number - 193;
  const style = String(index + 1).padStart(2, '0');
  const sketch = ['08', '23'].includes(style) ? 'base-' + style : 'base';
  const strings = copy[locale] || copy['zh-CN'];

  return {
    version,
    prerequisites: strings.prerequisites,
    steps: strings.steps(index, localPackage),
    verification: { checks: strings.checks, evidence: strings.evidence },
    artifacts: [
      ...(localPackage ? [{ id: 'ilia-json-bundle', role: 'source', url: localPackage, mediaType: 'application/json', ...license }] : []),
      { id: 'shared-canvas-helper', role: 'source', url: pinned + 'api/v1/kit/artstyle.js', mediaType: 'text/javascript', ...license },
      { id: 'original-pack', role: 'guide', url: repository + 'blob/' + version + '/packs/artstyle/pack.js#L5-L55' },
      { id: 'style-sample', role: 'material', url: imageBase + 'style-' + style + '.webp', mediaType: 'image/webp', ...license },
      { id: 'base-sketch', role: 'material', url: imageBase + sketch + '.webp', mediaType: 'image/webp', ...license },
      { id: 'canvas-example', role: 'guide', text: canvasExample(index), mediaType: 'text/javascript' },
    ],
  };
}
