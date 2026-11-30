import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFile, writeFile } from 'node:fs/promises';
import { loadBuiltinComponents } from '../public/builtin-components.mjs';
import { normalizeOriginalMotionRecord } from '../public/component-taxonomy.mjs';
import { readLibraryFile } from '../library-files.mjs';
import { readStoredLibrary, readStoredSeedCatalog, withLibraryWrite } from './library-sqlite.mjs';
import historicalSeed from './legacy-seed-history.json' with { type: 'json' };

const collections = [
  'resources', 'lessons', 'inbox', 'styles', 'projects', 'customFonts', 'pinterestBoards',
];
const publicDirectory = new URL('../public/', import.meta.url);
const folderUrl = directory => directory instanceof URL ? directory : pathToFileURL(join(directory, '/'));
const emptyLibrary = () => ({ resources: [], lessons: [] });
let seed;

async function readPublic(path, format) {
  const text = await readFile(new URL(path.replace(/^\//, ''), publicDirectory), 'utf8');
  return format === 'json' ? JSON.parse(text) : text;
}

function readSeed() {
  return seed ??= Promise.all([readPublic('seed.json', 'json'), loadBuiltinComponents(readPublic)])
    .then(([resources, builtins]) => addSeedResources(emptyLibrary(), [...resources, ...builtins]).state.resources);
}

export function validateLibraryState(state) {
  if (!state || typeof state !== 'object' || !Array.isArray(state.resources) || !Array.isArray(state.lessons)) {
    throw new Error('资料格式无效，需要 resources 和 lessons 数组。');
  }
  for (const field of collections) {
    if (state[field] === undefined) continue;
    if (!Array.isArray(state[field]) || state[field].some(record => !record || typeof record !== 'object' ||
      Array.isArray(record))) throw new Error('资料字段格式无效：' + field);
  }
  return state;
}

export async function readLegacyLibrary(directory) {
  const content = await readLibraryFile(new URL('library.json', folderUrl(directory)));
  return content === null ? null : validateLibraryState(JSON.parse(content));
}

function addSeedResources(state, resources) {
  const ids = new Set([...state.resources.map(record => record.id), ...(state.removedResourceIds || [])]);
  const additions = [];
  for (const record of resources) {
    if (ids.has(record.id)) continue;
    ids.add(record.id);
    additions.push(record);
  }
  return { state: { ...state, resources: [...state.resources, ...additions] }, added: additions.length };
}

function normalizeOriginalMotions(state) {
  const resources = state.resources.map(normalizeOriginalMotionRecord);
  return resources.some((record, index) => record !== state.resources[index]) ? { ...state, resources } : state;
}

export async function migrateLibrary(directory, { dryRun = false } = {}) {
  const current = readStoredLibrary(directory);
  if (current) {
    const normalized = normalizeOriginalMotions(current);
    if (dryRun || normalized === current) return { state: normalized, source: 'sqlite', added: 0, changed: false };
    return withLibraryWrite(directory, (existing, save) => {
      const state = normalizeOriginalMotions(existing);
      const changed = state !== existing;
      if (changed) save(state);
      return { state, source: 'sqlite', added: 0, changed };
    });
  }
  const legacy = await readLegacyLibrary(directory);
  const publicRows = await readSeed();
  const result = addSeedResources(normalizeOriginalMotions(legacy || emptyLibrary()), publicRows);
  result.source = legacy ? 'json' : 'seed';
  result.changed = !dryRun;
  if (dryRun) return result;
  return withLibraryWrite(directory, (existing, save, seeds) => {
    if (existing) return { state: existing, source: 'sqlite', added: 0, changed: false };
    save(result.state);
    if (!legacy) seeds.write(publicRows);
    return result;
  });
}

// Before SQLite tracked seed revisions, a missing member of a delivered batch
// could be a deliberate deletion. The first batch shipped with SQLite itself.
function previouslyDeliveredIds(currentIds) {
  const batches = Object.values(historicalSeed.batches);
  const latest = batches.reduce((last, batch, index) =>
    batch.some(id => currentIds.has(id)) ? index : last, -1);
  // A populated SQLite database can be intentionally empty or private-only.
  // Without evidence of its edition, keep its omissions through this upgrade.
  return new Set((latest === -1 ? batches : batches.slice(0, latest + 1)).flat());
}

function previousPublicValue(id, field, value) {
  // These are hashes of superseded public values from releases before the
  // baseline was recorded. Keep any unrecognized (possibly personal) value.
  const candidates = historicalSeed.changedFields[id]?.[field];
  if (!candidates) return false;
  const digest = value === undefined ? 'missing' : createHash('sha256').update(JSON.stringify(value)).digest('hex');
  return candidates.some(index => historicalSeed.fingerprints[index] === digest);
}

function updateSeedRow(local, incoming, previous) {
  // The component editor stores a complete user-managed source revision.
  if (local.archived || local.componentRevision) return local;
  let result = local;
  const oldFields = previous || historicalSeed.changedFields[local.id] || {};
  for (const field of new Set([...Object.keys(oldFields), ...Object.keys(incoming)])) {
    if (field === 'id' || isDeepStrictEqual(local[field], incoming[field])) continue;
    const matchesPrevious = previous ? isDeepStrictEqual(local[field], previous[field]) :
      previousPublicValue(local.id, field, local[field]);
    if (!matchesPrevious) continue;
    if (result === local) result = { ...local };
    if (Object.hasOwn(incoming, field)) result[field] = incoming[field];
    else delete result[field];
  }
  return result;
}

export function reconcilePublicSeed(state, publicRows, previousCatalog) {
  const incoming = new Map(publicRows.map(row => [row.id, row]));
  const previous = new Map((previousCatalog || []).map(row => [row.id, row]));
  const currentIds = new Set(state.resources.map(row => row.id));
  const delivered = previousCatalog ? new Set(previous.keys()) : previouslyDeliveredIds(currentIds);
  const collisions = new Set();
  const removed = new Set(state.removedResourceIds || []);
  let updated = 0;
  const resources = state.resources.map(row => {
    const next = incoming.get(row.id);
    if (!next) return row;
    if (!delivered.has(row.id)) {
      collisions.add(row.id);
      return row;
    }
    const record = updateSeedRow(row, next, previous.get(row.id));
    if (record !== row) updated++;
    return record;
  });
  for (const id of delivered) if (!currentIds.has(id)) removed.add(id);
  const additions = publicRows.filter(row => !currentIds.has(row.id) && !removed.has(row.id));
  const removedResourceIds = [...removed];
  const changed = Boolean(updated || additions.length || removed.size !== (state.removedResourceIds || []).length);
  const next = changed ? { ...state, resources: [...resources, ...additions] } : state;
  if (changed && removed.size) next.removedResourceIds = removedResourceIds;
  // Retain the last public value when a record disappears from an upstream release.
  const catalog = [...publicRows.filter(row => !collisions.has(row.id)),
    ...[...previous.values()].filter(row => !incoming.has(row.id))];
  return { state: next, catalog, added: additions.length, updated, changed };
}

export async function importMissingSeedRecords(directory, { dryRun = false } = {}) {
  const migration = await migrateLibrary(directory, { dryRun });
  const publicRows = await readSeed();
  if (dryRun) {
    const { catalog, ...result } = reconcilePublicSeed(migration.state, publicRows, readStoredSeedCatalog(directory));
    return { ...result, added: result.added + migration.added, changed: false };
  }
  return withLibraryWrite(directory, (current, save, seeds) => {
    const previous = seeds.read();
    const { catalog, ...result } = reconcilePublicSeed(current, publicRows, previous);
    if (result.changed) save(result.state);
    if (!isDeepStrictEqual(previous, catalog)) seeds.write(catalog);
    return { ...result, added: result.added + migration.added, changed: result.changed || migration.changed };
  });
}

function compareBrowserExport(current, browser) {
  const next = { ...current };
  const conflicts = [];
  const removed = new Set(current.removedResourceIds || []);
  let added = 0;
  for (const field of collections) {
    const records = [...(current[field] || [])];
    const saved = new Map(records.filter(record => record.id).map(record => [record.id, record]));
    for (const record of browser[field] || []) {
      if (field === 'resources' && removed.has(record.id)) {
        conflicts.push({ field, id: record.id, current: { removed: true }, browser: record });
        continue;
      }
      const existing = saved.get(record.id);
      if (existing) {
        if (!isDeepStrictEqual(existing, record)) {
          conflicts.push({ field, id: record.id, current: existing, browser: record });
        }
      } else if (!records.some(item => !record.id && isDeepStrictEqual(item, record))) {
        if (record.id) saved.set(record.id, record);
        records.push(record);
        added++;
      }
    }
    if (current[field] || browser[field]) next[field] = records;
  }
  for (const [field, value] of Object.entries(browser)) {
    if (collections.includes(field) || field === 'version' || field === 'updatedAt' ||
      field === 'removedResourceIds' || field.startsWith('_')) continue;
    if (!Object.hasOwn(current, field)) {
      Object.defineProperty(next, field, { value, enumerable: true, writable: true, configurable: true });
      added++;
    } else if (!isDeepStrictEqual(current[field], value)) {
      conflicts.push({ field, current: current[field], browser: value });
    }
  }
  return { next, added, conflicts };
}

export async function importBrowserLibrary(directory, exportFile, reportFile) {
  const browser = validateLibraryState(JSON.parse(await readFile(exportFile, 'utf8')));
  await migrateLibrary(directory);
  return withLibraryWrite(directory, async (current, save) => {
    const { next, added, conflicts } = compareBrowserExport(current, browser);
    const report = {
      version: 1, createdAt: new Date().toISOString(),
      strategy: '保留当前 SQLite 资料，浏览器独有资料可合并。', added, conflicts,
    };
    await writeFile(reportFile, JSON.stringify(report, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    if (added) {
      next.updatedAt = new Date().toISOString();
      save(normalizeOriginalMotions(next));
    }
    return { added, conflicts: conflicts.length };
  });
}
