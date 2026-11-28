import { currentLocale, t } from './i18n.mjs';
import { catalogLabel, localizedRecord } from './catalog-i18n.mjs';
import { COMPONENT_BROWSE_GROUPS, componentBrowseCategory, styleReferenceGroup } from './component-categories.mjs';
import { hasOriginalMotionBundle, isLibraryComponent, isSoundEffect, sourceName, sourcePage } from './component-taxonomy.mjs';
import { connectCollectionPreviews, pauseCollectionPreviews } from './component-media.mjs';
import { browseComponentRecords, describeComponentBrowse } from './component-browse.mjs';
import { renderGroupedComponentFilters } from './component-directory-controls.mjs';
import { renderComponentCard } from './component-card.mjs';
import { compareFavoriteNames, esc } from './favorite-button.mjs';
import { icon } from './icons.mjs';

const ALL_SOURCES = '全部来源';
const BATCH_SIZE = 36;

function directoryCard(record, { hasInCart, thumbnail }) {
  const display = localizedRecord(record, currentLocale());
  return renderComponentCard({
    id: record.id, title: display.name, description: display.note ||
      (/leibox.*image-compare/.test(record.url) ? t('拖动分隔线比较两张图片，松开时边界自然回弹。') : display.description),
    category: catalogLabel(componentBrowseCategory(record), currentLocale()), source: sourceName(record), sourceHref: sourcePage(record),
    sourceAuthor: record.primarySourceAuthor, media: thumbnail(record), workbench: true,
    interactivePreview: hasOriginalMotionBundle(record),
    collection: {
      inCart: hasInCart(record.id), usage: record.usage?.length || 0, favorite: record.favorite,
      favoriteType: isSoundEffect(record) ? 'sound' : styleReferenceGroup(record) ? 'style' : 'component',
    },
  });
}

