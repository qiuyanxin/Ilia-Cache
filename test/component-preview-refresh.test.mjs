import assert from 'node:assert/strict';
import test from 'node:test';
import { mountComponentDetailChrome } from '../public/component-detail-chrome.mjs';

function detailFixture({ frame, awaiting = false }) {
  let previousHeader = { remove() { previousHeader = null; } };
  const panel = {
    get previousSibling() { return previousHeader; },
    hasAttribute: name => name === 'data-awaiting-source-preview' && awaiting,
    querySelector: () => frame,
    insertAdjacentHTML(position, header) {
      assert.equal(position, 'beforebegin');
      this.header = header;
    },
  };
  const dialog = { querySelector: () => panel };
  return { dialog, panel };
}

test('late metadata keeps the attached iframe that already received user input', async () => {
  const frame = { state: 'light' };
  const { dialog, panel } = detailFixture({frame});
  let resolveSource;
  const pending = new Promise(resolve => { resolveSource = resolve; })
    .then(header => mountComponentDetailChrome(dialog, header, true));
  frame.state = 'dark';
  resolveSource('<h2>Reviewed source</h2>');
  assert.equal(await pending, true);
  assert.equal(panel.header, '<h2>Reviewed source</h2>');
  assert.equal(dialog.innerHTML, undefined);
  assert.equal(panel.querySelector(), frame);
  assert.equal(frame.state, 'dark');
});

test('the first source load still renders a panel for an empty or explicitly waiting preview', () => {
  for (const fixture of [{}, {frame:{}, awaiting:true}]) {
    const {dialog} = detailFixture(fixture);
    assert.equal(mountComponentDetailChrome(dialog, '<h2>Now available</h2>', true), false);
    assert.match(dialog.innerHTML, /Now available.*role="tabpanel"/);
  }
  const {dialog} = detailFixture({frame:{}});
  assert.equal(mountComponentDetailChrome(dialog, '<h2>Another component</h2>', false), false);
});
