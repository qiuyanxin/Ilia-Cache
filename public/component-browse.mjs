import { COMPONENT_BROWSE_GROUPS, componentBrowseCategory, resourceDirectory } from './component-categories.mjs';
import { compareComponentSources, compareComponentTitles, createSearchRanker, componentSearchFields, matchesLocalizedSearch,
  prepareSearchQuery } from './component-search.mjs';
import { categoryMatches, searchableCategoryLabels } from './search-language.mjs';
import { compareFavoriteNames } from './favorite-button.mjs';

const readPublishedSource = record => record.sourceShort || '';

export function appearsInComponentBrowse(record) {
  return resourceDirectory(record) === 'components';
}

export function componentLoadRank(record) {
  if (record.id === 'ilia-kash-card-pack' && record.catalogPreview?.kind === 'html') return 0;
  if (/^motion-prompt-\d{3}$/.test(record.id)) return 1;
  if (record.soundRecipe || record.localPoster || record.referencePreview?.kind === 'image') return 0;
  if (record.builtin || record.builtinNative || String(record.thumbnailFrame || '').startsWith('/')) return 1;
  if (record.previewPoster) return 2;
  if (record.previewVideo || record.thumbnailFrame) return 3;
  return 4;
}

export function describeComponentBrowse(records, readSource = readPublishedSource) {
  const sourceCounts = new Map();
  const subcategoryCounts = Object.create(null);
  const categoryCounts = Object.assign(Object.create(null), { '': records.length });
  for (const record of records) {
    const category = componentBrowseCategory(record);
    subcategoryCounts[category] = (subcategoryCounts[category] || 0) + 1;
    const stored = record.componentCategory;
    if (stored) categoryCounts[stored] = (categoryCounts[stored] || 0) + 1;
    const source = readSource(record);
    if (source) sourceCounts.set(source, (sourceCounts.get(source) || 0) + 1);
  }
  for (const [group, categories] of Object.entries(COMPONENT_BROWSE_GROUPS)) {
    categoryCounts[group] = categories.reduce((total, category) => total + (subcategoryCounts[category] || 0), 0);
  }
  return {
    categoryCounts, subcategoryCounts,
    sources: [...sourceCounts.keys()].sort(compareComponentSources),
  };
}

/** Old component bookmarks may now belong to one of the dedicated media directories. */
export function movedComponentDirectory(filters, records, readSource = readPublishedSource) {
  if (filters.category === '音效') return 'audio';
  if (filters.category === '动效与镜头') return 'motions';
  if (filters.category === '视觉风格') return 'photography';
  if (!filters.source) return '';
  const destinations = new Set(records.filter(record => readSource(record) === filters.source).map(resourceDirectory));
  if (destinations.has('components')) return '';
  if (destinations.has('motions')) return 'motions';
  return destinations.has('audio') ? 'audio' : '';
}

/** Keep the selected source, and narrow its categories only as far as that source supports. */
export function compatibleSourceFilters(filters, facets) {
  if (!filters.source || !filters.category) return filters;
  if (!facets.categoryCounts[filters.category]) return { ...filters, category: '', subcategory: '' };
  if (filters.subcategory && !facets.subcategoryCounts[filters.subcategory]) return { ...filters, subcategory: '' };
  return filters;
}

export function browseComponentRecords(records, { query = '', category = '', subcategory = '', source = '' } = {},
  { readSource = readPublishedSource, fuzzyFallback = false, favoritesFirst = false } = {}) {
  const group = Object.hasOwn(COMPONENT_BROWSE_GROUPS, category) ? COMPONENT_BROWSE_GROUPS[category] : undefined;
  const accepted = subcategory && group?.includes(subcategory) ? [subcategory] : group;
  const search = prepareSearchQuery(query);
  const available = records.filter(record => {
    const facet = componentBrowseCategory(record);
    return (!accepted ? categoryMatches(record.componentCategory, category) : accepted.includes(facet)) &&
      (!source || source === readSource(record));
  });
  if (search.raw) {
    const exact = available.find(record => record.id?.toLowerCase() === search.raw);
    if (exact) return [exact];
  }
  const matches = available.filter(record => matchesLocalizedSearch(search, record, [
    record.id, record.name, record.originalName, record.description, record.note, record.prompt, record.url,
    record.primarySourceAuthor, readSource(record), ...searchableCategoryLabels(componentBrowseCategory(record)),
    category, ...(record.tags || []),
  ]));
  const results = fuzzyFallback && search.terms.length && !matches.length ? available.filter(record => createSearchRanker(
    componentSearchFields(record, { source: readSource(record), category: componentBrowseCategory(record) }),
    () => record.prompt,
  )(search) >= 0) : matches;
  if (favoritesFirst) return results.sort(compareFavoriteNames);
  const nameMatch = record => {
    if (!search.raw) return 0;
    if ([record.name, record.originalName].some(name => name?.toLowerCase() === search.raw)) return 2;
    return Number(record.id?.replace(/[-_]/g, ' ').includes(search.raw) === true);
  };
  return results.sort((a, b) => nameMatch(b) - nameMatch(a) || (!search.raw ? compareComponentSources(readSource(a), readSource(b)) :
    Number(readSource(a) === 'Motion Prompt') - Number(readSource(b) === 'Motion Prompt')) ||
    (!category ? (b.usage?.length || 0) - (a.usage?.length || 0) : 0) ||
    componentLoadRank(a) - componentLoadRank(b) || compareComponentTitles(a, b));
}
