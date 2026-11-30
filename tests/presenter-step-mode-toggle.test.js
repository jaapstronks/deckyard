/**
 * Builds can be switched on and off while presenting (DY-881).
 *
 * The deck setting (`settings.stepParagraphs`) is read once when the
 * presenter opens; mid-talk the presenter flips it for the session only, with
 * the S key or the switch in the presenter console. Both reach
 * `deckCtl.setStepModeEnabled()`, which re-applies the current slide (off:
 * everything shown; on: back to step 0), keeps the stage's `data-step-mode`
 * (CSS flash prevention) in step, and broadcasts the new mode, so the
 * projector window and follow-along follow.
 *
 * Run with: node --test tests/presenter-step-mode-toggle.test.js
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
  const keys = [
    'window',
    'document',
    'requestAnimationFrame',
    'KeyboardEvent',
    'localStorage',
    'ResizeObserver',
  ];
  const prev = Object.fromEntries(keys.map((k) => [k, g[k]]));
  g.window = dom.window;
  g.document = dom.window.document;
  g.KeyboardEvent = dom.window.KeyboardEvent;
  g.localStorage = dom.window.localStorage;
  g.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  g.requestAnimationFrame = (cb) => setTimeout(() => cb(0), 0);
  restoreGlobals = () => {
    for (const k of keys) g[k] = prev[k];
  };
});
after(() => restoreGlobals());

describe('S key', () => {
  const press = (init, target = document.body) =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );

  it('toggles builds on a plain s or S, not with a modifier or while typing', async () => {
    const { attachPresenterKeys } =
      await import('../client/views/presenter/keys.js');
    let calls = 0;
    const detach = attachPresenterKeys({ onToggleSteps: () => (calls += 1) });
    try {
      press({ key: 's' });
      press({ key: 'S', shiftKey: true });
      assert.equal(calls, 2);

      press({ key: 's', metaKey: true });
      press({ key: 's', ctrlKey: true });
      press({ key: 's', altKey: true });
      assert.equal(calls, 2, 'Cmd/Ctrl/Alt+S leaves builds alone');

      const input = document.createElement('input');
      document.body.append(input);
      press({ key: 's' }, input);
      input.remove();
      assert.equal(calls, 2, 'typing an s in a field is not a shortcut');
    } finally {
      detach();
    }
    press({ key: 's' });
    assert.equal(calls, 2, 'detached');
  });
});

describe('console switch', () => {
  it('reflects the live mode and hands a change to its owner', async () => {
    const { createPresenterConsole } =
      await import('../client/views/presenter/console.js');
    let enabled = true;
    const changes = [];
    const con = createPresenterConsole({
      stepMode: {
        getEnabled: () => enabled,
        onChange: (v) => changes.push(v),
      },
    });
    try {
      const input = con.el.querySelector('input[role="switch"]');
      assert.ok(input, 'the console carries a builds switch');
      assert.equal(input.checked, true);
      assert.match(con.el.textContent, /Step-by-step builds/);

      input.checked = false;
      input.dispatchEvent(new window.Event('change'));
      assert.deepEqual(changes, [false]);

      // The S key changes the mode outside the switch; sync catches up.
      enabled = false;
      input.checked = true;
      con.syncStepMode();
      assert.equal(input.checked, false);
    } finally {
      con.detach();
    }
  });

  it('is absent when the owner passes no step mode', async () => {
    const { createPresenterConsole } =
      await import('../client/views/presenter/console.js');
    const con = createPresenterConsole({});
    try {
      assert.equal(con.el.querySelector('input[role="switch"]'), null);
      assert.doesNotThrow(() => con.syncStepMode());
    } finally {
      con.detach();
    }
  });
});

describe('deck controller step mode', () => {
  // A one-slide deck whose slide has three body builds; the step helpers
  // record what the controller asked them to show.
  async function makeController({ stepParagraphs }) {
    const { h } = await import('../client/lib/dom/index.js');
    const { createPresenterDeckController } =
      await import('../client/views/presenter/deck-controller.js');
    const stageWrap = h('div', { class: 'deck-stage' });
    if (stepParagraphs) stageWrap.dataset.stepMode = 'on';
    const stage = h('div', { class: 'deck-stage-inner' });
    stageWrap.append(stage);
    document.body.append(stageWrap);

    let mode = stepParagraphs;
    const shown = [];
    const states = [];
    const noop = () => {};
    const ctl = createPresenterDeckController({
      api: async () => ({}),
      presentationId: 'p1',
      stage,
      theme: {},
      renderSlideElement: (s) => h('div', { class: 'slide', text: s.id }),
      cleanupSlideRuntimes: noop,
      animator: { runSlideAnimations: noop, cancel: noop },
      pauseVideoEmbeds: noop,
      activateVideoEmbeds: noop,
      step: {
        applyCardsVisibility: noop,
        applyChartVisibility: noop,
        applyFragmentsVisibility: (_section, n) => shown.push(n),
        applyImageZoomStep: noop,
        collectCardsForSlide: () => [],
        collectChartFragmentsForSlide: () => [],
        collectFragmentsForSlide: () => [1, 2, 3],
        collectImageZoomSteps: () => [],
        getStepMode: () => 'body',
      },
      onStateChange: (s) => states.push(s),
      getSessionReady: () => false,
      getFollowCodes: () => null,
      getStepParagraphs: () => mode,
      setStepParagraphs: (v) => {
        mode = v;
      },
    });
    ctl.setPresentation({ slides: [{ id: 'a', type: 'list', content: {} }] });
    return { ctl, stageWrap, shown, states, getMode: () => mode };
  }

  it('off: shows every build, drops the pre-hide and broadcasts', async () => {
    const { ctl, stageWrap, shown, states, getMode } = await makeController({
      stepParagraphs: true,
    });
    shown.length = 0;
    states.length = 0;

    ctl.setStepModeEnabled(false);

    assert.equal(getMode(), false);
    assert.equal(shown.at(-1), Number.POSITIVE_INFINITY);
    assert.equal(stageWrap.dataset.stepMode, undefined);
    assert.equal(states.at(-1).stepParagraphs, false);
    stageWrap.remove();
  });

  it('on: restarts the slide at step 0 and pre-hides again', async () => {
    const { ctl, stageWrap, shown, states, getMode } = await makeController({
      stepParagraphs: false,
    });
    shown.length = 0;
    states.length = 0;

    ctl.setStepModeEnabled(true);

    assert.equal(getMode(), true);
    assert.equal(shown.at(-1), 0);
    assert.equal(ctl.getState().stepIdx, 0);
    assert.equal(stageWrap.dataset.stepMode, 'on');
    assert.equal(states.at(-1).stepParagraphs, true);
    assert.equal(states.at(-1).stepIdx, 0);
    stageWrap.remove();
  });

  it('the projector follows a switch from the master', async () => {
    const { ctl, stageWrap, shown, getMode } = await makeController({
      stepParagraphs: true,
    });
    shown.length = 0;

    ctl.applyRemoteState({
      slideIndex: 0,
      stepIdx: null,
      stepParagraphs: false,
    });

    assert.equal(getMode(), false);
    assert.equal(stageWrap.dataset.stepMode, undefined);
    assert.equal(shown.at(-1), Number.POSITIVE_INFINITY);
    stageWrap.remove();
  });
});
