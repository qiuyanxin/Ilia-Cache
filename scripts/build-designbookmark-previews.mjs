import { lstat, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { designBookmarkCopyForRecord, designBookmarkMotionPath } from '../public/designbookmark-copy.mjs';
import { items } from '../public/studio/items.mjs';

const root = new URL('../public/', import.meta.url);
const originalDirectory = new URL('component-public-previews/designbookmark', root);
const independentDirectory = new URL('component-public-previews/ilia/designbookmark', root);
const retiredFixtures = new URL('preview-fixtures/designbookmark-html', import.meta.url);

async function existing(path) {
  try { return await lstat(path); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}

async function checkOrWrite(path, html, check) {
  const target = new URL(path.slice(1), root);
  const file = await existing(target);
  if (file && !file.isFile()) throw new Error('非法预览路径 ' + path);
  if (file && await readFile(target, 'utf8') === html) return;
  if (check) throw new Error('请重新生成 Ilia 预览 ' + path);
  await writeFile(target, html);
}

// The small workspace iframe shares the studio lamp, but never runs its timed demo.
// Receive the parent theme without echoing it, and notify only on a user pull.
function workspaceCord(html) {
  if (!html.includes(';loop(4200,simulate)') || !html.includes('</body>'))
    throw new Error('拉绳交互已改变，请重新核对工作台主题切换');
  return html.replace(';loop(4200,simulate)', '').replace('</head>', `<meta name="ilia-implementation" content="workspace-pull-cord-v1">
<style>
/* Keep the same color scheme as the parent. Browsers paint an opaque canvas across schemes. */
:root,body{background:transparent}
[data-workspace] main>i{display:none}
[data-workspace] button{z-index:3}
[data-workspace] button:after{content:"";position:absolute;inset:-211px -83px -46px -140px}
[data-workspace] button:focus-visible{outline-width:9px;outline-offset:6px}
[data-workspace] main:not(.on){--shade:#646466}
</style>
</head>`).replace('</body>', `<script>
// A hidden shell can report zero height while the iframe is initializing.
// Recompute after its first real layout, including an unhide without a window resize.
new ResizeObserver(() => { if (innerHeight > 0) resize() }).observe(main)
let appliedTheme
addEventListener('message',event=>{
 if(event.source!==parent||parent===window)return
 const data=event.data
 if(data?.type==='ilia:release-cord'&&drag&&data.pointerId===drag.id)release()
 if(data?.type!=='motion:theme'||!['dark','light'].includes(data.theme))return
 document.documentElement.dataset.workspace=''
 document.documentElement.dataset.theme=data.theme
 appliedTheme=light=data.theme==='light'
 main.classList.toggle('on',light)
 clearTimeout(signal)
 bead.setAttribute('aria-checked',String(light))
})
new MutationObserver(()=>{
 if(appliedTheme===undefined||light===appliedTheme)return
 appliedTheme=light
 parent.postMessage({type:'ilia:theme',light},'*')
}).observe(main,{attributes:true,attributeFilter:['class']})
</script>
</body>`);
}

// Only materialize reviewed local examples. Never download or package upstream HTML.
export async function buildDesignBookmarkHtmlPreviews({ check = false, refresh = false } = {}) {
  if (refresh) throw new Error('独立预览不支持下载上游文件');
  if (await existing(retiredFixtures)) throw new Error('请将 DesignBookmark 旧原件移出项目后再构建');
  for (const name of ['studio', 'studio/examples', 'motion', 'component-public-previews',
    'component-public-previews/ilia', 'component-public-previews/ilia/designbookmark']) {
    const dir = new URL(name, root);
    const info = await existing(dir);
    if (!info && !check && !name.startsWith('studio')) await mkdir(dir);
    else if (!info?.isDirectory()) throw new Error('非法预览目录 ' + name);
  }
  const original = await existing(originalDirectory);
  if (original) {
    if (!original.isDirectory()) throw new Error('非法原件目录');
    const files = await readdir(originalDirectory, { withFileTypes: true });
    if (files.some(file => !file.isFile() || file.name !== 'command-button.html'))
      throw new Error('DesignBookmark 原件目录只允许保留已授权的 Command Button');
  }
  const seed = JSON.parse(await readFile(new URL('seed.json', root), 'utf8'));
  const examples = new Map(items.map(item => [item.id, item]));
  const previews = new Map();
  const aliases = new Map();
  for (const row of seed) {
    const copy = designBookmarkCopyForRecord(row);
    if (!copy?.independentPreview) continue;
    const item = examples.get(row.id);
    const deck = row.id === 'builtin-swipe-deck';
    // The seed keeps the collection anchor. The deck links to its dedicated detail page.
    const sourceUrl = deck ? 'https://designbookmark.com/motion/swipe-deck' : copy.sourceUrl;
    if (row.sourcePolicy !== 'source-link-only' || !item || item.url !== sourceUrl ||
        (deck ? item.key !== 'deck' : !/^db[a-z]{8}$/.test(item.key)))
      throw new Error('无法核对 Ilia 独立示例 ' + row.id);
    const source = new URL('studio/examples/' + item.key + '.html', root);
    if (!(await lstat(source)).isFile()) throw new Error('非法示例路径 ' + row.id);
    const html = await readFile(source, 'utf8');
    if (!html.trim() || /ilia-source-sha256|designbookmark\.com|motion-src|<script\b[^>]*\bsrc=/i.test(html))
      throw new Error('请复查示例内容 ' + row.id);
    previews.set(copy.previewPath, html);
    const alias = designBookmarkMotionPath(row.id);
    if (alias) aliases.set(alias, row.id === 'builtin-pull-cord' ? workspaceCord(html) : html);
  }
  if (previews.size !== 55 || aliases.size !== 7) throw new Error('DesignBookmark 独立示例清单不完整');
  for (const entry of await readdir(independentDirectory, { withFileTypes: true })) {
    if (!entry.isFile() || !previews.has('/component-public-previews/ilia/designbookmark/' + entry.name))
      throw new Error('未登记的预览文件 ' + entry.name);
  }
  for (const [path, html] of [...previews, ...aliases]) await checkOrWrite(path, html, check);
  return previews.size;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== '--check'))
    throw new Error('用法：node scripts/build-designbookmark-previews.mjs [--check]');
  console.log('Ilia 独立预览 ' + await buildDesignBookmarkHtmlPreviews({ check: args.includes('--check') }));
}
