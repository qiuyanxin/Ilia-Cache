import { currentLocale, t } from '../i18n.mjs';
import { bindButtonPress } from '../springs.mjs';
import { items } from './items.mjs';
import { path, payload, file, sizePreview } from './files.mjs';

const byId = new Map(items.map(item => [item.id, item]));
export const implementationFor = id => byId.get(id);

// Add aliases only to the search projection. Never save them over personal fields.
export function searchableRecords(records, query) {
  if (!query?.trim()) return records;
  return records.map(record => {
    const item = implementationFor(record.id);
    return item ? { ...record, tags: [...(record.tags || []), 'Ilia Prompt', item.title, item.keywords] } : record;
  });
}

export function installImplementationStyles() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/studio/workbench.css';
  document.head.append(link);
}

// Websites keep their original external links and preview controls.
export function addImplementationButton(host, id, copy) {
  if (!implementationFor(id)) return;
  const button = document.createElement('button');
  button.className = 'quiet ilia-example-link';
  button.type = 'button';
  button.textContent = 'Ilia Prompt';
  button.onclick = event => {
    event.stopPropagation();
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    showImplementation(dialog, id, copy);
  };
  host.append(button);
}

const languages = {
  en: {
    version: 'Ilia implementation', loading: 'Loading…', copy: 'Copy Ilia Prompt', prompt: 'View prompt',
    code: 'Code', download: 'Download HTML', source: 'Source & license',
    original: 'Original details', retry: 'Retry', failed: 'Preview unavailable',
    missing: 'Prompt unavailable', paste: 'Paste the prompt into your AI coding tool.',
    font: 'The download includes both fonts. The prompt uses a system serif if Bodoni Moda is unavailable.',
  },
  'zh-CN': {
    version: 'Ilia 实现 · 英文版', loading: '正在加载…', copy: '复制 Ilia 英文提示词', prompt: '查看英文提示词',
    code: '代码', download: '下载 HTML', source: '来源与许可',
    original: '原始详情', retry: '重试', failed: '预览加载失败',
    missing: '提示词加载失败', paste: '粘贴到你的 AI 编程工具中即可开始。',
    font: '下载文件包含两款字体。仅使用提示词时，缺少 Bodoni Moda 会改用系统衬线字体。',
  },
};

