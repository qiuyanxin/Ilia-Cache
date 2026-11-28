import { t } from './i18n.mjs';
import { referenceMedia } from './component-workspace.mjs';
import { renderDetailMediaStage } from './component-detail-preview.mjs';
import { cardImage, cardPlaceholder, soundThumbnail } from './component-card.mjs';
import { isMotionPromptRecord, motionPreviewForRecord } from './motion-prompt-preview/index.mjs';
import { isBundledComponentPreview, officialPreviewForRecord } from './official-component-previews.mjs';
import { componentReferencePoster } from './component-reference-posters.mjs';
import { hasOriginalMotionBundle } from './component-taxonomy.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export function componentFramePermissions(url) {
  return url.startsWith('/native-preview.html')
    ? 'allow-scripts allow-same-origin'
    : 'allow-scripts';
}

function iframeThumbnail(name, url, permissions = 'allow-scripts', deferred = false) {
  return `<iframe tabindex="-1" title="${escape(name)}" sandbox="${permissions}" ${deferred ? 'data-src' : 'src'}="${escape(url)}" loading="lazy"></iframe>`;
}

function staticPreview(markup) {
  return `<div class="component-static-preview">${markup}</div>`;
}

function renderLegacyComponentMedia(previews, title, detail) {
  const markup = previews?.map(preview => referenceMedia(preview, title, { card: !detail, savedImage: true })).join('');
  if (!markup || !detail) return markup || '';
  return previews[0].kind === 'video' ? renderDetailMediaStage(markup, previews[0])
    : staticPreview(markup);
}

function catalogThumbnail(record) {
  const preview = record.catalogPreview;
  if (preview.kind === 'html') {
    if (preview.poster) return cardImage(preview.poster, record.name, preview.ratio);
    return record.componentCategory === '音效' ? soundThumbnail(t('打开官方音效播放器')) : cardPlaceholder('interaction');
  }
  return referenceMedia(preview, record.name, { card: true }) ||
    cardPlaceholder(record.componentCategory === '音效' ? 'sound' : 'source');
}

function knownComponentThumbnail(record, motionAssetPrefix) {
  const { name, referencePreview, preview, soundRecipe, previewVideo, previewPoster,
    thumbnailFrame, localPoster, builtin, builtinNative } = record;
  if (hasOriginalMotionBundle(record)) {
    return `<span data-card-original-motion="${escape(record.id)}"><span class="component-code-card" role="status">正在加载动效…</span></span>`;
  }
  const reference = referenceMedia(referencePreview, name, { card: true });
  if (reference) return reference;
  if (preview?.kind === 'html') return cardPlaceholder('interaction');
  const official = soundRecipe ? null : officialPreviewForRecord(record);
  if (official?.kind === 'image') return referenceMedia(official, name, { card: true });
  if (official?.kind === 'html') return cardPlaceholder('interaction');
  const motion = motionPreviewForRecord(record, { assetPrefix: motionAssetPrefix });
  if (motion) return cardImage(motion.poster, name, motion.ratio);
  if (isMotionPromptRecord(record)) return cardPlaceholder();
  if (soundRecipe) return soundThumbnail(t('点击试听'));
  const video = previewVideo && referenceMedia({ kind: 'video', url: previewVideo, poster: previewPoster }, name, { card: true });
  if (video) return video;
  if (thumbnailFrame) {
    return iframeThumbnail(name, thumbnailFrame, componentFramePermissions(thumbnailFrame));
  }
  if (localPoster) return cardImage(localPoster, name);
  if (builtin || builtinNative) return iframeThumbnail(name, '/motion/' + (builtin || builtinNative) + '.html');
  if (record.componentCategory === '音效') return cardPlaceholder('sound');
  return '';
}

