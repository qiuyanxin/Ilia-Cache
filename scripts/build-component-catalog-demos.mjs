// Rebuild reviewed upstream examples. Any optional cache contains only pinned upstream checkouts and archives.
import { build } from 'esbuild';
import { buildWobblyButtonPreview } from './build-codepen-previews.mjs';
import { prepareCatalogPreviewDependencies } from './catalog-preview-dependencies.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dest = join(root, 'public/component-public-previews/catalog');
const scratch = await mkdtemp(join(tmpdir(), 'ilia-catalog-'));
const cache = process.argv[2] || scratch;
const read = path => readFile(path, 'utf8');
const dependencies = join(root, 'node_modules');
async function pinnedFile(name, url, digest) {
  const local = join(cache, name);
  const data = existsSync(local) ? await readFile(local) : Buffer.from(await fetch(url).then(response => {
    if (!response.ok) throw new Error(url + ' HTTP ' + response.status);
    return response.arrayBuffer();
  }));
  if (createHash('sha256').update(data).digest('hex') !== digest) throw new Error('Unexpected content: ' + url);
  return data;
}
async function emit(name, { html, directory, script, style = '', notices }) {
  const result = script && await build({ stdin: { contents: script, resolveDir: directory, loader: 'tsx' },
    write: false, bundle: true, minify: true, jsx: 'automatic', legalComments: 'inline',
    alias: { react: join(dependencies, 'react'), 'react-dom': join(dependencies, 'react-dom') },
    loader: { '.css': 'empty' }, nodePaths: [join(scratch, 'node_modules'), join(root, 'scripts/preview-fixtures/catalog-dependencies/node_modules'), dependencies],
    define: { 'process.env.NODE_ENV': '"production"' } });
  const js = result ? result.outputFiles[0].text.replaceAll('</script', '<\\/script') : '';
  await writeFile(join(dest, name + '.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name}</title><style>html,body{margin:0;min-height:100%;font:16px system-ui}body{min-height:100svh;display:grid;place-content:center}${style}</style><body>${html}<script>${js}</script><!-- ${notices.replaceAll('-->', '--&gt;')} --></body></html>\n`);
}
async function checkout(name, repo, revision, licenseFile = 'LICENSE') {
  const folder = join(cache, name);
  if (!existsSync(folder)) {
    execFileSync('git', ['clone', '-q', '--filter=blob:none', '--no-checkout', 'https://github.com/' + repo, folder]);
    execFileSync('git', ['-C', folder, 'checkout', '-q', '--detach', revision]);
  }
  if (execFileSync('git', ['-C', folder, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== revision)
    throw new Error(name + ' revision mismatch');
  execFileSync('git', ['-C', folder, 'diff', '--quiet', 'HEAD']);
  return { directory: folder, notices: `https://github.com/${repo}/tree/${revision}\n` + await read(join(folder, licenseFile)) };
}
async function themeExamples() {
  const directory = join(scratch, 'theme-controls');
  await mkdir(directory);
  const shadcnRoot = 'https://ui.shadcn.com/r/styles/new-york-v4/';
  const entries = [
    ['mode-toggle', 'mode-toggle', shadcnRoot+'mode-toggle.json', '0e19f87291b1243e8b90b39b312ad9131baa21bccad43bb4037b9ceeb51cb868'],
    ['button', 'shadcn-button', shadcnRoot+'button.json', '4b8d7d848742727973c1b088af8d15f0b628272a1316f2d2fa344e73ddff9e9c'],
    ['dropdown-menu', 'shadcn-dropdown-menu', shadcnRoot+'dropdown-menu.json', '235b1231cf71d94225eccd6c19117e7fa7b09cf256d23a199d63aee53265fd52'],
    ['animated-theme-toggler', 'magicui-animated', 'https://magicui.design/r/animated-theme-toggler.json', 'd65b6b1384cf9d279ce9ee12157985e3f751fa01b087ceb25dc6262263e0e197'],
  ];
  for (const [file, key, url, digest] of entries) {
    const source = JSON.parse(await pinnedFile(key+'.json',url,digest)).files[0].content;
    await writeFile(join(directory,file+'.tsx'),source.replaceAll('@/registry/new-york-v4/ui/', './').replaceAll('from "cn"','from "@/lib/utils"'));
  }
  const shadcn = await pinnedFile('shadcn-license.txt','https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md','1564074e13439397221ffd522e2e504d56561994a23d371aa5e3ad43e4f5423f');
  const magic = await pinnedFile('magicui-license.txt','https://raw.githubusercontent.com/magicuidesign/magicui/main/LICENSE.md','0147b84235ed916b8b4e89c1f80655351c5afe7d211b629be61f553a227b34ba');
  const theme = '@import "tailwindcss";\n@custom-variant dark (&:is(.dark *));\n@theme{--color-background:Canvas;--color-popover:Canvas;--color-popover-foreground:CanvasText;--color-input:#888;--color-accent:#8883;}';
  const style = 'html{color-scheme:light}html.dark{color-scheme:dark}body{background:Canvas;color:CanvasText}button{cursor:pointer}';
  return [
    { slug:'mode-menu',directory,classes:'.',theme,style,notices:shadcnRoot+'mode-toggle.json\n'+shadcn,
      code:'import ModeToggle from "./mode-toggle";import {ThemeProvider} from "next-themes";const demo=<ThemeProvider attribute="class"><ModeToggle/></ThemeProvider>' },
    { slug:'animated-theme-toggler',directory,classes:'.',theme,style,notices:entries[3][2]+'\n'+magic,
      code:'import {useState} from "react";import {AnimatedThemeToggler} from "./animated-theme-toggler";function Demo(){const [theme,setTheme]=useState("light");return <AnimatedThemeToggler theme={theme} onThemeChange={value=>{document.documentElement.classList.toggle("dark",value==="dark");setTheme(value)}}/>} const demo=<Demo/>' },
  ];
}

async function wordpressToggle() {
  const url = 'https://downloads.wordpress.org/plugin/svisciano-light-dark-theme-mode.0.3.0.zip';
  const archive = await pinnedFile('wp-v030',url,'5cba5093a5b627a98a365d3c5da1b74c0938760a0d23092e2bce5276e2c5e097');
  const license = await pinnedFile('gpl2.txt','https://raw.githubusercontent.com/spdx/license-list-data/main/text/GPL-2.0-only.txt','aaf135472f81c5b4a0dca9367e5bb5e9750032b5bebe5442b36e4c0a47430df3');
  const zip = join(scratch,'wordpress.zip');
  await writeFile(zip,archive);
  const file = name => execFileSync('unzip',['-p',zip,'svisciano-light-dark-theme-mode/'+name],{encoding:'utf8'});
  const html=file('templates/toggles/theme-toggle-1.php').split('?>')[1].trim();
  const style=file('assets/css/theme-toggle-1.css');
  // WordPress persists this preference in cookies. The isolated preview retains it only for this session.
  const script=file('assets/js/svis-light-dark.js').replace(/    function setCookie[\s\S]*?(?=    function resolveTheme)/,'    const preferences = new Map();\n    function setCookie(name,value){ preferences.set(name,value); }\n    function getCookie(name){ return preferences.get(name); }\n');
  await writeFile(join(dest,'wordpress-theme-toggle.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Theme mode</title><style>body{margin:0;min-height:100svh;display:grid;place-items:center}.sv-dark body{background:#202123}'+style+'</style><body>'+html+'<script>'+script+'</script><!-- SVisciano – Light-Dark Theme Mode by Simone Visciano, GPLv2 or later. Source: '+url+'\nAdapted by Ilia: memory-only preference storage for the sandbox.\n'+license.toString().replaceAll('-->','--&gt;')+' --></body></html>\n');
}

// The export license records the original Pen ID and (where applicable) the published fork.
async function codePenExports() {
  const examples = [
    {key:"aaron",slug:"aaron-pen",source:"https://codepen.io/aaroniker/pen/qBdZEjQ",mirror:"tysev44/kentrosneep/4e72d2d2f2f69f0ffa480da3c01f113b936430cc/Untouched/neumorphism-toggle",
      files:{"src/index.html": "9c49a205116f9397ebc2fdc686f6f501488ec34f508d8f9895e915fed5bdf84d", "dist/style.css": "b2b6b6c3cc11da01770e5ebee9076c3dcb206a20e5c47e0b8f608ed9d1396e8a", "LICENSE.txt": "ab8ba8909c3b419a198addfb04bc4604d8e1011455ab8961b83e45597712ff8e"} },
    {key:"spectacled",slug:"spectacled-pen",source:"https://codepen.io/SpectacledCoder/pen/KKJEwGL",mirror:"erichologist/codepens/291f1e2ae5dcbe6c32df92a9259986af8878626c/codepen/buttons-toggle-switches/toggle-switch-neumorphic",
      files:{"src/index.html": "fedad8b49bd761a6176aa87f465d010aa269c9377fee58fb9552d51a3dcd9c9b", "dist/style.css": "6f12ff024181a7df4a2f6d090bf4b1966f8529bd0939bde69eb85da95d4e6d7b", "LICENSE.txt": "771be15349a5f7bbb7c0e14d857d74f155e395b53fa31a2bb2218a8ea90fc71e", "dist/script.js": "4385821f3394a78a4b74d1c1608b716fdfcae4a1eba387d3c6f04259ba3448b0"} },
  ];
  for (const { key,slug,source,mirror,files } of examples) {
    const content = {};
    for (const [path,digest] of Object.entries(files)) {
      content[path] = (await pinnedFile(key+'-'+path.replace('/','-'),'https://raw.githubusercontent.com/'+mirror+'/'+path,digest)).toString();
    }
    if (!content['LICENSE.txt'].includes(source)) throw new Error('Mismatched Pen export: '+source);
    // Omit the remote font imports and use the CSS fallback font in the sandbox.
    const style=content['dist/style.css'].replace(/^@import url\([^\n]+\);\s*/,'');
    const html=content['src/index.html'].replace(/<!DOCTYPE html[^>]*>|<\/?(?:html|body)[^>]*>|<head>[\s\S]*?<\/head>/gi,'');
    await writeFile(join(dest,slug+'.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Theme toggle</title><style>body{margin:0}'+style+'</style><body>'+html+'<script>'+(content['dist/script.js']||'')+'</script><!-- '+source+'\nSource transport: https://raw.githubusercontent.com/'+mirror+'/\n'+content['LICENSE.txt']+' --></body></html>\n');
  }
}

async function frameworkExamples() {
  const fixture = join(root, 'scripts/preview-fixtures/catalog-dependencies');
  const modules = join(fixture, 'node_modules');
  const neumorphism = await checkout('neumorphism','Act-Aks/neumorphism','adf28cfd37a4693e1d9d4a83590566f9862c0092');
  const taffy = await checkout('taffy','arknow91/liquid-taffy','4bcf4005f857c371bf53d60b2cee14abcecedf6a');
  const spinner = await checkout('loading-ui','turbostarter/loading-ui','1b5348c6d9c0f335fba728ec5af05de8b2b40845','LICENSE.md');
  const examples = [
    ...await themeExamples(),
    { slug:'radix-switch', directory:fixture, notices:'https://www.radix-ui.com/primitives/docs/components/switch',
      code:'import * as Switch from "@radix-ui/react-switch";const demo=<label>Airplane mode <Switch.Root aria-label="Airplane mode"><Switch.Thumb/></Switch.Root></label>',
      style:'button{border:none;background:#bbb;border-radius:20px;width:46px;padding:3px}button span{display:block;width:18px;height:18px;background:white;border-radius:50%;transition:transform .2s}button[data-state=checked]{background:#45338d}button[data-state=checked] span{transform:translateX(22px)}' },
    { slug:'mui-color-schemes', directory:fixture, notices:'https://mui.com/material-ui/customization/dark-mode/',
      code:`import {createTheme,ThemeProvider,useColorScheme} from '@mui/material/styles';
import Paper from '@mui/material/Paper';import RadioGroup from '@mui/material/RadioGroup';import Radio from '@mui/material/Radio';import FormControlLabel from '@mui/material/FormControlLabel';
const theme=createTheme({colorSchemes:{dark:true}});
function Demo(){const {mode,setMode}=useColorScheme(); return <Paper sx={{p:2}}><RadioGroup aria-label="Color scheme" value={mode||'system'} onChange={e=>setMode(e.target.value)}>{['system','light','dark'].map(v=><FormControlLabel key={v} value={v} control={<Radio/>} label={v}/>)}</RadioGroup></Paper>}
const demo=<ThemeProvider theme={theme} storageManager={null}><Demo/></ThemeProvider>` },
    { slug:'neumorphic-switch', ...neumorphism,
      code:'import {Switch} from "./src/components/Switch/Switch";const demo=<Switch aria-label="Enable notifications"/>',
      theme:await read(join(neumorphism.directory,'src/index.css')), classes:'src/components/Switch' },
    { slug:'liquid-taffy', ...taffy, code:'import {LiquidAdd} from "./src/components/LiquidAdd"; const demo=<LiquidAdd/>',
      style:await read(join(taffy.directory,'src/styles/tokens.css')) },
    { slug:'triple-dot-spinner', ...spinner, code:'import {TripleDotSpinner} from "./src/registry/components/loading-ui/triple-dot-spinner";const demo=<TripleDotSpinner className="size-3"/>',
      theme:'@import "tailwindcss";',classes:'src/registry/components/loading-ui' },
  ];
  for (const example of examples) {
    const result = await build({ stdin:{contents:`import {createRoot} from 'react-dom/client';${example.code};createRoot(document.querySelector('main')).render(demo)`,
      loader:'tsx',resolveDir:example.directory},jsx:'automatic',write:false,bundle:true,minify:true,metafile:true,
      outfile:join(scratch,'bundle.js'),legalComments:'inline',nodePaths:[modules,dependencies],
      alias:{react:join(modules,'react'),'react-dom':join(modules,'react-dom'),'@/lib/utils':join(spinner.directory,'src/lib/utils.ts')},
      define:{'process.env.NODE_ENV':'"production"'} });
    let style = example.style || '';
    if (example.theme) {
      const input = join(scratch,example.slug+'.css');
      await writeFile(input,example.theme.replace('@import "tailwindcss"',`@import "${dependencies}/tailwindcss/index.css" source(none)`)+
        `\n@source "${join(example.directory,example.classes)}";\n@source inline("size-3");\n`);
      style += execFileSync(join(dependencies,'.bin/tailwindcss'),['-i',input,'--minify'],{encoding:'utf8'});
    }
    const notices = [example.notices];
    const seen = new Set();
    for (const path of Object.keys(result.metafile.inputs)) {
      if (!path.includes('node_modules/')) continue;
      const name = path.split('node_modules/').at(-1).match(/^(@[^/]+\/[^/]+|[^/]+)/)[0];
      if (seen.has(name)) continue;
      seen.add(name);
      const dir = [join(modules,name),join(dependencies,name)].find(d=>existsSync(d));
      const file = dir && (await readdir(dir)).find(f=>/^licen[cs]e(\.(md|txt))?$/i.test(f));
      if (file) notices.push(name+'\n'+await read(join(dir,file)));
      else if (name.startsWith('@radix-ui/') && JSON.parse(await read(join(dir,'package.json'))).license==='MIT') notices.push(name+'\n'+await read(join(modules,'@radix-ui/react-switch/LICENSE')));
      else if (name==='react-remove-scroll-bar') notices.push(name+'\n'+await pinnedFile(name+'-license.txt','https://raw.githubusercontent.com/theKashey/react-remove-scroll-bar/master/LICENSE','a79aae0c0f21990d9d963bb3c5a79cdcea9a46f8523ba55c58d7fe776b6ebc84'));
      else if (name==='gsap') notices.push(name+'\n'+JSON.parse(await read(join(dir,'package.json'))).license);
      else throw new Error('Missing notice for '+name);
    }
    style += result.outputFiles.find(f=>f.path.endsWith('.css'))?.text || '';
    const js=result.outputFiles.find(f=>f.path.endsWith('.js')).text;
    await writeFile(join(dest,example.slug+'.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${example.slug}</title><style>body{margin:0;min-height:100svh;display:grid;place-items:center;font:16px system-ui}${style}</style><main></main><script>${js.replaceAll('</script','<\\/script')}</script><!-- ${notices.join('\n').replaceAll('-->','--&gt;')} --></html>\n`);
  }
}

try {
  prepareCatalogPreviewDependencies();
  await mkdir(dest, { recursive: true });
  const gsap = await pinnedFile('gsap.tgz','https://registry.npmjs.org/gsap/-/gsap-3.12.7.tgz','860b4cddd18cfd0516d73ee4d414fe1cb5435aeba951bf2c5f97baad51d11fc7');
  const gsapDir = join(scratch, 'node_modules/gsap');
  await mkdir(gsapDir,{recursive:true});
  execFileSync('tar',['-xz','--strip-components=1','-C',gsapDir],{input:gsap});
  for (const [slug,digest] of [
    ['otp-verification','f9c383494ea548398ce83df3fa2c4ecab437ff9111f42a2309512f80a5904206'],
    ['share-invite','98578f99f3645cfa778aaf6452b9c44c195674f8aefcacbd63dd51e8d64846db'],
    ['metaball-menu','3b71f67d259351b858d0be9808441c8598b6947776771d573c9bc3b2ac37f4c6'],
  ]) {
    const url = 'https://leibox.pantoria.cn/ai/packages/'+slug+'/vanilla.json';
    const entry = JSON.parse(await pinnedFile(slug+'-package.json',url,digest));
    const directory = join(scratch, slug);
    await mkdir(directory);
    for (const file of entry.files) {
      if (!/^[\w.-]+$/.test(file.path)) throw new Error(file.path);
      await writeFile(join(directory,file.path), file.content);
    }
    const attributions=[url, ...Object.values(entry.source).filter(Boolean)];
    if (entry.dependencies.some(dep=>dep.startsWith('gsap@'))) attributions.push(await read(join(gsapDir,'package.json')).then(json=>JSON.parse(json).license));
    else for (const dep of ['react','react-dom','scheduler','lucide-react']) attributions.push(await read(join(dependencies,dep,'LICENSE')));
    await emit(slug,{directory,script:entry.usage,html:'<main id="demo"></main>',style:'main{width:100vw;height:100svh}',notices:attributions.join('\n')});
  }
  const glass = await checkout('glass','dpawlikowski/liquid-glass','0e98505ee4964e63faf2c269ba49c3a18c635355');
  const backdrop='body{background:repeating-linear-gradient(35deg,#ddd7f7 0 22px,#c8deef 22px 48px,#dbabd3 48px 73px)}';
  await emit('layered-glass',{...glass,style:backdrop+await read(join(glass.directory,'src/core/liquid-glass.css')),
    html:await read(join(glass.directory,'src/core/liquid-glass.svg'))+'<div class="liquid-glass liquid-glass--vivid" style="padding:2rem"><span class="liquid-glass__refraction"></span><span class="liquid-glass__content">Liquid glass</span></div>'});
  const nordify = await checkout('refraction','nordify/css-liquid-glass','00cfe6f9b15b72211853f190206bec6493907454');
  await emit('refracting-glass',{...nordify,html:'<button type="button">Glass</button>',
    style:backdrop+'button{font:inherit;padding:22px 48px;border:none;border-radius:30px;background:transparent}'+await read(join(nordify.directory,'src/glass/liquid-glass.css')),
    script:'import {createLiquidGlass} from "./src/glass/liquid-glass";createLiquidGlass(document.querySelector("button"),{radius:30,rim:1.1,reflect:true})'});
  const loadersz = await checkout('loadersz-core','lumberjacque/loadersz-core','5c6a8356e43604b25af8007c3786e167297d5117');
  await emit('loadersz',{...loadersz,html:'<loadersz-loader state="calibrating" size="144" speed="1.15" density="1" theme="light" aria-label="Calibrating"></loadersz-loader>',script:'import {registerLoadersz} from "./src/loadersz.ts";registerLoadersz()'});
  const nikita = await checkout('liquid-glass','nikdelvin/liquid-glass','49251869805a117db87c70998e3f7b83719c690e');
  const astro = await read(join(nikita.directory,'src/components/LiquidGlass.astro'));
  // Reuse the original Astro client and scoped button styles with the rendered slot structure.
  await emit('nikita-glass',{
    directory:join(nikita.directory,'src/components'),script:astro.match(/<script>([\s\S]*?)<\/script>/)[1],
    html:'<button type="button" class="liquid-glass button" style="border-radius:18px"><span class="lg-overlay-bg"></span><span class="lg-content">Glass</span><span class="lg-filter-layer"><span id="liquid-glass" class="glass-box glass-transparent" data-depth="10" data-strength="100" data-saturate="1.2" data-brightness="1.6"></span></span></button>',
    style:backdrop+astro.match(/<style>([\s\S]*?)<\/style>/)[1]+'button{position:relative;background:transparent;border:0;overflow:hidden;cursor:pointer}.lg-content{position:relative;display:block;z-index:3;padding:1.2rem 2.4rem;font:600 18px system-ui}.lg-overlay-bg,.lg-filter-layer,.glass-box{display:block;position:absolute;inset:0;border-radius:inherit}.lg-overlay-bg{background:#fff2}.lg-filter-layer{z-index:2}',
    notices:nikita.notices+'\n'+await read(join(root,'scripts/preview-fixtures/catalog-dependencies/node_modules/animejs/LICENSE.md')),
  });
  await codePenExports();
  await buildWobblyButtonPreview();
  await wordpressToggle();
  await frameworkExamples();
} finally {
  await rm(scratch,{recursive:true,force:true});
}
