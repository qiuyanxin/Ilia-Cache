import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import handoffSchema from '../../docs/ilia-resource-handoff.schema.json' with { type: 'json' };
import { createPublicMcpHttpServer } from '../http.mjs';

const publicOrigin = 'https://ilia.example.com';
const previewOrigin = 'http://127.0.0.1:4399';
const panelId = 'builtin-stack-panel';
const toolName = 'get_resource_handoff';
const panelRequest = {
  kind: 'component', id: panelId, action: 'integrate',
  target: { framework: 'react', styling: 'tailwindcss' },
};

async function callHandoff(client, args) {
  const reply = await client.callTool({ name: toolName, arguments: args });
  assert.equal(Boolean(reply.isError), false, JSON.stringify(reply.content));
  assert.deepEqual(JSON.parse(reply.content[0].text), reply.structuredContent);
  return reply.structuredContent;
}

async function currentRelease(client) {
  const reply = await client.callTool({
    name: 'search_resources', arguments: { intent: panelId, kind: 'component', limit: 1 },
  });
  assert.equal(Boolean(reply.isError), false, JSON.stringify(reply.content));
  const { releaseId } = reply.structuredContent;
  assert.ok(releaseId);
  return releaseId;
}

test('公开 HTTP 交接公告同一份协议，并从指定发行版返回官方获取路径', async t => {
  const server = createPublicMcpHttpServer({ baseUrl: publicOrigin });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const client = new Client({ name: 'ilia-public-resource-handoff-test', version: '1.0.0' });
  t.after(async () => {
    await client.close();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  });
  await client.connect(new StreamableHTTPClientTransport(
    new URL(`http://127.0.0.1:${server.address().port}/mcp`),
  ));

  const { tools } = await client.listTools();
  const tool = tools.find(tool => tool.name === toolName);
  assert.equal(tool.annotations.readOnlyHint, true);
  assert.deepEqual(tool.outputSchema.properties, handoffSchema.properties);
  assert.deepEqual(tool.outputSchema.$defs, handoffSchema.$defs);
  assert.deepEqual(tool.outputSchema.then, handoffSchema.then);
  assert.deepEqual(tool.outputSchema.else, handoffSchema.else);
  assert.ok(tools.some(tool => tool.name === 'ilia_cache_get_component_handoff'));

  const releaseId = await currentRelease(client);
  const handoff = await callHandoff(client, { ...panelRequest, releaseId, locale: 'it' });
  assert.equal(handoff.releaseId, releaseId);
  assert.equal(handoff.resource.detailUrl, `${publicOrigin}/components/${panelId}`);
  assert.equal(handoff.status, 'ready');
  assert.equal(handoff.acquisition.method, 'registry');
  assert.equal(handoff.presentation.locale, 'it');
  assert.equal(handoff.presentation.markdownUrl, undefined);
  const artifact = handoff.artifacts.find(item => item.id === handoff.acquisition.artifactId);
  assert.equal(artifact.url, 'https://kokonutui.com/r/stack-panel.json');
  assert.ok(handoff.artifacts.every(item => !item.fileName));

  const sound = await callHandoff(client, {
    kind: 'sound', id: 'reactbits-sound-drawer', action: 'reference', releaseId,
  });
  assert.equal(sound.resource.kind, 'audio');
  assert.equal(sound.status, 'ready');
  assert.ok(sound.artifacts.every(item => !item.fileName));

  const bundled = await callHandoff(client, {
    kind: 'component', id: 'motion-prompt-059', action: 'reuse', releaseId,
  });
  assert.equal(bundled.status, 'ready');
  assert.equal(bundled.acquisition.method, 'file');
  for (const { fileName } of bundled.artifacts) {
    assert.ok(fileName);
    const file = await client.callTool({
      name: 'read_resource_file', arguments: { id: bundled.resource.id, name: fileName, releaseId },
    });
    assert.equal(Boolean(file.isError), false, JSON.stringify(file.content));
    assert.equal(file.structuredContent.name, fileName);
    assert.ok(file.structuredContent.text);
  }

  const releaseError = await client.callTool({
    name: toolName, arguments: { ...panelRequest, releaseId: 'stale-release' },
  });
  assert.equal(releaseError.isError, true);
  assert.match(releaseError.content[0].text, /release_changed/);

  const invalid = await client.callTool({
    name: toolName, arguments: { ...panelRequest, output: { widthPx: 0 } },
  });
  assert.equal(invalid.isError, true);
  assert.match(invalid.content[0].text, /widthPx/);
});

test('本机 stdio 交接提供动作对应的 Markdown，并保留公开权威与私人限制', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ilia-resource-handoff-'));
  const personalFile = { name: 'private-file.tsx', content: 'always-private' };
  await writeFile(path.join(dir, 'library.json'), JSON.stringify({ resources: [
    {
      id: panelId, name: '私人覆盖', caseType: '组件', files: [personalFile],
      referencePreview: { kind: 'image', url: 'https://private.example.net/image.png', sourcePageUrl: 'https://private.example.net' },
    },
    { id: 'restricted-local', name: '私人受限收藏', caseType: '组件', sourcePolicy: 'source-link-only', files: [personalFile] },
    { id: 'archived-local', name: '归档条目', caseType: '组件', archived: true },
  ] }));
  const client = new Client({ name: 'ilia-local-resource-handoff-test', version: '1.0.0' });
  t.after(async () => {
    await client.close();
    await rm(dir, { recursive: true, force: true });
  });
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../server.mjs', import.meta.url))],
    cwd: dir,
    env: { ILIACACHE_DATA_DIR: dir, ILIACACHE_PREVIEW_BASE_URL: previewOrigin, ILIACACHE_PUBLIC_BASE_URL: publicOrigin },
  }));
  await client.listTools();

  const releaseId = await currentRelease(client);
  const panel = await callHandoff(client, { ...panelRequest, releaseId });
  assert.equal(panel.releaseId, releaseId);
  assert.equal(panel.resource.detailUrl, `${publicOrigin}/components/${panelId}`);
  assert.equal(panel.presentation.markdownUrl, `${previewOrigin}/component-usage/${panelId}.md`);
  assert.doesNotMatch(JSON.stringify(panel), /always-private|private-file|private\.example\.net/);

  const reference = await callHandoff(client, {
    kind: 'component', id: panelId, action: 'reference', releaseId,
  });
  assert.equal(reference.resource.detailUrl, panel.resource.detailUrl);
  assert.equal(reference.presentation.markdownUrl, `${previewOrigin}/component-usage/${panelId}.md?action=reference`);
  assert.ok(reference.artifacts.some(item => item.role === 'preview' && item.url === 'https://private.example.net/image.png'));
  assert.doesNotMatch(JSON.stringify(reference), /always-private|private-file/);

  const restricted = await callHandoff(client, {
    kind: 'component', id: 'restricted-local', action: 'reuse', locale: 'en',
  });
  assert.equal(restricted.status, 'blocked');
  assert.equal(restricted.presentation.markdownUrl, `${previewOrigin}/component-usage/restricted-local.md?lang=en&action=reuse`);
  assert.doesNotMatch(JSON.stringify(restricted), /always-private|private-file/);

  for (const [kind, id] of [['component', 'archived-local'], ['sound', panelId]]) {
    const rejected = await client.callTool({
      name: toolName, arguments: { kind, id, action: 'reference' },
    });
    assert.equal(rejected.isError, true);
    assert.match(rejected.content[0].text, /not_found/);
  }
});
