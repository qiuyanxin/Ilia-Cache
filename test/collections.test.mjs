import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {detectCaptureInput,parseCapture} from '../public/capture-model.mjs';import {conciseTitle} from '../public/catalog.mjs';import {parsePinterest} from '../pinterest.mjs';
test('统一输入可辨认组件命令、代码以及所在资料库的网址',()=>{
 assert.deepEqual(detectCaptureInput('npx shadcn@latest add https://kokonutui.com/r/smooth-tab.json'),{kind:'component',mode:'registry',label:'组件安装命令'});
 assert.equal(detectCaptureInput('export function Menu(){ return <nav /> }').mode,'source');
 assert.equal(detectCaptureInput('https://example.com/page',[],'page').kind,'page');
 assert.equal(detectCaptureInput('https://example.com',[],'website').kind,'website');
 assert.equal(detectCaptureInput('https://example.com/component',[],'component').mode,'link');
});
test('长英文组件提示词与链接可直接分类，原文由调用方完整保留',()=>{const s='Add the "Copy button" animated component to my project.\nhttps://designbookmark.com/motion#db-copy-button\nCode: https://designbookmark.com/motion-src/copy-button/index.html';const r=parseCapture(s);assert.equal(r.title,'Copy button');assert.equal(r.category,'组件');assert.equal(r.source,'https://designbookmark.com/motion#db-copy-button');assert.equal(r.urls.length,2);});
test('图片、视频提示词分别分类，纯文字先进入待整理',()=>{assert.equal(parseCapture('用 Seedream 生图，保持柔光').category,'图片提示词');assert.equal(parseCapture('Seedance 视频提示词，镜头推近').category,'视频提示词');assert.equal(parseCapture('记住这组留白和字距').category,'待整理');assert.equal(parseCapture('',[{name:'参考.png'}]).title,'参考.png');});
test('GitHub 标题只用项目名，不把 README 或整段介绍塞进标题',()=>{assert.equal(conciseTitle({url:'https://github.com/danielwh2/cuelume',pageTitle:'danielwh2/cuelume: Cuelume is a curated sound palette, not an audio engine.'}),'Cuelume');assert.equal(conciseTitle({url:'https://github.com/nexu-io/motion-anything/blob/main/README.zh-CN.md'}),'Motion Anything');});
test('Pinterest 仅导入目标收藏夹 feed，排除旁边的推荐图',()=>{const p={initialReduxState:{boards:{b:{id:'b',name:'插画风格',pin_count:1,url:'/user/board/'}},feeds:{'boardfeed:b':[{id:'saved'}]},pins:{saved:{id:'saved',images:{orig:{url:'https://i.pinimg.com/originals/a.jpg',width:600,height:800}},image_signature:'a'},recommended:{id:'recommended',images:{orig:{url:'https://i.pinimg.com/originals/b.jpg'}}}}}};const r=parsePinterest('<script id="__PWS_INITIAL_PROPS__" type="application/json">'+JSON.stringify(p)+'</script>','https://www.pinterest.com/user/board/');assert.equal(r.pins.length,1);assert.equal(r.pins[0].id,'a');assert.equal(r.complete,true);});
test('参考页提示词与艺术设计史风格均已保存，中英文来源可追溯',async()=>{const styles=JSON.parse(await readFile(new URL('../public/design-styles.json',import.meta.url),'utf8'));assert.equal(styles.filter(s=>s.group!=='AI 视频画风').length,59);assert.equal(styles.filter(s=>s.id.startsWith('lilian-')).length,43);assert.ok(styles.every(s=>s.prompt.trim()));assert.ok(styles.filter(s=>s.id.startsWith('lilian-')).every(s=>s.promptEn&&s.source));assert.ok(styles.find(s=>s.name==='液态铬金属'));assert.ok(styles.find(s=>s.name==='洛可可'));assert.ok(styles.find(s=>s.name==='包豪斯'));assert.ok(!styles.some(s=>/便当盒|Bento Box/i.test(`${s.name} ${s.english}`)));});
test('艺术史风格的中英文编辑词保留署名', async () => {
  const styles = JSON.parse(await readFile(new URL('../public/design-styles.json', import.meta.url), 'utf8'));
  const history = styles.filter(style => style.id.startsWith('history-'));
  assert.equal(history.length, 10);
  for (const style of history) {
    assert.equal(style.promptAuthor, 'Ilia collection editorial expansion', style.id);
    assert.ok(style.prompt && style.promptEn, style.id);
  }
});

test('AI 视频画风附带可移植的封面、样片和视频封面', async () => {
  const styles = JSON.parse(await readFile(new URL('../public/design-styles.json', import.meta.url), 'utf8'));
  const videoStyles = styles.filter(style => style.group === 'AI 视频画风');
  assert.equal(videoStyles.length, 13);
  assert.ok(videoStyles.every(style => style.prompt.trim() && style.promptEn.trim()));
  const references = videoStyles.flatMap(style => style.references);
  assert.equal(references.filter(reference => reference.video).length, 9);
  const files = new Set(references.flatMap(({image, video}) => [image, video].filter(Boolean)));
  assert.equal(files.size, 31);
  for (const file of files) {
    assert.match(file, /^\/ai-video-styles\/[\w-]+\.(webp|jpg|mp4)$/);
    assert.ok((await readFile(new URL('../public' + file, import.meta.url))).length > 0);
  }
});
