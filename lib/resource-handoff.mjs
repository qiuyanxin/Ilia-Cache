import { publicUrl } from './public-catalog.mjs';

const text = value => typeof value === 'string' ? value.trim() : '';
const containers = new Set(['project', 'site_summary', 'pinterest_board', 'library_settings']);
const promptCategories = new Set(['图片提示词', '视频提示词']);
const attachmentTypes = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mp3: 'audio/mpeg', wav: 'audio/wav',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf',
};
const qijiFile = 'https://github.com/LingDong-/qiji-font/releases/download/0.0.4/qiji-combo.woff2';
const qijiLicense = 'https://github.com/LingDong-/qiji-font/blob/0.0.4/LICENSE';
const qijiSource = 'https://github.com/LingDong-/qiji-font';
const styleAuthor = 'Ilia collection editorial expansion';
const copy = {
  'zh-CN': {
    open: '打开所附入口，核对与当前任务相关的内容及来源。',
    read: '阅读所附资料，按来源上下文核对可参考的部分。',
    reference: '核对记录名称、来源与可查看内容是否对应。',
    privateFile: '启动使用同一资料目录的本机工作台，再用对应的阅读器打开附件。',
    font: '从官方发布获取字体，保留版权和许可后按项目方式安装。',
    fontCheck: '检查目标项目能加载字体，且所需字符和标点正常显示。',
    generate: '用附带的视觉规格与用户提供的主体撰写生成输入，并检查输出。',
    generateCheck: '核对主体、构图、风格与请求的输出规格。',
    input: '请提供要生成的主体或画面说明。',
    container: '这条记录用于组织资料，请选择其中的具体资源交接。',
    unsupported: '当前资源没有适用于所选动作的已登记交接方式。',
    unverified: '当前目录没有核实可查看的内容或来源。',
    restricted: '当前记录只提供参考，未确认原件的复用权限或获取路径。',
    incompatible: '已登记的资源与所请求的输出格式或属性不兼容。',
  },
  en: {
    open: 'Open the supplied link and check the material and source relevant to your task.',
    read: 'Read the supplied material in context and identify the details relevant to your task.',
    reference: 'Check that the resource title, source, and visible material match.',
    privateFile: 'Start the local app with the same library directory, then open the attachment in a suitable viewer.',
    font: 'Get the font from the official release, keep the copyright and license notices, and install it in the project.',
    fontCheck: 'Check that the project loads the font and renders the required characters and punctuation.',
    generate: 'Combine the supplied visual specification and the requested subject, then check the generated output.',
    generateCheck: 'Check the subject, composition, style, and requested output specifications.',
    input: 'Provide the subject or scene to generate.',
    container: 'This record organizes other items. Select a specific resource to hand off.',
    unsupported: 'The catalog does not provide a handoff for this resource and action.',
    unverified: 'The catalog does not verify a viewable item or source for this record.',
    restricted: 'The record is for reference. Permission or an acquisition path for the original is unverified.',
    incompatible: 'The registered resource does not match the requested output format or properties.',
  },
  it: {
    open: 'Apri il collegamento e verifica il materiale e la fonte pertinenti al tuo progetto.',
    read: 'Leggi il materiale nel suo contesto e individua i dettagli utili per il progetto.',
    reference: 'Verifica che il titolo, la fonte e il materiale consultabile corrispondano.',
    privateFile: 'Avvia l’app locale con la stessa cartella della raccolta e apri l’allegato con un visualizzatore adatto.',
    font: 'Ottieni il font dal rilascio ufficiale, conserva copyright e licenza e installalo nel progetto.',
    fontCheck: 'Verifica che il progetto carichi il font e visualizzi i caratteri e la punteggiatura richiesti.',
    generate: 'Combina le specifiche visive allegate con il soggetto richiesto e controlla il risultato.',
    generateCheck: 'Verifica il soggetto, la composizione, lo stile e le specifiche del risultato.',
    input: 'Indica il soggetto o la scena da generare.',
    container: 'Questo elemento organizza altre risorse. Scegli una risorsa specifica da consegnare.',
    unsupported: 'Il catalogo non offre una procedura per questa risorsa e questa azione.',
    unverified: 'Il catalogo non conferma un materiale consultabile o una fonte per questo elemento.',
    restricted: 'L’elemento è un riferimento. Il permesso o la procedura di accesso all’originale non sono confermati.',
    incompatible: 'La risorsa registrata non corrisponde al formato o agli attributi richiesti.',
  },
};

function knownAttachment(summary, scope) {
  if (scope !== 'local' || summary.kind !== 'asset' || summary.preview?.kind !== 'local_url') return;
  const match = /^[a-f0-9-]+\.([a-z0-9]+)$/.exec(summary.id);
  if (!match) return;
  try {
    const url = new URL(summary.preview.url);
    if (url.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(url.hostname) ||
        url.username || url.password || url.pathname !== '/api/assets/' + summary.id || url.search || url.hash) return;
    return { url: url.href, mediaType: attachmentTypes[match[1]] || 'application/octet-stream' };
  } catch {
    return;
  }
}

function protocolKind(kind, record, attachment) {
  if (['website', 'page', 'style', 'font'].includes(kind)) return kind;
  if (kind === 'asset') return attachment && attachment.mediaType !== 'application/octet-stream'
    ? attachment.mediaType.split('/')[0] : 'file';
  if (kind === 'capture') {
    if (promptCategories.has(record.category)) return 'prompt';
    if (record.category === '设计风格') return 'style';
    if (record.category === '网页参考') return 'page';
  }
  return 'note';
}

