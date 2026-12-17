import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {buildPublicCatalog} from '../lib/public-catalog.mjs';
import {parseMedia} from '../media.mjs';
import {zipFiles} from '../library-store.mjs';
import {canDistributeSource,componentCategory,isComponent,sourcePage} from '../public/extensions.js';
import {renderComponentDetailChrome,renderComponentReferences} from '../public/component-detail-chrome.mjs';
test('组件标题不展示冗长许可或重复的 Agent 按钮，来源区仍保留作者和许可',()=>{const heading=renderComponentDetailChrome({title:'弹性图片对比',category:'图片对比',headingId:'title',author:'Lorenzo Cabra',license:'MIT code, Copyright 2026'});assert.doesNotMatch(heading,/Lorenzo Cabra|Copyright|copy-agent|复制给 Agent/);const references=renderComponentReferences({author:'Lorenzo Cabra',license:'MIT code, Copyright 2026'});assert.match(references,/Lorenzo Cabra/);assert.match(references,/Copyright 2026/);});
test('LeiBox分享Logo不能盖过实际组件素材，原站favicon可保留',()=>{const r=parseMedia('<meta property="og:image" content="/leibox-og.png"><link rel="icon" href="/favicon.svg"><img src="/assets/image-compare.webp">','https://leibox.pantoria.cn/docs/animations/image-compare');assert.deepEqual(r.media.map(m=>m.url),['https://leibox.pantoria.cn/assets/image-compare.webp']);assert.equal(r.icon,'https://leibox.pantoria.cn/favicon.svg');});
test('已有组件按作用分类，已移除组件不进入索引',()=>{assert.equal(componentCategory({url:'https://example.com/image-compare'}),'图片、图集与轮播');assert.equal(componentCategory({url:'https://example.com/pull-cord'}),'按钮与表单');assert.equal(isComponent({archived:true,caseType:'组件'}),false);});
test('适配的卡组保留原弹簧和拖动阈值，拉绳取消自动换肤',async()=>{const deck=await readFile(new URL('../public/motion/swipe-deck.html',import.meta.url),'utf8'),cord=await readFile(new URL('../public/motion/pull-cord.html',import.meta.url),'utf8');assert.match(deck,/--deck-drag:900 50/);assert.match(deck,/--deck-return:280 16/);assert.match(deck,/--deck-threshold:110/);assert.match(cord,/bead\.onpointerdown/);assert.match(cord,/bead\.onclick/);assert.match(cord,/stretch>22/);assert.doesNotMatch(cord,/loop\(\d+|function auto\(/);});
test('ZIP包含UTF-8文件名和完整源码字节',()=>{const zip=zipFiles([{name:'组件.html',content:'<h1>你好</h1>'},{name:'PROMPT.md',content:'原文'}]);assert.equal(zip.readUInt32LE(0),0x04034b50);assert.ok(zip.includes(Buffer.from('组件.html')));assert.ok(zip.includes(Buffer.from('<h1>你好</h1>')));assert.equal(zip.readUInt16LE(zip.length-12),2);});
test('Motion Prompt 240条都保留中文名、预览、提示词和源码包',async()=>{const rows=JSON.parse(await readFile(new URL('../public/seed.json',import.meta.url))).filter(item=>item.id?.startsWith('motion-prompt-'));assert.equal(rows.length,240);assert.ok(rows.every(item=>item.name&&item.originalName&&item.externalPreview&&item.prompt&&item.filePackage&&item.license==='MIT'));await Promise.all(rows.map(item=>readFile(new URL(`../public/component-packages/${item.filePackage}.json`,import.meta.url))));});
test('公开记录的作者、来源、许可与实际源码包相符', async () => {
  const all = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url)));
  const rows = all.filter(item => item.caseType === '组件' || item.componentCategory || item.builtin);
  assert.equal(rows.length, 973);
  const bundles = new Map();
  for (const item of rows) {
    assert.ok(item.primarySourceAuthor && item.sourceShort && item.sourcePolicy && item.sourcePageUrl, item.id);
    const url = new URL(item.sourcePageUrl);
    assert.ok(['http:', 'https:'].includes(url.protocol));
    assert.ok(url.pathname !== '/' || url.search || url.hash ||
      (item.id === 'ilia-holo-pack' && url.href === 'https://holo.yashb.xyz/') ||
      (item.id === 'interaction-research-temani-loaders' && url.href === 'https://css-loaders.com/'), item.id);
    if (item.sourcePolicy === 'bundled-source') {
      assert.equal(item.filePackage, item.id);
      bundles.set(item.id, item);
    } else assert.ok(!item.filePackage, item.id);
  }
  const published = buildPublicCatalog(all).components.filter(item => item.sourcePolicy === 'bundled-source');
  const directory = new URL('../public/component-packages/', import.meta.url);
  const filesOnDisk = (await readdir(directory)).filter(name => name.endsWith('.json'));
  assert.deepEqual(new Set(filesOnDisk), new Set([...bundles.keys()].map(id => id + '.json')));
  assert.deepEqual(new Set(published.map(record => record.id)), new Set(bundles.keys()));
  for (const record of published) {
    const archive = JSON.parse(await readFile(new URL(record.id + '.json', directory)));
    assert.equal(archive.id, record.id);
    assert.ok(archive.files.length && archive.files.every(file => file.content?.trim()), record.id);
    assert.deepEqual(new Set(archive.files.map(file => file.name)), new Set(record.files), record.id);
  }
  assert.ok(bundles.has('motion-prompt-001') && bundles.has('interaction-research-george-wobbly'));
  assert.ok(!bundles.has('interaction-research-geffrey-soft-controls'));
});
test('React Bits 只从官方页获取源码，MCP 不转发完整文件',()=>{const item={url:'https://reactbits.dev/animations/click-spark',sourcePageUrl:'https://reactbits.dev/animations/click-spark',sourcePolicy:'official-source-only'};assert.equal(sourcePage(item),item.sourcePageUrl);assert.equal(canDistributeSource(item),false);assert.equal(canDistributeSource({sourcePolicy:'bundled-source'}),true);});

test('组件分类优先识别轮播用途，并尊重已重新选择的分类',()=>{
 const card={id:'leibox-gradient-ring-cards',name:'渐变卡片环形轮播',componentCategory:'卡片'};
 assert.equal(componentCategory(card),'图片、图集与轮播');
 assert.equal(componentCategory({...card,componentCategory:'卡片与列表'}),'卡片与列表');
 assert.equal(componentCategory({id:'motion-prompt-025',tags:['Motion Prompt','camera'],componentCategory:'动效与镜头'}),'镜头与剪辑');
 assert.equal(componentCategory({name:'粒子上传',componentCategory:'图集与轮播'}),'按钮与表单');
});

test('光谱卡包属于卡片，来源和作者显示为 Holo', async () => {
  const seed = JSON.parse(await readFile(new URL('../public/seed.json', import.meta.url)));
  const row = seed.find(item => item.id === 'ilia-holo-pack');
  assert.equal(row.componentCategory, '内容卡片');
  assert.equal(row.sourceShort, 'Holo');
  assert.equal(row.primarySourceAuthor, 'Holo');
  assert.equal(row.sourcePageUrl, 'https://holo.yashb.xyz/');
  assert.deepEqual(row.tags, ['卡片', '拖拽', '拆包动效']);
  assert.match(await readFile(new URL('../public' + row.thumbnailFrame, import.meta.url), 'utf8'), /拆开光谱卡包/);
});
