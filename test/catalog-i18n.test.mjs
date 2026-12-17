import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildPublicCatalog } from '../lib/public-catalog.mjs';
import { canonicalCatalogLabel, catalogLabel, localizedRecord, localizedSearchFields } from '../public/catalog-i18n.mjs';

const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url), 'utf8'));
const { components } = buildPublicCatalog(seed);

test('首访英文可按目录译名检索，保留原始名称和来源', () => {
  for (const [id, title] of [
    ['interaction-anandita-toggle', 'Sun and moon glow switch'],
    ['interaction-teymr-soft-slider', 'Recessed soft slider'],
  ]) {
    const source = components.find(item => item.id === id);
    const display = localizedRecord(source, 'en');
    assert.equal(display.title, title);
    assert.ok(localizedSearchFields(source).includes(title));
    assert.equal(display.originalName, source.originalName);
    assert.equal(display.sourcePageUrl, source.sourcePageUrl);
    assert.equal(localizedRecord(source, 'zh-CN').title, source.title);
    assert.equal(localizedRecord({ ...source, id: 'private' }, 'en').title, source.title);
    assert.equal(localizedRecord({ ...source, title: '我的开关' }, 'en').title, '我的开关');
  }
  const icons = seed.find(item => item.id === 'website-open-logo-simple-icons');
  assert.match(localizedRecord(icons, 'en').use, /license/);
});

test('公开网站说明可用英文和意大利文阅读', async () => {
  const summaries = JSON.parse(await readFile(new URL('../public/site-summaries.json', import.meta.url), 'utf8'));
  const domains = ['museumdepartment.com', 'ai-project-cases.app.workbuddy.host', 'lilian.world', 'x.com', 'lemomo-ai.github.io', 'collectui.com'];
  for (const domain of domains) {
    const source = summaries[domain];
    for (const locale of ['en', 'it']) {
      const display = localizedRecord(source, locale);
      for (const field of ['finds', 'use', 'description']) {
        assert.ok(display[field], domain + ' ' + field);
        assert.doesNotMatch(display[field], /\p{Script=Han}/u, domain + ' ' + locale + ' ' + field);
      }
    }
  }
});

test('catalog display localizes titles, descriptions and categories without changing the source record', () => {
  const record = components.find(item => item.id === 'ilia-motion-stickydate');
  const english = localizedRecord(record, 'en');
  const italian = localizedRecord(record, 'it');

  assert.equal(english.title, 'Sticky Date');
  assert.equal(italian.title, 'Data fissa in alto');
  assert.match(italian.description, /colonna stretta/);
  assert.equal(italian.category, 'Scorrimento e transizioni di pagina');
  for (const field of ['id', 'sourcePageUrl', 'originalName', 'license', 'sourcePolicy', 'files', 'prompt']) {
    assert.equal(italian[field], record[field]);
  }
  assert.equal(record.title, '日期吸顶');
});

test('catalog localization preserves private text and user edits', () => {
  const record = components.find(item => item.id === 'ilia-motion-stickydate');
  const changed = { ...record, title: '用户修改的标题', description: '用户自己的说明', note: '我的原始笔记' };
  const display = localizedRecord(changed, 'it');

  assert.equal(display.title, changed.title);
  assert.equal(display.description, changed.description);
  assert.equal(display.note, changed.note);
  assert.deepEqual(localizedRecord(changed, 'zh-CN'), changed);
});

test('catalog labels are reversible and search fields are independent of display language', () => {
  const record = seed.find(item => item.id === 'ilia-motion-stickydate');
  const aliases = localizedSearchFields(record);
  assert.ok(aliases.includes('Sticky Date'));
  assert.ok(aliases.includes('Data fissa in alto'));
  assert.ok(aliases.includes('Scorrimento e transizioni di pagina'));
  assert.equal(catalogLabel('无衬线', 'it'), 'Senza grazie');
  assert.equal(canonicalCatalogLabel('  SENZA GRAZIE  '), '无衬线');
  assert.equal(canonicalCatalogLabel('personal label'), 'personal label');
});

test('bundled notes are translated for display while the original prompt is untouched', () => {
  const record = seed.find(item => item.id === 'builtin-pull-cord');
  const italian = localizedRecord(record, 'it');
  assert.match(italian.note, /cordicella/);
  assert.equal(italian.prompt, record.prompt);
});

test('components that share a Chinese title retain their individual upstream names', () => {
  const records = components.filter(item => item.title === '数字递增');
  assert.ok(records.length > 1);
  assert.deepEqual(records.map(record => localizedRecord(record, 'en').title), records.map(record => record.originalName));
});
