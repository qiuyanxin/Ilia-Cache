import { currentLocale, t } from './i18n.mjs';
import { catalogLabel, localizedRecord } from './catalog-i18n.mjs';
import { componentBrowseCategory } from './component-categories.mjs';
import { componentUsagePath, formatComponentUsagePrompt, getComponentUsage } from './component-usage.mjs';
import { isMotionPromptRecord } from './motion-prompt-preview/index.mjs';
import { displayedComponentPreview, interactiveComponentPreview, originalDemoUrl, reviewedDisplayRecord } from './official-component-previews.mjs';
import {
  allowsComponentSource, canDistributeSource, componentCategory,
  hasOriginalMotionBundle, isComponentRecord as isComponent, sourcePage,
} from './component-taxonomy.mjs';
import {componentFramePermissions,componentMedia,installDetailMediaPlayback,installPreviewRecovery} from './component-media.mjs';
import {installComponentDirectory} from './component-directory.mjs';
import {installComponentDetailTabs} from './component-detail-tabs.mjs';
import {componentDetailTabs} from './component-directory-url.mjs';
import {mountComponentDetailChrome,renderComponentDetailChrome,renderComponentPrompt} from './component-detail-chrome.mjs';
import {installMotionDetailPreview,installOfficialFramePreview,renderOfficialFramePreview,renderSoundSourcePreview} from './component-detail-preview.mjs';
import {createComponentPackageCache} from './component-package-cache.mjs';
import {mountComponentSourceFiles,renderComponentSourceContent,renderComponentSourcePanel,renderUpstreamUsage,sourceTabLabel} from './component-source-panel.mjs';
import {installWorkspaceTheme} from './workspace-theme.mjs';
import {componentWebUrl} from './component-workspace.mjs';
import {portableComponentPrompt} from './component-agent-prompt.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function originalMotionNotes(record, files) {
 let pattern=record.motionPattern;
 if(!pattern){
  try{pattern=JSON.parse(files.find(file=>file.name==='pattern.json')?.content||'null');}
  catch{return '';}
 }
 if(!pattern||!Array.isArray(pattern.specs)||!pattern.uses)return '';
 const text=value=>esc(String(value??'').replaceAll(/<\/?strong>/g,''));
 const rows=entries=>entries.map(([key,value])=>`<div><dt>${esc(key)}</dt><dd>${text(value)}</dd></div>`).join('');
 return `<section class="component-motion-notes">
  <h3>${t('原理')}</h3><p>${text(pattern.principle)}</p>
  <h3>${t('参数')}</h3><dl>${rows(pattern.specs)}</dl>
  <h3>${t('三种用法')}</h3><dl>${rows([
   [t('短视频'),pattern.uses.video],[t('落地页'),pattern.uses.page],[t('UI 组件'),pattern.uses.ui],
  ])}</dl>
 </section>`;
}

