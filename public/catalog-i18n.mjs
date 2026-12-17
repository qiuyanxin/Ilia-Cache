import { ambiguousTitles, editorialTranslations, interactionTitles } from './catalog-translations.mjs';

const labels = new Map(Object.entries({
  '原创': ['Original', 'Originale'],
  '未分类': ['Uncategorized', 'Senza categoria'],
  '其他': ['Other', 'Altro'],
  '全部': ['All', 'Tutti'],
  '浏览全部': ['Browse all', 'Sfoglia tutto'],
  '全部来源': ['All sources', 'Tutte le fonti'],
  '全部用途': ['All uses', 'Tutti gli usi'],
  '组件': ['Components', 'Componenti'],
  '案例': ['Examples', 'Esempi'],
  '网站': ['Websites', 'Siti web'],
  '图片': ['Images', 'Immagini'],
  '文字': ['Text', 'Testo'],
  '按钮': ['Buttons', 'Pulsanti'],
  '卡片': ['Cards', 'Schede'],
  '播放器': ['Players', 'Lettori multimediali'],
  '开关': ['Switches', 'Interruttori'],
  '表单': ['Forms', 'Moduli'],
  '导航': ['Navigation', 'Navigazione'],
  '弹窗': ['Dialogs', 'Finestre di dialogo'],
  '交互': ['Interaction', 'Interazione'],
  '音效': ['Sound effects', 'Effetti sonori'],
  '开关与主题': ['Switches and themes', 'Interruttori e temi'],
  '基础开关': ['Basic switches', 'Interruttori di base'],
  '拟态开关': ['Skeuomorphic switches', 'Interruttori scheumorfici'],
  '主题切换': ['Theme toggles', 'Selettori del tema'],
  '主题设置': ['Theme settings', 'Impostazioni del tema'],
  '按钮效果': ['Button effects', 'Effetti dei pulsanti'],
  '玻璃按钮': ['Glass buttons', 'Pulsanti in vetro'],
  '流体按钮': ['Liquid buttons', 'Pulsanti a effetto liquido'],
  '复古按钮': ['Retro buttons', 'Pulsanti rétro'],
  '界面交互': ['Interface interaction', 'Interazioni di interfaccia'],
  '按钮与表单': ['Buttons and forms', 'Pulsanti e moduli'],
  '按钮与输入': ['Buttons and inputs', 'Pulsanti e campi di input'],
  '导航与菜单': ['Navigation and menus', 'Navigazione e menu'],
  '菜单与导航': ['Menus and navigation', 'Menu e navigazione'],
  '弹窗与浮层': ['Dialogs and overlays', 'Finestre di dialogo e sovrapposizioni'],
  '加载动画': ['Loading animations', 'Animazioni di caricamento'],
  '加载与反馈': ['Loading and feedback', 'Caricamento e feedback'],
  '提示与状态': ['Notifications and status', 'Notifiche e stati'],
  '光标与拖拽': ['Cursors and dragging', 'Cursori e trascinamento'],
  '拖拽与编辑': ['Dragging and editing', 'Trascinamento e modifica'],
  '内容展示': ['Content presentation', 'Presentazione dei contenuti'],
  '图片、图集与轮播': ['Images, galleries, and carousels', 'Immagini, gallerie e caroselli'],
  '图集与轮播': ['Galleries and carousels', 'Gallerie e caroselli'],
  '卡片与列表': ['Cards and lists', 'Schede ed elenchi'],
  '文字与排版': ['Text and typography', 'Testo e tipografia'],
  '图表与数据': ['Charts and data', 'Grafici e dati'],
  '图表与图解': ['Charts and diagrams', 'Grafici e diagrammi'],
  '视觉与动效': ['Visuals and motion', 'Effetti visivi e animazioni'],
  '滚动与页面切换': ['Scrolling and page transitions', 'Scorrimento e transizioni di pagina'],
  '滚动与转场': ['Scrolling and transitions', 'Scorrimento e transizioni'],
  '页面与转场': ['Pages and transitions', 'Pagine e transizioni'],
  '背景与材质': ['Backgrounds and materials', 'Sfondi e materiali'],
  '背景与物体': ['Backgrounds and objects', 'Sfondi e oggetti'],
  '表面与质感': ['Surfaces and textures', 'Superfici e texture'],
  '摄影与画风': ['Photography and art styles', 'Fotografia e stili artistici'],
  '动画技法': ['Animation techniques', 'Tecniche di animazione'],
  '镜头与剪辑': ['Cameras and editing', 'Ripresa e montaggio'],
  '动效与镜头': ['Motion and camera work', 'Animazioni e riprese'],
  '图集与相册': ['Galleries and albums', 'Gallerie e album'],
  '轮播': ['Carousels', 'Caroselli'],
  '灯箱与放大': ['Lightboxes and zoom', 'Lightbox e zoom'],
  '图片对比': ['Image comparison', 'Confronto tra immagini'],
  '图片动效': ['Image animations', 'Animazioni delle immagini'],
  '排版': ['Typography', 'Tipografia'],
  '文字入场': ['Text entrances', 'Animazioni di entrata del testo'],
  '打字与滚动': ['Typing and scrolling', 'Digitazione e scorrimento'],
  '文字特效': ['Text effects', 'Effetti di testo'],
  '基础按钮': ['Basic buttons', 'Pulsanti di base'],
  '悬停与按压': ['Hover and press effects', 'Effetti al passaggio e alla pressione'],
  '内容卡片': ['Content cards', 'Schede di contenuto'],
  '列表': ['Lists', 'Elenchi'],
  '堆叠与切换': ['Stacking and switching', 'Sovrapposizione e cambio'],
  '翻转与展开': ['Flipping and expanding', 'Rotazione ed espansione'],
  '音乐播放器': ['Music players', 'Lettori musicali'],
  '视频播放器': ['Video players', 'Lettori video'],
  '播放控制与进度条': ['Playback controls and progress bars', 'Controlli di riproduzione e barre di avanzamento'],
  '输入与上传': ['Inputs and uploads', 'Campi di input e caricamenti'],
  '选择与调节': ['Selection and adjustment', 'Selezione e regolazione'],
  '动画与镜头': ['Animation and camera work', 'Animazione e riprese'],
  '入场与显现': ['Entrances and reveals', 'Entrate ed effetti di apparizione'],
  '动画转场': ['Animation transitions', 'Transizioni animate'],
  '运镜': ['Camera movement', 'Movimenti di camera'],
  '机位与拍法': ['Camera angles and shooting techniques', 'Angolazioni e tecniche di ripresa'],
  '剪辑与转场': ['Editing and transitions', 'Montaggio e transizioni'],
  '光线与布光': ['Light and lighting setups', 'Luce e schemi di illuminazione'],
  '镜头与拍摄': ['Lenses and shooting', 'Obiettivi e ripresa'],
  '色调与后期': ['Color tones and post-production', 'Tonalità e postproduzione'],
  '绘画与版画': ['Painting and printmaking', 'Pittura e stampa artistica'],
  '平面与插画': ['Graphics and illustration', 'Grafica e illustrazione'],
  '数字与材质': ['Digital art and materials', 'Arte digitale e materiali'],
  '设计风格': ['Design styles', 'Stili di design'],
  'AI 视频画风': ['AI video styles'],
  '视觉风格': ['Visual styles', 'Stili visivi'],
  '艺术史': ['Art history', 'Storia dell’arte'],
  'AI 视觉': ['AI visuals', 'Immagini generate con IA'],
  '潮流与亚文化风格': ['Trends and subcultures', 'Tendenze e sottoculture'],
  '自然与抽象风格': ['Natural and abstract styles', 'Stili naturali e astratti'],
  '地域类文化类风格': ['Regional and cultural styles', 'Stili regionali e culturali'],
  '工艺类与技法风格': ['Crafts and techniques', 'Artigianato e tecniche'],
  '生活美学类风格': ['Lifestyle aesthetics', 'Estetiche dello stile di vita'],
  '设计史': ['Design history', 'Storia del design'],
  'Ilia 整理': ['Curated by Ilia', 'A cura di Ilia'],
  'Lilian · 设计风格': ['Lilian · Design styles', 'Lilian · Stili di design'],
  '网页参考': ['Page references', 'Riferimenti per pagine web'],
  '设计灵感': ['Design inspiration', 'Ispirazione per il design'],
  '设计参考': ['Design references', 'Riferimenti di design'],
  '网页模板': ['Website templates', 'Modelli per siti web'],
  '页面模板': ['Page templates', 'Modelli di pagina'],
  '模板与提示词': ['Templates and prompts', 'Modelli e prompt'],
  'UI 组件': ['UI components', 'Componenti UI'],
  '动效': ['Motion', 'Animazioni'],
  '网页动效': ['Web animations', 'Animazioni web'],
  '图标': ['Icons', 'Icone'],
  '开源图标': ['Open-source icons', 'Icone open source'],
  '字体': ['Fonts', 'Caratteri'],
  '素材与工具': ['Assets and tools', 'Risorse e strumenti'],
  '审美': ['Aesthetics', 'Estetica'],
  '审美与视觉': ['Aesthetics and visuals', 'Estetica ed effetti visivi'],
  '作品集': ['Portfolios', 'Portfolio'],
  '电商与品牌': ['E-commerce and brands', 'E-commerce e marchi'],
  '内容与行业': ['Content and industry', 'Contenuti e settori'],
  '品牌与机构': ['Brands and organizations', 'Marchi e organizzazioni'],
  '实验与动效': ['Experiments and motion', 'Esperimenti e animazioni'],
  'GitHub 开源': ['GitHub open source', 'Open source su GitHub'],
  '开源源码': ['Open-source code', 'Codice open source'],
  '免费 Remix': ['Free remix', 'Remix gratuito'],
  '付费模板': ['Paid templates', 'Modelli a pagamento'],
  '免费模板': ['Free templates', 'Modelli gratuiti'],
  '中文': ['Chinese', 'Cinese'],
  '英文': ['English', 'Inglese'],
  '实验项目': ['Experimental projects', 'Progetti sperimentali'],
  '无衬线': ['Sans serif', 'Senza grazie'],
  '手写': ['Handwriting', 'Scrittura a mano'],
  '衬线': ['Serif', 'Con grazie'],
  '等宽': ['Monospace', 'Monospaziato'],
  '展示': ['Display', 'Da titolazione'],
  '免费商用': ['Free for commercial use', 'Gratuito per uso commerciale'],
  '免费非商用': ['Free for noncommercial use', 'Gratuito per uso non commerciale'],
  '代码可商用': ['Code permitted for commercial use', 'Codice consentito per uso commerciale'],
  '版权见来源': ['See source for licensing', 'Licenza indicata nella fonte'],
  '待核实': ['Unverified', 'Da verificare'],
  '免费': ['Free', 'Gratuito'],
  '部分免费': ['Some free content', 'Contenuti in parte gratuiti'],
  '免费预览': ['Free preview', 'Anteprima gratuita'],
  '免费组件': ['Free components', 'Componenti gratuiti'],
  '付费': ['Paid', 'A pagamento'],
  '弹簧动画': ['Spring animations', 'Animazioni a molla'],
  '原生 JavaScript': ['Vanilla JavaScript', 'JavaScript puro'],
  '拖拽': ['Dragging', 'Trascinamento'],
  '拆包动效': ['Unboxing animation', 'Animazione di apertura'],
  '入场': ['Entrance', 'Entrata'],
  '悬停': ['Hover', 'Passaggio del puntatore'],
  '滚动': ['Scrolling', 'Scorrimento'],
  '反馈': ['Feedback', 'Feedback'],
  '循环': ['Loop', 'Ciclo'],
  '布局': ['Layout', 'Layout'],
  '参考': ['References', 'Riferimenti'],
  '源码': ['Source code', 'Codice sorgente'],
  '提示词': ['Prompts', 'Prompt'],
  '安装命令': ['Install commands', 'Comandi di installazione'],
  '预览': ['Previews', 'Anteprime'],
  '在线预览': ['Live previews', 'Anteprime online'],
  '动态预览': ['Animated previews', 'Anteprime animate'],
  '规格': ['Specifications', 'Specifiche'],
  '复刻任务': ['Reproduction brief', 'Istruzioni di riproduzione'],
  'GitHub 源码': ['Source on GitHub', 'Codice sorgente su GitHub'],
  '购买入口': ['Purchase links', 'Link per l’acquisto'],
  '模板入口': ['Template links', 'Link ai modelli'],
  '模板': ['Templates', 'Modelli'],
  '设计文件': ['Design files', 'File di progettazione'],
  '设计工具': ['Design tools', 'Strumenti di progettazione'],
  '创作工具': ['Creative tools', 'Strumenti creativi'],
  '工具': ['Tools', 'Strumenti'],
  '技能': ['Skills', 'Skill'],
  '收藏工具': ['Bookmarking tools', 'Strumenti per i segnalibri'],
  '视频': ['Videos', 'Video'],
  '视频工具': ['Video tools', 'Strumenti video'],
  '互动作品': ['Interactive projects', 'Progetti interattivi'],
  '互动工具': ['Interactive tools', 'Strumenti interattivi'],
  '图片工具': ['Image tools', 'Strumenti per le immagini'],
  '插画': ['Illustrations', 'Illustrazioni'],
  '文章': ['Articles', 'Articoli'],
  '视频参考': ['Video references', 'Riferimenti video'],
  '教程': ['Tutorials', 'Tutorial'],
  '资源目录': ['Resource directories', 'Cataloghi di risorse'],
  '风格说明': ['Style notes', 'Note di stile'],
  '模板目录': ['Template directories', 'Cataloghi di modelli'],
  '流程': ['Workflows', 'Flussi di lavoro'],
  '设计规则': ['Design rules', 'Regole di progettazione'],
  '设计服务': ['Design services', 'Servizi di progettazione'],
  '组件术语': ['Component terminology', 'Terminologia dei componenti'],
  '术语': ['Terminology', 'Terminologia'],
}));

