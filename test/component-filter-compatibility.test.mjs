import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import { appearsInComponentBrowse, browseComponentRecords, compatibleSourceFilters, describeComponentBrowse, movedComponentDirectory } from '../public/component-browse.mjs';
import { componentFilterQuery, movedDirectoryHref, readComponentFilters } from '../public/component-directory-url.mjs';
import { renderGroupedComponentFilters } from '../public/component-directory-controls.mjs';

const seed = JSON.parse(readFileSync(new URL('../public/seed.json', import.meta.url)));
const bencho = seed.filter(row => row.sourceShort === 'Bencho' && appearsInComponentBrowse(row));
const facets = describeComponentBrowse(bencho);

test('Bencho retains the source and closest matching category on an older shared URL', () => {
  const url = new URL('https://iliacache.org/components?source=Bencho&category=图片&subcategory=图集与相册');
  const filters = compatibleSourceFilters(readComponentFilters(url.search), facets);
  assert.equal(filters.category, '图片');
  assert.equal(filters.subcategory, '');
  assert.equal(filters.source, 'Bencho');
  assert.equal(browseComponentRecords(bencho, filters).length, 3);
  assert.equal(new URLSearchParams(componentFilterQuery(filters, url.search)).has('subcategory'), false);
  const markup = renderGroupedComponentFilters(facets, filters, { locale: 'en' });
  assert.ok(!markup.includes('data-subcategory="图集与相册"'));
  assert.ok(!markup.includes('data-cc="按钮"'));
});

test('a source that has no members of the selected category clears only that category and preserves typed queries', () => {
  const filters = { source: 'Bencho', category: '按钮', subcategory: '', query: 'absent-keyword-6875' };
  const scoped = compatibleSourceFilters(filters, facets);
  assert.deepEqual(scoped, { ...filters, category: '' });
  assert.equal(browseComponentRecords(bencho, scoped).length, 0);
  const valid = { ...filters, category: '图片', subcategory: '图片动效' };
  assert.equal(compatibleSourceFilters(valid, facets), valid);
});

test('旧音效和动效来源收藏转入对应媒体目录，仍有组件的来源保留组件目录', () => {
  assert.equal(movedComponentDirectory({ category: '音效', source: 'React Bits' }, seed), 'audio');
  assert.equal(movedComponentDirectory({ source: 'Transitions.dev' }, seed), 'motions');
  assert.equal(movedComponentDirectory({ source: 'Bencho' }, seed), '');
});

test('旧动效与镜头及视觉风格仅在分类完全匹配时迁移，并保留来源、关键词与页码', () => {
  for (const [category, expected] of [['动效与镜头', '/motions'], ['视觉风格', '/styles']]) {
    const old = new URLSearchParams({ category, source: 'Motion Prompt', q: 'light', page: '2' });
    const destination = movedComponentDirectory(readComponentFilters(old), seed);
    const target = new URL(movedDirectoryHref(destination, old), 'https://iliacache.org');
    assert.equal(target.pathname, expected);
    assert.equal(target.searchParams.get('category'), expected === '/motions' ? category : null);
    assert.equal(target.searchParams.get('tab'), expected === '/styles' ? 'photography' : null);
    for (const key of ['source', 'q', 'page']) assert.equal(target.searchParams.get(key), old.get(key));
  }
  assert.equal(movedComponentDirectory({ category: '图片', source: 'Bencho', query: '视觉风格' }, seed), '');
});

test('component IDs, English names and words from an ID find the intended item', () => {
  const items = [
    { id: 'ilia-kash-card-pack', name: 'Kash Card Pack', prompt: 'An alternative to the Holographic Card Pack' },
    { id: 'ilia-holo-pack', name: '光谱卡包', originalName: 'Holographic Card Pack' },
    { id: 'leibox-gradient-ring-cards', name: '渐变卡片环形轮播', sourceShort: 'Basit A. Khan' },
    { id: 'leibox-gradient-cover-wall', name: '渐变卡片跟随', prompt: 'Gradient during drag' },
  ];
  for (const query of ['ilia-holo-pack', 'ILIA-HOLO-PACK']) {
    assert.deepEqual(browseComponentRecords(items, { query }).map(row => row.id), ['ilia-holo-pack']);
  }
  assert.equal(browseComponentRecords(items, { query: 'gradient ring' })[0].id, 'leibox-gradient-ring-cards');
  assert.equal(browseComponentRecords(items, { query: 'Holographic Card Pack' })[0].id, 'ilia-holo-pack');
  assert.deepEqual(browseComponentRecords(items, { source: 'Basit A. Khan', query: 'ilia-holo-pack' }), []);
});
