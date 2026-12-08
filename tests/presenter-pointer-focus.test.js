/**
 * A presenter control clicked with the mouse hands focus back (DY-882).
 *
 * The presenter keys skip a focused input or button. A clicked control keeps
 * focus, so after a click on Console, RC, Laser, Draw, Second screen or the
 * builds switch, → / Space / S did nothing until you clicked elsewhere, and
 * Space on a focused checkbox flipped it back. One rule
 * (`client/views/presenter/pointer-focus.js`) releases that focus after a
 * pointer click; a keyboard user, text entry, a select and focus that a click
 * moved elsewhere are left alone.
 *
 * jsdom does not focus on mousedown, so each "click" here does what a browser
 * does: pointerdown, focus, click. A key then lands on `document.activeElement`,
 * as it would in the browser.
 *
 * Run with: node --test tests/presenter-pointer-focus.test.js
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

let dom;
let restoreGlobals;

before(() => {
  dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost/present/deck-1',
  });
  const g = globalThis;
  const keys = ['window', 'document', 'KeyboardEvent', 'localStorage'];
  const prev = Object.fromEntries(keys.map((k) => [k, g[k]]));
  g.window = dom.window;
  g.document = dom.window.document;
  g.KeyboardEvent = dom.window.KeyboardEvent;
  g.localStorage = dom.window.localStorage;
  restoreGlobals = () => {
    for (const k of keys) g[k] = prev[k];
  };
});
after(() => restoreGlobals());

const tick = () => new Promise((r) => setTimeout(r, 0));

/** What a mouse click does: pointerdown, focus on the control, click. */
async function pointerClick(target, focusEl = target) {
  target.dispatchEvent(new window.Event('pointerdown', { bubbles: true }));
  focusEl.focus();
  target.dispatchEvent(
    new window.MouseEvent('click', { bubbles: true, cancelable: true }),
  );
  await tick();
}

/** What Enter on a focused button does: keydown, then click. */
async function keyboardActivate(el) {
  el.focus();
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  el.dispatchEvent(
    new window.MouseEvent('click', { bubbles: true, cancelable: true }),
  );
  await tick();
}

const pressRight = () =>
  (document.activeElement || document.body).dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    }),
  );

async function mountPresenterChrome() {
  const { attachPresenterKeys } =
    await import('../client/views/presenter/keys.js');
  const { attachPointerFocusRelease } =
    await import('../client/views/presenter/pointer-focus.js');
  const { createPresenterConsoleToggle } =
    await import('../client/views/presenter/console-toggle.js');
  const { createPresenterControlToggle } =
    await import('../client/views/presenter/control-toggle.js');
  const { createStepModeSwitch } =
    await import('../client/views/presenter/step-mode-switch.js');

  const shell = document.createElement('div');
  const button = (text, onclick) => {
    const b = document.createElement('button');
    b.textContent = text;
    if (onclick) b.addEventListener('click', onclick);
    return b;
  };
  const consoleToggle = createPresenterConsoleToggle({
    shell,
    getUpdateConsole: () => () => {},
  });
  const rc = createPresenterControlToggle({
    api: async () => ({}),
    getSessionId: () => 'session-1',
  });
  const builds = createStepModeSwitch({
    getEnabled: () => true,
    onChange: () => {},
  });
  // The tools button stops propagation of its click (tools-menu.js).
  const tools = button('Tools', (e) => e.stopPropagation());
  const timerTarget = document.createElement('input');
  timerTarget.type = 'text';
  const langSelect = document.createElement('select');
  langSelect.append(new window.Option('EN'), new window.Option('NL'));

  const controls = {
    Console: consoleToggle.el.querySelector('input'),
    RC: rc.el.querySelector('input'),
    Laser: button('Laser'),
    Draw: button('Draw'),
    'Second screen': button('Second screen'),
    Tools: tools,
    Builds: builds.el.querySelector('input'),
  };
  shell.append(
    consoleToggle.el,
    rc.el,
    controls.Laser,
    controls.Draw,
    controls['Second screen'],
    tools,
    builds.el,
    timerTarget,
    langSelect,
  );
  document.body.append(shell);

  let nexts = 0;
  const detachKeys = attachPresenterKeys({ onNext: () => (nexts += 1) });
  const detachFocus = attachPointerFocusRelease(shell);
  return {
    shell,
    controls,
    labels: { Console: consoleToggle.el, RC: rc.el, Builds: builds.el },
    timerTarget,
    langSelect,
    nexts: () => nexts,
    detach: () => {
      detachKeys();
      detachFocus();
      builds.detach();
      shell.remove();
      document.body.focus();
    },
  };
}

describe('presenter controls after a mouse click', () => {
  it('→ advances after a click on every topbar control and the builds switch', async () => {
    const chrome = await mountPresenterChrome();
    try {
      for (const [name, el] of Object.entries(chrome.controls)) {
        const before = chrome.nexts();
        await pointerClick(el);
        assert.notEqual(document.activeElement, el, `${name} let go of focus`);
        pressRight();
        assert.equal(chrome.nexts(), before + 1, `→ after a click on ${name}`);
      }
    } finally {
      chrome.detach();
    }
  });

  it('a click on the label of a switch releases its checkbox too', async () => {
    const chrome = await mountPresenterChrome();
    try {
      for (const [name, label] of Object.entries(chrome.labels)) {
        const input = label.querySelector('input');
        const before = chrome.nexts();
        await pointerClick(label.querySelector('span'), input);
        assert.notEqual(document.activeElement, input, `${name} released`);
        pressRight();
        assert.equal(chrome.nexts(), before + 1, `→ after ${name} label`);
      }
    } finally {
      chrome.detach();
    }
  });
});

describe('what keeps its focus', () => {
  it('a control activated from the keyboard keeps its place', async () => {
    const chrome = await mountPresenterChrome();
    try {
      await keyboardActivate(chrome.controls.Laser);
      assert.equal(document.activeElement, chrome.controls.Laser);
    } finally {
      chrome.detach();
    }
  });

  it('text entry and a select keep focus after a click', async () => {
    const chrome = await mountPresenterChrome();
    try {
      await pointerClick(chrome.timerTarget);
      assert.equal(document.activeElement, chrome.timerTarget);
      await pointerClick(chrome.langSelect);
      assert.equal(document.activeElement, chrome.langSelect);
      pressRight();
      assert.equal(chrome.nexts(), 0, 'the keys still skip a select');
    } finally {
      chrome.detach();
    }
  });

  it('focus that a click moved elsewhere stays there', async () => {
    const chrome = await mountPresenterChrome();
    const elsewhere = document.createElement('button');
    document.body.append(elsewhere);
    try {
      chrome.controls.Draw.addEventListener('click', () => elsewhere.focus(), {
        once: true,
      });
      await pointerClick(chrome.controls.Draw);
      assert.equal(document.activeElement, elsewhere);
    } finally {
      elsewhere.remove();
      chrome.detach();
    }
  });

  it('a control outside the presenter shell is left alone', async () => {
    const chrome = await mountPresenterChrome();
    const dialogButton = document.createElement('button');
    document.body.append(dialogButton);
    try {
      await pointerClick(dialogButton);
      assert.equal(document.activeElement, dialogButton);
    } finally {
      dialogButton.remove();
      chrome.detach();
    }
  });
});