const fields = ['title', 'name', 'description', 'finds', 'use', 'note'];
const facets = ['category', 'componentCategory', 'pageCategory', 'sourceCategory', 'group', 'sourceLabel', 'cost', 'commercial'];
const normalizeLabel = value => value.normalize('NFKC').trim().toLowerCase();
const canonicalLabels = new Map();
for (const [canonical, translations] of labels) {
  for (const text of translations) {
    const key = normalizeLabel(text);
    const previous = canonicalLabels.get(key);
    canonicalLabels.set(key, previous === undefined || previous === canonical ? canonical : null);
  }
}

export function catalogLabel(value, locale) {
  const index = locale === 'en' ? 0 : locale === 'it' ? 1 : -1;
  return index < 0 ? value : labels.get(value)?.[index] ?? value;
}

export function canonicalCatalogLabel(value) {
  return typeof value === 'string' ? canonicalLabels.get(normalizeLabel(value)) ?? value : value;
}

function editorialText(value, locale) {
  return editorialTranslations.get(value)?.[locale] || value;
}

function offerings(value, locale) {
  return typeof value === 'string' && locale !== 'zh-CN'
    ? editorialText(value, locale).split('、').map(label => catalogLabel(label, locale)).join(', ')
    : value;
}

/** A display copy. Keep canonical data for navigation, persistence and source operations. */
export function localizedRecord(record, locale) {
  if (!record) return record;
  const localized = { ...record };
  const title = locale === 'en' && interactionTitles.get(record.id);
  for (const field of fields) {
    if (typeof record[field] !== 'string') continue;
    localized[field] = title && ['title', 'name', 'description'].includes(field) && record[field] === title.zh
      ? title.en : editorialText(record[field], locale);
  }
  if ((locale === 'en' || locale === 'it') && record.originalName) {
    for (const field of ['title', 'name']) {
      if (ambiguousTitles.has(record[field])) localized[field] = record.originalName;
    }
  }
  for (const field of facets) {
    if (typeof record[field] === 'string') localized[field] = catalogLabel(record[field], locale);
  }
  if (Array.isArray(record.tags)) localized.tags = record.tags.map(tag => catalogLabel(tag, locale));
  if (typeof record.gets === 'string') localized.gets = offerings(record.gets, locale);
  return localized;
}

/** Extra searchable words for canonical records, independent of the selected language. */
export function localizedSearchFields(record) {
  if (!record) return [];
  const variants = new Set();
  const title = interactionTitles.get(record.id);
  if (title && (record.title === title.zh || record.name === title.zh)) variants.add(title.en);
  for (const field of fields) {
    if ((field === 'title' || field === 'name') && record.originalName && ambiguousTitles.has(record[field])) {
      variants.add(record.originalName);
      continue;
    }
    for (const variant of Object.values(editorialTranslations.get(record[field]) || {})) {
      if (variant !== record[field]) variants.add(variant);
    }
  }
  const categorical = facets.map(field => record[field]).concat(record.tags || []);
  for (const value of categorical) {
    for (const variant of labels.get(value) || []) {
      if (variant !== value) variants.add(variant);
    }
  }
  if (typeof record.gets === 'string') {
    for (const locale of ['en', 'it']) {
      const variant = offerings(record.gets, locale);
      if (variant !== record.gets) variants.add(variant);
    }
  }
  return [...variants];
}
