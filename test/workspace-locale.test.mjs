import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import zh from '../public/messages-zh.mjs';
import en from '../public/messages-en.mjs';
import { renderGroupedComponentFilters } from '../public/component-directory-controls.mjs';
import { componentDetailTabQuery, readComponentDetailTab } from '../public/component-directory-url.mjs';
import { initialWorkspaceLocale, locales, resolveWorkspaceLocale, translate } from '../public/i18n.mjs';

test('本机工作台首次使用英语，链接和明确保存的中文偏好优先', () => {
  assert.deepEqual(locales, { en: 'English', 'zh-CN': '简体中文' });
  assert.equal(initialWorkspaceLocale(null, null), 'en');
  assert.equal(initialWorkspaceLocale('it', 'constructor'), 'en');
  assert.equal(initialWorkspaceLocale(null, 'zh-CN'), 'zh-CN');
  assert.equal(initialWorkspaceLocale('en', 'zh-CN'), 'en');
  assert.equal(initialWorkspaceLocale('zh', 'en'), 'zh-CN');
  assert.equal(initialWorkspaceLocale('zh-CN', 'en'), 'zh-CN');
});

test('已有交接链接保留无语言参数时的中文约定并支持消息参数', () => {
  assert.equal(resolveWorkspaceLocale(null), 'zh-CN');
  assert.equal(resolveWorkspaceLocale('en', 'it'), 'en');
  assert.equal(resolveWorkspaceLocale('unsupported', 'it'), 'zh-CN');
  assert.equal(resolveWorkspaceLocale('constructor', null), 'zh-CN');
  assert.equal(translate('en', '加入待选 {name}', { name: 'Button' }), en[Object.keys(zh).find(key => zh[key] === '加入待选 {name}')].replace('{name}', 'Button'));
  assert.equal(translate('en', '手动录入的私人标题'), '手动录入的私人标题');
});

test('英语分类只改变标签，保留既有筛选值和详情路由', () => {
  const originalDocument = globalThis.document;
  globalThis.document = { documentElement: { lang: 'en' } };
  try {
    const html = renderGroupedComponentFilters(
      { categoryCounts: {}, subcategoryCounts: {} },
      { category: '按钮' },
    );
    assert.match(html, /data-cc="按钮"[^>]*aria-pressed="true">Buttons/);
    assert.equal(componentDetailTabQuery(readComponentDetailTab('tab=prompt')), '?tab=prompt');
  } finally {
    if (originalDocument) globalThis.document = originalDocument;
    else delete globalThis.document;
  }
});

test('静态界面用显式消息键，中英两种语言包含同一组键', () => {
  assert.deepEqual(Object.keys(en), Object.keys(zh));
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
  assert.equal(translate('en', 'projects.add_resource', { name: 'Button' }), en['projects.add_resource'].replace('{name}', 'Button'));
  assert.equal(translate('zh-CN', 'projects.add_resource', { name: '上传按钮' }), '加入项目 上传按钮');
  assert.equal(translate('en', '我收藏的按钮'), '我收藏的按钮');
});
