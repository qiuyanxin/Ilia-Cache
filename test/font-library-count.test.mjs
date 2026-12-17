import assert from 'node:assert/strict';
import test from 'node:test';
import { installFontLibrary } from '../public/font-library.mjs';

// Mount the hidden directory as on startup, without visiting the fonts tab.
function mount(t, state, response) {
  const previous = globalThis.document;
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  globalThis.document = {
    body: { append() {} },
    defaultView: { IntersectionObserver: class {} },
    querySelector: () => ({ after() {} }),
    createElement() {
      return {
        ownerDocument: this, addEventListener() {},
        querySelector: () => ({ addEventListener() {}, querySelectorAll: () => [] }),
      };
    },
  };
  t.mock.method(globalThis, 'fetch', async () => response);
  const counts = [];
  const errors = [];
  const library = installFontLibrary({
    getState: () => state,
    nav: () => counts.push(library.count()),
    toast: message => errors.push(message),
  });
  return { library, counts, errors };
}

test('字体导航等目录加载后显示实际数量，保留个人添加和移除', async t => {
  const state = { customFonts: [{ id: 'custom', name: 'Personal' }], removedFontIds: ['removed'] };
  const { library, counts, errors } = mount(t, state, {
    ok: true, json: async () => [{ id: 'included' }, { id: 'removed' }],
  });
  assert.equal(library.count(), undefined);
  await library.ready;
  assert.deepEqual(errors, []);
  assert.deepEqual(counts, [2]);
  state.removedFontIds.push('custom');
  assert.equal(library.count(), 1);
});

test('空字体目录可以显示零条', async t => {
  const { library, counts } = mount(t, {}, { ok: true, json: async () => [] });
  await library.ready;
  assert.deepEqual(counts, [0]);
});

test('字体目录加载失败不展示推测的数量', async t => {
  const { library, counts, errors } = mount(t, {}, { ok: false });
  await library.ready;
  assert.equal(library.count(), undefined);
  assert.deepEqual(counts, []);
  assert.equal(errors.length, 1);
});
