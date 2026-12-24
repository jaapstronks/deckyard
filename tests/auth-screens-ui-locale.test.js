/**
 * The four sign-in screens speak the visitor's language: sign-in, magic link,
 * forgot password and reset password. Without a saved preference and without
 * `?locale=` that is the browser's, like the share viewer (D322), and it is
 * never saved. The skip link, the first Tab stop on those screens, follows.
 *
 * The dictionaries are the shipped ones, read from disk. `client/app.js`
 * boots on import, so its half (the language is set before the screen is
 * built) is a source pin.
 *
 * Run with: node --test tests/auth-screens-ui-locale.test.js
 */

import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf8');

const SKIP_LINK = read('client/index.html').match(
  /<a [^>]*class="skip-link"[^>]*>.*?<\/a>/,
)[0];

const dom = new JSDOM(`<!doctype html><html><body>${SKIP_LINK}</body></html>`, {
  url: 'http://localhost/login',
});
for (const key of [
  'document',
  'location',
  'localStorage',
  'sessionStorage',
  'HTMLElement',
  'Node',
  'Element',
  'CustomEvent',
  'Event',
  'getComputedStyle',
]) {
  globalThis[key] = dom.window[key];
}
globalThis.window = dom.window;
globalThis.requestAnimationFrame = (fn) => dom.window.setTimeout(fn, 0);
globalThis.cancelAnimationFrame = (id) => dom.window.clearTimeout(id);

globalThis.fetch = async (input) => {
  const url = String(input);
  if (url.startsWith('/client/i18n/')) {
    return new Response(read(url.slice(1)), {
      headers: { 'content-type': 'application/json' },
    });
  }
  return new Response('{}', {
    status: url.startsWith('/api/auth/config') ? 200 : 401,
    headers: { 'content-type': 'application/json' },
  });
};

const { applyViewerUiLocale, serverLocaleIsChoice, setUiLocale } =
  await import('../client/lib/ui-i18n.js');
const auth = await import('../client/views/auth/index.js');

/** Per screen, the dictionary key of the heading it shows without a token. */
const SCREENS = [
  ['renderLogin', 'login.title'],
  ['renderMagicLogin', 'magicLogin.error'],
  ['renderForgotPassword', 'forgotPassword.title'],
  ['renderResetPassword', 'resetPassword.title'],
];

const text = (locale, component, key) =>
  JSON.parse(read(`client/i18n/${locale}/${component}.json`))[key];

function setBrowser(...languages) {
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { languages, language: languages[0] },
  });
}

/** What the four headings and the skip link say, after what `app.js` does. */
async function screens() {
  await applyViewerUiLocale();
  const said = [];
  for (const [render] of SCREENS) {
    const root = document.createElement('div');
    document.body.append(root);
    await auth[render](root);
    said.push(root.querySelector('h1').textContent);
    root.remove();
  }
  return [...said, document.querySelector('.skip-link').textContent];
}

const expected = (locale) => [
  ...SCREENS.map(([, key]) => text(locale, 'auth', key)),
  text(locale, 'common', 'common.skipToContent'),
];

beforeEach(async () => {
  localStorage.clear();
  sessionStorage.clear();
  dom.reconfigure({ url: 'http://localhost/login' });
});

test('Dutch for nl-NL, English for en-US, and English throughout for an unknown language', async () => {
  assert.notDeepEqual(expected('nl'), expected('en'));
  for (const [browser, locale] of [
    ['nl-NL', 'nl'],
    ['en-US', 'en'],
    ['ja-JP', 'en'],
  ]) {
    setBrowser(browser);
    assert.deepEqual(await screens(), expected(locale), browser);
    assert.equal(document.documentElement.lang, locale);
    assert.equal(localStorage.length, 0, 'the derived language is not saved');
  }
});

test('a saved preference and ?locale= win over the browser', async () => {
  setBrowser('nl-NL');
  localStorage.setItem('ps-ui-locale', 'de');
  assert.deepEqual(await screens(), expected('de'));

  dom.reconfigure({ url: 'http://localhost/login?locale=fr' });
  assert.deepEqual(await screens(), expected('fr'));
});

test('signing in with an account that chose nothing does not save English', () => {
  // The server reports its default for "chose nothing" too.
  assert.equal(serverLocaleIsChoice('en'), false);
  assert.equal(serverLocaleIsChoice('nl'), true);
  localStorage.setItem('ps-ui-locale', 'nl');
  assert.equal(serverLocaleIsChoice('en'), true, 'a saved one is replaced');
});

test('app.js sets the language before it builds any of the four screens', () => {
  const src = read('client/app.js');
  const map = src.match(/const AUTH_SCREENS = \{([^}]*)\}/)[1];
  for (const [render] of SCREENS) assert.match(map, new RegExp(render));
  assert.match(
    src,
    /await applyViewerUiLocale\(\);\s*if \(myGen !== renderGen\) return;\s*await mount\(authScreen\(root\)\);/,
  );
  assert.match(src, /persist: serverLocaleIsChoice\(mySettings\.uiLocale\)/);
});

test.after(() => setUiLocale('en', { persist: false, announce: false }));
