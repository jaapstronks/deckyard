/**
 * A menu in a top bar stays above the bottom of the screen and above the tab
 * bar, and scrolls in the room that is left. With 200% text on a phone the
 * last row of the user menu, Sign out, sat behind the tab bar.
 *
 * jsdom has no layout, so the rects are given; the stylesheet half is read
 * from source.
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

const { createDropdown } = await import('../client/lib/dom/dropdown.js');
const { createNotificationBell } =
  await import('../client/views/user/notification-bell.js');
const { createUserMenu } = await import('../client/views/user/user-menu.js');

const MENU_TOP = 64;
const GAP = 8;

const rect = (top, height) => () => ({ top, height, bottom: top + height });
const room = (menu) => menu.style.getPropertyValue('--dropdown-room');

/** Mount a menu that hangs at MENU_TOP on a screen of the given height. */
function mount(t, { el, detach }, { screen = 568 } = {}) {
  document.body.append(el);
  window.innerHeight = screen;
  const menu = el.querySelector('.dropdown-menu');
  menu.getBoundingClientRect = rect(MENU_TOP, 610);
  t.after(() => {
    detach();
    document.body.replaceChildren();
  });
  return menu;
}

function addTabBar(top, height) {
  const tabs = document.createElement('nav');
  tabs.className = 'app-bottom-tabs';
  tabs.getBoundingClientRect = rect(top, height);
  document.body.append(tabs);
}

function open(details) {
  details.open = true;
  details.dispatchEvent(new window.Event('toggle'));
}

test('the user menu ends above the tab bar', (t) => {
  const userMenu = createUserMenu({ user: { email: 'jaap@example.com' } });
  const menu = mount(t, userMenu);
  addTabBar(467, 101);
  open(userMenu.el);
  assert.equal(room(menu), `${467 - MENU_TOP - GAP}px`);
});

test('without a visible tab bar the menu ends above the screen edge', (t) => {
  const dropdown = createDropdown({ label: 'More', fitScreen: true });
  const menu = mount(t, dropdown);
  addTabBar(0, 0); // display: none on a wide screen
  open(dropdown.el);
  assert.equal(room(menu), `${568 - MENU_TOP - GAP}px`);
});

test('an open menu follows a resize, until it is detached', (t) => {
  const dropdown = createDropdown({ label: 'More', fitScreen: true });
  const menu = mount(t, dropdown);
  open(dropdown.el);

  window.innerHeight = 320;
  window.dispatchEvent(new window.Event('resize'));
  assert.equal(room(menu), `${320 - MENU_TOP - GAP}px`);

  dropdown.detach();
  window.innerHeight = 800;
  window.dispatchEvent(new window.Event('resize'));
  assert.equal(room(menu), `${320 - MENU_TOP - GAP}px`);
});

test('the notification panel ends above the tab bar and follows a resize', (t) => {
  globalThis.EventSource = class {
    addEventListener() {}
    close() {}
  };
  const bell = createNotificationBell({
    api: async () => ({ notifications: [], unreadCount: 0 }),
  });
  document.body.append(bell.el);
  t.after(() => {
    bell.detach();
    document.body.replaceChildren();
  });
  const panel = bell.el.querySelector('.notification-bell-dropdown');
  panel.getBoundingClientRect = rect(54, 420);
  window.innerHeight = 375;
  addTabBar(306, 69);

  bell.el.querySelector('.notification-bell-btn').click();
  assert.equal(room(panel), `${306 - 54 - GAP}px`);

  document.querySelector('.app-bottom-tabs').remove();
  window.innerHeight = 390;
  window.dispatchEvent(new window.Event('resize'));
  assert.equal(room(panel), `${390 - 54 - GAP}px`);

  bell.detach();
  window.innerHeight = 800;
  window.dispatchEvent(new window.Event('resize'));
  assert.equal(room(panel), `${390 - 54 - GAP}px`);
});

test('the stylesheet holds the notification panel to the measured room', () => {
  const css = readFileSync(
    'client/styles/app/user/99-notification-bell.css',
    'utf8',
  );
  assert.match(
    css,
    /max-height: min\(max\(420px, 26\.25rem\), var\(--dropdown-room, 420px\)\);/,
  );
});

test('on a touch screen every button in the notification panel is 44px', () => {
  const css = readFileSync(
    'client/styles/app/user/99-notification-bell.css',
    'utf8',
  );
  const coarse = css.match(/@media \(pointer: coarse\) \{([\s\S]*?)\n\}/)[1];
  for (const button of ['mark-all', 'filter-btn', 'archive-btn']) {
    assert.match(
      coarse,
      new RegExp(
        `\\.notification-bell-${button}[,\\s][^}]*min-width: 44px;\\s*min-height: 44px;`,
      ),
      button,
    );
  }
});

test('a menu outside a top bar keeps its own height', (t) => {
  const dropdown = createDropdown({ label: 'Actions' });
  const menu = mount(t, dropdown);
  open(dropdown.el);
  assert.equal(menu.classList.contains('is-fitted'), false);
  assert.equal(room(menu), '');
});

test('the tall menus of the editor bar ask for the fit', () => {
  for (const file of ['more-menu.js', 'language-mode.js']) {
    assert.match(
      readFileSync(`client/views/editor/topbar/${file}`, 'utf8'),
      /createDropdown\(\{[\s\S]{0,400}?fitScreen: true/,
      file,
    );
  }
});

test('the stylesheet turns the measured room into a scrolling menu', () => {
  const css = readFileSync(
    'client/styles/app/shell/10-shell-topbar-dropdown.css',
    'utf8',
  );
  assert.match(
    css,
    /\.dropdown-menu\.is-fitted \{\s*max-height: var\(--dropdown-room\);\s*overflow-y: auto;/,
  );
});
