import { COMPONENT_BROWSE_GROUPS } from './component-categories.mjs';
import { COMPONENT_CATEGORIES } from './component-search.mjs';

const detailTabs = { preview: '预览', references: '参考素材', prompt: '提示词', source: '源码' };

export function componentDetailTabs({ source }) {
  return ['预览', '提示词', ...(source ? ['源码'] : [])];
}

export function readComponentDetailTab(parameters = '') {
  const key = new URLSearchParams(parameters).get('tab');
  return Object.hasOwn(detailTabs, key) ? detailTabs[key] : detailTabs.preview;
}

export function componentDetailTabQuery(tab, parameters = '') {
  const query = new URLSearchParams(parameters);
  const key = Object.keys(detailTabs).find(key => detailTabs[key] === tab);
  if (key && key !== 'preview') query.set('tab', key);
  else query.delete('tab');
  return query.size ? '?' + query : '';
}

/** Directory state carried by a website query or a local component route's fragment. */
export function readComponentFilters(parameters = '', { sources } = {}) {
  const params = new URLSearchParams(parameters);
  const requestedCategory = params.get('category') || '';
  const category = COMPONENT_CATEGORIES.includes(requestedCategory) || Object.hasOwn(COMPONENT_BROWSE_GROUPS, requestedCategory)
    ? requestedCategory : '';
  const requestedSubcategory = params.get('subcategory') || '';
  const subcategory = Object.hasOwn(COMPONENT_BROWSE_GROUPS, category) &&
    COMPONENT_BROWSE_GROUPS[category].includes(requestedSubcategory) ? requestedSubcategory : '';
  const source = params.get('source') || '';
  return {
    query: (params.get('q') || '').replace(/\0/g, ''),
    category,
    ...(subcategory ? { subcategory } : {}),
    source: !sources || sources.has(source) ? source : '',
  };
}

export function componentFilterQuery({ query, category, subcategory, source }, parameters = '') {
  const params = new URLSearchParams(parameters);
  for (const [key, value] of [['q', query], ['category', category], ['subcategory', subcategory], ['source', source]]) {
    if (typeof value === 'string' && value.trim()) params.set(key, value);
    else params.delete(key);
  }
  const encoded = params.toString();
  return encoded ? '?' + encoded : '';
}

/** Translate an old component-filter bookmark into its media directory without widening the selection. */
export function movedDirectoryHref(directory, parameters) {
  const old = new URLSearchParams(parameters);
  const next = new URLSearchParams();
  if (directory === 'photography') next.set('tab', 'photography');
  if (directory === 'motions' && old.get('category') === '动效与镜头') next.set('category', '动效与镜头');
  for (const key of ['source', 'q', 'page']) {
    const value = old.get(key);
    if (value) next.set(key, value);
  }
  const path = directory === 'photography' ? '/styles' : '/' + directory;
  return path + (next.size ? '?' + next : '');
}
