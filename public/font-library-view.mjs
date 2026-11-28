import { currentLocale, t } from './i18n.mjs';
import { catalogLabel, localizedRecord } from './catalog-i18n.mjs';
import { favoriteButton } from './favorite-button.mjs';
import { icon } from './icons.mjs';
import { matchesLocalizedSearch, prepareSearchQuery } from './component-search.mjs';
import { categoryMatches, searchableCategoryLabels } from './search-language.mjs';

export const FONT_GROUPS = ['全部', '中文', '英文', '无衬线', '衬线', '展示', '手写', '等宽', '实验项目'];

const PAGE_SIZE = 72;
const ZH_SAMPLES = ['山川异域 风月同天', '设计让秩序可见', '春水碧于天', '人在画中游', '字里自有山河'];
const EN_SAMPLES = ['Form follows function', 'The quick brown fox', 'Ideas become visible', 'Design is intelligence', 'Type shapes meaning'];
const IT_SAMPLES = ['La forma segue la funzione', 'Ogni lettera ha una voce', 'Le idee prendono forma', 'Il design rende visibile l’ordine', 'La tipografia dà forma al significato'];
const SAMPLE_SELECTOR = '[data-font-css], [data-font-file]';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function cssString(value) {
  return '"' + String(value).replace(/["\\\x00-\x1f\x7f]/g, character =>
    '\\' + character.charCodeAt(0).toString(16) + ' ') + '"';
}

function webUrl(value) {
  try {
    const url = new URL(value);
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) return url.href;
  } catch {}
  return '';
}

function sortFonts(records) {
  return [...records].sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'en', {
    numeric: true, sensitivity: 'base',
  }));
}

function matchingFonts(records, group, query) {
  const search = prepareSearchQuery(query);
  return records.filter(record => (
    group === '全部' || (group === '中文' && record.chinese) ||
    (group === '英文' && !record.chinese && record.category !== '实验项目') || categoryMatches(record.category, group)
  ) && matchesLocalizedSearch(search, record, [record.name, record.source, record.note,
    ...searchableCategoryLabels(record.category)]));
}

function sampleMarkup(record, detail = false) {
  const hash = [...String(record.id || record.name)].reduce((sum, character) => (sum * 31 + character.charCodeAt(0)) >>> 0, 7);
  const samples = record.chinese ? ZH_SAMPLES : currentLocale() === 'it' ? IT_SAMPLES : EN_SAMPLES;
  const family = record.localFamily || record.cssFamily || '';
  const familyStyle = family ? 'font-family:' + cssString(family) + ',sans-serif' : '';
  const preview = webUrl(record.previewUrl);
  const file = record.fontUrl || '';
  const tag = detail ? 'div' : 'span';
  const className = detail ? 'font-detail-sample' : 'font-sample';
  return `<${tag} class="${className}" data-font-css="${escape(preview)}" data-font-file="${escape(file)}" data-font-family="${escape(family)}" style="${escape(familyStyle)}"><span>${escape(samples[hash % samples.length])}</span><b>${detail ? 'Aa 0123456789' : 'Aa 0123'}</b></${tag}>`;
}


function fontCards(records, { canCollect, isFavorite, isCollected }) {
  return records.map(record => {
    const { id, name, category, chinese, commercial } = record;
    const key = escape(id);
    const heart = isFavorite ? favoriteButton('font', record, isFavorite(record)) : '';
    const collected = Boolean(isCollected?.(record));
    const cart = canCollect ? `<button type="button" class="card-action card-action--cart" data-collect-font="${key}" aria-label="${escape(t(collected ? '移出待选 {name}' : '加入待选 {name}', { name }))}" aria-pressed="${collected}">${icon(collected ? 'check' : 'plus')}</button>` : '';
    return `<article class="font-card" data-font="${key}">
      <div class="favorite-surface">${heart}<button type="button" class="font-card-open" data-open-font="${key}" aria-label="${escape(t('查看字体 {name}', { name }))}">${sampleMarkup(record)}</button>${cart}</div>
      <button type="button" class="font-card-caption" data-open-font="${key}"><strong>${escape(name)}</strong><span class="font-meta"><span>${t(chinese ? '中文' : '英文')}</span><span>${escape(catalogLabel(category, currentLocale()))}</span><span class="font-license ${String(commercial).includes('免费商用') ? 'is-free' : ''}">${escape(catalogLabel(commercial || '版权见来源', currentLocale()))}</span></span></button>
    </article>`;
  }).join('');
}

