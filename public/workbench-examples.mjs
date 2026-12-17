import { sourcePage } from './component-taxonomy.mjs';
import { reviewedDisplayRecord } from './official-component-previews.mjs';
import { items } from './studio/items.mjs';

const examples = new Map(items.map(item => [item.id, item]));

// The workbench Markdown route and the local UI must agree on the saved
// source and reject personal revisions. The reviewed source comes from the
// public catalog, never from a filename, prompt or URL in a user's record.
export function matchesWorkbenchSource(record, reviewedSource) {
  return Boolean(reviewedSource && !record.componentRevision && !record.customFiles &&
    !record.files?.length && !record.filePackage?.startsWith('local-') &&
    sourcePage(record) === reviewedSource);
}

export function workbenchPromptKey(id) {
  const item = examples.get(id);
  return item?.category === 'Components' ? item.key : undefined;
}

// Some examples cite the working demo or a pinned commit. Match the saved
// catalog URL, not the link a reader follows from the credit panel.
const catalogSources = new Map([
  ['builtin-swipe-deck', 'https://designbookmark.com/motion#db-swipe-deck'],
  ['interaction-research-shadcn-mode-menu', 'https://github.com/shadcn-ui/ui'],
  ['reactbits-evil-eye', 'https://reactbits.dev/backgrounds/evil-eye'],
  ['reactbits-flying-button', 'https://reactbits.dev/micro/flying-button'],
]);
const galaxyCommit = /^(https:\/\/github\.com\/uiverse-io\/galaxy\/blob\/)[a-f0-9]{40}\//;

export function workbenchExampleFor(saved) {
  const item = examples.get(saved.id);
  if (!item) return;
  const record = reviewedDisplayRecord(saved);
  const source = catalogSources.get(item.id) || item.url.replace(galaxyCommit, '$1main/');
  if (!matchesWorkbenchSource(record, source)) return;
  if (record.localSource || record.sourceRevision ||
      (record.filePackage && record.filePackage !== record.id) ||
      (record.sourceFiles?.length && !record.filePackage)) return;
  // The legacy editor saves an explicit sourceUrl and files array even if
  // the user just renamed a record and attached no source files.
  if (Array.isArray(record.files) && Object.hasOwn(record, 'sourceUrl')) return;
  if ([record.sourceUrl, record.primarySourceUrl].some(url => url && url !== source)) return;
  if (record.url && record.url !== source && record.url !== record.collectionSource?.url &&
      !(item.id === 'paper-shaders' && record.url === 'https://shaders.paper.design/') &&
      !(item.id === 'reactbits-sound-pebble' && record.url === 'https://reactbits.dev/tools/sound-lab')) return;
  return item;
}

export function personalWorkbenchVariant(record) {
  return examples.has(record.id) && !workbenchExampleFor(record);
}

// Hide the public preview when this ID now refers to a private revision,
// upload, replacement package or another source. A label-only edit can
// still use the same original preview in the saved component details.
export function preferPersonalPreview(record) {
  if (!personalWorkbenchVariant(record)) return false;
  if (record.componentRevision || record.customFiles || record.files?.length ||
      record.sourceRevision || record.filePackage?.startsWith('local-')) return true;
  return !record.localSource && !workbenchExampleFor({ ...record, files: undefined });
}
