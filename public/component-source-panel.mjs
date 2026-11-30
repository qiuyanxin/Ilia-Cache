import { t, translator } from './i18n.mjs';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function sourceTabLabel(usage, hasFiles, hasPreview, locale) {
  const key = usage && !hasFiles && !hasPreview && !usage.install && !usage.code ? 'component.source_material' : '源码';
  return translator(locale)(key);
}

export function renderUpstreamUsage(usage, source, translate = t) {
  if (!usage) return '';
  const rows = [
    ['install', translate('component.upstream_install'), usage.install],
    ['dependencies', translate('component.upstream_dependencies'), usage.dependencies?.join('\n')],
    ['usage', translate('component.upstream_usage'), usage.usage],
    usage.code ? ['code', translate('源码'), usage.code] : ['files', translate('capture.source_file'), usage.files?.join('\n')],
    ['howItWorks', translate('原理'), usage.howItWorks],
    ['licenseText', translate('许可'), usage.licenseText],
  ];
  return `<section class="component-source-panel component-upstream-usage">
    ${source ? `<a class="component-source-download" href="${escape(source)}" target="_blank" rel="noopener noreferrer">${translate('打开组件来源')} ↗</a>` : ''}
    ${usage.prompt ? `<button type="button" data-copy-upstream="prompt">${translate('复制提示词')}</button>` : ''}
    ${rows.filter(([, , text]) => text).map(([key, label, text]) => `<details><summary>${escape(label)}</summary>
      <pre class="source-code" tabindex="0">${escape(text)}</pre>
      <button type="button" data-copy-upstream="${key}">${translate('component.upstream_copy')}</button></details>`).join('')}
  </section>`;
}

export function renderComponentSourcePanel(download, content = '', locale) {
  const t = translator(locale);
  const link = download ? `<a class="component-source-download" data-source-download href="${escape(download)}" download>${t('下载公开源码 JSON')}</a>` : '';
  return `<div class="component-source-panel">${link}<div data-source-content>${content}</div></div>`;
}

export function renderComponentSourceContent({ names, selected = 0, state = 'ready', locale }) {
  const t = translator(locale);
  if (state === 'ready' && names.length) {
    const buttons = names.map((name, index) =>
      `<button type="button" data-file="${index}" aria-pressed="${index === selected}" class="${index === selected ? 'active' : ''}">${escape(name)}</button>`).join('');
    return `<div class="source-files" role="group" aria-label="${t('capture.source_file')}">${buttons}</div><button type="button" id="copy-file">${t('复制当前文件')}</button><pre class="source-code" role="region" tabindex="0"></pre>`;
  }
  const inventory = names.length
    ? `<ul class="source-files component-source-inventory" aria-label="${t('capture.source_file')}">${names.map(name => `<li>${escape(name)}</li>`).join('')}</ul>` : '';
  if (state === 'static') return inventory + `<p class="component-workspace-status">${t('源码文件可下载。')}</p>`;
  if (state === 'loading') return inventory + `<p class="component-workspace-status" role="status">${t('正在加载源码…')}</p>`;
  if (state === 'error') return inventory + `<div class="empty">${t('源码包暂时无法加载。')}<button type="button" data-retry-source>${t('重试加载源码')}</button></div>`;
  return `<div class="empty">${t('暂无源码')}</div>`;
}

/** Bind controls after the current source package is available. */
export function mountComponentSourceFiles(root, files, { selected, onSelect, copy }) {
  const code = root.querySelector('.source-code');
  const buttons = [...root.querySelectorAll('[data-file]')];
  let current = selected;

  function showFile() {
    const { name, content } = files[current];
    code.setAttribute('aria-label', `${name} ${t('源码')}`);
    code.textContent = content;
    code.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  for (const [index, button] of buttons.entries()) {
    button.onclick = () => {
      if (index === current) return;
      buttons[current].classList.remove('active');
      buttons[current].setAttribute('aria-pressed', 'false');
      current = index;
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');
      showFile();
      onSelect(current);
    };
  }
  root.querySelector('#copy-file').onclick = event => copy(files[current].content, event.currentTarget);
  showFile();
}
