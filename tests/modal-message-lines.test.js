/**
 * The message of a confirm or prompt dialog keeps its line breaks (DY-945).
 *
 * Callers build a message with `\n`: the decks that use an image, the fields a
 * slide conversion drops. Rendered as ordinary text those lines ran together
 * into one paragraph, right at an irreversible choice. The message stays plain
 * text, because deck titles are user input; the line breaks come from CSS.
 *
 * Run with: node --test tests/modal-message-lines.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const css = readFileSync(
  new URL(
    '../client/styles/app/components/10-modals-base.css',
    import.meta.url,
  ),
  'utf8',
);

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/app/test-id',
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.location = dom.window.location;
globalThis.localStorage = dom.window.localStorage;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Node = dom.window.Node;
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 0);
globalThis.cancelAnimationFrame = clearTimeout;

const { confirmModal, promptModal } =
  await import('../client/lib/dom/modal.js');

const message = [
  'Used by (most recent first):',
  '- Annual plan',
  '- <img src=x onerror=alert(1)>',
  '',
  'Delete this image?',
].join('\n');

for (const [name, open] of [
  ['confirmModal', confirmModal],
  ['promptModal', promptModal],
]) {
  test(`${name} shows the message as plain text with its line breaks`, async () => {
    const answer = open(document.body, { title: 'Delete image', message });
    const el = document.querySelector('.modal-content > .modal-message');

    assert.ok(el, 'the message carries the class that keeps line breaks');
    assert.equal(el.textContent, message);
    assert.equal(el.children.length, 0, 'a deck title never becomes markup');

    document.querySelector('.modal-actions .btn-secondary').click();
    await answer;
  });
}

test('.modal-message keeps line breaks and breaks a long word', () => {
  const rule = css.match(/^\.modal-message\s*\{([^}]*)\}/m)?.[1] ?? '';
  assert.match(rule, /white-space:\s*pre-line/);
  assert.match(rule, /overflow-wrap:\s*anywhere/);
});
