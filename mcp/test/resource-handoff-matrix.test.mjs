import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { AjvJsonSchemaValidator } from '@modelcontextprotocol/sdk/validation/ajv';
import { buildComponentHandoff } from '../../lib/component-handoff.mjs';
import { buildPublicCatalog, projectPublicComponentBundle } from '../../lib/public-catalog.mjs';
import handoffSchema from '../../docs/ilia-resource-handoff.schema.json' with { type: 'json' };
import { createPublicCatalog } from '../catalog.mjs';

const publicFile = async path => JSON.parse(await readFile(new URL('../../public/' + path, import.meta.url), 'utf8'));

test('全量公开组件的四种动作和三种语言符合交接协议与文件许可', async () => {
  const { $schema, ...schema } = handoffSchema;
  const validate = new AjvJsonSchemaValidator().getValidator(schema);
  const { components } = buildPublicCatalog(await publicFile('seed.json'));
  const catalog = createPublicCatalog({ baseUrl: 'https://iliacache.org' });

  for (const entry of components) {
    const detail = await catalog.record('component', entry.id);
    for (const locale of ['zh-CN', 'en', 'it']) {
      for (const action of schema.$defs.action.enum) {
        const result = buildComponentHandoff({ ...detail, action, locale });
        const tag = `${entry.id} ${locale} ${action}`;
        const report = validate(result);
        assert.ok(report.valid, `${tag}: ${report.errorMessage}`);
        assert.equal(result.resource.id, entry.id, tag);
        assert.equal(result.action, action, tag);
        assert.equal(result.presentation.locale, locale, tag);
        assert.equal(result.resource.detailUrl, 'https://iliacache.org' + entry.path, tag);
        if (action === 'reference') assert.equal(result.status, 'ready', tag);
        if (result.status !== 'ready') continue;
        assert.equal(new Set(result.artifacts.map(artifact => artifact.id)).size, result.artifacts.length, tag);
        const main = result.artifacts.find(artifact => artifact.id === result.acquisition.artifactId);
        assert.ok(main, tag);
        switch (result.acquisition.method) {
          case 'file': assert.ok(main.fileName || main.url, tag); break;
          case 'recipe': assert.equal(main.role, 'recipe', tag); break;
          case 'inline': assert.ok(main.text, tag); break;
          default: assert.ok(main.url, tag);
        }
        for (const { fileName } of result.artifacts) {
          if (!fileName) continue;
          assert.equal(entry.sourcePolicy, 'bundled-source', tag);
          assert.ok(detail.files.includes(fileName), `${tag}: ${fileName}`);
        }
      }
    }
    if (entry.sourcePolicy !== 'bundled-source') continue;
    const bundle = await publicFile(`component-packages/${entry.id}.json`);
    const licensed = projectPublicComponentBundle(entry, bundle);
    assert.ok(licensed.files.every(file => file.content.trim()), entry.id);
  }
});
