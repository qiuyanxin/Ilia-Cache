import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { AjvJsonSchemaValidator } from '@modelcontextprotocol/sdk/validation/ajv';
import handoffSchema from '../../docs/ilia-resource-handoff.schema.json' with { type: 'json' };
import { createPublicMcpHttpServer } from '../http.mjs';
import { createPublishedCatalog } from '../public-catalog-adapter.mjs';
import { createMcpServer } from '../tools.mjs';

const publicOrigin = 'https://ilia.example.com';
const previewOrigin = 'http://127.0.0.1:4399';
const panelId = 'builtin-stack-panel';
const toolName = 'get_resource_handoff';
const { $schema, ...draft7HandoffSchema } = handoffSchema;
const validateHandoff = new AjvJsonSchemaValidator().getValidator(draft7HandoffSchema);
const panelRequest = {
  kind: 'component', id: panelId, action: 'integrate',
  target: { framework: 'react', styling: 'tailwindcss' },
};

async function callHandoff(client, args) {
  const reply = await client.callTool({ name: toolName, arguments: args });
  assert.equal(Boolean(reply.isError), false, JSON.stringify(reply.content));
  assert.deepEqual(JSON.parse(reply.content[0].text), reply.structuredContent);
  const validation = validateHandoff(reply.structuredContent);
  assert.ok(validation.valid, validation.errorMessage);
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

  for (const [kind, id, expectedUrl] of [
    ['website', 'site:designeer.xyz', 'https://designeer.xyz/'],
    ['page', 'page-dashboard-open-tabler', 'https://preview.tabler.io/'],
    ['font', 'qiji-font', 'https://github.com/LingDong-/qiji-font'],
  ]) {
    const search = await client.callTool({ name: 'search_resources', arguments: { intent: id, kind } });
    assert.equal(search.structuredContent.eligible[0].id, id);
    assert.equal(search.structuredContent.releaseId, releaseId);
    const handoff = await callHandoff(client, { kind, id, action: 'reference', releaseId });
    assert.equal(handoff.resource.kind, kind);
    assert.equal(handoff.releaseId, releaseId);
    assert.equal(handoff.artifacts[0].url, expectedUrl);
    assert.equal(handoff.verification.evidence, undefined);
  }
  const font = await callHandoff(client, { kind: 'font', id: 'qiji-font', action: 'reuse', releaseId });
  assert.equal(font.acquisition.method, 'file');
  assert.equal(font.artifacts[0].license, 'SIL Open Font License 1.1');
  assert.match(font.artifacts[0].url, /releases\/download\/0\.0\.4\/qiji-combo\.woff2$/);
  const restrictedPage = await callHandoff(client, {
    kind: 'page', id: 'page-dashboard-open-tabler', action: 'reuse', releaseId,
  });
  assert.deepEqual([restrictedPage.status, restrictedPage.reason.code, restrictedPage.reason.fallbackAction],
    ['blocked', 'restricted', 'reference']);
  for (const [kind, id] of [['asset', 'c000-9876.png'], ['lesson', 'private-lesson']]) {
    const reply = await client.callTool({ name: toolName, arguments: { kind, id, action: 'reference', releaseId } });
    assert.equal(reply.isError, true);
    assert.match(reply.content[0].text, /not_found/);
    assert.doesNotMatch(reply.content[0].text, /127\.0\.0\.1|\/api\/assets/);
  }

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
  const attachments = [['c000-9876.png', 'image', 'image/png'], ['c000-9877.mp4', 'video', 'video/mp4'],
    ['c000-9878.wav', 'audio', 'audio/wav'], ['c000-9879.bin', 'file', 'application/octet-stream']];
  await mkdir(path.join(dir, 'assets'));
  await Promise.all(attachments.map(([id]) => writeFile(path.join(dir, 'assets', id), 'test attachment')));
  await writeFile(path.join(dir, 'library.json'), JSON.stringify({ resources: [
    {
      id: panelId, name: '私人覆盖', caseType: '组件', files: [personalFile],
      referencePreview: { kind: 'image', url: 'https://private.example.net/image.png', sourcePageUrl: 'https://private.example.net' },
    },
    { id: 'restricted-local', name: '私人受限收藏', caseType: '组件', sourcePolicy: 'source-link-only', files: [personalFile] },
    { id: 'archived-local', name: '归档条目', caseType: '组件', archived: true },
  ], inbox: [{ id: 'private-prompt', title: '图像提示词', category: '图片提示词', text: '主体与镜头方向' }],
  lessons: [{ id: 'private-lesson', title: '动效笔记', explanation: '记下焦点恢复规则' }],
  projects: [{ id: 'private-project', name: '测试项目', componentIds: [panelId] }],
  }));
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

  for (const [id, kind, mediaType] of attachments) {
    const handoff = await callHandoff(client, { kind: 'asset', id, action: 'reference', releaseId });
    assert.equal(handoff.resource.kind, kind);
    assert.equal(handoff.releaseId, undefined);
    assert.deepEqual(handoff.artifacts[0], { id: 'local-attachment', role: 'preview',
      url: `${previewOrigin}/api/assets/${id}`, mediaType });
    const reuse = await callHandoff(client, { kind: 'asset', id, action: 'reuse' });
    assert.equal(reuse.reason.code, 'restricted');
    assert.equal(reuse.artifacts, undefined);
  }

  for (const [lookup, id, kind, text] of [['capture', 'private-prompt', 'prompt', '主体与镜头方向'],
    ['lesson', 'private-lesson', 'note', '记下焦点恢复规则']]) {
    const handoff = await callHandoff(client, { kind: lookup, id, action: 'reference', releaseId });
    assert.equal(handoff.resource.kind, kind);
    assert.equal(handoff.acquisition.method, 'inline');
    assert.equal(handoff.artifacts[0].text, text);
  }
  const project = await callHandoff(client, { kind: 'project', id: 'private-project', action: 'reference' });
  assert.equal(project.reason.code, 'unsupported_action');
  assert.equal(project.artifacts, undefined);

  const styleRequest = { kind: 'style', id: 'ilia-inflatable', action: 'generate' };
  const style = await callHandoff(client, { kind: 'style', id: styleRequest.id, action: 'reference' });
  assert.equal(style.status, 'ready');
  assert.equal(style.resource.kind, 'style');
  const incomplete = await callHandoff(client, styleRequest);
  assert.equal(incomplete.status, 'needs_input');
  assert.deepEqual(incomplete.reason.fields, ['input']);
  const styleRecipe = await callHandoff(client, { ...styleRequest, input: '产品包装', locale: 'it',
    output: { mediaType: 'image/png', aspectRatio: '4:5' } });
  assert.equal(styleRecipe.status, 'ready');
  assert.equal(styleRecipe.acquisition.method, 'recipe');
  assert.equal(styleRecipe.presentation.locale, 'it');
  assert.equal(styleRecipe.requirements.output.aspectRatio, '4:5');
  assert.match(styleRecipe.artifacts[0].text, /Inflatable 3D/);
  assert.doesNotMatch(JSON.stringify(styleRecipe), /pinimg|pinterest/);
  const incorrect = await callHandoff(client, { ...styleRequest, input: '产品包装', output: { mediaType: 'video/mp4' } });
  assert.equal(incorrect.reason.code, 'incompatible');

  for (const [kind, id] of [['component', 'archived-local'], ['sound', panelId]]) {
    const rejected = await client.callTool({
      name: toolName, arguments: { kind, id, action: 'reference' },
    });
    assert.equal(rejected.isError, true);
    assert.match(rejected.content[0].text, /not_found/);
  }
});

