import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { buildPublicBrowseCatalog } from '../lib/public-browse-catalog.mjs';
import { buildPublicCatalog } from '../lib/public-catalog.mjs';
import { buildPublicFontCatalog } from '../lib/public-font-catalog.mjs';
import { buildPublicMaterialInventory } from '../lib/public-material-catalog.mjs';
import { resourceDirectory, styleReferenceGroup } from '../public/component-categories.mjs';
import { isComponentRecord } from '../public/component-taxonomy.mjs';
import { referencesByStyle } from '../public/visual-reference-view.mjs';

test('七类公开目录使用与工作台相同的素材 ID 和视觉参考去重规则', async () => {
  const [seed, summaries, fonts, styles] = await Promise.all(
    ['seed', 'site-summaries', 'font-catalog', 'design-styles'].map(async name =>
      JSON.parse(await readFile(new URL('../public/' + name + '.json', import.meta.url), 'utf8'))));
  const browse = { ...buildPublicBrowseCatalog(seed, summaries), fonts: buildPublicFontCatalog(fonts), styles };
  const { components } = buildPublicCatalog(seed);
  const inventory = buildPublicMaterialInventory(browse, components);

  const records = seed.filter(row => isComponentRecord(row));
  const ids = list => list.map(row => row.id).sort();
  for (const directory of ['components', 'motions', 'audio']) {
    assert.deepEqual(inventory[directory], ids(records.filter(row => resourceDirectory(row) === directory)));
  }
  const references = records.filter(styleReferenceGroup);
  const linked = referencesByStyle(styles, references);
  assert.deepEqual(inventory.styles, ids([...styles, ...references.filter(row => !linked.has(row.id))]));
  assert.ok(references.some(row => inventory.motions.includes(row.id) && inventory.styles.includes(row.id)));
  assert.ok(linked.size > 0);
  for (const [referenceId, styleId] of linked) {
    assert.ok(inventory.styles.includes(styleId));
    assert.ok(!inventory.styles.includes(referenceId));
  }
  assert.deepEqual(inventory.websites, ids(browse.websites));
  assert.deepEqual(inventory.fonts, ids(fonts));
  assert.deepEqual(inventory.pages, ids(browse.pages));
  assert.deepEqual(buildPublicMaterialInventory(browse, components.toReversed()), inventory);
});

test('相同条目数无法掩盖重复 ID', () => {
  const browse = { websites: [], pages: [{ id: 'page-a' }, { id: 'page-a' }], fonts: [], styles: [] };
  assert.throws(() => buildPublicMaterialInventory(browse, []), /重复 ID：pages/);
});
