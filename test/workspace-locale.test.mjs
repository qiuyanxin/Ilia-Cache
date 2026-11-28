import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import zh from '../public/messages-zh.mjs';
import en from '../public/messages-en.mjs';
import it from '../public/messages-it.mjs';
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

test('静态界面用显式消息键，三种语言包含同一组键', () => {
  assert.deepEqual(Object.keys(en), Object.keys(zh));
  assert.deepEqual(Object.keys(it), Object.keys(zh));
  const shell = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const shellKeys = [...shell.matchAll(/ data-i18n(?:-[a-z-]+)?="([^"]+)"/g)].map(match => match[1]);
  assert.ok(shellKeys.includes('workspace.primary_navigation'));
  assert.ok(shellKeys.includes('library.search_placeholder'));
  assert.ok(shellKeys.includes('learning.prompt_placeholder'));
  for (const key of shellKeys) assert.ok(Object.hasOwn(zh, key), key);
});

test('稳定消息键保留参数，旧标签与既有外部内容仍可读取', () => {
  assert.equal(translate('en', 'nav.components'), 'Components');
  assert.equal(translate('en', '组件库'), 'Components');
  assert.equal(translate('it', 'projects.add_resource', { name: 'Pulsante' }), 'Aggiungi Pulsante a un progetto');
  assert.equal(translate('zh-CN', 'projects.add_resource', { name: '上传按钮' }), '加入项目 上传按钮');
  assert.equal(translate('en', '我收藏的按钮'), '我收藏的按钮');
});