/** Mount the shared component directory, detail and theme controls for a host. */
export function installComponentWorkspace(h, { local, showImplementation = local?.showImplementation, showReference, pullCordUrl = '/motion/pull-cord.html', motionAssetPrefix, directoryInstaller = installComponentDirectory } = {}){
 const readonly=!local;
 const {getState,toast,copy}=h;
 const packages=createComponentPackageCache(local?.loadComponentPackage||h.loadComponentPackage);
 const distributable=r=>readonly?allowsComponentSource(r):canDistributeSource(r)||Boolean(r.filePackage&&r.localSource?.kind==='leibox');
 const componentFiles=r=>{
  if(readonly&&!distributable(r))return [];
  return r.filePackage?(packages.read(r)?.files||[]):r.files||[];
 };
 let componentMode=false,active=null,publishedMaterial,detailSession,tab='预览',fileIndex=0,promptDraft,selectDetailTab,refreshDownload;
 const sheet=document.createElement('main');sheet.id='component-library';sheet.hidden=true;document.querySelector('#library').after(sheet);
 const dialog=document.createElement('dialog');dialog.id='component-dialog';dialog.className='component-detail-panel';dialog.setAttribute('aria-labelledby','component-dialog-title');document.body.append(dialog);
 installPreviewRecovery(dialog);
 const motionPreview=installMotionDetailPreview(dialog);
 installOfficialFramePreview(dialog);
 const playback=installDetailMediaPlayback(dialog);
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  active=null;detailSession=undefined;
  motionPreview.reset();
  const preview=dialog.querySelector('#component-detail-content');
  playback.reset();
  preview?.replaceChildren();
 });
 installWorkspaceTheme(pullCordUrl);
 h.leaveComponents=()=>{directory.pausePreviews();componentMode=false;sheet.hidden=true;};
 function showComponents(mode = 'components'){
  componentMode=true;
  document.querySelector('#library').hidden=true;
  document.querySelector('#learning').hidden=true;
  sheet.hidden=false;
  document.querySelector('#breadcrumb').textContent=t(mode==='sounds'?'音频':mode==='motions'?'动效':'组件库');
  directory.setDirectory?.(mode);
  directory.refresh(h.readComponentFilters?.());
 }
 const mediaOptions={motionAssetPrefix,workbench: Boolean(local)};
 function thumbnail(record){
  const own=local?.generatedPreview(record,{card:true});
  if(own)return own;
  if(local?.preferPersonalPreview?.(record))return `<span class="component-source-preview">${t('component.no_live_demo')}</span>`;
  return componentMedia(record,mediaOptions);
 }
 const directory=directoryInstaller(sheet,{
  getRecords:()=>getState().resources,
  readonly,thumbnail,toast,playRecipe:h.playRecipe,
  async loadOriginalMotion(record){
   if(!record||!hasOriginalMotionBundle(record))return;
   const entry=packages.load(record);
   await entry?.settled;
   return entry?.files.find(file=>file.name==='index.html')?.content;
  },
  hasInCart:id=>h.projects?.has(id),
  getCollection:h.componentCollection,
  onAdd:local ? addComponent : undefined,
  onOpen:id=>h.openComponentRoute?h.openComponentRoute(id):openComponent(id),
  onFiltersChanged:h.writeComponentFilters,
  onRender:()=>{if(!readonly)h.projects?.update();},
 });
 function renderComponents(){directory.refresh();}
 async function saveComponent(fields){
  const record=await local.saveRecord(fields);
  local.adopt(record);
  return record;
 }
 function workspaceForm(record,initialInput){
  motionPreview.clear();
  playback.remember();
  local.openComponentForm(dialog,{
   record,initialInput,category:directory.getCategory(),
   onSaved:async(saved,formOpen)=>{
    local.adopt(saved);
    if(!formOpen)return;
    if(!record&&h.openComponentRoute)h.openComponentRoute(saved.id);
    else await openComponent(saved.id,{fetchSource:false,tab});
   },
  });
 }
 function editComponent(showReferences=false){
  if(!local||!active)return;
  if(active.componentRevision)workspaceForm(active);
  else local.openLegacyEditor(dialog,active,renderDetail);
  local.mountEditorReferences(dialog,active,{expanded:showReferences});
 }
 function addComponent(){
  if(h.openCapture)h.openCapture({expected:'component'});
  else workspaceForm();
 }
 h.openComponentImporter=initialInput=>workspaceForm(undefined,initialInput);
 async function readSource(record){
  const session=detailSession;
  await local.readSource(dialog,record);
  if(detailSession===session && active===record && dialog.open && dialog.querySelector('#component-detail-content'))renderDetail({keepLivePreview:true});
 }
 async function refreshAfterPackage(entry,session){
  if(entry?.status!=='loading')return;
  await entry.settled;
  const body=dialog.querySelector('#component-detail-content');
  if(detailSession!==session||!active||!dialog.open||!body||packages.read(active)!==entry)return;
  refreshDownload?.();
  if(readonly && showReference){
   const code=dialog.querySelector('[data-reference-code]');
   if(code)renderSource(code,active);
   const input=dialog.querySelector('#saved-component-prompt');
   if(input)input.value=handoff(active);
   // A package may also supply the preview that was waiting for its HTML.
  }
  if(tab==='提示词'||tab==='源码'||(tab==='预览'&&body.hasAttribute('data-awaiting-source-preview')&&
   (hasOriginalMotionBundle(active)||entry.files.some(file=>file.name.endsWith('.html')))))renderDetailPanel(body,active);
 }
 async function openComponent(id,{fetchSource=true,tab:initialTab='预览', original=false}={}){
  const resource=getState().resources.find(r=>r.id===id);
  if(!resource||(readonly&&!isComponent(resource)))return;
  motionPreview.reset();
  playback.reset();
  const session={};
  detailSession=session;
  publishedMaterial=undefined;
  if(!original && (readonly || initialTab==='预览') && showImplementation?.(dialog,resource,
    ()=>openComponent(id,{fetchSource,original:true}),{tab:initialTab,onTab:h.onComponentDetailTab})){
   active=resource;
   tab=initialTab;
   directory.pausePreviews();
   return;
  }
  if(local?.publishedMaterial && (!resource.upstreamUsage || !resource.filePackage)) {
   const material=await local.publishedMaterial(resource);
   if(detailSession!==session)return;
   publishedMaterial=material;
  }
  const entry=(!readonly||distributable(resource))?packages.load(resource):undefined;
  directory.pausePreviews();
  active=resource;tab=initialTab;fileIndex=0;promptDraft=undefined;renderDetail({preserveMedia:false});if(!dialog.open)dialog.showModal();
  if(local&&initialTab==='参考素材')editComponent(true);
  if(entry)await refreshAfterPackage(entry,session);
  if(detailSession===session&&dialog.open&&fetchSource&&local?.shouldReadSource(resource))readSource(resource);
 }
 function sourceDocument(r){const file=componentFiles(r).find(f=>f.name.endsWith('.html'));if(!file)return '';let html=file.content;for(const f of componentFiles(r)){if(f.name.endsWith('.css'))html=html.replace(new RegExp('<link[^>]*href=["\'][^"\']*'+f.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'["\'][^>]*>','g'),()=>`<style>${f.content}</style>`);if(/\.m?js$/.test(f.name))html=html.replace(new RegExp('<script[^>]*src=["\'][^"\']*'+f.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'["\'][^>]*>\\s*</script>','g'),()=>`<script>${f.content}<\/script>`);}return html.replace('<head>',`<head><base href="${esc(r.previewUrl||r.url)}">`);}
 function handoff(r){
  r=reviewedDisplayRecord(r);
  const selected=r.referencePreview;
  const reference=selected?.url?.startsWith('/api/assets/')?undefined:selected;
  const locale=currentLocale();
  return portableComponentPrompt({...r,upstreamUsage:r.upstreamUsage||publishedMaterial?.upstreamUsage,name:localizedRecord(r,locale).name},{
   sourceUrl:sourcePage(r),category:catalogLabel(componentCategory(r),locale),locale,
   files:distributable(r)?componentFiles(r):[],reference,
  });
 }
 function renderDetail({preserveMedia=true,keepLivePreview=false}={}){
  const r=reviewedDisplayRecord(active),sourceUrl=componentWebUrl(sourcePage(r)),showSource=distributable(r)||Boolean(r.upstreamUsage||publishedMaterial?.upstreamUsage);
  const locale=currentLocale();
  const display=localizedRecord(r,locale);
  const guide=getComponentUsage(r.id,locale);
  const usage=readonly||guide?.sourceUrl===sourceUrl&&!r.componentRevision&&!r.customFiles?guide:undefined;
  const usageHref=readonly?h.componentUsageUrl?.(r.id,locale):componentUsagePath(r.id,locale);
  const note = readonly ? display.description : display.note || display.description;
  const tabs=componentDetailTabs({source:showSource});
  if(!(showReference && readonly && tab==='参考素材')&&!tabs.includes(tab))tab='预览';
  const chrome=renderComponentDetailChrome({
   title:display.name,category:catalogLabel(readonly?componentCategory(r):componentBrowseCategory(r),locale),
   description:readonly&&typeof note==='string'?note:undefined,
   author:readonly?undefined:r.primarySourceAuthor,license:readonly?undefined:r.license,
   headingId:'component-dialog-title',
   source:sourceUrl?{href:sourceUrl,label:t(readonly&&componentCategory(r)==='音效'?'打开音效来源':r.sourcePageKind==='collection'?'打开收录页':r.captureMethod==='registry'?'打开原组件':'打开组件来源')+' ↗'}:undefined,
   usageHref,
  });
  const install=r.captureMethod==='registry'&&r.installCommand?`<div class="component-install-command"><code>${esc(r.installCommand)}</code><button type="button" data-copy-install>${t('复制命令')}</button></div>`:'';
  if(preserveMedia)playback.remember();
  let keptPreview=mountComponentDetailChrome(dialog,`${chrome}${install}
   <div class="component-detail-tabbar">
    <div class="detail-tabs" role="tablist" aria-label="${t('组件详情')}"></div>
    <button type="button" class="component-detail-replay" data-replay-detail hidden>${t('重播')}</button>
   </div>`,keepLivePreview&&tab==='预览');
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.querySelector('[data-copy-install]')?.addEventListener('click',event=>copy(r.installCommand,event.currentTarget));
  dialog.querySelector('#copy-agent')?.addEventListener('click',event=>copy(
   usage||readonly?formatComponentUsagePrompt(usage||{title:display.name,id:r.id,locale}):handoff(r),
   event.currentTarget,
  ));
  refreshDownload=local?.mountManage(dialog.querySelector('.component-detail-actions'),active,{
   read:()=>readSource(active),
   edit:()=>editComponent(),
   getFiles:()=>componentFiles(active),
   canDownload:()=>distributable(active),
  });
  const body=dialog.querySelector('#component-detail-content');
  const replay=dialog.querySelector('[data-replay-detail]');
  replay.onclick=()=>{
   const media=body.querySelector('video[src],audio[src]');
   if(media){media.currentTime=0;media.play().catch(()=>toast(t('component.preview.replay_error')));return;}
   const audio=body.querySelector('#play-sound');
   if(audio){audio.click();return;}
   motionPreview.reset();
   playback.reset();
   renderDetailPanel(body,active,{replay:true});
   body.querySelector('[data-start-official-preview]')?.click();
  };
  const sourceLabel=sourceTabLabel(r.upstreamUsage||publishedMaterial?.upstreamUsage,distributable(r)||publishedMaterial?.files?.length,
   interactiveComponentPreview(r)||originalDemoUrl(r),locale);
  if(readonly && showReference){
   const requested=tab;
   tab='预览';
   body.removeAttribute('role');
   selectDetailTab=showReference(dialog,{
    tab:requested, onTab:h.onComponentDetailTab, copy, record:r,
    hasFiles:distributable(r), showSource,
    renderPrompt:panel=>renderPrompt(panel,r),
    renderCode:panel=>renderSource(panel,r),
   });
   renderDetailPanel(body,r);
   return;
  }
  selectDetailTab=installComponentDetailTabs(dialog.querySelector('.detail-tabs'),body,{tabs,sourceLabel,selected:tab,onSelect:h.onComponentDetailTab,render:name=>{
   tab=name;
   if(keptPreview){keptPreview=false;syncReplay(body);return;}
   renderDetailPanel(body,active);
  }});
 }
 function syncReplay(body) {
  const control=dialog.querySelector('[data-replay-detail]');
  if(!control)return;
  control.hidden=tab!=='预览';
  control.disabled=!body.querySelector('iframe,video[src],audio[src],[data-start-official-preview],#play-sound');
  control.title=control.disabled?t('component.preview.no_replay'):t('component.preview.play_again');
 }
 async function embedSourcePreview(body,r){
  const url=componentWebUrl(sourcePage(r));
  if(!url||readonly){body.innerHTML=`<div class="empty">${t('component.preview.unavailable')}</div>`;return;}
  const session=detailSession;
  body.innerHTML=`<p class="component-workspace-status" role="status">${t('component.preview.checking_embed')}</p>`;
  let result;
  try{result=await fetch('/api/embed-check?url='+encodeURIComponent(url)).then(response=>response.json());}
  catch{result={available:null,blocked:null};}
  if(detailSession!==session||active?.id!==r.id||tab!=='预览'||!dialog.open||!body.isConnected)return;
  if(result.available&&result.blocked===false){
   body.innerHTML=`<iframe class="component-live" title="${esc(r.name)} ${t('component.preview.original_site')}" src="${esc(result.url||url)}" sandbox="allow-scripts allow-forms allow-popups allow-same-origin" referrerpolicy="no-referrer"></iframe>`;
  }else body.innerHTML=`<div class="empty">${t('component.preview.embed_blocked')}</div>`;
  syncReplay(body);
 }
 function bindUpstreamCopy(body,usage){
   for(const button of body.querySelectorAll('[data-copy-upstream]'))button.onclick=()=>{
    const key=button.dataset.copyUpstream;
    const value=Array.isArray(usage[key])?usage[key].join('\n'):usage[key]||(key==='code'?usage.files?.join('\n'):'');
    const license=['code','prompt'].includes(key)&&usage.licenseText;
    if(value)copy(license?value+'\n\n'+license:value,button);
   };
 }
 function renderDetailPanel(body,r,{replay=false}={}){
  motionPreview.clear();
  if(!replay)playback.remember(body);
  syncReplay(body);
  const files=componentFiles(r);
  body.removeAttribute('data-awaiting-source-preview');
  fileIndex=Math.min(fileIndex,Math.max(0,files.length-1));
  if(tab==='预览'){
   const demoUrl=originalDemoUrl(r);
   const unavailable=()=>demoUrl ? `<div class="component-static-preview"><a href="${esc(demoUrl)}" target="_blank" rel="noopener noreferrer">${t('在新标签页打开预览 ↗')}</a></div>` : `<div class="component-static-preview"><span class="component-source-preview">${t('component.no_live_demo')}</span></div>`;
   if(readonly&&r.catalogPreview&&!hasOriginalMotionBundle(r)){
    const approved=displayedComponentPreview(r,{assetPrefix:motionAssetPrefix});
    if(approved.kind==='html'&&approved.ratio&&approved.url.includes('/motion-prompt-preview/')){
     motionPreview.render(body,{title:r.name,url:approved.url,ratio:approved.ratio});
    }else if(approved.kind==='html'){
     body.innerHTML=renderOfficialFramePreview({title:localizedRecord(r,currentLocale()).name,url:approved.url});
    }else body.innerHTML=unavailable();
    playback.restore(body);
    syncReplay(body);
    return;
   }
   const built=local?.generatedPreview(r),approved=r.soundRecipe?null:interactiveComponentPreview(r,{assetPrefix:motionAssetPrefix}),src=sourceDocument(r);
   const nativePath=r.thumbnailFrame?.startsWith('/motion/')?r.thumbnailFrame:
    r.builtin||r.builtinNative?'/motion/'+(r.builtin||r.builtinNative)+'.html':'';
   const localLeiBox=!readonly&&r.localSource?.kind==='leibox'&&
    /^https:\/\/leibox\.pantoria\.cn\/assets\/motion\/[\w.-]+\.html$/.test(r.localSource.preview)&&r.localSource.preview;
   const status=r.previewStatus?.message;
   if(built)body.innerHTML=(r.preview.stale?`<p class="component-workspace-status">${esc(status||t('当前展示上次成功生成的预览。'))}</p>`:'')+built;
   else if(local?.preferPersonalPreview?.(r)){
    // A private upload can share its ID with a published example. Never
    // substitute that example, its package or its source iframe here.
    const own=r.files?.length?sourceDocument({...r,filePackage:undefined}):r.filePackage?.startsWith('local-')?src:'';
    body.replaceChildren();
    if(own&&distributable(r))appendSourceFrame(body,r,own);
    else{
     if(r.filePackage?.startsWith('local-')&&packages.read(r)?.status==='loading')body.setAttribute('data-awaiting-source-preview','');
     body.innerHTML=`<div class="component-static-preview">${t('component.no_live_demo')}</div>`;
    }
   }
   else if(approved?.ratio&&approved.url.includes('/motion-prompt-preview/'))motionPreview.render(body,{title:r.name,...approved});
   else if(approved)body.innerHTML=renderOfficialFramePreview({title:localizedRecord(r,currentLocale()).name,url:approved.url});
   else if(nativePath||localLeiBox){
    const url=nativePath||localLeiBox;
    body.innerHTML=`<iframe class="component-live" title="${esc(r.name)} 交互预览" src="${esc(url)}" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>`;
   }
   else if(hasOriginalMotionBundle(r)){
    body.replaceChildren();
    const documentFile=files.find(file=>file.name==='index.html');
    const entry=packages.read(r);
    if(documentFile)appendSourceFrame(body,r,documentFile.content);
    else if(entry?.status==='loading'){
     body.setAttribute('data-awaiting-source-preview','');
     body.innerHTML=`<p class="component-workspace-status" role="status">${t('正在加载交互预览…')}</p>`;
    }else{
     body.innerHTML=`<p class="component-workspace-status" role="status">${t('预览暂时无法加载。')}<button type="button" data-retry-motion-preview>${t('重试')}</button></p>`;
     body.querySelector('[data-retry-motion-preview]').onclick=()=>{
      const pending=packages.load(r);
      renderDetailPanel(body,r);
      refreshAfterPackage(pending,detailSession);
     };
    }
    body.insertAdjacentHTML('beforeend',originalMotionNotes(r,files));
   }
   else if(isMotionPromptRecord(r)){
    if(!readonly&&r.customFiles&&src)appendSourceFrame(body,r,src);
    else if(status&&r.previewStatus.status!=='ready')body.innerHTML=`<p class="component-workspace-status" role="status">${esc(status)}</p>`;
    else body.innerHTML=`<div class="empty">${t('请在组件原站查看这个条目的预览。')}</div>`;
    if(!readonly&&r.customFiles&&!src)body.setAttribute('data-awaiting-source-preview','');
   }
   else if(demoUrl)body.innerHTML=unavailable();
   else if(r.captureMethod==='link'&&!r.thumbnailFrame&&!r.previewVideo&&!r.externalPreview&&!src){
    embedSourcePreview(body,r);
   }
   else if(status&&r.previewStatus.status!=='ready')body.innerHTML=`<p class="component-workspace-status" role="status">${esc(status)}</p>`;
   else if(r.thumbnailFrame)body.innerHTML=`<iframe class="component-live" title="${esc(r.name)}" src="${esc(r.thumbnailFrame)}" sandbox="${componentFramePermissions(r.thumbnailFrame)}"></iframe>`;
   else if(r.soundRecipe&&h.playRecipe){
    body.innerHTML=thumbnail(r)+`<button class="primary" id="play-sound">${t('试听音效')}</button>`;
    body.querySelector('#play-sound').onclick=()=>h.playRecipe(r.soundRecipe).catch(()=>toast(t('音效加载失败')));
   }
   else if(readonly&&componentCategory(r)==='音效'&&componentWebUrl(sourcePage(r)))body.innerHTML=renderSoundSourcePreview(componentWebUrl(sourcePage(r)));
   else if(r.externalPreview)body.innerHTML=`<iframe class="component-live" title="${esc(r.name)} 交互预览" src="${esc(r.externalPreview)}" sandbox="allow-scripts"></iframe>`;
   else if(src)appendSourceFrame(body,r,src);
   else body.innerHTML=unavailable();
  }else if(tab==='提示词'){
   renderPrompt(body,r);
  }else renderSource(body,r);
  playback.restore(body);
  syncReplay(body);
 }
 function renderSource(body,r){
  const files=componentFiles(r);
  if((r.upstreamUsage||publishedMaterial?.upstreamUsage)&&!distributable(r)&&!publishedMaterial?.files?.length){
   const usage=r.upstreamUsage||publishedMaterial.upstreamUsage;
   body.innerHTML=renderUpstreamUsage(usage,usage.sourceUrl!==sourcePage(r)&&componentWebUrl(usage.sourceUrl));
   bindUpstreamCopy(body,usage);
  }else{
   const sourceFiles=distributable(r)?files:publishedMaterial?.files||[];
   let sourceContent=body.querySelector(':scope > .component-source-panel > [data-source-content]');
   if(!sourceContent){
    const download=readonly&&distributable(r)?h.sourcePackageUrl?.(r):publishedMaterial?.packagePath;
    const usage=r.upstreamUsage||publishedMaterial?.upstreamUsage;
    const usageHtml=usage?renderUpstreamUsage(usage,usage.sourceUrl!==sourcePage(r)&&componentWebUrl(usage.sourceUrl)):'';
    body.innerHTML=usageHtml+renderComponentSourcePanel(download);
    if(usage)bindUpstreamCopy(body,usage);
    sourceContent=body.querySelector('[data-source-content]');
   }
   const status=distributable(r)?packages.read(r)?.status:undefined;
   const names=status==='loading'||status==='error'?(readonly?r.sourceFileNames??[]:[]):sourceFiles.map(file=>file.name);
   sourceContent.innerHTML=renderComponentSourceContent({names,selected:fileIndex,state:status});
   if(status==='loading')return;
   if(status==='error'){
    sourceContent.querySelector('[data-retry-source]').onclick=()=>{
     const entry=packages.load(r);
     renderSource(body,r);
     body.focus();
     refreshAfterPackage(entry,detailSession);
    };
    return;
   }
   if(sourceFiles.length)mountComponentSourceFiles(sourceContent,sourceFiles,{
    selected:fileIndex,copy,onSelect:index=>{fileIndex=index;},
   });
  }
 }
 function appendSourceFrame(body,r,src){
  const frame=document.createElement('iframe');
  frame.title=r.name+' 交互预览';frame.sandbox='allow-scripts';frame.className='component-live';
  if(/glass-folder/.test(r.url))frame.dataset.tall='true';
  frame.srcdoc=src;body.append(frame);
 }
 function renderPrompt(body,r){
  const prompt=readonly?handoff(r):promptDraft??r.prompt;
  const label=readonly?t('给 Agent 的组件使用提示词'):['LeiBox 复刻提示词','本机复刻任务'].includes(r.promptStatus)?t(r.promptStatus):undefined;
  body.innerHTML=renderComponentPrompt({value:prompt,editable:!readonly,interactive:true,label});
  const input=body.querySelector('textarea');
  const copyButton=body.querySelector('#copy-component-prompt');
  copyButton.textContent=t('复制给 Agent');
  copyButton.onclick=event=>copy(readonly?input.value:handoff({...r,prompt:input.value}),event.currentTarget);
  const upstream=r.upstreamUsage||publishedMaterial?.upstreamUsage;
  if(upstream?.prompt){
   const original=document.createElement('section');
   const authorLabel=upstream.sourceUrl?.startsWith('https://designbookmark.com/motion-src/code/')?'DesignBookmark · Claude / Codex':t('component.upstream_prompt');
   original.innerHTML=renderComponentPrompt({value:upstream.prompt,label:authorLabel});
   const button=document.createElement('button');
   button.type='button';
   button.textContent=t('复制提示词');
   button.onclick=()=>copy(upstream.prompt,button);
   original.querySelector('.component-prompt-actions').append(button);
   body.prepend(original);
   const savedLabel=input.closest('label');
   if(!readonly&&savedLabel?.firstChild?.nodeType===Node.TEXT_NODE)savedLabel.firstChild.textContent='Ilia';
  }
  if(!local)return;
  input.addEventListener('input',()=>{promptDraft=input.value;});
 }
 if(local){h.saveComponent=saveComponent;h.addComponent=addComponent;}
 h.componentMedia=thumbnail;
 h.openComponent=openComponent;
 h.selectComponentDetailTab=name=>{
  if(dialog.querySelector('[data-ilia-implementation]') && active){
   if(readonly)dialog.querySelector('[data-ilia-implementation]').dispatchEvent(new CustomEvent('ilia:section',{detail:name}));
   else if(name!=='预览')openComponent(active.id,{tab:name});
   return;
  }
  if(readonly && showReference){selectDetailTab?.(name);return;}
  const references=dialog.querySelector('[data-editor-references]');
  if(local&&name==='参考素材'){
   if(references)references.open=true;
   else editComponent(true);
   return;
  }
  if(references)renderDetail({preserveMedia:false});
  const buttons=dialog.querySelectorAll('.detail-tabs [data-tab]');
  if(buttons.length)selectDetailTab([...buttons].some(button=>button.dataset.tab===name)?name:'预览');
 };
 h.showComponents=showComponents;
 h.renderComponentCards=directory.renderCollection;
 h.stopComponentCards=directory.stopCollection;
 h.getComponentFilters=directory.getFilters;
 h.restoreDirectoryFocus=directory.restoreFocus;
 h.focusDirectoryFilter=directory.focusFilter;
 h.syncComponentFilters=()=>{if(componentMode)directory.setFilters(h.readComponentFilters?.());};
 h.refreshComponents=()=>{if(componentMode)renderComponents();};
 return h;
}
