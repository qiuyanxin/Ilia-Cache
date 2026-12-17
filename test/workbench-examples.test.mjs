import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { items } from '../public/studio/items.mjs';
import { searchableWorkbenchRecords } from '../public/workbench-directory.mjs';
import { createLocalComponentActions } from '../public/local-component-actions.mjs';
import {
  matchesWorkbenchSource, personalWorkbenchVariant, preferPersonalPreview,
  workbenchExampleFor, workbenchPromptKey,
} from '../public/workbench-examples.mjs';

const seed = new Map(JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url), 'utf8'))
  .map(record => [record.id, record]));
const components = items.filter(item => item.category === 'Components');
const saved = seed.get('designbookmark-db-jelly-slider');

test('本机标准组件保留全部独立样例，生成链接只给组件', () => {
  assert.equal(components.length, 407);
  for (const item of items) {
    const record = seed.get(item.id);
    if (item.category === 'Components') assert.ok(record, item.id);
    assert.equal(workbenchPromptKey(item.id), item.category === 'Components' ? item.key : undefined);
    if (!record) continue;
    const original = structuredClone(record);
    assert.equal(workbenchExampleFor(record), item, item.id);
    assert.equal(preferPersonalPreview(record), false, item.id);
    assert.ok(searchableWorkbenchRecords([record], 'Ilia Prompt')[0].tags.includes('Ilia Prompt'));
    assert.deepEqual(record, original, item.id);
  }
});

test('同 ID 的个人修订、源码和不同来源不借用公开样例或检索别名', () => {
  const personalUrl = 'https://example.invalid/my-component';
  const variants = [
    { componentRevision: 'edited' }, { customFiles: true }, { filePackage: 'local-example' },
    { files: [{ name: 'index.html', content: '<p>local</p>' }] }, { sourceRevision: 'local' },
    { sourcePageUrl: personalUrl }, { sourceUrl: personalUrl }, { primarySourceUrl: personalUrl },
    { url: personalUrl },
  ];
  for (const item of components) {
    const original = seed.get(item.id);
    const records = variants.map(change => ({ ...original, ...change }));
    const searched = searchableWorkbenchRecords(records, 'Ilia Prompt');
    assert.equal(searchableWorkbenchRecords(records, ''), records);
    for (const [i, record] of records.entries()) {
      assert.equal(workbenchExampleFor(record), undefined, item.id);
      assert.equal(personalWorkbenchVariant(record), true, item.id);
      assert.equal(preferPersonalPreview(record), true, item.id);
      assert.equal(searched[i], record, item.id);
    }
  }
});

test('本机与 Markdown 共用来源和附件校验，个人版本不触发自动读取', async () => {
  const actions = createLocalComponentActions({});
  assert.ok(matchesWorkbenchSource(saved, saved.sourcePageUrl));
  for (const patch of [
    { componentRevision: 'edited' }, { customFiles: true }, { filePackage: 'local-example' },
    { files: [{ name: 'index.html', content: '<p>local</p>' }] },
    { sourcePageUrl: 'https://example.invalid/private' },
  ]) {
    const record = { ...saved, ...patch };
    assert.equal(matchesWorkbenchSource(record, saved.sourcePageUrl), false);
    assert.equal(await actions.publishedMaterial(record), undefined);
    assert.equal(actions.shouldReadSource(record), false);
  }
  const local = { ...saved, id: 'private-only-id', name: 'My work' };
  assert.equal(personalWorkbenchVariant(local), false);
  assert.equal(workbenchExampleFor(local), undefined);
  assert.equal(workbenchPromptKey(local.id), undefined);
});

test('旧编辑器改名保留个人详情，无版本号的笔记或提示词仍保留原文', () => {
  const renamed = { ...saved, name: 'New name', files: [], sourceUrl: '' };
  assert.equal(workbenchExampleFor(renamed), undefined);
  assert.equal(preferPersonalPreview(renamed), false);
  const notes = { ...saved, note: 'My note', prompt: 'My prompt', favorite: true };
  const snapshot = structuredClone(notes);
  assert.equal(workbenchExampleFor(notes)?.id, saved.id);
  const [projection] = searchableWorkbenchRecords([notes], 'Ilia Prompt');
  assert.equal(projection.prompt, snapshot.prompt);
  assert.equal(projection.note, snapshot.note);
  assert.deepEqual(notes, snapshot);
});

