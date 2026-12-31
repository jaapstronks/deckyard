/**
 * On a phone the notification panel is a sheet at the bottom of the screen,
 * where the tab bar (Home) and the "Open slides" button (editor) already are.
 * The sheet stacks inside the top bar, so it only lies over them when the bar
 * itself rises while the sheet is open.
 *
 * jsdom has no stacking, so the order is worked out from the stylesheets.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) =>
  readFileSync(`client/styles/${path}`, 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

const tokens = read('shared/ui-tokens.css');
const bell = read('app/user/99-notification-bell.css');
const sidebar = read('app/shell/40-sidebar.css');
const editor = read('app/editor/20-editor-layout.css');

/** The `z-index` in the first rule of `css` with exactly this selector. */
function zIndexOf(css, selector) {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `${selector} has a rule`);
  const rule = css.slice(start, css.indexOf('}', start));
  return rule.match(/z-index: ([^;]+);/)[1];
}

/** Resolve a tier token, with an optional `+ n`, to a number. */
function layer(value) {
  const [, name, offset = 0] = value.match(
    /var\((--z-[a-z-]+)\)(?: \+ (\d+))?/,
  );
  return (
    Number(tokens.match(new RegExp(`${name}: (-?\\d+);`))[1]) + Number(offset)
  );
}

const phone = bell.slice(bell.indexOf('@media (max-width: 480px)'));
const raised = phone.match(
  /body:has\(\.notification-bell-dropdown\.is-open\) \{\s*--topbar-layer: ([^;]+);/,
)?.[1];

for (const [name, bar, below] of [
  [
    'the tab bar on Home',
    zIndexOf(sidebar, '.app-shell.has-sidebar > .topbar'),
    zIndexOf(sidebar, '.app-bottom-tabs'),
  ],
  [
    'the slides button in the editor',
    zIndexOf(editor, '.topbar-frame'),
    zIndexOf(editor, '  .slides-drawer-toggle'),
  ],
  [
    'the slides drawer in the editor',
    zIndexOf(editor, '.topbar-frame'),
    'var(--z-drawer)',
  ],
]) {
  test(`an open notification sheet lies over ${name}`, () => {
    assert.match(bar, /^var\(--topbar-layer, var\(--z-[a-z]+\)\)$/);
    assert.ok(raised, 'the open sheet raises the bar on a phone');
    assert.ok(layer(raised) > layer(below));
    assert.ok(layer(raised) < layer('var(--z-overlay)'), 'below a modal');
  });
}
