import { currentLocale, translator } from './i18n.mjs';
import { catalogLabel } from './catalog-i18n.mjs';
import { favoriteButton } from './favorite-button.mjs';
import { isAuthorDocumentPreview } from './component-iframe-verified.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export function soundThumbnail(label) {
  return `<span class="sound-preview"><span>${escape(label)}</span></span>`;
}

export function cardImage(url, title, ratio) {
  const size = Number.isFinite(ratio) && ratio > 0 ? ` style="aspect-ratio:${ratio}"` : '';
  return `<img data-preview-media src="${escape(url)}" alt="${escape(title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"${size}>`;
}

export function cardPreviewCaption(label) {
  return label ? `<span class="preview-chip preview-chip--caption">${escape(label)}</span>` : '';
}

export function documentPreviewThumbnail(url, frame, locale) {
  if (!isAuthorDocumentPreview(url)) return frame;
  return `<span class="component-document-thumb">${frame}<span class="component-document-caption">${translator(locale)('component.demo_in_author_docs')}</span></span>`;
}

export function cardVideo({ url, poster, title, ratio }) {
  const size = ratio ? ` style="--card-video-ratio:${ratio}"` : '';
  return `<span class="component-video-card" data-card-video="${escape(url)}"${size}>${poster ? cardImage(poster, title, ratio) : cardPlaceholder('interaction')}</span>`;
}

export function cardPlaceholder(kind = 'source', locale) {
  const t = translator(locale);
  if (kind === 'demo' || kind === 'unavailable') return `<span class="component-source-preview">${t(kind === 'demo' ? 'component.external_live_demo' : 'component.no_live_demo')}</span>`;
  if (kind === 'sound') return soundThumbnail(t('打开音效来源'));
  if (kind === 'interaction') return `<span class="component-code-card">${t('交互预览')}</span>`;
  return `<span class="component-source-preview">${t('在来源页查看预览')}</span>`;
}

function cardPlacement(id, slots) {
  if (!slots || typeof slots !== 'object' || ![Object.prototype, null].includes(Object.getPrototypeOf(slots))) {
    throw new TypeError('组件卡片位置无效。');
  }
  const entries = Object.entries(slots);
  if (!entries.length) throw new TypeError('组件卡片缺少位置。');
  const style = entries.map(([lanes, slot]) => {
    const { column, row } = slot || {};
    if (!['1', '2', '3'].includes(lanes) || !Number.isInteger(column) || column < 1 || column > Number(lanes) ||
        !Number.isSafeInteger(row) || row < 1) throw new TypeError('组件卡片位置无效。');
    return `--card-column-${lanes}:${column};--card-row-${lanes}:${row}`;
  }).join(';');
  return ` data-component-id="${id}" data-lanes="${entries.map(([lanes]) => lanes).join(' ')}" style="${style}"`;
}

/** Render the shared card. The host provides vetted URLs and locally rendered media markup. */
export function renderComponentCard({
  id, title, description, category, source, sourceHref, sourceAuthor, media, href, previewHref, previewIsAudio = false, slots, indexed = Boolean(href), collection, workbench = false, interactivePreview, canPlayAudio = false, locale = currentLocale(),
}) {
  const t = translator(locale);
  const key = escape(id);
  const name = escape(title);
  const heading = escape(title.replace(/ \| LeiBox$/, ''));
  const noteId = `${href ? 'fallback-' : ''}component-summary-${encodeURIComponent(String(id).toWellFormed())}`;
  const describedBy = description ? ` aria-describedby="${noteId}"` : '';
  const placement = slots === undefined ? '' : cardPlacement(key, slots);
  const thumbnail = indexed ? `<span class="component-thumbnail-stage">${media}</span>` : media;
  const openAttributes = `data-open-component="${key}"`;
  const thumbnailAttributes = `class="component-thumb" aria-label="${(previewIsAudio || canPlayAudio) ? t('试听') : t('预览')} ${name}"`;
  const trigger = previewHref
    ? `<a ${thumbnailAttributes} href="${escape(previewHref)}" target="_blank" rel="noopener noreferrer"${describedBy}>${thumbnail}</a>`
    : canPlayAudio
    ? `<button type="button" ${thumbnailAttributes} ${openAttributes}>${thumbnail}</button>`
    : `<div ${thumbnailAttributes} role="group">${thumbnail}</div>`;
  const stretch = !interactivePreview && !previewHref && !canPlayAudio;
  const titleAttributes = `class="component-title-control"${describedBy}`;
  const titleControl = href ? `<a ${titleAttributes} href="${escape(href)}">${heading}</a>` :
    `<button ${titleAttributes} ${openAttributes}>${heading}</button>`;
  const sourceLabel = escape(catalogLabel(source, locale));
  const sourceLink = sourceHref
    ? `<a class="component-source-name" href="${escape(sourceHref)}" target="_blank" rel="noopener noreferrer" title="${escape(sourceAuthor || source)}">${sourceLabel}</a>`
    : `<span class="component-source-name">${sourceLabel}</span>`;
  const cart = collection ? `<button type="button" class="${workbench ? 'card-action card-action--cart' : 'component-cart-add'}" data-project-add="${key}" aria-label="${escape(t(collection.inCart ? '已在项目中，继续加入其他项目 {name}' : '加入项目 {name}', { name: title }))}" aria-pressed="${Boolean(collection.inCart)}">${t(collection.inCart ? '已加入' : '加入项目')}</button>` : '';
  const heart = collection?.favoriteType ? favoriteButton(collection.favoriteType, {id, name: title}, collection.favorite) : '';
  const preview = workbench ? `<div class="favorite-surface">${trigger}</div>` : trigger;
  const actions = heart || cart ? `<div class="component-card-actions">${heart}${cart}</div>` : '';
  const usage = collection?.usage !== undefined ? `<span>${escape(t('使用 {count} 次', { count: collection.usage }))}</span>` : '';
  return `<article class="component-tile"${indexed ? ' data-indexed' : ''}${stretch ? ' data-detail-target' : ''}${placement}>
    ${preview}<h3>${titleControl}</h3><p class="component-summary" id="${noteId}">${escape(description)}</p>
    <div class="component-labels"><span>${escape(category)}</span>${sourceLink}${usage}</div>${actions}
  </article>`;
}
