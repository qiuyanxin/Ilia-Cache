import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mixPageSources, pageSource } from '../public/page-library.mjs';
import { filterPageReferences } from '../public/page-library-view.mjs';

test('页面库默认按来源混排，不被 MotionSites 占满首屏', () => {
  const rows = [
    ...Array.from({ length: 8 }, (_, index) => ({ name: `Motion ${index}`, sourceShort: 'MotionSites' })),
    ...Array.from({ length: 2 }, (_, index) => ({ name: `Framer ${index}`, sourceShort: 'Framer' })),
    ...Array.from({ length: 3 }, (_, index) => ({ name: `21st ${index}`, sourceShort: '21st.dev' })),
  ];
  const mixed = mixPageSources(rows);
  assert.deepEqual(mixed.slice(0, 3).map(pageSource), ['21st.dev', 'Framer', 'MotionSites']);
  assert.equal(new Set(mixed.slice(0, 6).map(pageSource)).size, 3);
  assert.equal(mixed.length, rows.length);
});

test('本机页面库先排收藏，两组跨来源按名称自然排序', () => {
  const rows = [
    { name: 'Beta 10', sourceShort: 'Framer', pageCategory: 'Dashboard' },
    { name: 'Zebra', sourceShort: 'MotionSites', pageCategory: 'Dashboard', favorite: true },
    { name: '演示', originalName: 'Alpha', sourceShort: '21st.dev', pageCategory: 'Dashboard', favorite: true },
    { name: 'Beta 2', sourceShort: 'MotionSites', pageCategory: 'Dashboard' },
  ];
  assert.deepEqual(filterPageReferences(rows, { favoritesFirst: true }).map(row => row.name),
    ['演示', 'Zebra', 'Beta 2', 'Beta 10']);
  assert.deepEqual(filterPageReferences(rows, { category: 'Dashboard', source: 'MotionSites', favoritesFirst: true }).map(row => row.name),
    ['Zebra', 'Beta 2']);
});

test('页面交接按条目身份提供已登记的源码，并在中英文下保留来源', async () => {
  const { pageHandoff } = await import('../public/page-handoff.mjs');
  const { default: sources } = await import('../public/page-source-data.mjs');
  for (const [id, info] of Object.entries(sources)) {
    const url = 'https://github.com/' + info.repo;
    for (const language of ['zh-CN', 'en']) {
      const handoff = pageHandoff({ id, url, title: id }, language);
      const source = await readFile(new URL('../public' + handoff.file.codeUrl, import.meta.url), 'utf8');
      assert.ok(source.trim().length > 0 && handoff.file.license.length > 0);
      assert.ok(handoff.prompt.includes(url));
      assert.ok(handoff.archiveUrl.endsWith(info.revision + '.zip'));
    }
    assert.equal(pageHandoff({ id, url: 'https://example.org/', title: id }).file, null);
  }
  const url = 'https://motionsites.ai/?prompt=container-portfolio';
  const handoff = pageHandoff({ id: 'other', title: 'Container Portfolio', url }, 'en');
  assert.equal(handoff.file, null);
  assert.match(handoff.prompt, /MotionSites/);
  assert.ok(handoff.prompt.includes(url));
});

test('网页内嵌使用核实过的作者演示，保留登录门槛与未知来源的外链', async () => {
  const { verifiedPagePreview } = await import('../public/page-handoff.mjs');
  assert.equal(verifiedPagePreview({ id: 'page-dashboard-open-tailadmin-react', url: 'https://github.com/TailAdmin/free-react-tailwind-admin-dashboard' }), 'https://free-react-demo.tailadmin.com/');
  assert.equal(verifiedPagePreview({ id: 'page-dashboard-open-tailadmin-react', url: 'https://example.org' }), '');
  assert.equal(verifiedPagePreview({ id: 'page-21st-orbit-mail', url: 'https://21st.dev/@nextjsshop/templates/orbit-mail' }), '');
});