/** Mount the workbench gallery filters and source groups over shared card and detail controls. */
export function installWorkbenchDirectory(sheet, options) {
  const { getRecords, onAdd, onOpen, onRender, onFiltersChanged, playRecipe, toast } = options;
  let soundMode = false;
  let category = '', subcategory = '', query = '', source = '';
  let browseObserver, collectionObserver;
  const collectionGrids = new WeakSet();

  function activate(event) {
    const button = event.target.closest('[data-open-component]');
    if (!button) return;
    const record = getRecords().find(entry => entry.id === button.dataset.openComponent);
    if (!record) return;
    if (record.soundRecipe && button.classList.contains('component-thumb')) {
      playRecipe(record.soundRecipe).catch(() => toast(t('音效加载失败')));
    } else onOpen(record.id);
  }

  function fill(grid, records, favoritesFirst = false) {
    grid.classList.remove('favorite-order-grid');
    grid.replaceChildren();
    if (!records.length) {
      grid.innerHTML = `<div class="empty">${t('这里还没有组件。')}</div>`;
      return;
    }
    let shown = 0;
    const motionStart = favoritesFirst ? -1 : records.findIndex(record => sourceName(record) === 'Motion Prompt');
    const originalsEnd = !favoritesFirst && !query.trim() && sourceName(records[0]) === '原创'
      ? records.findIndex(record => sourceName(record) !== '原创') : 0;
    const loadMotion = id => options.loadOriginalMotion?.(getRecords().find(record => record.id === id));
    const sentinel = document.createElement('div');
    sentinel.className = 'component-load-sentinel';
    grid.append(sentinel);
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) append();
    }, { rootMargin: '1000px 0px' });
    function append() {
      const batch = records.slice(shown, shown + BATCH_SIZE);
      sentinel.insertAdjacentHTML('beforebegin', batch.map((record, index) =>
        ((motionStart > 0 && shown + index === motionStart) || (originalsEnd > 0 && shown + index === originalsEnd) ? '<div class="component-source-break" aria-hidden="true"></div>' : '') +
        directoryCard(record, options),
      ).join(''));
      shown += batch.length;
      connectCollectionPreviews(grid, loadMotion);
      onRender?.();
      if (shown >= records.length) {
        sentinel.remove();
        observer.disconnect();
      } else sentinel.textContent = t('已显示 {shown} / {total}', { shown, total: records.length });
    }
    append();
    if (sentinel.isConnected) observer.observe(sentinel);
    return observer;
  }

  const getFilters = () => ({ query, category, subcategory, source });
  function restore(filters) {
    ({ query = '', category = '', subcategory = '', source = '' } = filters || {});
  }
  const libraryItems = () => getRecords().filter(soundMode ? isSoundEffect : isLibraryComponent);

  function renderResults() {
    browseObserver?.disconnect();
    const favoritesFirst = !query.trim();
    browseObserver = fill(sheet.querySelector('.component-grid'),
      browseComponentRecords(libraryItems(), getFilters(), { readSource: sourceName, favoritesFirst }), favoritesFirst);
  }

  function render() {
    const all = libraryItems();
    const facets = describeComponentBrowse(all, sourceName);
    const sources = [ALL_SOURCES, ...facets.sources];
    const previousGrid = sheet.querySelector('.component-grid');
    sheet.innerHTML = `<div class="page-heading"><h1 tabindex="-1">${t(soundMode ? '音效库' : '组件库')}</h1></div>
      <div class="component-layout${soundMode ? ' sound-library-layout' : ''}"><section>
      <input id="component-search" aria-label="${soundMode ? t('搜索音效') : t('搜索组件')}" placeholder="${soundMode ? t('搜索音效…') : t('搜索组件、效果或提示词…')}" value="${esc(query)}">
       ${soundMode ? '' : renderGroupedComponentFilters(facets, getFilters())}
      <div class="component-source-filters">${sources.map(name => `<button type="button" data-source-filter="${esc(name)}" aria-pressed="${(source || ALL_SOURCES) === name}">${esc(t(name))}</button>`).join('')}</div>
      <div class="component-grid"></div></section></div>`;
    if (previousGrid) sheet.querySelector('.component-grid').replaceWith(previousGrid);
    renderResults();
  }

  function commitSearch(event) {
    if (!event.target.matches('#component-search') || event.isComposing) return;
    query = event.target.value;
    renderResults();
    onFiltersChanged?.(getFilters());
  }
  sheet.addEventListener('input', commitSearch);
  sheet.addEventListener('compositionend', commitSearch);
  sheet.addEventListener('click', event => {
    const group = event.target.closest('[data-cc],[data-subcategory]');
    if (group) {
      const byGroup = group.hasAttribute('data-cc');
      if (byGroup) category = group.dataset.cc;
      subcategory = byGroup ? '' : group.dataset.subcategory;
      render();
      if (event.detail === 0) sheet.querySelector(`${byGroup ? '[data-cc]' : '[data-subcategory]'}[aria-pressed=true]`)?.focus();
      onFiltersChanged?.(getFilters());
      return;
    }
    const selected = event.target.closest('[data-source-filter]');
    if (selected) {
      source = selected.dataset.sourceFilter === ALL_SOURCES ? '' : selected.dataset.sourceFilter;
      for (const button of sheet.querySelectorAll('[data-source-filter]')) button.setAttribute('aria-pressed', String(button === selected));
      renderResults();
      onFiltersChanged?.(getFilters());
      return;
    }
    if (event.target.closest('#add-component')) onAdd?.();
    else activate(event);
  });

  return {
    refresh(filters) { if (filters) restore(filters); render(); },
    getCategory: () => subcategory || COMPONENT_BROWSE_GROUPS[category]?.[0] || '',
    getFilters,
    setFilters(filters) {
      if (JSON.stringify(getFilters()) === JSON.stringify(filters)) return;
      restore(filters);
      render();
    },
    focusFilter(name) {
      sheet.querySelector(name === 'category' ? '[data-cc][aria-pressed=true]' : name === 'source' ?
        '[data-source-filter][aria-pressed=true]' : '#component-search')?.focus();
    },
    restoreFocus(id) {
      if (sheet.hidden) return;
      const button = [...sheet.querySelectorAll('.component-thumb[data-open-component]')]
        .find(entry => entry.dataset.openComponent === id);
      (button || sheet.querySelector('h1'))?.focus({ preventScroll: true });
    },
    setSoundMode(value) { if (value !== soundMode) { soundMode = value; restore(); } },
    pausePreviews() {
      browseObserver?.disconnect();
      const grid = sheet.querySelector('.component-grid');
      if (grid) pauseCollectionPreviews(grid);
    },
    renderCollection(grid, records) {
      collectionObserver?.disconnect();
      if (!collectionGrids.has(grid)) {
        grid.addEventListener('click', activate);
        collectionGrids.add(grid);
      }
      collectionObserver = fill(grid, [...records].sort(compareFavoriteNames), true);
    },
    stopCollection() { collectionObserver?.disconnect(); },
  };
}