export function showImplementation(dialog, id, copy, openOriginal, { tab, onTab, usageHref, packageHref, loadAsset } = {}) {
  const item = implementationFor(id);
  if (!item) return false;
  const labels = languages[currentLocale()] || languages.en;
  const root = document.createElement('div');
  root.dataset.iliaImplementation = item.key;
  const find = selector => root.querySelector(selector);
  const titleId = (dialog.id || 'website') + '-ilia-title';
  dialog.querySelector('[data-ilia-implementation]')?.dispatchEvent(new Event('ilia:dispose'));
  const previousLabel = dialog.getAttribute('aria-labelledby');
  const controller = new AbortController();
  const { signal } = controller;
  let downloadUrl;
  let feedbackTimer;
  const observer = new MutationObserver(() => {
    if (!dialog.contains(root)) dispose();
  });
  function dispose() {
    controller.abort();
    observer.disconnect();
    clearTimeout(feedbackTimer);
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    if (dialog.getAttribute('aria-labelledby') === titleId) {
      if (previousLabel) dialog.setAttribute('aria-labelledby', previousLabel);
      else dialog.removeAttribute('aria-labelledby');
    }
    root.remove();
  }
  // Direct links, route changes and editor forms can reuse an open dialog.
  root.addEventListener('ilia:dispose', dispose, { signal });
  dialog.addEventListener('close', () => { if (!dialog.open) dispose(); }, { signal });
  root.innerHTML = `
    <div class="dialog-heading">
      <h2 id="${titleId}"></h2>
      <span class="ilia-example-language"></span>
      <button type="button" data-close autofocus>${t('关闭')}</button>
    </div>
    <div class="ilia-example-layout">
      <div>
        <div class="ilia-example-stage"></div>
        <p class="ilia-example-hint" lang="en"></p>
      </div>
      <div class="ilia-example-info">
        <strong>${labels.version}</strong>
        <p lang="en"></p>
        <button type="button" class="primary" data-ilia-copy disabled>${labels.copy}</button>
        <div role="status" aria-live="polite"></div>
        <details data-ilia-prompt aria-busy="true"><summary>${labels.prompt}</summary><pre lang="en" tabindex="0"></pre></details>
        <details data-ilia-code aria-busy="true"><summary>${labels.code}</summary><a download>${labels.download}</a><pre tabindex="0"></pre></details>
        <details data-ilia-source><summary>${labels.source}</summary><p lang="en"></p><a target="_blank" rel="noopener noreferrer"></a></details>
        ${openOriginal ? '<button type="button" class="outline" data-original>'+labels.original+'</button>' : ''}
      </div>
    </div>`;
  for (const pre of root.querySelectorAll('[aria-busy] pre')) pre.dataset.loading = labels.loading;
  find('h2').textContent = item.title;
  find('.ilia-example-info p').textContent = item.description;
  find('.ilia-example-hint').textContent = item.hint;
  find('[data-ilia-source] p').textContent = item.credit;
  const source = find('[data-ilia-source] a');
  source.textContent = item.source + ' ↗';
  source.href = item.url;
  source.dataset.componentOrigin = '';
  if (usageHref) {
    const usage = document.createElement('a');
    usage.href = usageHref;
    usage.dataset.componentUsage = '';
    usage.textContent = t('查看 Markdown');
    usage.target = '_blank';
    usage.rel = 'noopener noreferrer';
    source.after(usage);
  }
  if (packageHref) {
    const original = document.createElement('a');
    original.href = packageHref;
    original.download = id + '.json';
    original.textContent = currentLocale() === 'en' ? 'Download original files (JSON)' : '下载原始文件（JSON）';
    find('[data-ilia-source]').append(original);
  }
  if (onTab) {
    const select = bindSections(root, tab, onTab);
    root.addEventListener('ilia:section', event => select(event.detail), { signal });
  }
  find('[data-close]').onclick = () => dialog.close();
  if (openOriginal) find('[data-original]').onclick = async () => {
    dispose();
    await openOriginal();
    dialog.querySelector('[data-close]')?.focus({preventScroll:true});
  };
  dialog.replaceChildren(root);
  dialog.setAttribute('aria-labelledby', titleId);
  observer.observe(dialog, { childList: true });
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;

  const stage = find('.ilia-example-stage');
  sizePreview(stage, item);
  const action = find('[data-ilia-copy]');
  const feedback = find('[role=status]');
  const prompt = find('[data-ilia-prompt] pre');
  bindButtonPress(action);
  action.onclick = async () => {
    const copied = await copy(prompt.textContent, action);
    if (!copied || signal.aborted) return;
    action.textContent = t('已复制');
    feedback.textContent = labels.paste;
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      action.textContent = labels.copy;
      feedback.textContent = '';
    }, 3000);
  };
  function retry(host, message, run) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = message + ' · ' + labels.retry;
    button.onclick = () => { button.remove(); run(); };
    host.append(button);
  }
  async function loadPrompt() {
    try {
      const text = (await (loadAsset || file)(path(item.key, 'txt'), signal)).trim();
      if (signal.aborted) return;
      if (!text) throw Error('Empty prompt');
      prompt.textContent = text;
      find('[data-ilia-prompt]').removeAttribute('aria-busy');
      action.disabled = false;
    } catch {
      if (!signal.aborted) {
        prompt.dataset.loading = labels.missing;
        retry(feedback, labels.missing, loadPrompt);
      }
    }
  }
  async function loadPreview() {
    const cover = document.createElement('img');
    cover.alt = item.title;
    cover.src = new URL(path(item.key, 'jpg'), import.meta.url).href;
    stage.replaceChildren(cover);
    try {
      const {code,source,license} = await payload(item,signal,loadAsset);
      if (signal.aborted) return;
      const frame = document.createElement('iframe');
      frame.title = item.title;
      frame.sandbox = 'allow-scripts';
      // Only this sandboxed demo can save a mode. Never grant it same-origin access
      // or share the host’s own theme preference.
      if (item.key === 'theme') {
        const key = 'ilia.theme-demo.v1';
        const modes = new Set(['light', 'dark', 'system']);
        try {
          const saved = localStorage.getItem(key);
          if (modes.has(saved)) frame.name = saved;
        } catch { /* Storage may be disabled. */ }
        window.addEventListener('message', event => {
          if (!frame.isConnected || event.source !== frame.contentWindow || event.origin !== 'null') return;
          if (event.data?.type !== key || !modes.has(event.data.value)) return;
          try { localStorage.setItem(key, event.data.value); } catch { /* Session only. */ }
        }, { signal });
      }
      frame.srcdoc = code;
      stage.replaceChildren(frame);
      const link = find('[data-ilia-code] a');
      link.href = downloadUrl = URL.createObjectURL(new Blob([code], {type:'text/html;charset=utf-8'}));
      link.download = 'ilia-' + item.key + '.html';
      const copyCode = document.createElement('button');
      copyCode.type = 'button';
      copyCode.className = 'quiet ilia-copy-code';
      copyCode.textContent = currentLocale() === 'en' ? 'Copy code' : '复制代码';
      copyCode.onclick = () => copy(code, copyCode);
      link.before(copyCode);
      find('[data-ilia-code] pre').textContent = source;
      find('[data-ilia-code]').removeAttribute('aria-busy');
      if (license) {
        const text = document.createElement('pre');
        text.tabIndex = 0;
        text.textContent = license;
        find('[data-ilia-source]').append(text);
      }
    } catch {
      if (!signal.aborted) {
        find('[data-ilia-code] pre').dataset.loading = labels.failed;
        retry(stage.parentElement, labels.failed, loadPreview);
      }
    }
  }
  loadPrompt();
  loadPreview();
  return true;
}