/** Render the first division of the directory for browsers and server documents. */
export function renderFontLibrary(records, { canAdd = false, canDelete = false, canCollect = false, isFavorite } = {}) {
  const visible = sortFonts(records).slice(0, PAGE_SIZE);
  const addButton = canAdd ? `<button type="button" class="primary" id="font-add">${icon('plus')}${t('添加字体')}</button>` : '';
  const groups = FONT_GROUPS.map((group, index) => `<button type="button" data-font-group="${group}" class="${index === 0 ? 'active' : ''}" aria-pressed="${index === 0}">${escape(catalogLabel(group, currentLocale()))}</button>`).join('');
  return `<div class="page-heading"><h1>${t('字体库')}</h1>${addButton}</div>
    <div class="font-toolbar">
      <div role="search" style="flex:1;min-width:min(180px,100%)"><input id="font-search" data-command-search aria-label="${t('搜索字体')}" placeholder="${t('搜索字体或来源')}"></div>
      <div class="collection-chips">${groups}</div>
    </div>
    <div class="font-grid">${fontCards(visible, { canDelete, canCollect, isFavorite })}</div>
    <button type="button" class="font-more" id="font-more"${visible.length < records.length ? '' : ' hidden'}>${t('加载更多')}</button>`;
}

function fontDetail(record, canDelete) {
  const sourceUrl = webUrl(record.sourceUrl);
  const sourceLink = sourceUrl ? `<a class="primary font-source-link" href="${escape(sourceUrl)}" target="_blank" rel="noopener noreferrer">${t('查看来源')} ${icon('arrow-up-right')}</a>` : '';
  const deleteButton = canDelete ? `<button class="quiet" type="button" data-delete-font="${escape(record.id)}">${t('删除字体')}</button>` : '';
  return `<div class="font-detail"><div class="dialog-heading"><div><h2 id="font-detail-title">${escape(record.name)}</h2><span>${t(record.chinese ? '中文' : '英文')} · ${escape(catalogLabel(record.category, currentLocale()))}</span></div><button type="button" data-close aria-label="${t('关闭')}">${icon('close')}</button></div>${sampleMarkup(record, true)}<dl><div><dt>${t('许可')}</dt><dd>${escape(catalogLabel(record.commercial || '版权见来源', currentLocale()))}</dd></div><div><dt>${t('来源')}</dt><dd>${escape(record.source || t('未填写'))}</dd></div></dl>${record.note ? `<p>${escape(localizedRecord(record, currentLocale()).note)}</p>` : ''}<div class="dialog-actions">${deleteButton}${sourceLink}</div></div>`;
}

