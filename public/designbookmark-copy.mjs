// Entries with an official Copy code control and a verified code response.
const entries = new Map([
  ['builtin-bottom-bar', ['db-bottom-bar', 'html']],
  ['builtin-command-button', ['db-command-button', 'tsx']],
  ['builtin-copy-button', ['db-copy-button', 'html']],
  ['builtin-file-drop', ['db-file-drop', 'html']],
  ['builtin-pull-cord', ['db-pull-cord', 'html']],
  ['builtin-roll-links', ['db-roll-links', 'html']],
  ['builtin-sidebar-collapse', ['db-sidebar-collapse', 'html']],
  ['builtin-spring-dropdown', ['db-spring-dropdown', 'html']],
  ['builtin-swipe-deck', ['db-swipe-deck', 'html']],
  ['builtin-word-roll', ['db-word-roll', 'html']],
  ['designbookmark-db-checkbox-list', ['db-checkbox-list', 'html']],
  ['designbookmark-db-command-palette', ['db-command-palette', 'html']],
  ['designbookmark-db-cookie-bite', ['db-cookie-bite', 'html']],
  ['designbookmark-db-dynamic-menu', ['db-dynamic-menu', 'html']],
  ['designbookmark-db-expand-card', ['db-expand-card', 'html']],
  ['designbookmark-db-fan-cards', ['db-fan-cards', 'html']],
  ['designbookmark-db-focus-mode', ['db-focus-mode', 'html']],
  ['designbookmark-db-ghost-suggestion', ['db-ghost-suggestion', 'html']],
  ['designbookmark-db-glass-lens', ['db-glass-lens', 'html']],
  ['designbookmark-db-goo-menu', ['db-goo-menu', 'html']],
  ['designbookmark-db-goo-morph', ['db-goo-morph', 'html']],
  ['designbookmark-db-goo-thinking', ['db-goo-thinking', 'html']],
  ['designbookmark-db-hold-button', ['db-hold-button', 'html']],
  ['designbookmark-db-invite-people', ['db-invite-people', 'html']],
  ['designbookmark-db-jelly-slider', ['db-jelly-slider', 'html']],
  ['designbookmark-db-letter-limit', ['db-letter-limit', 'html']],
  ['designbookmark-db-like-burst', ['db-like-burst', 'html']],
  ['designbookmark-db-loading-success', ['db-loading-success', 'html']],
  ['designbookmark-db-magnetic-button', ['db-magnetic-button', 'html']],
  ['designbookmark-db-mention-picker', ['db-mention-picker', 'html']],
  ['designbookmark-db-morph-island', ['db-morph-island', 'html']],
  ['designbookmark-db-morph-tooltip', ['db-morph-tooltip', 'html']],
  ['designbookmark-db-number-stepper', ['db-number-stepper', 'html']],
  ['designbookmark-db-otp-code', ['db-otp-code', 'html']],
  ['designbookmark-db-pagination-dots', ['db-pagination-dots', 'html']],
  ['designbookmark-db-parallax-ticket', ['db-parallax-ticket', 'html']],
  ['designbookmark-db-password-strength', ['db-password-strength', 'html']],
  ['designbookmark-db-plan-switch', ['db-plan-switch', 'html']],
  ['designbookmark-db-profile-card', ['db-profile-card', 'html']],
  ['designbookmark-db-prompt-box', ['db-prompt-box', 'html']],
  ['designbookmark-db-pull-refresh', ['db-pull-refresh', 'html']],
  ['designbookmark-db-range-slider', ['db-range-slider', 'html']],
  ['designbookmark-db-read-along', ['db-read-along', 'html']],
  ['designbookmark-db-rubber-dock', ['db-rubber-dock', 'html']],
  ['designbookmark-db-scramble-text', ['db-scramble-text', 'html']],
  ['designbookmark-db-segmented-control', ['db-segmented-control', 'html']],
  ['designbookmark-db-springy-input', ['db-springy-input', 'html']],
  ['designbookmark-db-star-rating', ['db-star-rating', 'html']],
  ['designbookmark-db-stat-card', ['db-stat-card', 'html']],
  ['designbookmark-db-step-progress', ['db-step-progress', 'html']],
  ['designbookmark-db-storage-meter', ['db-storage-meter', 'html']],
  ['designbookmark-db-streaming-reply', ['db-streaming-reply', 'html']],
  ['designbookmark-db-tab-pill', ['db-tab-pill', 'html']],
  ['designbookmark-db-tag-input', ['db-tag-input', 'html']],
  ['designbookmark-db-toggle-switch', ['db-toggle-switch', 'html']],
  ['designbookmark-db-weight-wave', ['db-weight-wave', 'html']],
]);

const origin = 'https://designbookmark.com';
// The source link identifies the upstream example. Only Command Button ships its code.
const previewPath = handle => handle === 'db-command-button'
  ? '/component-public-previews/designbookmark/command-button.html'
  : handle === 'db-swipe-deck'
    ? '/component-public-previews/ilia/deck.html'
    : '/component-public-previews/ilia/designbookmark/' + handle.slice(3) + '.html';
const previewPaths = new Set([...entries.values()].map(([handle]) => previewPath(handle)));
const motionPaths = new Map([
  'sidebar-collapse', 'bottom-bar', 'word-roll', 'roll-links', 'copy-button', 'pull-cord', 'swipe-deck',
].map(slug => ['builtin-' + slug, '/motion/' + slug + '.html']));

export function designBookmarkMotionPath(id) {
  return motionPaths.get(id);
}

export function isDesignBookmarkSourcePreview(url) {
  return previewPaths.has(url);
}

export function designBookmarkCopyForRecord(record) {
  const entry = entries.get(record?.id);
  if (!entry) return;
  const [handle, format] = entry;
  const sourceUrl = `${origin}/motion#${handle}`;
  const reported = record.sourcePageUrl || record.primarySourceUrl || record.url;
  const name = record.sourceName || record.sourceShort;
  if (reported ? reported !== sourceUrl : name !== 'DesignBookmark') return;
  return {
    sourceUrl,
    demoUrl: `${origin}/motion-src/${handle.slice(3)}/`,
    codeUrl: `${origin}/motion-src/code/${handle}.txt`,
    format,
    ...(format === 'html' && { independentPreview: true }),
    previewPath: previewPath(handle),
  };
}
