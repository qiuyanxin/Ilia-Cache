import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createPublicMcpHttpServer } from '../http.mjs';

test('公开 Streamable HTTP 使用无会话传输，只提供公开目录和实现指南', async t => {
  const server = createPublicMcpHttpServer({ baseUrl: 'https://ilia.example.com' });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = new URL(`http://127.0.0.1:${server.address().port}/mcp`);
  const client = new Client({ name: 'ilia-public-mcp-test', version: '0.1.0' });
  t.after(async () => {
    await client.close();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  });
  await client.connect(new StreamableHTTPClientTransport(url));
  const { tools } = await client.listTools();
  assert.ok(tools.length >= 4 && tools.every(tool => tool.annotations.readOnlyHint));
  assert.equal(tools.some(({ name }) => name.includes('add_preview_candidate')), false);
  const guide = await client.callTool({ name: 'ilia_cache_list_guides', arguments: {} });
  assert.equal(guide.structuredContent.guides[0].url, 'https://ilia.example.com/components/dark-mode-toggle');
  const result = await client.callTool({
    name: 'ilia_cache_get_record', arguments: { kind: 'component', id: 'reactbits-squish-switch' },
  });
  assert.equal(result.structuredContent.summary.detailUrl, 'https://ilia.example.com/components/reactbits-squish-switch');
  assert.deepEqual(result.structuredContent.summary.preview, {
    kind: 'website_url', url: result.structuredContent.summary.detailUrl,
  });
  assert.deepEqual(result.structuredContent.files, []);
  assert.doesNotMatch(JSON.stringify(result.structuredContent), /reactbits\.dev/);
  const search = await client.callTool({
    name: 'ilia_cache_search_components', arguments: { query: 'squishswitch' },
  });
  const item = search.structuredContent.items.find(row => row.id === 'reactbits-squish-switch');
  assert.equal(item.preview.url, result.structuredContent.summary.detailUrl);
  assert.equal(item.upstreamUrl, null);
  const fromSource = await client.callTool({
    name: 'ilia_cache_search_components', arguments: { category: '图集与轮播', source: 'Bencho' },
  });
  assert.deepEqual(fromSource.structuredContent.items.map(({ id }) => id), [
    '4cbfeca4-e4db-402e-8b1f-a1aa0aa96012', 'leibox-image-accordion',
  ]);
  const handoff = await client.callTool({
    name: 'ilia_cache_get_component_handoff', arguments: { id: 'motion-prompt-059' },
  });
  assert.equal(handoff.structuredContent.summary.detailUrl, 'https://ilia.example.com/components/motion-prompt-059');
  assert.equal(handoff.structuredContent.prompt, undefined);
  assert.equal(handoff.structuredContent.usage, undefined);
  assert.doesNotMatch(JSON.stringify(handoff.structuredContent), /showheyohtaki\.github\.io/);

  const panel = await client.callTool({
    name: 'ilia_cache_get_component_handoff',
    arguments: { id: 'builtin-stack-panel', locale: 'it' },
  });
  assert.equal(Boolean(panel.isError), false, JSON.stringify(panel.content));
  assert.deepEqual(JSON.parse(panel.content[0].text), panel.structuredContent);
  const { summary, usage } = panel.structuredContent;
  assert.equal(summary.detailUrl, 'https://ilia.example.com/components/builtin-stack-panel');
  assert.equal(summary.upstreamUrl, null);
  assert.equal(panel.structuredContent.sourcePolicy, 'source-link-only');
  assert.deepEqual(panel.structuredContent.files, []);
  assert.equal(usage.locale, 'it');
  assert.equal(usage.sourceUrl, 'https://kokonutui.com/docs/navigation/stack-panel');
  assert.equal(usage.documentationUrl, 'https://kokonutui.com/docs/navigation/stack-panel.md');
  assert.equal(usage.artifactUrl, 'https://kokonutui.com/r/stack-panel.json');
  assert.equal(usage.license, 'MIT');
  assert.match(usage.licenseUrl, /dd1237fd589d7e91629cb3abb67670d37e232e04\/LICENSE$/);
  assert.match(usage.version, /dd1237fd589d7e91629cb3abb67670d37e232e04/);
  assert.equal(usage.markdownPath, '/component-usage/builtin-stack-panel.md?lang=it');
  assert.equal(usage.markdownUrl, undefined);
  assert.match(usage.markdown, /shadcn@4\.23\.1 add/);
  assert.match(usage.markdown, /@\/lib\/utils/);
  assert.ok(usage.verify.length);
  assert.match(usage.prompt, /Stack Panel/);
  assert.doesNotMatch(usage.prompt, /ilia\.example\.com/);

  const restricted = await client.callTool({
    name: 'ilia_cache_read_component_file',
    arguments: { id: 'builtin-stack-panel', name: 'stack-panel.tsx' },
  });
  assert.equal(restricted.isError, true);
  assert.match(restricted.content[0].text, /source_restricted/);

  const invalid = await fetch(url, { method: 'POST', headers: { origin: 'https://irrelevant.example.org' } });
  assert.equal(invalid.status, 403);
});