/** Mount onto the native directory and accept write actions from its local host. */
export function mountFontLibrary(page, { getRecords, onAdd, onDelete, onCollect, canCollect = Boolean(onCollect), isFavorite, isCollected, hydrate = false }) {
  const document = page.ownerDocument;
  const dialog = document.createElement('dialog');
  dialog.id = 'font-dialog';
  document.body.append(dialog);

  const permissions = { canAdd: Boolean(onAdd), canDelete: Boolean(onDelete), canCollect, isFavorite, isCollected };
  const fontResources = new Map();
  let records = sortFonts(getRecords());
  let byId = new Map(records.map(record => [record.id, record]));
  let group = '全部';
  let limit = PAGE_SIZE;

  function loadFont({ dataset: { fontCss, fontFile, fontFamily } }) {
    if (fontCss && !fontResources.has(fontCss)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = fontCss;
      document.head.append(link);
      fontResources.set(fontCss, link);
    }
    if (!fontFile || !fontFamily) return;
    const file = /^\/api\/assets\/[\w.-]+$/.test(fontFile) ? fontFile : webUrl(fontFile);
    const key = `${fontFamily}:${file}`;
    if (!file || fontResources.has(key)) return;
    const style = document.createElement('style');
    style.textContent = `@font-face{font-family:${cssString(fontFamily)};src:url(${cssString(file)});font-display:swap}`;
    document.head.append(style);
    fontResources.set(key, style);
  }

  const observer = new document.defaultView.IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !entry.target.isConnected) continue;
      loadFont(entry.target);
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '160px' });
  const observe = root => root.querySelectorAll(SAMPLE_SELECTOR).forEach(sample => observer.observe(sample));
  const unobserve = root => root.querySelectorAll(SAMPLE_SELECTOR).forEach(sample => observer.unobserve(sample));

  if (!hydrate) page.innerHTML = renderFontLibrary(records, permissions);
  const search = page.querySelector('#font-search');
  const grid = page.querySelector('.font-grid');
  const more = page.querySelector('#font-more');

  function renderResults(append = false) {
    const matches = matchingFonts(records, group, search.value);
    if (append) {
      grid.insertAdjacentHTML('beforeend', fontCards(matches.slice(limit - PAGE_SIZE, limit), permissions));
    } else {
      unobserve(grid);
      grid.innerHTML = fontCards(matches.slice(0, limit), permissions);
    }
    more.hidden = limit >= matches.length;
    observe(grid);
  }

  function refresh() {
    records = sortFonts(getRecords());
    byId = new Map(records.map(record => [record.id, record]));
    renderResults();
  }

  function onSearch() {
    limit = PAGE_SIZE;
    renderResults();
  }

  function openDetail(record) {
    if (!record) return;
    dialog.setAttribute('aria-labelledby', 'font-detail-title');
    dialog.innerHTML = fontDetail(record, permissions.canDelete);
    dialog.showModal();
    observe(dialog);
  }

  function onClick(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const { fontGroup, openFont, collectFont } = button.dataset;
    if (fontGroup && fontGroup !== group) {
      const previous = page.querySelector('[data-font-group].active');
      previous.classList.remove('active');
      previous.setAttribute('aria-pressed', 'false');
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');
      group = fontGroup;
      onSearch();
    } else if (button === more) {
      limit += PAGE_SIZE;
      const firstNewIndex = grid.children.length;
      renderResults(true);
      grid.children[firstNewIndex]?.querySelector('[data-open-font]').focus({ preventScroll: true });
    } else if (button.id === 'font-add') {
      dialog.removeAttribute('aria-labelledby');
      onAdd?.(dialog);
    } else if (openFont && byId.has(openFont)) {
      openDetail(byId.get(openFont));

    } else if (collectFont && byId.has(collectFont)) {
      const record = byId.get(collectFont);
      onCollect?.(record);
      const collected = Boolean(isCollected?.(record));
      button.innerHTML = icon(collected ? 'check' : 'plus');
      button.setAttribute('aria-pressed', String(collected));
      button.setAttribute('aria-label', t(collected ? '移出待选 {name}' : '加入待选 {name}', { name: record.name }));
    }
  }

  const closeDetail = event => {
    if (event.target.closest('[data-close]')) dialog.close();
    const removed = event.target.closest('[data-delete-font]')?.dataset.deleteFont;
    if (removed && byId.has(removed) && onDelete?.(byId.get(removed))) {
      dialog.close();
      refresh();
    }
  };
  const resetDialog = () => {
    if (dialog.open) return;
    unobserve(dialog);
    dialog.replaceChildren();
  };
  search.addEventListener('input', onSearch);
  page.addEventListener('click', onClick);
  dialog.addEventListener('click', closeDetail);
  dialog.addEventListener('close', resetDialog);
  if (search.value) onSearch();
  else observe(grid);

  function destroy() {
    observer.disconnect();
    search.removeEventListener('input', onSearch);
    page.removeEventListener('click', onClick);
    dialog.remove();
    for (const node of fontResources.values()) node.remove();
  }

  return { refresh, destroy, open: id => openDetail(byId.get(id)) };
}