test('线上发布适配器保留数据库版本并只交付发布字段', async t => {
  const version = 'published-27';
  const records = new Map([
    ['reviewed-style', { id: 'reviewed-style', title: '已审核风格', path: '/styles/reviewed', prompt: 'do-not-publish' }],
    ['no-public-entry', { id: 'no-public-entry', title: '无公开入口', path: 'https://elsewhere.example.net/detail',
      sourcePageUrl: 'https://ilia.example.com/api/assets/example.png', url: 'http://localhost./private',
      collectionSource: { name: '收录站', token: 'do-not-publish' } }],
  ]);
  const catalog = createPublishedCatalog({
    baseUrl: publicOrigin,
    snapshot: () => ({ version, components: [] }),
    retrieve: () => ({ version, candidates: [] }),
    lookup: (_kind, id) => records.has(id) ? { version, resource: { record: records.get(id) } } : undefined,
    readFile: () => undefined,
  });
  const server = createMcpServer({ scope: 'public', catalog });
  const client = new Client({ name: 'ilia-hosted-handoff-test', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  t.after(async () => { await client.close(); await server.close(); });
  await server.connect(serverTransport);
  await client.connect(clientTransport);

  const styleRequest = { kind: 'style', id: 'reviewed-style', action: 'reference', releaseId: version };
  const style = await callHandoff(client, styleRequest);
  assert.equal(style.releaseId, version);
  assert.equal(style.artifacts[0].url, `${publicOrigin}/styles/reviewed`);
  assert.doesNotMatch(JSON.stringify(style), /do-not-publish/);
  const blocked = await callHandoff(client, { ...styleRequest, kind: 'page', id: 'no-public-entry' });
  assert.equal(blocked.reason.code, 'unverified');
  assert.doesNotMatch(JSON.stringify(blocked), /localhost|\/api\/assets|elsewhere|do-not-publish/);
  const stale = await client.callTool({ name: toolName, arguments: { ...styleRequest, releaseId: 'published-26' } });
  assert.equal(stale.isError, true);
  assert.match(stale.content[0].text, /release_changed/);
});
