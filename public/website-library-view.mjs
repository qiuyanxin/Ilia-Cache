import { currentLocale, translator } from './i18n.mjs';
import { catalogLabel, localizedRecord } from './catalog-i18n.mjs';
import { SITE_CATEGORIES, sitePreviewRank, validPublicWebUrl } from './catalog.mjs';
import { compareFavoriteNames } from './favorite-button.mjs';
import { matchesLocalizedSearch, prepareSearchQuery } from './component-search.mjs';
import { categoryMatches, searchableCategoryLabels } from './search-language.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export const WEBSITE_FILTERS = ['全部', '有源码', '有提示词', '免费', '有收藏'];
export const WEBSITE_SORTS = [['name', '名称 A–Z'], ['new', '最新添加'], ['default', '收藏顺序']];
export const websiteTitle = site => site.name || site.title || site.domain;

const cleanSummary = text => String(text || '').replace(/；?本次原站[^。]*[。]?/g, '')
  .replace(/，项目内容待复核[。]?/g, '').replace(/，内容需打开复核[。]?/g, '')
  .replace(/原收藏是一处/, '').replace(/原笔记记录为/, '');

export function websiteCategories(sites) {
  return [...new Set([...SITE_CATEGORIES, ...sites.map(site => site.category).filter(Boolean)])];
}

function websiteHasCases(site) {
  if (site.cases) return site.cases.length > 0;
  return (site.links || []).some(link => {
    const href = validPublicWebUrl(link.url);
    if (!href) return false;
    const { pathname, search } = new URL(href);
    return pathname !== '/' || Boolean(search);
  });
}

export function readWebsiteFilters(params, sites) {
  const category = params.get('category') || '';
  const filter = params.get('filter') || WEBSITE_FILTERS[0];
  const order = params.get('sort') || WEBSITE_SORTS[0][0];
  return {
    query: (params.get('q') || '').slice(0, 200),
    category: websiteCategories(sites).includes(category) ? category : '',
    filter: WEBSITE_FILTERS.includes(filter) ? filter : WEBSITE_FILTERS[0],
    order: WEBSITE_SORTS.some(([value]) => order === value) ? order : WEBSITE_SORTS[0][0],
    layout: params.get('layout') === 'deck' ? 'deck' : 'list',
    selected: params.get('site') || '',
  };
}

export function filterWebsites(sites, { query = '', category = '', filter = '全部', order = 'name', view = 'all', favoritesFirst = false } = {}) {
  const search = prepareSearchQuery(query);
  const result = sites.filter(site => {
    if ((view === 'favorites' && !site.favorite) || (view === 'cases' && !websiteHasCases(site))) return false;
    if (!categoryMatches(site.category, category)) return false;
    if (filter === '有源码' && !site.gets?.includes('源码')) return false;
    if (filter === '有提示词' && !site.gets?.includes('提示词')) return false;
    if (filter === '免费' && site.cost !== '免费') return false;
    if (filter === '有收藏' && !websiteHasCases(site)) return false;
    if (!search.raw) return true;
    const related = site.members || site.links || [];
    return matchesLocalizedSearch(search, site, [websiteTitle(site), site.domain, site.description, site.finds, site.use,
      ...searchableCategoryLabels(site.category), ...(site.tags || []),
      ...related.flatMap(item => [item.name || item.title, item.note, item.url])]);
  });
  if (favoritesFirst && order === 'name') return result.sort((a, b) => compareFavoriteNames(a, b, websiteTitle));
  return result.sort((a, b) => sitePreviewRank(a) - sitePreviewRank(b) ||
    (order === 'new' ? (b.created || '').localeCompare(a.created || '') :
      order === 'name' ? websiteTitle(a).localeCompare(websiteTitle(b)) : 0));
}

function directoryControl(key, value, label, { active, href, ariaLabel } = {}) {
  const data = `data-${key}="${escape(value)}"`;
  const aria = ariaLabel ? ` aria-label="${escape(ariaLabel)}"` : '';
  const selected = active ? ' class="active"' : '';
  if (href) return `<a href="${escape(href)}" ${data}${aria}${selected}${active ? ' aria-current="true"' : ''}>${escape(label)}</a>`;
  return `<button type="button" ${data}${aria}${selected}${active === undefined ? '' : ' aria-pressed="' + active + '"'}>${escape(label)}</button>`;
}

