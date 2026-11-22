"""从用户选择的 Chrome 书签文件或 Markdown 笔记导出本机收藏条目。"""

import argparse
import hashlib
import json
import pathlib
import re
import urllib.parse

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--bookmarks', type=pathlib.Path, help='Chrome 的 Bookmarks JSON 文件')
parser.add_argument('--folder', help='只读取指定名称的书签文件夹及子文件夹')
parser.add_argument('--note', type=pathlib.Path, help='含 Markdown 链接的笔记文件')
parser.add_argument('--output', required=True, type=pathlib.Path, help='写入收藏条目的 JSON 文件')
args = parser.parse_args()
if not args.bookmarks and not args.note:
    parser.error('请提供 --bookmarks 或 --note')
if args.folder and not args.bookmarks:
    parser.error('--folder 需要 --bookmarks')

resources=[]; seen=set()
known={
'reactbits.dev':('React Bits','组件','可复制源码与安装命令；适合文字、背景和交互动效。','源码','部分免费','reactbits.jpg'),
'leibox.pantoria.cn':('LeiBox','组件','UI 灵感与交互组件，详情提供代码与复刻提示词入口。','源码、提示词','待核实','leibox.jpg'),
'designeer.xyz':('Designeer','设计参考','手工精选的界面、动效、工具与设计师目录。','参考','待核实','designeer.jpg'),
'allan.xin':('优设美地','设计参考','网页与动效参考；当前页面说明登录后免费查看 50 件作品的提示词或设计说明。','提示词、参考','部分免费','allan.jpg'),
'designprompts.dev':('DesignPrompts','模板与提示词','选择页面类型和视觉风格，获取给编程 AI 的提示词。提示词免费，代码产品另有 Pro。','提示词','部分免费',''),
'ui.shadcn.com':('shadcn/ui','组件','可定制的基础界面组件与页面区块。','源码','免费',''),
'motionsites.ai':('MotionSites','模板与提示词','动态网页参考与页面生成提示词，具体条目需检查访问条件。','提示词','部分免费',''),
'21st.dev':('21st.dev','组件','社区组件和模板入口；具体费用、许可按条目检查。','源码、模板','待核实',''),
'www.cosmos.so':('Cosmos','审美与视觉','按主题发现图片、版式与视觉方向。','参考','待核实',''),
'savee.com':('Savee','审美与视觉','视觉收藏与审美参考。','参考','待核实',''),
'www.are.na':('Are.na','审美与视觉','按主题组织设计研究与参考。','参考','待核实',''),
'www.originkit.dev':('OriginKit','网页动效','动画组件与交互参考，使用前检查具体条目。','源码','待核实',''),
'shaders.paper.design':('Paper Shaders','网页动效','网页材质与 Shader 背景效果。','源码','待核实',''),
}
def add(title,url,source,visual=False,kind='网站',description=''):
 try:u=urllib.parse.urlsplit(url)
 except ValueError:return
 if u.scheme not in ['http','https'] or not u.hostname or u.hostname in ['localhost','127.0.0.1'] or '/oauth/' in u.path:return
 qs=urllib.parse.parse_qsl(u.query)
 qs=[(k,v) for k,v in qs if not k.startswith('utm_') and k not in ['gclid','gad_source','gad_campaignid','gbraid','via','tracking_source']]
 url=urllib.parse.urlunsplit((u.scheme,u.netloc,u.path,urllib.parse.urlencode(qs),''))
 if url in seen:return
 seen.add(url); host=u.hostname
 name,cat,desc,gets,cost,img=known.get(host,(title.split(' | ')[0].split(' — ')[0], '审美与视觉' if visual else '设计参考',description or '从现有收藏导入，具体使用方式待补充。','参考','待核实',''))
 if host not in known:
  if any(k in host for k in ['motion','transitions','beam.','detent','obsidianui']):cat='网页动效'
  if any(k in host for k in ['8bitcn','components','layouts']):cat='组件'
  if any(k in host for k in ['prompt','templens','browsermoon','aura.build']):cat='模板与提示词'
 tags=[cat]
 if visual:tags.append('审美')
 if 'react' in host or host in ['21st.dev','ui.shadcn.com']:tags.append('React')
 resources.append(dict(id=hashlib.sha1(url.encode()).hexdigest()[:12],name=name,url=url,category=cat,description=description or desc,gets=gets,cost=cost,tags=tags,kind=kind,source=source,preview='/previews/'+img if img else '',favorite=False,note='',prompt='',license='待核实',previewDate='2026-11-21' if img else ''))
def walk(node, folders=()):
    name = node.get('name', '')
    if node.get('type') == 'folder':
        for child in node.get('children', []):
            walk(child, (*folders, name))
    elif node.get('type') == 'url' and (not args.folder or args.folder in folders):
        add(name, node.get('url', ''), 'Chrome 书签')

if args.bookmarks:
    for node in json.loads(args.bookmarks.read_text(encoding='utf-8'))['roots'].values():
        walk(node)
if args.note:
    for line in args.note.read_text(encoding='utf-8').splitlines():
        match = re.match(r'\s*- \[([^]]+)\]\((https?://[^)]+)\)(?:\s+—\s+(.*))?', line)
        if match:
            add(match[1], match[2], 'Markdown 笔记', description=match[3] or '')

args.output.write_text(json.dumps(resources, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'已导出 {len(resources)} 条收藏。')