export function componentMedia(record, { motionAssetPrefix, legacyPreviews, detail = false, workbench = false, fallbackMedia } = {}) {
  if (record.catalogPreview && !hasOriginalMotionBundle(record)) {
    const markup = catalogThumbnail(record);
    return detail ? staticPreview(markup) : markup;
  }
  const animation = workbench && !detail && motionPromptThumbnail(record);
  if (animation) {
    return `<iframe class="motion-prompt-thumb" tabindex="-1" title="${escape(record.name)}" sandbox="allow-scripts" data-src="${animation}" loading="lazy"></iframe>`;
  }
  const poster = componentReferencePoster(record.id);
  if (workbench && !detail && !record.referencePreview && !record.preview && !hasOriginalMotionBundle(record)) {
    const approved = officialPreviewForRecord(record);
    if (isBundledComponentPreview(approved?.url)) return iframeThumbnail(record.name, approved.url, 'allow-scripts', true);
    if (record.previewVideo) {
      const poster = record.previewPoster ? ` poster="${escape(record.previewPoster)}"` : '';
      return `<video class="component-video" muted loop playsinline preload="none"${poster} data-src="${escape(record.previewVideo)}" aria-label="${escape(record.name)} 动态预览"></video>`;
    }
    if (record.thumbnailFrame) {
      return iframeThumbnail(record.name, record.thumbnailFrame, componentFramePermissions(record.thumbnailFrame), true);
    }
    if (record.localPoster) return cardImage(record.localPoster, record.name);
    if (record.builtin || record.builtinNative) {
      return iframeThumbnail(record.name, '/motion/' + (record.builtin || record.builtinNative) + '.html', 'allow-scripts', true);
    }
    if (!poster && !record.soundRecipe && fallbackMedia) return fallbackMedia(record).replace(/<\/?a\b[^>]*>/g, '');
  }
  const known = knownComponentThumbnail(record, motionAssetPrefix);
  if (!known) {
    const legacy = renderLegacyComponentMedia(legacyPreviews?.(record), record.name, detail);
    if (legacy) return legacy;
  }
  const thumbnail = known || (poster && cardImage(poster.url, `${record.name} · ${poster.label}`)) || cardPlaceholder();
  return detail ? staticPreview(thumbnail) : thumbnail;
}

function recoverPreview(media) {
  const poster = media instanceof HTMLVideoElement && media.getAttribute('poster');
  if (poster) {
    const image = document.createElement('img');
    image.dataset.previewMedia = '';
    image.alt = media.getAttribute('aria-label') || '';
    image.referrerPolicy = 'no-referrer';
    if (!media.closest('.component-thumb')) image.className = 'component-preview-poster';
    media.replaceWith(image);
    image.src = poster;
    return;
  }
  const fallback = document.createElement('span');
  fallback.className = 'component-source-preview component-preview-error';
  fallback.textContent = t('预览暂时无法加载');
  media.replaceWith(fallback);
}

export function installPreviewRecovery(root) {
  const selector = 'img[data-preview-media], video[data-preview-media]';
  root.addEventListener('error', event => {
    if (event.target.matches?.(selector)) recoverPreview(event.target);
  }, true);
  // Server-rendered media can fail before the browser module has loaded.
  for (const media of root.querySelectorAll(selector)) {
    const failed = media instanceof HTMLImageElement ? media.complete && media.naturalWidth === 0 && media.src : media.error;
    if (failed) recoverPreview(media);
  }
}

function pauseMedia(media) {
  media.autoplay = false;
  media.pause();
}

export function pauseDetailMedia(root) {
  root?.querySelectorAll('video,audio').forEach(pauseMedia);
}

export function hasAdjustedVideoAudio(video) {
  return video.volume !== 1 || video.muted !== video.defaultMuted;
}

