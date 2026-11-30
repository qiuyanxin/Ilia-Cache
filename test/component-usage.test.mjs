import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildPublicCatalog } from '../lib/public-catalog.mjs';
import {
  componentUsageForUrl,
  componentUsagePath,
  formatComponentUsagePrompt,
  getComponentUsage,
  renderComponentUsageMarkdown,
} from '../public/component-usage.mjs';

const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url), 'utf8'));
const { components } = buildPublicCatalog(seed);
const origin = 'http://127.0.0.1:4317';
const stackId = 'builtin-stack-panel';

test('已验证的中英接入说明从同一组件 ID 生成路径、Markdown 与短指令', () => {
  const languages = [
    ['zh-CN', '使用条件', '验证'],
    ['en', 'Requirements', 'Verify'],
  ];
  for (const [locale, requirements, verify] of languages) {
    const usage = getComponentUsage(stackId, locale);
    const url = new URL(componentUsagePath(stackId, locale), origin);
    assert.deepEqual(componentUsageForUrl(url), usage);
    assert.equal(url.search, locale === 'zh-CN' ? '' : `?lang=${locale}`);
    const markdown = renderComponentUsageMarkdown(usage);
    assert.ok(markdown.includes(`## ${requirements}`));
    assert.ok(markdown.includes(`## ${verify}`));
    assert.ok(markdown.includes('sections: [{ rows:'));
    assert.ok(markdown.includes('npx shadcn@4.23.1 add https://kokonutui.com/r/stack-panel.json'));
    const prompt = formatComponentUsagePrompt(usage, url.href);
    assert.ok(prompt.includes(url.href));
    assert.ok(prompt.includes(stackId));
    const publicPrompt = formatComponentUsagePrompt(usage);
    assert.ok(publicPrompt.includes(`https://iliacache.org${url.pathname}${url.search}`));
    assert.doesNotMatch(publicPrompt, /localhost|127\.0\.0\.1/);
  }
});

test('接入说明只列已公开条目，列出的 MCP 文件仍遵守目录的源码权限', () => {
  const guides = components.flatMap(record => {
    const usage = getComponentUsage(record.id);
    return usage ? [{ record, usage }] : [];
  });
  assert.ok(guides.length >= 11);
  for (const { record, usage } of guides) {
    for (const language of ['zh-CN', 'en']) {
      const translated = getComponentUsage(record.id, language);
      assert.ok(translated.steps.length, record.id);
      assert.ok(translated.verify.length, record.id);
    }
    if (usage.files?.length) {
      assert.equal(record.sourcePolicy, 'bundled-source', record.id);
      for (const file of usage.files) assert.ok(record.files.includes(file), `${record.id}: ${file}`);
    }
  }
  assert.equal(getComponentUsage('private-user-item'), undefined);
  assert.equal(componentUsageForUrl(new URL('/component-usage/private-user-item.md', origin)), undefined);
  assert.equal(componentUsageForUrl(new URL('/component-usage/nested/other.md', origin)), undefined);
  assert.equal(componentUsageForUrl(new URL('/component-usage/%2e%2e.md', origin)), undefined);
});
