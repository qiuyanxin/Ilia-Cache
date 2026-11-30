import pageSources from './page-source-data.mjs';
import pageArchives from './page-template-archives.mjs';

function webAddress(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

// The catalogue source and the author’s working demo can have different hosts.
const magicPortfolioListing = 'https://21st.dev/@larsen66/templates/magic-portfolio-for-next-js';
const magicPortfolioRepo = 'https://github.com/once-ui-system/magic-portfolio';
const officialDemos = new Map([
  ['https://21st.dev/@admin-pstzxid/templates/experience-design', 'https://experience-design-v1.21st.app/'],
  ['https://21st.dev/@larsen66/templates/magic-portfolio-for-next-js', 'https://magic-portfolio-demo.vercel.app/'],
  ['https://astro-cactus.chriswilliams.dev/', 'https://astro-cactus.chriswilliams.dev/'],
  ['https://astro-nano-demo.vercel.app/', 'https://astro-nano-demo.vercel.app/'],
  ['https://astro-paper.pages.dev/', 'https://astro-paper.pages.dev/'],
  ['https://astro-sphere-demo.vercel.app/', 'https://astro-sphere-demo.vercel.app/'],
  ['https://astrofy-template.netlify.app/', 'https://astrofy-template.netlify.app/'],
  ['https://astroship.web3templates.com/', 'https://astroship.web3templates.com/'],
  ['https://github.com/TailAdmin/free-react-tailwind-admin-dashboard', 'https://free-react-demo.tailadmin.com/'],
  ['https://github.com/justboil/admin-one-react-tailwind', 'https://justboil.github.io/admin-one-react-tailwind/dashboard'],
  ['https://github.com/masondevx/orbynadmin', 'https://orbynadmin.vercel.app/'],
  ['https://github.com/shadcndashboard/next-shadcn-dashboard', 'https://shadcndashboard-demo.vercel.app/'],
  ['https://github.com/tabler/tabler', 'https://preview.tabler.io/'],
  ['https://startbootstrap.github.io/startbootstrap-agency/', 'https://startbootstrap.github.io/startbootstrap-agency/'],
  ['https://startbootstrap.github.io/startbootstrap-business-frontpage/', 'https://startbootstrap.github.io/startbootstrap-business-frontpage/'],
  ['https://startbootstrap.github.io/startbootstrap-landing-page/', 'https://startbootstrap.github.io/startbootstrap-landing-page/'],
  ['https://startbootstrap.github.io/startbootstrap-personal/', 'https://startbootstrap.github.io/startbootstrap-personal/'],
  ['https://tailwindtoolbox.github.io/Landing-Page/', 'https://tailwindtoolbox.github.io/Landing-Page/'],
  ['https://www.framer.com/marketplace/templates/aren-vale/', 'https://arenvale.framer.photos/'],
  ['https://www.framer.com/marketplace/templates/billie/', 'https://billie-duvalle.framer.website/'],
  ['https://www.framer.com/marketplace/templates/bookshelf/', 'https://shelfofbooks.framer.website/'],
  ['https://www.framer.com/marketplace/templates/carme/', 'https://carme.framer.website/'],
  ['https://www.framer.com/marketplace/templates/creatie/', 'https://creatiie.framer.website/'],
  ['https://www.framer.com/marketplace/templates/dorok/', 'https://dorok.framer.website/'],
  ['https://www.framer.com/marketplace/templates/dozen/', 'https://dozen.framer.website/'],
  ['https://www.framer.com/marketplace/templates/finn/', 'https://finn.framer.media/'],
  ['https://www.framer.com/marketplace/templates/k-nstler/', 'https://serinmedia.framer.website/'],
  ['https://www.framer.com/marketplace/templates/le-reve/', 'https://xn--lerve-jsa.framer.website/'],
  ['https://www.framer.com/marketplace/templates/lottie/', 'https://lottie-portfolio.framer.website/'],
  ['https://www.framer.com/marketplace/templates/ma-l-blanc/', 'https://mael-blanc.framer.website/'],
  ['https://www.framer.com/marketplace/templates/nostalgia-computer/', 'https://retro-pc.framer.website/'],
  ['https://www.framer.com/marketplace/templates/primavera-collection/', 'https://primavera-collection.framer.website/'],
  ['https://www.framer.com/marketplace/templates/valerina/', 'https://valerina.framer.website/'],
]);

function pageOrigin(row) {
  return webAddress(row.sourcePageUrl || row.primarySourceUrl || row.url);
}

function templateArchive(id, origin) {
  return Object.hasOwn(pageArchives, id) && pageArchives[id].origin === origin ? pageArchives[id] : null;
}

export function verifiedPagePreview(row) {
  const origin = pageOrigin(row);
  return templateArchive(row.id, origin)?.demoUrl || officialDemos.get(origin) || '';
}

/** Build an agent handoff solely from the public page identity and its verified upstream files. */
export function pageHandoff(row, locale = 'en') {
  const title = row.originalName || row.title || row.name;
  const sourceUrl = pageOrigin(row);
  const source = Object.hasOwn(pageSources, row.id) ? pageSources[row.id] : null;
  const chinese = locale.startsWith('zh');
  const author = row.primarySourceAuthor || row.sourceAuthor || '';
  const host = sourceUrl ? new URL(sourceUrl).hostname : '';
  const repository = source && [sourceUrl, webAddress(row.sourceCodeUrl)].includes('https://github.com/' + source.repo) ? 'https://github.com/' + source.repo : '';
  const template = templateArchive(row.id, sourceUrl);
  const archiveUrl = repository ? repository + '/archive/' + source.revision + '.zip' : template?.archiveUrl || '';
  let obtain;
  if (repository) {
    obtain = chinese
      ? `从 ${archiveUrl} 取得固定版本的完整项目。先阅读 README、依赖和 ${source.file}，保留版权与许可。`
      : `Download the pinned project from ${archiveUrl}. Read its README, dependencies, and ${source.file}. Keep the copyright and license notices.`;
  } else if (template) {
    obtain = chinese
      ? `从作者下载源码 ${archiveUrl}。ZIP 的 SHA256 是 ${template.revision}。从 ${template.file} 开始，按 README 安装依赖、保留 MIT 声明并核对图片授权。原版演示为 ${template.demoUrl}。`
      : `Download the author’s code from ${archiveUrl} and verify SHA256 ${template.revision}. Start in ${template.file}, follow the README, retain the MIT notice, and check image rights. The official demo is ${template.demoUrl}.`;
  } else if (/(^|\.)motionsites\.ai$/.test(host)) {
    obtain = chinese ? '在 MotionSites 打开这一条记录的 Prompt，将账户可访问的作者原文用于本次项目，并核对素材要求。' : 'Open the Prompt for this exact MotionSites entry, use the original available to your account for this project, and check the listed asset requirements.';
  } else if (/(^|\.)framer\.com$/.test(host)) {
    obtain = chinese ? '在模板页打开 Live Preview 验证交互，再通过作者的 Remix 入口复制到自己的 Framer 工作区。检查断点、字体和素材许可。' : 'Try the Live Preview, then use the author’s Remix action to copy the template into your Framer workspace. Verify breakpoints, fonts, and asset licenses.';
  } else if (sourceUrl === magicPortfolioListing) {
    obtain = chinese
      ? `从 Once UI 的原作仓库 ${magicPortfolioRepo} 获取源码。先阅读 CC BY-NC 4.0 许可并保留署名。商业用途需按作者说明另取许可。根据 README 安装依赖，在 src/resources/content.tsx 中修改作品集内容。`
      : `Get the original source from Once UI at ${magicPortfolioRepo}. Read its CC BY-NC 4.0 license and retain attribution. The author requires a separate license for commercial use. Install dependencies using the README and edit src/resources/content.tsx to customize the portfolio.`;
  } else if (host === '21st.dev') {
    obtain = chinese ? '在模板详情查看作者、演示、依赖和可用的安装或下载操作。按作者给出的命令安装，核对项目使用的 React 和样式版本。' : 'Open the author’s template details to check its demo, dependencies, and install or download action. Follow the author’s command and verify React and styling versions against your project.';
  } else {
    obtain = chinese ? '在原站核对模板、作者提示词、使用许可与素材要求。' : 'Check the template, original prompt, usage rights, and asset requirements at the source.';
  }
  const instructions = [
    chinese ? `将「${title}」接入当前项目。先打开上游页面 ${sourceUrl}。` : `Integrate "${title}" into the current project. Start with the upstream page at ${sourceUrl}.`,
    obtain,
    chinese ? '沿用项目的技术栈、路由和设计变量。组件内的示例文字使用英文。检查桌面和手机布局、键盘导航、链接和减少动态效果设置。' : 'Use the existing stack, routes, and design tokens. Use English for text inside the demo. Verify desktop and mobile layouts, keyboard navigation, links, and reduced motion.',
  ];
  if (author) instructions.push(chinese ? '保留上游署名：' + author + '。' : 'Retain the upstream attribution to ' + author + '.');
  return { prompt: instructions.join('\n\n'), sourceUrl, archiveUrl, file: repository ? source : template };
}

const copy = {
  en: { prompt: 'Agent instructions', copy: 'Copy instructions', code: 'Source file', copyCode: 'Copy source', archive: 'Download full project', license: 'License', copied: 'Copied', notes: 'Author’s README', openFile: 'Open source file', unavailable: 'Could not load the file. Open it directly or reopen this section to retry.' },
  zh: { prompt: 'Agent 接入说明', copy: '复制接入说明', code: '源码文件', copyCode: '复制源码', archive: '下载完整项目', license: '许可', copied: '已复制', notes: '作者使用说明', openFile: '打开源码文件', unavailable: '未能加载文件，可直接打开源码，或重新展开本节重试。' },
};
function escape(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
}
export function renderPageHandoff(row, locale, { showSource = true } = {}) {
  const handoff = pageHandoff(row, locale);
  const labels = copy[locale.startsWith('zh') ? 'zh' : 'en'];
  function panel(title, button, text) {
    return `<details class="page-handoff-panel"><summary>${escape(title)}</summary><div class="catalog-copy"><button type="button" hidden data-catalog-copy data-copied="${labels.copied}">${button}</button><pre tabindex="0">${escape(text)}</pre></div></details>`;
  }
  const source = handoff.file;
  const filePanel = source?.codeUrl
    ? `<details class="page-handoff-panel" data-source-panel data-source-url="${escape(source.codeUrl)}"><summary>${escape(labels.code + ' · ' + source.file)}</summary>
      <a href="${escape(source.codeUrl)}" target="_blank" rel="noopener">${labels.openFile}</a>
      <button type="button" hidden data-copy-loaded data-copied="${labels.copied}">${labels.copyCode}</button><pre tabindex="0" hidden></pre>
      <small role="status" data-file-error hidden>${labels.unavailable}</small></details>`
    : source ? panel(labels.code + ' · ' + source.file, labels.copyCode, source.code) : '';
  return [
    panel(labels.prompt, labels.copy, handoff.prompt),
    handoff.sourceUrl === magicPortfolioListing ? `<a href="${magicPortfolioRepo}" target="_blank" rel="noopener">Once UI · GitHub</a>` : '',
    source?.notesUrl ? `<a href="${escape(source.notesUrl)}" target="_blank" rel="noopener">${labels.notes}</a>` : '',
    source && showSource ? filePanel +
      `<a href="${escape(handoff.archiveUrl)}" target="_blank" rel="noopener noreferrer">${labels.archive}</a><details><summary>${labels.license}</summary><pre>${escape(source.license)}</pre></details>` : '',
  ].join('');
}
