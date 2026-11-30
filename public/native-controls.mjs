import { t } from './i18n.mjs';
import {spring} from './springs.mjs';
const dropdowns=new WeakMap();let activeDropdown;
export function decorateDropdowns(root=document){root.querySelectorAll('select:not(#workspace-language)').forEach(select=>{if(dropdowns.has(select))return;const wrap=document.createElement('span');wrap.className='spring-select';select.before(wrap);wrap.append(select);select.classList.add('spring-select-native');select.tabIndex=-1;select.setAttribute('aria-hidden','true');const trigger=document.createElement('button');trigger.type='button';trigger.className='spring-select-trigger';trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.innerHTML='<span></span>';wrap.append(trigger);const popup=document.createElement('div');popup.className='spring-select-menu';popup.setAttribute('role','listbox');popup.id='select-'+crypto.randomUUID();trigger.setAttribute('aria-controls',popup.id);let open=false,hover=0,rows=[],place=null;const H=spring(0,[300,23],x=>{popup.style.height=Math.max(0,x)+'px';popup.style.visibility=x<1?'hidden':'visible';popup.style.transform=`scaleX(${.9+.1*Math.min(1.06,Math.max(0,x/(place?.height||1)))})`;}),Y=spring(0,[260,24],x=>{wrap.style.transform=`translateY(${x}px)`;if(place){popup.style.top=(place.top+x)+'px';}}),O=spring(0,[400,34],x=>popup.style.opacity=Math.min(1,Math.max(0,x))),TS=spring(1,[500,18],x=>trigger.style.transform=`scale(${x})`);let highlight;const HT=spring(6,[620,36],x=>{if(highlight){highlight.style.top=x+'px';highlight.style.height=Math.max(18,HB.x-x)+'px';}}),HB=spring(50,[620,36],x=>{if(highlight)highlight.style.height=Math.max(18,x-HT.x)+'px';});
 function sync(){trigger.querySelector('span').textContent=select.selectedOptions[0]?.textContent||t('选择');trigger.disabled=select.disabled;trigger.setAttribute('aria-label',select.getAttribute('aria-label')||select.labels?.[0]?.textContent.trim()||select.selectedOptions[0]?.textContent||t('选择'));}
 function hoverRow(i,snap=false){if(!rows.length)return;i=Math.max(0,Math.min(rows.length-1,i));const down=i>hover;hover=i;HT.k=down?200:620;HT.c=down?20:36;HB.k=down?620:200;HB.c=down?36:20;const top=6+i*44;if(snap){HT.jump(top);HB.jump(top+44);}HT.set(top);HB.set(top+44);trigger.setAttribute('aria-activedescendant',rows[i].id);if(i*44<popup.scrollTop)popup.scrollTop=i*44;else if((i+1)*44>popup.scrollTop+(place?.height||300))popup.scrollTop=(i+1)*44-(place?.height||300);}
 function close(){if(!open)return;open=false;trigger.setAttribute('aria-expanded','false');popup.style.pointerEvents='none';H.set(0);Y.set(0);O.set(0);setTimeout(()=>{if(!open)popup.remove();},450);}
 function choose(i){if(!open)return;const options=[...select.options].filter(o=>!o.hidden);if(options[i]?.disabled)return;select.value=options[i].value;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));sync();TS.jump(.955);TS.set(1);trigger.querySelector('span').animate([{transform:'translateY(16px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:300,easing:'cubic-bezier(.23,1,.32,1)'});setTimeout(close,240);}
 function show(){activeDropdown?.();activeDropdown=close;open=true;sync();popup.replaceChildren();highlight=document.createElement('i');highlight.className='spring-select-highlight';popup.append(highlight);const options=[...select.options].filter(o=>!o.hidden);rows=options.map((o,i)=>{const b=document.createElement('button');b.type='button';b.className='spring-select-option';b.id=popup.id+'-'+i;b.setAttribute('role','option');b.setAttribute('aria-selected',String(o.selected));b.disabled=o.disabled;const label=document.createElement('span');label.textContent=o.textContent||t('未设置');b.append(label);b.onpointerenter=()=>hoverRow(i);b.onclick=()=>choose(i);popup.append(b);const s=spring(0,[300,24],x=>{b.style.opacity=Math.max(0,Math.min(1,x));b.style.transform=`translateY(${(x-1)*14}px)`;});setTimeout(()=>{if(open)s.set(1);},50+i*45);return b;});(select.closest('dialog')||document.body).append(popup);const box=trigger.getBoundingClientRect();
 const preferred=Math.min(12+options.length*44,Math.max(100,innerHeight-60),364);
 const anchored=select.hasAttribute('data-anchored-select');
 const below=innerHeight-box.bottom-20,above=box.top-20;
 const openAbove=anchored&&below<preferred&&above>below;
 const height=anchored?Math.max(1,Math.min(preferred,openAbove?above:below)):preferred;
 const width=Math.min(innerWidth-24,Math.max(170,box.width));
 place={top:openAbove?box.top-height-8:box.bottom+8,height};
 popup.style.left=Math.max(12,Math.min(box.left,innerWidth-width-12))+'px';
 popup.style.width=width+'px';
 popup.style.top=place.top+'px';
 const lift=anchored?0:Math.max(-(8+height)/2,16-box.top);
 if(!anchored&&place.top+lift+height>innerHeight-12)place.top=Math.max(12-lift,innerHeight-height-12-lift);H.set(height);Y.set(lift);O.set(1);popup.style.pointerEvents='auto';trigger.setAttribute('aria-expanded','true');hoverRow(Math.max(0,options.findIndex(o=>o.selected)),true);}
 trigger.onclick=()=>{TS.jump(.965);TS.set(1);open?close():show();};trigger.onkeydown=e=>{if(['ArrowDown','ArrowUp','Enter',' ','Escape','Home','End'].includes(e.key)){e.preventDefault();if(e.key==='Escape'){close();return;}if(!open){show();return;}if(e.key==='Enter'||e.key===' ')choose(hover);else hoverRow(e.key==='Home'?0:e.key==='End'?rows.length-1:hover+(e.key==='ArrowDown'?1:-1));}if(e.key==='Tab')close();};select.addEventListener('change',sync);new MutationObserver(sync).observe(select,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','selected','label']});document.addEventListener('pointerdown',e=>{if(open&&!wrap.contains(e.target)&&!popup.contains(e.target))close();});dropdowns.set(select,{sync,close});sync();});}
export async function filesFromDataTransfer(transfer){
 const walk = entry => new Promise(resolve => {
  if (entry.isFile) {
   entry.file(file => {
    const relativePath = entry.fullPath?.replace(/^\//, '');
    if (!file.webkitRelativePath && relativePath?.includes('/')) {
     Object.defineProperty(file, 'webkitRelativePath', { value: relativePath });
    }
    resolve([file]);
   }, () => resolve([]));
  } else if (entry.isDirectory) {
   const reader = entry.createReader();
   const all = [];
   const next = () => reader.readEntries(async rows => {
    if (!rows.length) { resolve(all); return; }
    for (const row of rows) all.push(...await walk(row));
    next();
   }, () => resolve(all));
   next();
  } else resolve([]);
 });
 const items=[...(transfer?.items||[])],entries=items.map(item=>item.webkitGetAsEntry?.()).filter(Boolean);if(!entries.length)return [...(transfer?.files||[])];const files=[];for(const entry of entries)files.push(...await walk(entry));return files;
}
export function mountFileDrop(host, input, onFiles) {
  host.classList.add('file-drop-zone');
  host.tabIndex = 0;
  host.setAttribute('role', 'button');
  host.setAttribute('aria-label', t('选择文件或拖入文件'));
  host.innerHTML = `<strong>${t('拖入文件，或点击选择')}</strong>
    <span class="drop-sub">${t('图片、视频、提示词与源码')}</span>
    <progress hidden max="100"></progress><span role="status" class="drop-status"></span>`;
  const title = host.querySelector('strong');
  const description = host.querySelector('.drop-sub');
  const progress = host.querySelector('progress');
  const status = host.querySelector('.drop-status');
  progress.setAttribute('aria-label', t('正在导入'));
  const scale = spring(1, [380, 16], value => { host.style.transform = `scale(${value})`; });
  const hover = spring(0, [300, 26], value => host.style.setProperty('--drop-hover', Math.max(0, value)));

  function select(files) {
    if (!files.length) return;
    status.textContent = '';
    title.textContent = t('已选 {count} 个文件', { count: files.length });
    description.textContent = files.map(file => file.name).join(', ');
    scale.jump(.965);
    scale.set(1);
    onFiles(files);
  }

  input.addEventListener('change', () => {
    select([...input.files]);
    input.value = '';
  });
  host.onclick = event => { if (event.target !== input) input.click(); };
  host.onkeydown = event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    input.click();
  };
  host.ondragover = event => {
    event.preventDefault();
    event.stopPropagation();
    hover.set(1);
  };
  host.ondragleave = () => hover.set(0);
  host.ondrop = async event => {
    event.preventDefault();
    event.stopPropagation();
    hover.set(0);
    select(await filesFromDataTransfer(event.dataTransfer));
  };

  return {
    start() {
      progress.hidden = false;
      progress.value = 0;
      status.textContent = t('正在导入');
    },
    progress(loaded, total) {
      if (total > 0) progress.value = Math.min(100, Math.round(100 * loaded / total));
      else progress.removeAttribute('value');
    },
    done() {
      progress.hidden = true;
      status.textContent = t('已导入');
    },
    fail() {
      progress.hidden = true;
      status.textContent = t('导入失败，点击重选');
    },
  };
}

export function uploadFile(file,onProgress){return new Promise((resolve,reject)=>{const x=new XMLHttpRequest();x.open('POST','/api/upload');x.setRequestHeader('x-file-name',encodeURIComponent(file.name));x.upload.onprogress=e=>onProgress(e.loaded,e.total||file.size);x.onload=()=>{try{const data=JSON.parse(x.responseText);if(x.status>=200&&x.status<300)resolve(data);else reject(Error(data.error||'导入失败'));}catch{reject(Error(t('无法读取上传结果')));}};x.onerror=()=>reject(Error(t('上传连接失败')));x.send(file);});}
