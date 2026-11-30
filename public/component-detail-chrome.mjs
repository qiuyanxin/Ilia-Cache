import { translator } from './i18n.mjs';
const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

/** Keep an active browsing context attached while new source facts update the header and tabs. */
export function mountComponentDetailChrome(dialog, chrome, keepLivePreview) {
  const panel = keepLivePreview && dialog.querySelector('#component-detail-content');
  if (panel && !panel.hasAttribute('data-awaiting-source-preview') && panel.querySelector('iframe[src],iframe[srcdoc]')) {
    while (panel.previousSibling) panel.previousSibling.remove();
    panel.insertAdjacentHTML('beforebegin', chrome);
    return true;
  }
  dialog.innerHTML = chrome + '<div id="component-detail-content" role="tabpanel" tabindex="0"></div>';
  return false;
}

export function renderComponentProvenance({ author, license, locale }) {
  const t = translator(locale);
  const shownLicense = license && license !== 'unknown';
  if (!author && !shownLicense) return '';
  return `<dl class="component-provenance">${author ? `<div><dt>${t('作者')}</dt><dd>${escape(author)}</dd></div>` : ''}${
    shownLicense ? `<div><dt>${t('许可')}</dt><dd>${escape(license)}</dd></div>` : ''}</dl>`;
}

export function renderComponentReferences({ source, author, license, media = '', citation, locale }) {
  const t = translator(locale);
  const origin = source ? `<div class="component-reference-actions"><a data-reference-origin href="${escape(source.href)}" target="_blank" rel="noopener noreferrer">${escape(source.label)}</a></div>` : '';
  const credit = media && citation && citation !== source?.href
    ? `<a class="component-reference-citation" href="${escape(citation)}" target="_blank" rel="noopener noreferrer">${t('素材出处 ↗')}</a>` : '';
  return `<section class="component-references" aria-label="${t('component.references')}">
    ${origin}${renderComponentProvenance({ author, license, locale })}${media}${credit}
  </section>`;
}

export function renderComponentPrompt({ value, editable = false, interactive = false, locale, label = translator(locale)('提示词原文') }) {
  const t = translator(locale);
  const input = interactive ? ' id="saved-component-prompt"' : '';
  const readOnly = editable ? '' : ' readonly';
  const placeholder = t(editable ? '把原站提供的提示词粘贴在这里。' : '来源未收录提示词。');
  const copy = interactive ? `<button type="button" id="copy-component-prompt">${t('复制提示词')}</button>` : '';
  const accessibleName = label ? '' : ` aria-label="${escape(t('给 Agent 的组件使用提示词'))}"`;
  const textarea = `<textarea${input} class="command-field" data-detail-prompt rows="14"${readOnly}${accessibleName} placeholder="${escape(placeholder)}">
${escape(value)}</textarea>`;
  return `<div class="component-prompt">
    ${label ? `<label>${escape(label)}${textarea}</label>` : textarea}
    <div class="component-prompt-actions">${copy}</div>
  </div>`;
}

/** Render the detail heading and actions for an interactive dialog or a linked page. */
export function renderComponentDetailChrome({ title, category, description, headingId, source, usageHref, back, locale, backLabel = translator(locale)('返回组件库') }) {
  const t = translator(locale);
  const heading = back ? 'h1' : 'h2';
  const summary = description?.trim();
  const dismiss = back
    ? `<a class="component-detail-dismiss" href="${escape(back)}" aria-label="${escape(backLabel)}" title="${escape(backLabel)}">${escape(backLabel)}</a>`
    : `<button type="button" data-close aria-label="${escape(t('关闭组件详情'))}">${t('关闭')}</button>`;
  const origin = source
    ? `<a data-component-origin href="${escape(source.href)}" target="_blank" rel="noopener noreferrer">${escape(source.label)}</a>`
    : '';
  const usage = usageHref
    ? `<a data-component-usage href="${escape(usageHref)}" target="_blank" rel="noopener noreferrer">${t('查看 Markdown')}</a>${back ? '' : `<button type="button" id="copy-agent">${t('复制使用指令')}</button>`}`
    : '';
  return `<div class="dialog-heading component-detail-heading"><div><small>${escape(category)}</small><${heading} id="${escape(headingId)}">${escape(title)}</${heading}></div>${dismiss}</div>
    ${summary ? `<p class="component-detail-note">${escape(summary)}</p>` : ''}
    <div class="component-detail-actions"><div class="component-shared-actions">${origin}${usage}</div></div>`;
}
