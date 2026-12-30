/**
 * The decks that use an image, in the image-library detail pane
 * (client/views/editor/image-library/detail.js), say when each last changed
 * (`docs/developer/dates.md`):
 *
 *   1. the list in the pane says how long ago in a `<time>`, so the exact
 *      moment is within reach;
 *   2. the delete confirmation is plain text, which cannot hold a `<time>`, so
 *      it says day and time in the open.
 *
 * Run with: node --test tests/image-library-detail-usage.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>');
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Node = dom.window.Node;
globalThis.Element = dom.window.Element;
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);

const { createImageLibraryDetail } =
  await import('../client/views/editor/image-library/detail.js');
const { formatDayTime, formatFullDate } =
  await import('../client/lib/format/format-time.js');

const noop = () => {};
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const item = { id: 'img-1', url: '/uploads/one.png', alts: {}, tags: [] };

/** Mount the pane for an admin, with one deck that uses the image. */
async function mount(modified) {
  const detail = createImageLibraryDetail({
    api: async () => ({ usage: [{ id: 'deck-1', title: 'Deck', modified }] }),
    user: { isAdmin: true },
    items: () => [item],
    canAiAlt: false,
    context: null,
    onPick: noop,
    onClose: noop,
    onItemUpdated: noop,
    onItemDeleted: noop,
    allowCaptionCredit: false,
    creditCb: null,
    setStatus: noop,
    setBusy: noop,
  });
  document.body.replaceChildren(detail.el);
  detail.show(item);
  await tick();
  return detail;
}

test('the deck list says how long ago in a <time> with the full moment', async () => {
  const modified = new Date(Date.now() - 5 * 60_000).toISOString();
  const { el } = await mount(modified);
  const time = el.querySelector('time');
  assert.ok(time, 'the deck row has a <time>');
  assert.equal(time.getAttribute('datetime'), modified);
  assert.equal(
    time.getAttribute('title'),
    formatFullDate(modified, { time: true }),
  );
  assert.equal(time.firstChild.textContent, '5 minutes ago');
});

test('a deck without a date shows no <time>', async () => {
  const { el } = await mount(undefined);
  assert.match(el.textContent, /Deck/);
  assert.equal(el.querySelector('time'), null);
});

test('the delete confirmation names day and time', async () => {
  const modified = new Date(Date.now() - 5 * 60_000).toISOString();
  const { el } = await mount(modified);
  el.querySelector('.btn-danger').click();
  await tick();
  const dialog = [...document.querySelectorAll('.help')].find((n) =>
    n.textContent.includes('- Deck'),
  );
  assert.ok(dialog, 'the confirmation lists the deck');
  assert.ok(dialog.textContent.includes(formatDayTime(modified)));
  assert.doesNotMatch(dialog.textContent, / ago/);
});
