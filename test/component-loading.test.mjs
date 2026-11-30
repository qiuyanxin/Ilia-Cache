import test from 'node:test';
import assert from 'node:assert/strict';
import { componentLoadRank, componentMedia } from '../public/component-media.mjs';

test('组件卡片不加载独立图片或视频，源码 iframe 延迟设置 src', () => {
  assert.ok(componentLoadRank({ localPoster: '/poster.webp' }) < componentLoadRank({ previewVideo: 'https://example.com/demo.mp4' }));
  assert.ok(componentLoadRank({ builtin: 'pull-cord' }) < componentLoadRank({}));
  const video = componentMedia({ name: '视频', previewVideo: 'https://example.com/demo.mp4' }, { workbench: true });
  const frame = componentMedia({ name: '页面', thumbnailFrame: '/preview.html' }, { workbench: true });
  assert.doesNotMatch(video, /<video|<img|demo\.mp4/);
  assert.match(frame, /data-src="\/preview\.html"/);
  assert.doesNotMatch(frame, /\ssrc=/);
});

test('Motion Prompt 卡片渲染对应的沙箱场景，免加载旧 GIF 封面', () => {
  for (const id of ['153', '218']) {
    const html = componentMedia({
      id: `motion-prompt-${id}`,
      name: 'Motion Prompt', sourceShort: 'Motion Prompt',
      sourcePolicy: 'bundled-source', license: 'MIT',
      url: `https://showheyohtaki.github.io/motion-prompt/#${id}`,
      localPoster: '/motion-prompt/assets/preview-motion.gif',
    }, { workbench: true });
    assert.match(html, /<iframe [^>]*sandbox="allow-scripts"/);
    assert.ok(html.includes('id=' + id + '&amp;tile=1'));
    assert.doesNotMatch(html, /<img|<video|preview-motion\.gif/);
  }
});