/** Pause detail media on backgrounding and require a fresh play action on return. */
export function installDetailMediaPlayback(root) {
  const events = new AbortController();
  const { signal } = events;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const videos = 'video[data-preview-media][src]';
  const remembered = new Map();
  const interacted = new WeakSet();
  const restoring = new WeakMap();
  const resumed = new WeakSet();
  let panel = new AbortController();

  function mayPlay() {
    return !document.hidden && !reduceMotion.matches;
  }

  function stopRestore() {
    panel.abort();
    panel = new AbortController();
  }

  function suppressResume() {
    for (const entry of remembered.values()) entry.playing = false;
  }

  function pause() {
    suppressResume();
    pauseDetailMedia(root);
  }

  function track(event) {
    if (event.target.matches?.(videos)) interacted.add(event.target);
  }

  root.addEventListener('play', event => {
    track(event);
    if (event.target instanceof HTMLMediaElement &&
      (document.hidden || !root.isConnected || (root instanceof HTMLDialogElement && !root.open))) {
      pauseMedia(event.target);
    }
  }, { capture: true, signal });
  for (const type of ['seeking', 'volumechange']) root.addEventListener(type, track, { capture: true, signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, { signal });
  window.addEventListener('pagehide', pause, { signal });
  reduceMotion.addEventListener('change', event => {
    if (!event.matches) return;
    suppressResume();
    for (const video of root.querySelectorAll(videos)) {
      if (video.hasAttribute('data-autoplay-preview') || resumed.has(video)) pauseMedia(video);
    }
  }, { signal });
  if (document.hidden) pause();

  function reset() {
    stopRestore();
    remembered.clear();
    pauseDetailMedia(root);
  }

  return {
    canAutoplay(url) {
      const key = url && URL.canParse(url, document.baseURI) ? new URL(url, document.baseURI).href : undefined;
      return mayPlay() && !remembered.has(key);
    },
    remember(scope = root) {
      const visible = new Map();
      for (const video of scope.querySelectorAll(videos)) {
        const pending = restoring.get(video);
        if (video.error || (!pending && !video.currentTime && !interacted.has(video) && !hasAdjustedVideoAudio(video))) continue;
        const state = pending || {
          time: video.currentTime, playing: !video.paused && !video.ended && !document.hidden,
          muted: video.muted, volume: video.volume,
        };
        if (!visible.has(video.src) || state.playing) visible.set(video.src, state);
      }
      for (const [url, state] of visible) remembered.set(url, state);
      stopRestore();
      pauseDetailMedia(scope);
    },
    restore(scope) {
      // One panel may list multiple local reference videos. Resume at most one.
      let canResume = true;
      for (const video of scope.querySelectorAll(videos)) {
        const state = remembered.get(video.src);
        if (!state) continue;
        const resume = canResume && state.playing;
        if (resume) canResume = false;
        video.autoplay = false;
        video.muted = state.muted;
        video.volume = state.volume;
        restoring.set(video, state);
        const apply = () => {
          if (!root.contains(video)) return;
          video.currentTime = Number.isFinite(video.duration) ? Math.min(state.time, video.duration) : state.time;
          restoring.delete(video);
          if (resume && state.playing && mayPlay()) {
            resumed.add(video);
            video.play().catch(() => {});
          }
        };
        if (video.readyState > 0) apply();
        else video.addEventListener('loadedmetadata', apply, { once: true, signal: panel.signal });
      }
    },
    reset,
    dispose() {
      events.abort();
      reset();
    },
  };
}

/** Mount visible original demos and manage ordinary video hover previews. */
export function installCardPreviews(root, loadOriginalMotion) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const positions = new WeakMap();
  let active;
  const intersection = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.target === active?.card && !entry.isIntersecting)) pause();
  });
  function pause() {
    if (!active) return;
    const { video, stage, card } = active;
    active = undefined;
    intersection.unobserve(card);
    if (!stage) {
      video.pause();
      return;
    }
    if (video.currentTime > 0) positions.set(stage, video.currentTime);
    stage.removeAttribute('data-preview-playing');
    video.pause();
    video.remove();
    video.removeAttribute('src');
    video.load();
  }
  const motionVisibility = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      motionVisibility.unobserve(target);
      if (root.contains(target) && !target.hasAttribute('data-motion-started')) mountOriginalMotion(target);
    }
  }, { rootMargin: '160px 0px' });

  async function mountOriginalMotion(stage) {
    stage.dataset.motionStarted = '';
    let source;
    try {
      source = await loadOriginalMotion(stage.dataset.cardOriginalMotion);
    } catch {}
    if (!root.contains(stage)) {
      delete stage.dataset.motionStarted;
      return;
    }
    if (!source) {
      stage.querySelector('[role="status"]').textContent = '预览加载失败，打开详情重试';
      return;
    }
    const frame = document.createElement('iframe');
    frame.className = 'component-card-motion';
    frame.title = stage.closest('.component-thumb').getAttribute('aria-label');
    frame.sandbox = 'allow-scripts';
    frame.srcdoc = source.replace('<main>', '<style>.stage .replay,.stage .cat-tag{display:none}</style><main>');
    stage.replaceChildren(frame);
  }

  root.addEventListener('pointerenter', event => {
    const card = event.target;
    if (!card.matches('.component-thumb') || event.pointerType === 'touch' || document.hidden || reduceMotion.matches) return;
    const deferred = card.querySelector('video[data-src]');
    if (deferred) {
      pause();
      if (!deferred.src) deferred.src = deferred.dataset.src;
      active = { video: deferred, card };
      intersection.observe(card);
      deferred.play().catch(() => { if (active?.video === deferred) pause(); });
      return;
    }
    const stage = card.querySelector('[data-card-video]');
    if (!stage || active?.stage === stage) return;
    pause();
    const video = document.createElement('video');
    video.className = 'component-video';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'none';
    video.setAttribute('aria-hidden', 'true');
    active = { video, stage, card };
    intersection.observe(card);
    video.addEventListener('playing', () => {
      if (active?.video === video) stage.setAttribute('data-preview-playing', '');
    }, { once: true });
    const recover = () => { if (active?.video === video) pause(); };
    video.addEventListener('error', recover, { once: true });
    stage.append(video);
    video.src = stage.dataset.cardVideo;
    video.currentTime = positions.get(stage) || 0;
    video.play().catch(recover);
  }, true);
  root.addEventListener('pointerleave', event => {
    if (event.target === active?.card) pause();
  }, true);
  reduceMotion.addEventListener('change', event => { if (event.matches) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);

  const resize = new ResizeObserver(entries => {
    for (const { target } of entries) {
      const frame = target.querySelector('iframe:not(.component-card-motion,.motion-prompt-thumb)');
      if (!frame?.offsetWidth || !frame.offsetHeight) continue;
      const scale = Math.min(target.clientWidth / frame.offsetWidth, target.clientHeight / frame.offsetHeight);
      frame.style.transform = `translate(-50%,-50%) scale(${scale})`;
    }
  });
  function refresh() {
    if (active && !root.contains(active.card)) pause();
    resize.disconnect();
    for (const box of root.querySelectorAll('.component-thumb:has(iframe:not(.component-card-motion,.motion-prompt-thumb))')) resize.observe(box);
    motionVisibility.disconnect();
    if (!loadOriginalMotion) return;
    for (const stage of root.querySelectorAll('[data-card-original-motion]:not([data-motion-started])')) {
      motionVisibility.observe(stage);
    }
  }
  installPreviewRecovery(root);
  return { refresh, pause };
}

