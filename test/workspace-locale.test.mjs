import assert from 'node:assert/strict';
import test from 'node:test';
import { renderGroupedComponentFilters } from '../public/component-directory-controls.mjs';
import { componentDetailTabQuery, readComponentDetailTab } from '../public/component-directory-url.mjs';
import { resolveWorkspaceLocale, translate } from '../public/i18n.mjs';

test('语言按链接、保存偏好、中文默认的顺序选择并支持消息参数', () => {
  assert.equal(resolveWorkspaceLocale('en', 'it'), 'en');
  assert.equal(resolveWorkspaceLocale('unsupported', 'it'), 'it');
  assert.equal(resolveWorkspaceLocale('constructor', null), 'zh-CN');
  assert.equal(translate('it', '加入待选 {name}', { name: 'Pulsante' }), 'Aggiungi Pulsante alla preselezione');
  assert.equal(translate('en', '手动录入的私人标题'), '手动录入的私人标题');
});

test('意大利语分类只改变标签，保留既有筛选值和详情路由', () => {
  const originalDocument = globalThis.document;
  globalThis.document = { documentElement: { lang: 'it' } };
  try {
    const html = renderGroupedComponentFilters(
      { categoryCounts: {}, subcategoryCounts: {} },
      { category: '按钮' },
    );
    assert.match(html, /data-cc="按钮"[^>]*aria-pressed="true">Pulsanti/);
    assert.equal(componentDetailTabQuery(readComponentDetailTab('tab=prompt')), '?tab=prompt');
  } finally {
    if (originalDocument) globalThis.document = originalDocument;
    else delete globalThis.document;
  }
});