// Disclosure state and shared URLs must agree, including browser back/forward.
function bindSections(root, initial, onTab) {
  const sections = new Map([
    ['提示词', root.querySelector('[data-ilia-prompt]')],
    ['源码', root.querySelector('[data-ilia-code]')],
    ['参考素材', root.querySelector('[data-ilia-source]')],
  ]);
  function select(name) {
    for (const [key, section] of sections) {
      if (section) section.open = key === name;
    }
  }
  select(initial);
  for (const [key, section] of sections) {
    section?.addEventListener('toggle', () => {
      if (!root.isConnected) return;
      if (section.open) {
        select(key);
        onTab?.(key);
      } else if (![...sections.values()].some(s => s?.open)) onTab?.('预览');
    });
  }
  return select;
}

// Reference-only pages retain their actual usage text, permitted files and links.
// No unreviewed material is described as an independent Ilia implementation.
export function showReference(dialog, { tab, onTab, copy, record, hasFiles, showSource, renderPrompt, renderCode }) {
  const labels = languages[currentLocale()] || languages.en;
  const root = document.createElement('div');
  root.dataset.iliaReference = '';
  const find = selector => root.querySelector(selector);
  root.innerHTML = `
    <div class="dialog-heading"><span class="ilia-example-language"></span></div>
    <div class="ilia-example-layout">
      <div class="ilia-reference-stage"></div>
      <div class="ilia-example-info">
        <strong></strong>
        <p></p>
        <button type="button" class="primary" id="copy-agent"></button>
        <details data-ilia-prompt><summary>${labels.prompt}</summary><div data-reference-prompt></div></details>
        <details data-ilia-code><summary></summary><div data-reference-code tabindex="-1"></div></details>
        <details data-ilia-source><summary>${labels.source}</summary><p></p></details>
      </div>
    </div>`;
  const heading = find('.dialog-heading');
  heading.prepend(dialog.querySelector('h2'));
  heading.append(dialog.querySelector('[data-close]'));
  find('strong').textContent = dialog.querySelector('.component-detail-heading small')?.textContent;
  const description = dialog.querySelector('.component-detail-note');
  if (description) find('.ilia-example-info p').replaceWith(description);
  const stage = find('.ilia-reference-stage');
  stage.append(dialog.querySelector('#component-detail-content'),dialog.querySelector('[data-replay-detail]'));
  const source = find('[data-ilia-source]');
  source.querySelector('p').textContent = [record.primarySourceAuthor, record.license].filter(v => v && v !== 'unknown').join(' · ');
  for (const link of dialog.querySelectorAll('[data-component-origin], [data-component-usage], .component-install-command')) source.append(link);
  renderPrompt(find('[data-reference-prompt]'));
  const action = find('#copy-agent');
  action.textContent = t('复制使用指令');
  action.onclick = () => copy(find('#saved-component-prompt').value,action);
  if (showSource && hasFiles) {
    find('[data-ilia-code] summary').textContent = labels.code;
    renderCode(find('[data-reference-code]'));
  } else {
    if (showSource) source.append(find('[data-reference-code]'));
    find('[data-ilia-code]').remove();
    if (showSource) renderCode(find('[data-reference-code]'));
  }
  dialog.replaceChildren(root);
  dialog.scrollTop = 0;
  const select = bindSections(root, '预览', onTab);
  const open = name => select(name === '源码' && !hasFiles ? '参考素材' : name);
  open(tab);
  return open;
}