const collectionPreviewControllers = new WeakMap();

export function pauseCollectionPreviews(root) {
  collectionPreviewControllers.get(root)?.pause();
  deferredWorkbenches.get(root)?.disconnect();
}

export function connectCollectionPreviews(root, loadOriginalMotion) {
  let preview = collectionPreviewControllers.get(root);
  if (!preview) {
    preview = installCardPreviews(root, loadOriginalMotion);
    collectionPreviewControllers.set(root, preview);
  }
  preview.refresh();
  refreshDeferredWorkbenchMedia(root);
}

function motionPromptThumbnail(resource){
  const match=/^motion-prompt-(\d{3})$/.exec(resource.id);
  return match ? `/motion-prompt/thumbnail.html#${match[1]}` : '';
}
export { componentLoadRank } from './component-browse.mjs';

let motionPreviewListenerBound = false;
function bindMotionPreviewSizes(root) {
  if (motionPreviewListenerBound || !root.querySelector('.motion-prompt-thumb')) return;
  motionPreviewListenerBound = true;
  window.addEventListener('message', event => {
    if (event.origin !== 'null' || event.data?.type !== 'cache:motion-preview-size') return;
    const { width, height } = event.data;
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 4096 || height > 4096) return;
    const frame = [...document.querySelectorAll('.motion-prompt-thumb')]
      .find(candidate => candidate.contentWindow === event.source);
    if (frame) frame.style.aspectRatio = `${width} / ${height}`;
  });
}


const deferredWorkbenches = new WeakMap();

export function refreshDeferredWorkbenchMedia(root) {
  bindMotionPreviewSizes(root);
  let observer = deferredWorkbenches.get(root);
  if (!observer) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const frame = entry.target;
        if (!entry.isIntersecting) continue;
        observer.unobserve(frame);
        if (frame.isConnected) frame.src = frame.dataset.src;
      }
    }, { rootMargin: '800px 0px' });
    deferredWorkbenches.set(root, observer);
  }
  observer.disconnect();
  for (const frame of root.querySelectorAll('[data-src]:not([src])')) {
    observer.observe(frame);
  }
}
