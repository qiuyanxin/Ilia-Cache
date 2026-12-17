import { buildDesignBookmarkPreview, buildPaperShadersPreview } from './build-upstream-component-previews.mjs';
import { buildDesignBookmarkHtmlPreviews } from './build-designbookmark-previews.mjs';
import { spawn } from 'node:child_process';
import { buildIliaLeiBoxPreviews, buildLeiboxPreviews } from './build-leibox-previews.mjs';
import { buildWobblyButtonPreview } from './build-codepen-previews.mjs';
import { access, copyFile, mkdir } from 'node:fs/promises';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildArgyleSwitchPreview, buildBenchoCardSwapPreview, buildBenchoImageAccordionPreview, buildBenchoImageComparePreview,
  buildKokonutStackPanelPreview, buildMahozadThemePreview, buildMikeLiquidGlassPreview, buildPublicPreviews, buildSolarEclipsePreview,
} from './build-public-previews.mjs';

const root = new URL('../', import.meta.url);
const archiveManifest = new URL('references/designbookmark/react-previews.json', root);

let hasArchive = true;
try {
  await access(archiveManifest);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  hasArchive = false;
}

if (hasArchive) {
  const npmEntry = process.env.npm_execpath;
  const command = npmEntry ? process.execPath : 'npm';
  const args = [...(npmEntry ? [npmEntry] : []), 'run', 'build:previews:archive'];
  const exitCode = await new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: 'inherit',
      shell: !npmEntry && process.platform === 'win32',
    });
    child.once('error', reject);
    child.once('exit', (code) => resolve(code ?? 1));
  });
  process.exitCode = exitCode;
} else {
  const output = await buildPublicPreviews();
  console.log('已生成公开 React 示例：' + relative(fileURLToPath(root), output));
}
const stackPanel = await buildKokonutStackPanelPreview();
console.log('已生成 Stack Panel 预览 ' + relative(fileURLToPath(root), stackPanel));
const imageCompare = await buildBenchoImageComparePreview();
console.log('已生成 Bencho Image Compare 预览 ' + relative(fileURLToPath(root), imageCompare));
const imageAccordion = await buildBenchoImageAccordionPreview();
console.log('已生成 Bencho Image Accordion 预览 ' + relative(fileURLToPath(root), imageAccordion));
const cardSwap = await buildBenchoCardSwapPreview();
console.log('已生成 Bencho Card Swap 预览 ' + relative(fileURLToPath(root), cardSwap));
const liquidGlass = await buildMikeLiquidGlassPreview();
console.log('已生成 Mike Bespalov 的 Liquid Glass 预览 ' + relative(fileURLToPath(root), liquidGlass));
const wobblyButton = await buildWobblyButtonPreview();
console.log('已生成 George Francis 的流体 SVG 按钮预览 ' + relative(fileURLToPath(root), wobblyButton));
const solarEclipse = await buildSolarEclipsePreview();
const mahozadTheme = await buildMahozadThemePreview();
console.log('已生成 mahozad 主题开关预览 ' + relative(fileURLToPath(root), mahozadTheme));
console.log('已生成 Zach Leatherman 的 Solar Eclipse Toggle 预览 ' + relative(fileURLToPath(root), solarEclipse));
const argyleSwitch = await buildArgyleSwitchPreview();
console.log('已生成 Adam Argyle 的可拖动开关预览 ' + relative(fileURLToPath(root), argyleSwitch));
console.log('已生成 LeiBox 原包预览 ' + await buildLeiboxPreviews());
console.log('已同步 LeiBox 条目的 Ilia 离线预览 ' + await buildIliaLeiBoxPreviews());

// Legacy detail routes use the same independent, offline files as the studio.
const localExamples = new URL('public/component-public-previews/ilia/', root);
await mkdir(localExamples, { recursive: true });
await copyFile(new URL('public/studio/examples/ascii.html', root), new URL('ascii.html', localExamples));

await buildPaperShadersPreview();
console.log('已生成 Paper Mesh Gradient 的 WebGL 预览及 Apache-2.0 源码包');
await buildDesignBookmarkPreview();
console.log('已生成 DesignBookmark Command Button 源码包及键盘预览');
console.log('已生成 DesignBookmark 条目的 Ilia 独立预览 ' + await buildDesignBookmarkHtmlPreviews());
