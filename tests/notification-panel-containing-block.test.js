/**
 * On a phone the notification panel is a fixed sheet at the bottom of the
 * screen. Safari before 18.4 takes a size container as the containing block of
 * a fixed box, and both top bars are one, so a plain `bottom` offset puts the
 * sheet above the screen there (DY-951).
 *
 * jsdom has no layout, so the offset is read from the stylesheet and worked
 * out for both containing blocks.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(
  'client/styles/app/user/99-notification-bell.css',
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '');

const SCREEN = 568;
const REM = 16;

/** The last `bottom` of the phone sheet, the one a current browser uses. */
function sheetBottom() {
  const phone = css.slice(css.indexOf('@media (max-width: 480px)'));
  const rule = phone.match(/\.notification-bell-dropdown \{([^}]*)\}/)[1];
  assert.match(rule, /position: fixed;/);
  return [...rule.matchAll(/(?:^|\s)bottom: ([^;]+);/g)].at(-1)[1];
}

/** Resolve a sum of %, dvh and rem terms to px. */
function resolve(value, blockHeight) {
  const unit = { '%': blockHeight / 100, dvh: SCREEN / 100, rem: REM };
  const sum = value.replace(/^calc\((.*)\)$/, '$1');
  const terms = [...sum.matchAll(/([+-]?)\s*([\d.]+)(%|dvh|rem)/g)];
  assert.equal(
    terms
      .map((m) => m[0])
      .join('')
      .replace(/\s/g, ''),
    sum.replace(/\s/g, ''),
    `every term of "${value}" is understood`,
  );
  return terms.reduce(
    (px, [, sign, n, u]) => px + (sign === '-' ? -1 : 1) * n * unit[u],
    0,
  );
}

for (const [name, height] of [
  ['the screen', SCREEN],
  ['a 56px top bar', 56],
]) {
  test(`the sheet ends 0.5rem above the screen edge, hung from ${name}`, () => {
    // Both blocks start at the top of the screen.
    const sheetEnd = height - resolve(sheetBottom(), height);
    assert.ok(Math.abs(sheetEnd - (SCREEN - REM / 2)) < 0.001, `${sheetEnd}`);
  });
}
