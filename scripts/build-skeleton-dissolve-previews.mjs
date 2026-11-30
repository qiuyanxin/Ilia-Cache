// Download two fixed npm releases and bundle their actual browser implementations.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const scratch = await mkdtemp(join(tmpdir(), 'ilia-official-previews-'));
const packages = [
  ['dissolve-ui', '0.0.6', '532febbc897fdd2a56fa7e99aed6482fb1cb02852f38a432c4776fbe32dcd4e4'],
  ['react-loading-skeleton', '3.5.0', 'bb152121e733ba10e2a908c4903dae987e846508096ba9a75e2013bf05ce01a6'],
];
try {
  for (const [name, version, digest] of packages) {
    const url = `https://registry.npmjs.org/${name}/-/${name}-${version}.tgz`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(url + ' HTTP ' + response.status);
    const archive = Buffer.from(await response.arrayBuffer());
    if (createHash('sha256').update(archive).digest('hex') !== digest) throw new Error('包校验失败 ' + url);
    const dir = join(scratch, name);
    await mkdir(dir);
    execFileSync('tar', ['-xz', '-C', dir], { input: archive });
    const base = join(dir, 'package');
    const skeleton = name === 'react-loading-skeleton';
    let license = await readFile(join(base, 'LICENSE'), 'utf8');
    if (skeleton) {
      for (const dependency of ['react', 'react-dom', 'scheduler']) {
        license += '\n' + await readFile(join(root, 'node_modules', dependency, 'LICENSE'), 'utf8');
      }
    }
    const css = await readFile(join(base, skeleton ? 'dist/skeleton.css' : 'registry/theme.css'), 'utf8');
    const demos = skeleton ? {
      'skeleton': `import React from 'react';import {createRoot} from 'react-dom/client';import Skeleton from './dist/index.js';createRoot(document.querySelector('main')).render(<article style={{width:'min(75vw,320px)'}}><h2><Skeleton/></h2><p><Skeleton count={3}/></p></article>)`,
    } : {
      'thinking-orb': `import {createThinkingOrb} from './registry/web/thinking-orb.core';const orb=createThinkingOrb(document.querySelector('main'),{state:'thinking',size:96,interactive:true});const states=['thinking','searching','done'];let index=0;document.onclick=()=>orb.update({state:states[++index%states.length]});`,
      'upload-tile': `import {createUploadTile} from './registry/web/upload-tile.core';const host=document.querySelector('main');const tile=createUploadTile(host,{file:{name:'brief.pdf',size:812000},upload:async(file,progress,signal)=>{for(let n=1;n<=30;n++){await new Promise(r=>setTimeout(r,90));if(signal.aborted)return;progress(n/30)}},onRemove:()=>location.reload()});`,
    };
    for (const [slug, contents] of Object.entries(demos)) {
      const result = await build({ stdin: { contents, resolveDir: base, loader: 'tsx' }, bundle: true, write: false,
        minify: true, nodePaths: [join(root, 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' } });
      const output = join(root, 'public/component-public-previews', name);
      await mkdir(output, { recursive: true });
      await writeFile(join(output, slug + '.html'), `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${slug}</title><style>${css}\nbody{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui;background:var(--dissolve-background,#fafafa)}</style></head><body><main></main><script>${result.outputFiles[0].text.replaceAll('</script','<\\/script')}</script><!-- ${url}\n${license.replaceAll('-->', '--&gt;')} --></body></html>\n`);
    }
  }
} finally {
  await rm(scratch, { recursive: true, force: true });
}
