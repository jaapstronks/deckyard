/**
 * The appearance choice on Home folds from the bar into the user menu on a
 * phone: with the buttons in the bar, the bar broke onto a second row.
 * Both halves must exist, flip at the same width and drive one preference.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', {
  url: 'http://localhost/',
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.location = dom.window.location;
globalThis.Node = dom.window.Node;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.fetch = async () =>
  new Response('{}', { headers: { 'content-type': 'application/json' } });

const { createTopbar } = await import('../client/views/list/topbar.js');

function mountTopbar(t) {
  const detachers = [];
  const { el } = createTopbar({
    features: {},
    api: async () => ({}),
    user: { email: 'jaap@example.com', name: 'Jaap' },
    detachers,
  });
  document.body.append(el);
  t.after(() => {
    for (const detach of detachers) detach();
    el.remove();
  });
  return el;
}

const checked = (el) =>
  [...el.querySelectorAll('[role="radio"]')].map((r) =>
    r.getAttribute('aria-checked'),
  );

test('the bar and the user menu each hold one half, on the same rung', (t) => {
  const el = mountTopbar(t);
  const halves = [...el.querySelectorAll('.topbar-fold-sm')];
  assert.equal(halves.length, 2);
  assert.ok(halves[0].matches('.presentation-topbar-content > *'));
  assert.ok(halves[1].matches('.user-menu > .dropdown-menu > *'));
  assert.deepEqual(
    [...halves[1].querySelectorAll('button')].map((b) => b.textContent),
    ['System', 'Light', 'Dark'],
    'the menu half names its choices in words',
  );

  // Both halves flip in one query of the list's own sheet, and it counts in rem:
  // the buttons grow with the text, so a px width would let them push the search
  // field over the logo again.
  const css = readFileSync('client/styles/app/list/31-list-layout.css', 'utf8');
  assert.match(
    css,
    /\.presentation-topbar \{\s*container: home-topbar \/ inline-size;/,
  );
  assert.match(
    css,
    /@container home-topbar \(max-width: 40rem\) \{\s*\.presentation-topbar-content > \.topbar-fold-sm \{\s*display: none;\s*\}\s*\.presentation-topbar \.presentation-topbar-actions \.topbar-fold-sm \{\s*display: flex;/,
  );
});

test('with enlarged text the bell and the menu wrap as one group', (t) => {
  const el = mountTopbar(t);
  const group = el.querySelector(
    '.presentation-topbar-content > .presentation-topbar-actions',
  );
  assert.equal(group.children.length, 2);
  assert.ok(group.children[0].matches('.notification-bell'));
  assert.ok(group.children[1].matches('.user-menu'));

  // The floor is in rem, so it grows with the text; in px the search field
  // would slide under the bell again.
  const list = readFileSync(
    'client/styles/app/list/31-list-layout.css',
    'utf8',
  );
  assert.match(
    list,
    /@media \(max-width: 480px\) \{\s*\.presentation-topbar-content \{\s*flex-wrap: wrap-reverse;\s*\}\s*\.presentation-topbar-content > \.topbar-search-wrapper \{\s*flex-basis: 5rem;/,
  );

  // A taller bar pushes the content down only while it is in the flow.
  const shell = readFileSync('client/styles/app/shell/40-sidebar.css', 'utf8');
  assert.match(
    shell,
    /@media \(max-width: 768px\) \{(?:[^{}]|\{[^{}]*\})*\.app-shell\.has-sidebar > \.topbar \{\s*position: sticky;/,
  );
});

test('both halves show and set the same preference', (t) => {
  const el = mountTopbar(t);
  const [bar, menu] = el.querySelectorAll('.topbar-fold-sm');
  const details = el.querySelector('.user-menu');
  details.open = true;

  menu.querySelectorAll('button')[2].click();
  assert.deepEqual(checked(menu), ['false', 'false', 'true']);
  assert.deepEqual(checked(bar), checked(menu));
  assert.equal(document.documentElement.dataset.uiMode, 'dark');
  assert.equal(details.open, true, 'a choice leaves the menu open');

  bar.querySelectorAll('button')[1].click();
  assert.deepEqual(checked(menu), ['false', 'true', 'false']);
});

test('Escape closes the user menu and returns focus to its trigger', (t) => {
  const el = mountTopbar(t);
  const details = el.querySelector('.user-menu');
  details.open = true;
  details.querySelector('.ui-mode-menu button').focus();
  document.dispatchEvent(
    new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  assert.equal(details.open, false);
  assert.equal(document.activeElement, details.querySelector('summary'));
});