export function publicResourceLink(value) {
  const url = publicUrl(value);
  return url && url.hostname !== 'localhost.' &&
    !/^\/(?:api\/(?:assets|library)|data|references)(?:\/|$)/i.test(url.pathname) ? url.href : undefined;
}

function sourceInfo(kind, record, summary) {
  const source = {};
  const author = text(record.primarySourceAuthor || record.sourceAuthor || summary.sourceAuthor);
  const collectionName = text(record.collectionSource?.name || record.collectionSource);
  const collected = record.sourcePageKind === 'collection' || record.primarySourceKind === 'collection';
  const primary = record.sourcePageKind === 'primary' ? record.sourcePageUrl :
    record.sourceLinkAvailable !== false && record.primarySourceKind === 'original' ? record.primarySourceUrl :
    kind === 'font' ? record.sourceUrl : kind === 'website' ? record.url : undefined;
  const primaryUrl = publicResourceLink(primary);
  const collectionUrl = collected ? publicResourceLink(record.sourcePageUrl) : publicResourceLink(record.collectionSource?.url);
  if (author) source.author = author;
  if (collectionName) source.collectionName = collectionName;
  if (primaryUrl) source.primaryUrl = primaryUrl;
  if (collectionUrl) source.collectionUrl = collectionUrl;
  return source;
}

function referenceText(kind, record) {
  switch (kind) {
    case 'lesson': return text(record.explanation || record.prompt || record.text || record.description);
    case 'capture': return text(record.text);
    case 'resource': return text(record.text || record.description || record.note || record.prompt);
    case 'style': return text(record.description);
  }
}

export function buildResourceHandoff({ record, summary, action, kind, locale = 'zh-CN', input, output, scope, releaseId }) {
  const words = copy[locale];
  const attachment = knownAttachment(summary, scope);
  const resource = { id: summary.id, kind: protocolKind(kind, record, attachment), title: text(summary.title) || summary.id };
  const base = { schemaVersion: '1.0', resource, action, ...(releaseId ? { releaseId } : {}) };
  if (containers.has(kind)) return { ...base, status: 'blocked',
    reason: { code: 'unsupported_action', message: words.container } };

  const source = sourceInfo(kind, record, summary);
  const detailUrl = publicResourceLink(summary.detailUrl);
  if (detailUrl) resource.detailUrl = detailUrl;
  if (Object.keys(source).length) resource.source = source;

  const content = scope === 'local' ? referenceText(kind, record) : undefined;
  const entry = detailUrl || (kind === 'page' && publicResourceLink(record.url)) ||
    publicResourceLink(record.sourcePageUrl || record.sourceUrl || record.url) ||
    source.primaryUrl || source.collectionUrl || publicResourceLink(summary.upstreamUrl) ||
    (kind === 'capture' ? publicResourceLink(record.source) : undefined);
  const canReference = Boolean(attachment || entry || content);
  function blocked(code, message) {
    return { ...base, status: 'blocked', reason: { code, message,
      ...(action !== 'reference' && canReference ? { fallbackAction: 'reference' } : {}) } };
  }
  function ready(method, artifact, instruction, check, requirements) {
    return { ...base, status: 'ready',
      ...(requirements ? { requirements } : {}),
      acquisition: { method, artifactId: artifact.id, steps: [instruction] },
      artifacts: [artifact], verification: { checks: [check] }, presentation: { locale, instruction } };
  }

  if (action === 'reference') {
    if (attachment) return ready('link', { id: 'local-attachment', role: 'preview', ...attachment },
      words.privateFile, words.reference, { output: { mediaType: attachment.mediaType } });
    if (content && ['capture', 'lesson', 'style'].includes(kind)) {
      return ready('inline', { id: 'reference', role: 'guide', text: content }, words.read, words.reference);
    }
    if (entry) return ready('link', { id: 'reference', role: 'guide', url: entry }, words.open, words.reference);
    if (content) return ready('inline', { id: 'reference', role: 'guide', text: content }, words.read, words.reference);
    return blocked('unverified', words.unverified);
  }

  if (action === 'reuse' && kind === 'font' && summary.id === 'qiji-font' && source.primaryUrl === qijiSource &&
      summary.source !== 'local_library') {
    const mediaType = 'font/woff2';
    if (output && (Object.keys(output).some(key => key !== 'mediaType') || output.mediaType !== mediaType)) {
      return blocked('incompatible', words.incompatible);
    }
    return ready('file', { id: 'upstream-font', role: 'material', url: qijiFile, mediaType,
      license: 'SIL Open Font License 1.1', licenseUrl: qijiLicense }, words.font, words.fontCheck,
    { output: { mediaType } });
  }

  if (action === 'generate' && kind === 'style' && scope === 'local' && summary.source === 'public_seed' &&
      record.promptAuthor === styleAuthor) {
    const prompt = text(locale === 'zh-CN' ? record.prompt : record.promptEn);
    if (prompt) {
      if (output?.durationSeconds || (output?.mediaType && !output.mediaType.startsWith('image/'))) {
        return blocked('incompatible', words.incompatible);
      }
      if (!text(input)) return { ...base, status: 'needs_input',
        reason: { code: 'missing_input', message: words.input, fields: ['input'] } };
      return ready('recipe', { id: 'style-recipe', role: 'recipe', text: prompt }, words.generate, words.generateCheck,
        output ? { output } : undefined);
    }
  }
  if (action === 'reuse' && canReference) return blocked('restricted', words.restricted);
  return blocked('unsupported_action', words.unsupported);
}