function previewControl(site, t, previewHref) {
  const label = t('预览网站');
  return directoryControl('web-preview', site.id, label, { href: previewHref?.(site.id), ariaLabel: label + ' · ' + websiteTitle(site) });
}

export function canPreviewPublicWebsite(source, currentUrl) {
  const url = new URL(source);
  const current = new URL(currentUrl);
  return url.protocol === 'https:' && url.origin !== current.origin;
}

export function renderWebsiteRows(sites, { selected = '', actions = () => '', tooltipId = '', preview = false, previewHref, locale = currentLocale() } = {}) {
  const t = translator(locale);
  if (!sites.length) return `<div class="empty">${t('没有匹配的网站，换个关键词试试。')}</div>`;
  return sites.map(site => {
    const { id, url, category, cost } = site;
    const display = localizedRecord(site, locale);
    const title = websiteTitle(display);
    const tooltip = tooltipId ? ' aria-describedby="' + escape(tooltipId) + '"' : '';
    return `<article class="resource-row${id === selected ? ' selected' : ''}" data-site="${escape(id)}">
      <span class="resource-icon">${escape(title.slice(0, 1))}</span>
      <div class="resource-body"><h3><a class="site-link" href="${escape(validPublicWebUrl(url))}" target="_blank" rel="noopener noreferrer" data-home="${escape(id)}"${tooltip}>${escape(title)} <span class="link-arrow">↗</span></a></h3>
      <p class="site-finds">${escape(cleanSummary(display.finds || display.description))}</p><p class="site-use">${escape(cleanSummary(display.use))}</p>
      <div class="metadata"><span>${escape(catalogLabel(category, locale))}</span><span>·</span><span>${escape(cost === '待核实' ? '' : t(cost))}</span></div></div>${preview ? '<div class="site-row-actions">' + previewControl(site, t, previewHref) + '</div>' : actions(site)}</article>`;
  }).join('');
}

export function renderWebsiteCards(sites, { screenshot, actions = () => '', previewHref, locale = currentLocale() } = {}) {
  const t = translator(locale);
  return `<div class="website-card-grid">${sites.map(site => {
    const display = localizedRecord(site, locale);
    const title = websiteTitle(display);
    const url = escape(validPublicWebUrl(site.url));
    const image = screenshot?.(site);
    const preview = image
      ? `<img loading="lazy" src="${escape(image)}" alt="${escape(title)}">`
      : `<div class="case-media-empty"><span aria-hidden="true">↗</span><p>${escape(site.domain)}</p></div>`;
    return `<article class="website-card"><div class="favorite-surface"><a href="${url}" target="_blank" rel="noopener noreferrer">${preview}</a>${actions(site)}</div>
      <div><h3><a href="${url}" target="_blank" rel="noopener noreferrer">${escape(title)}</a></h3>
      <p>${escape(display.finds || display.description)}</p><span>${escape(catalogLabel(site.category, locale))}</span>
      ${previewControl(site, t, previewHref)}</div></article>`;
  }).join('')}</div>`;
}

export function renderWebsiteLayoutSwitch(layout, locale = currentLocale(), hrefFor) {
  const t = translator(locale);
  return `<div class="view-switch">${['list', 'deck'].map(mode => directoryControl('layout', mode, t(mode === 'list' ? '列表' : '卡片'), { active: layout === mode, href: hrefFor?.(mode) })).join('')}</div>`;
}

export function renderWebsiteInspector(site, { actions = () => '', canFrame = () => false, locale = currentLocale() } = {}) {
  const t = translator(locale);
  const source = site && validPublicWebUrl(site.url);
  if (!source) return '';
  const title = websiteTitle(localizedRecord(site, locale));
  const label = escape(t('网站预览') + ' · ' + title);
  const sourceLink = `<a href="${escape(source)}" target="_blank" rel="noopener noreferrer">${t('打开原站 ↗')}</a>`;
  const frame = canFrame(source)
    ? `<iframe class="site-live" title="${label}" src="${escape(source)}" sandbox="allow-scripts" referrerpolicy="no-referrer" loading="lazy"></iframe>`
    : `<div class="site-embed-fallback"><p>${t('在原站查看预览')}</p>${sourceLink}</div>`;
  const links = [...new Map((site.links || []).flatMap(link => {
    const url = validPublicWebUrl(link.url);
    return url && url !== source ? [[url, link.title]] : [];
  })).entries()];
  return `<div class="site-preview-heading"><h2>${escape(title)}</h2><div class="site-preview-actions">${sourceLink}</div></div>
    <div class="site-live-wrap favorite-surface">${frame}${actions(site)}</div>
    ${links.length ? `<ul class="website-source-links">${links.map(([url, name]) => `<li><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(name)} ↗</a></li>`).join('')}</ul>` : ''}`;
}

export function renderWebsiteDirectory(sites, options) {
  const { state, rows, path, actions, canFrame, locale = currentLocale() } = options;
  const t = translator(locale);
  const { query, category, filter, order, layout, selected } = state;
  const shown = rows.find(site => site.id === selected) || rows[0];
  const isDeck = layout === 'deck';
  const parameters = { q: query, category, filter: filter === WEBSITE_FILTERS[0] ? '' : filter,
    sort: order === WEBSITE_SORTS[0][0] ? '' : order, layout: isDeck ? layout : '' };
  const href = changes => {
    const search = new URLSearchParams(Object.entries({ ...parameters, ...changes }).filter(([, value]) => value));
    return path + (search.size ? '?' + search : '');
  };
  const keep = except => Object.entries(parameters).filter(([key, value]) => key !== except && value)
    .map(([key, value]) => `<input type="hidden" name="${key}" value="${escape(value)}">`).join('');
  const previewHref = site => href({ site, layout: '' }) + '#website-preview';
  return `<div class="page-heading"><div><h1>${t('网站')}</h1></div><span class="collection-count">${sites.length}</span></div>
    <form class="searchbar" action="${escape(path)}" method="get">${keep('q')}<span aria-hidden="true">⌕</span><input id="website-directory-search" name="q" data-command-search aria-label="${t('搜索收藏')}" placeholder="${t('搜索名称、风格、组件或笔记…')}" value="${escape(query)}"><kbd>⌘ K</kbd></form>
    <div class="filterbar"><div data-website-categories><nav aria-label="${t('按用途浏览')}">${['', ...websiteCategories(sites)].map(name =>
      directoryControl('category', name, name ? catalogLabel(name, locale) : t('全部用途'), { href: href({ category: name }), active: name === category })).join('')}</nav></div>
    <div class="filters">${WEBSITE_FILTERS.map(name => directoryControl('filter', name, t(name), { active: name === filter, href: href({ filter: name === WEBSITE_FILTERS[0] ? '' : name }) })).join('')}</div>
    <form action="${escape(path)}" method="get" class="website-sort-form">${keep('sort')}<label class="sort-label">${t('排序')} <select aria-label="${t('排序')}" name="sort" data-website-sort>${WEBSITE_SORTS.map(([value, name]) => `<option value="${value}"${value === order ? ' selected' : ''}>${t(name)}</option>`).join('')}</select></label><button type="submit" aria-label="${t('排序')}">↵</button></form></div>
    <div class="library-layout${isDeck ? ' website-grid-mode' : ''}"><section class="resource-index" aria-label="${t('收藏列表')}"><div class="list-head"><span data-website-count aria-live="polite">${t('{count} 个网站',{count:rows.length})}</span></div>${renderWebsiteLayoutSwitch(layout, locale, mode => href({ layout: mode === 'list' ? '' : mode }))}
    <div data-website-deck${isDeck ? '' : ' hidden'}>${isDeck ? renderWebsiteCards(rows, { actions, locale, previewHref }) : ''}</div>
    <div data-website-list${isDeck ? ' hidden' : ''}>${isDeck ? '' : renderWebsiteRows(rows, { selected: shown?.id, preview: true, locale, previewHref })}</div></section>
    <aside id="website-preview" class="inspector" aria-label="${t('网站预览')}" aria-live="polite"${isDeck ? ' hidden' : ''}>${isDeck ? '' : renderWebsiteInspector(shown, { actions, canFrame, locale })}</aside></div>`;
}
