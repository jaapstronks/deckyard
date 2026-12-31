/**
 * The editor topbar fits at every width with collaborators in the deck (B362).
 *
 * The collab avatar stack used to hang in `.topbar-spacer`, outside the fold
 * ladder: on a 341px phone two peers covered the title and five pushed the
 * stack 24px off-screen. `tests/topbar-fold-ladder.test.js` pins the ladder's
 * shape from source, but a width budget can only be checked in a browser, and
 * only by geometry: `.topbar-spacer` collapsed to 0 and the stack overflowed
 * its parent while `scrollWidth - clientWidth` stayed 0, so the usual
 * overflow measurement never saw the defect.
 *
 * So this boots the real editor in Chrome, draws peers into the bar's
 * presence slot with the real presence UI, and walks both edges of every band
 * on the ladder. At each width, with 1, 5 and 104 peers:
 *
 * 1. no rendered descendant of `.topbar` crosses a viewport edge,
 * 2. no child of the bar reaches into the bar's side padding - the gutter is
 *    part of the budget, and a bar that spends it still "fits" the viewport
 *    while its last control sits flush against a phone's edge, and
 * 3. no child of the bar overlaps the next one.
 *
 * The deck is a shared one, so the analytics button is there, and the bar
 * speaks Dutch and German: measured in English without that button, it once ran
 * 41px off an iPad's screen.
 *
 * It walks the bar at 200% text as well: the controls grow with the text, and
 * with folds in px the bar once ran up to 630px off the screen.
 *
 * The presence session is a stand-in (the test server runs no collab
 * backend); what is under test is the bar's layout, not the transport.
 *
 * Home's bar is walked too, at the default text size and at 200%: its
 * appearance buttons grow with the text, and once pushed the search field over
 * the logo on a small tablet.
 *
 * Requires Chrome; skips locally without one and fails under CI, like
 * tests/viewer-chrome-smoke.test.js, whose server setup this mirrors.
 */

import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.DEFAULT_ORGANIZATION_ID ||= '00000000-0000-0000-0000-0000000000aa';
const ORG = process.env.DEFAULT_ORGANIZATION_ID;
delete process.env.AUTH_ENABLED;
delete process.env.AUTH_SECRET;
delete process.env.AUTH_DEV_BYPASS;

const { resolveChromeExecutablePath, shutDownBrowser } =
  await import('../server/utils/puppeteer-browser.js');

const chromePath = await resolveChromeExecutablePath();
const isCi = /^(1|true|yes)$/i.test(String(process.env.CI || '').trim());
const skip =
  chromePath || isCi
    ? false
    : 'no Chrome/Chromium found — install Chrome or set PUPPETEER_EXECUTABLE_PATH';

/**
 * Both edges of every band on the ladder (see "Topbar Responsive" in
 * client/styles/app/shell/10-shell-topbar-dropdown.css). The low edge is
 * where a band is tightest; the high edge is one pixel before the next rung
 * brings a control back.
 */
const WIDTHS = [
  341, 480, 481, 640, 641, 768, 769, 1023, 1024, 1280, 1281, 1399, 1400,
];

/**
 * The interface languages the editor's bar is walked in: Dutch, and German,
 * whose labeled buttons are the widest of all translations.
 */
const EDITOR_LOCALES = { nl: 'Presenteren', de: 'Präsentieren' };

/**
 * The editor's widths at 200% text: the smallest phone, where the bar is
 * tightest, the px rungs it used to fold at, and both sides of its xs and sm
 * folds, which sit at twice their width here.
 */
const LARGE_TEXT_WIDTHS = [320, 360, 480, 641, 769, 960, 961, 1024, 1280, 1281];

/**
 * Home's widths: the band edges, and the stretch above sm where enlarged text
 * ran out of room first. From xs up the bar is one row, also at 200% text.
 */
const HOME_WIDTHS = [481, 640, 641, 650, 660, 680, 768, 769, 1023, 1024, 1280];

/** One peer (no chip), five (the most avatars; capped, +4), and a +103. */
const PEER_COUNTS = [1, 5, 104];

/**
 * The two pointer modes the bar has to fit in, pinned per browser launch.
 * Chrome reports the machine's own primary pointer by default: a Mac with a
 * mouse matches `(hover: hover)`, CI's headless Linux matches `(hover: none)`
 * - and under `(hover: none)` the touch-target block in
 * 20-editor-layout.css grows the bar's icon buttons to 44x44. A geometry
 * test that inherits the mode is green on one machine and red on the other
 * for the same code, so each mode gets its own launch with the Blink setting
 * forced, and the test asserts the mode holds at every measurement.
 *
 * The viewport is resized through CDP directly, not `page.setViewport`:
 * puppeteer's resize also switches touch emulation off, which hands the hover
 * mode back to the machine and silently undoes the forced one.
 */
const POINTER_MODES = [
  {
    name: 'mouse',
    blinkSettings: 'primaryHoverType=2,primaryPointerType=4',
    query: '(hover: hover)',
  },
  {
    name: 'touch',
    blinkSettings: 'primaryHoverType=1,primaryPointerType=2',
    query: '(hover: none)',
  },
];

let ctx = null;

before(async () => {
  if (skip) return;

  const { createFakeDb } = await import('./helpers/fake-db.js');
  const { brandSeedRow } = await import('./helpers/theme-seed.js');
  const { __setTestDb } = await import('../server/db/client.js');
  const { initializeStorage } = await import('../server/db/lifecycle.js');
  const { createPresentation } =
    await import('../server/storage/presentations/index.js');
  const { testScope } = await import('./helpers/storage-scope.js');
  const { handleApi } = await import('../server/routes/api/index.js');
  const { handleStatic } = await import('../server/routes/static/index.js');
  const { CLIENT_DIR, SHARED_PUBLIC_DIRS, repoRoot } =
    await import('../server/config/paths.js');
  const { applySecurityHeaders } =
    await import('../server/utils/security-headers.js');

  __setTestDb(
    createFakeDb({
      organizations: [{ id: ORG, name: 'Default', slug: 'default' }],
      themes: [await brandSeedRow()],
    }),
  );
  await initializeStorage();

  // A long title, so the title chip sits at its minimum wherever the band
  // squeezes it - the state the ladder's floors are measured in.
  const deck = await createPresentation(testScope(), {
    title: 'A deck title long enough to be squeezed at every width',
    ownerEmail: 'owner@example.com',
    slides: [{ type: 'title-slide', content: { title: 'One' } }],
  });

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(
        req.url || '/',
        `http://${req.headers.host || 'localhost'}`,
      );
      applySecurityHeaders(req, res, url.pathname);
      if (url.pathname.startsWith('/api/')) {
        return await handleApi({ repoRoot, req, res, url });
      }
      return await handleStatic({
        repoRoot,
        req,
        res,
        url,
        clientDir: CLIENT_DIR,
        sharedPublicDirs: SHARED_PUBLIC_DIRS,
      });
    } catch {
      if (!res.headersSent) res.writeHead(500);
      res.end('server error');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  const puppeteer = await import('puppeteer-core');
  const browsers = {};
  for (const mode of POINTER_MODES) {
    browsers[mode.name] = await puppeteer.launch({
      headless: true,
      defaultViewport: null,
      executablePath: chromePath,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        `--blink-settings=${mode.blinkSettings}`,
      ],
    });
  }

  ctx = {
    base: `http://127.0.0.1:${server.address().port}`,
    server,
    browsers,
    deck,
    __setTestDb,
  };
});

after(async () => {
  if (!ctx) return;
  for (const browser of Object.values(ctx.browsers)) {
    await shutDownBrowser(browser);
  }
  await new Promise((resolve) => ctx.server.close(resolve));
  ctx.__setTestDb(null);
});

for (const mode of POINTER_MODES) {
  for (const locale of Object.keys(EDITOR_LOCALES)) {
    test(
      `${mode.name}, ${locale}: no topbar element crosses the viewport or its neighbour, on a shared deck with peers, at any band edge`,
      { skip },
      () => walkLadder(mode, locale),
    );
  }
}

for (const mode of POINTER_MODES) {
  test(
    `${mode.name}: the bar on Home stays one row without overlap, also at 200% text`,
    { skip },
    () => walkHome(mode),
  );
}

/**
 * Walk Home's widths at the default text size and at 200% in one pointer mode.
 *
 * @param {{ name: string, query: string }} mode
 */
async function walkHome(mode) {
  const page = await ctx.browsers[mode.name].newPage();
  const cdp = await page.createCDPSession();
  const resize = (width) =>
    cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
  // A deck thumbnail makes the server start a Chrome of its own, which nothing
  // here closes: the test process would never exit.
  await cdp.send('Network.enable');
  await cdp.send('Network.setBlockedURLs', {
    urls: ['*/api/presentations/*/thumbnail*'],
  });
  try {
    await resize(HOME_WIDTHS[0]);
    await page.goto(`${ctx.base}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.presentation-topbar .user-menu', {
      timeout: 15000,
    });
    // The logo has no width until it has loaded.
    await page.waitForFunction(
      () =>
        document.querySelector('.presentation-brand-logo')?.naturalWidth > 0,
      { timeout: 15000 },
    );
    await page.addStyleTag({
      content: '*, *::before, *::after { transition: none !important; }',
    });

    const failures = [];
    for (const text of ['100%', '200%']) {
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = size;
      }, text);
      for (const width of HOME_WIDTHS) {
        await resize(width);
        assert.ok(
          await page.evaluate((q) => matchMedia(q).matches, mode.query),
          `the ${mode.name} launch must match ${mode.query} at ${width}px`,
        );
        for (const f of await page.evaluate(measureHomeBar))
          failures.push(`${width}px, ${text} text: ${f}`);
      }
    }
    assert.deepEqual(failures, [], `Home's bar must fit (${mode.name})`);
  } finally {
    await page.close();
  }
}

/**
 * Runs in the page. The controls of Home's bar, left to right, must sit inside
 * the viewport, share one row and end before the next one starts; the
 * appearance choice must be in the bar or in the user menu, never both.
 *
 * @returns {string[]} one line per violation
 */
function measureHomeBar() {
  const EPS = 0.5;
  const bar = document.querySelector('.presentation-topbar');
  const controls = [
    '.presentation-brand-logo',
    '.topbar-search-wrapper',
    '.presentation-topbar-content > .topbar-fold-sm',
    '.notification-bell',
    '.user-menu',
  ]
    .map((sel) => ({ sel, r: bar.querySelector(sel).getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0);

  const out = [];
  const vw = document.documentElement.clientWidth;
  for (const [i, { sel, r }] of controls.entries()) {
    if (r.left < -EPS || r.right > vw + EPS) out.push(`${sel} is off screen`);
    const next = controls[i + 1];
    if (!next) continue;
    if (r.right > next.r.left + EPS) {
      out.push(
        `${sel} overlaps ${next.sel} by ${(r.right - next.r.left).toFixed(1)}px`,
      );
    }
    if (r.bottom <= next.r.top || next.r.bottom <= r.top) {
      out.push(`${sel} and ${next.sel} are on different rows`);
    }
  }

  const half = (sel) => getComputedStyle(bar.querySelector(sel)).display;
  const inBar = half('.presentation-topbar-content > .topbar-fold-sm');
  const inMenu = half('.user-menu .dropdown-menu > .topbar-fold-sm');
  if ((inBar === 'none') === (inMenu === 'none')) {
    out.push(
      `the appearance choice is ${inBar} in the bar, ${inMenu} in the menu`,
    );
  }
  return out;
}

/**
 * Walk every band edge with every peer count in one pointer mode and language.
 *
 * @param {{ name: string, query: string }} mode
 * @param {keyof typeof EDITOR_LOCALES} locale
 */
async function walkLadder(mode, locale) {
  const page = await ctx.browsers[mode.name].newPage();
  const cdp = await page.createCDPSession();
  const resize = (width) =>
    cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(String(err?.message || err)));
  try {
    await resize(WIDTHS[0]);
    await page.goto(`${ctx.base}/app/${ctx.deck.id}?locale=${locale}`, {
      waitUntil: 'domcontentloaded',
    });
    await page.waitForSelector('.topbar .topbar-presence', {
      timeout: 15000,
    });

    assert.equal(
      await page.$eval('.topbar-present-label', (el) => el.textContent),
      EDITOR_LOCALES[locale],
      'the bar must speak the language it is measured in',
    );

    // The widest bar: the analytics button of a shared deck (the bar's own
    // switch clears the inline `display`, and the fold rule decides) and an
    // author whose first name reaches its cap.
    await page.evaluate(() => {
      document.querySelector('.topbar-analytics-btn').style.display = '';
      document.querySelector('.topbar-author-name').textContent =
        'Maximiliane-Charlotte';
    });

    // Mount the real presence UI on the bar's slot. `setPresenceNames` is
    // the topbar's: here it only has to show the slot, which is all the
    // layout depends on.
    await page.evaluate(async (moduleUrl) => {
      const { createPresenceUI } = await import(moduleUrl);
      const slot = document.querySelector('.topbar-presence');
      let notify = () => {};
      window.__peers = [];
      createPresenceUI({
        session: {
          getPeers: () => window.__peers,
          onPeersChange: (fn) => {
            notify = fn;
            return () => {};
          },
          setFocusField() {},
        },
        presenceSlot: slot,
        setPresenceNames: (names) => {
          slot.style.display = names.length ? '' : 'none';
        },
        getSelectedSlideId: () => null,
      });
      window.__setPeers = (n) => {
        window.__peers = Array.from({ length: n }, (_, k) => ({
          user: {
            id: `u${k}`,
            email: `peer${k}@example.com`,
            name: `Peer ${k}`,
            color: `hsl(${(k * 47) % 360} 70% 45%)`,
          },
        }));
        notify();
        return new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
      };
    }, '/client/views/editor/presence/presence-ui.js');

    // The bar is measured at rest. `.topbar-pres-title` transitions `all`, so
    // right after a resize across a rung its min-width is still animating
    // between the two bands' floors, and the measurement would depend on how
    // fast the machine gets there.
    await page.addStyleTag({
      content: '*, *::before, *::after { transition: none !important; }',
    });

    const failures = [];
    for (const [text, widths] of [
      ['100%', WIDTHS],
      ['200%', LARGE_TEXT_WIDTHS],
    ]) {
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = size;
      }, text);
      for (const width of widths) {
        await resize(width);
        assert.ok(
          await page.evaluate((q) => matchMedia(q).matches, mode.query),
          `the ${mode.name} launch must match ${mode.query} at ${width}px`,
        );
        for (const peers of PEER_COUNTS) {
          await page.evaluate((n) => window.__setPeers(n), peers);
          const found = await page.evaluate(measureTopbar);
          for (const f of found)
            failures.push(`${width}px, ${text} text, ${peers} peers: ${f}`);
        }
        // The more-menu holds Settings and Sign out once the avatar folds.
        await page.evaluate(() => {
          document.querySelector('.topbar > .dropdown').open = true;
        });
        for (const f of await page.evaluate(measureTopbar))
          failures.push(`${width}px, ${text} text, menu open: ${f}`);
        await page.evaluate(() => {
          document.querySelector('.topbar > .dropdown').open = false;
        });
      }
    }

    assert.deepEqual(
      failures,
      [],
      `the topbar must fit at every band edge (${mode.name})`,
    );
    assert.deepEqual(pageErrors, [], 'the editor must not throw');
  } finally {
    await page.close();
  }
}

/**
 * Runs in the page. Every rendered descendant of the bar must sit inside the
 * viewport; every rendered child inside the bar's content box, and ending
 * before the next one starts. Closed menus render nothing, so their items have
 * no box and drop out.
 *
 * @returns {string[]} one line per violation
 */
function measureTopbar() {
  const bar = document.querySelector('.topbar');
  const vw = document.documentElement.clientWidth;
  const EPS = 0.5;
  const name = (el) =>
    `${el.tagName.toLowerCase()}.${String(el.className).trim().split(/\s+/).join('.')}`;
  const rendered = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  const out = [];
  for (const el of bar.querySelectorAll('*')) {
    if (!rendered(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.left < -EPS || r.right > vw + EPS) {
      out.push(
        `${name(el)} spans ${r.left.toFixed(1)}-${r.right.toFixed(1)}, viewport is 0-${vw}`,
      );
    }
  }
  const children = [...bar.children].filter(rendered);
  const box = bar.getBoundingClientRect();
  const style = getComputedStyle(bar);
  const from = box.left + parseFloat(style.paddingLeft);
  const to = box.right - parseFloat(style.paddingRight);
  for (const el of children) {
    const r = el.getBoundingClientRect();
    if (r.left < from - EPS || r.right > to + EPS) {
      out.push(
        `${name(el)} spans ${r.left.toFixed(1)}-${r.right.toFixed(1)}, the bar's content box is ${from.toFixed(1)}-${to.toFixed(1)}`,
      );
    }
  }
  for (let i = 0; i + 1 < children.length; i += 1) {
    const a = children[i].getBoundingClientRect();
    const b = children[i + 1].getBoundingClientRect();
    if (a.right > b.left + EPS) {
      out.push(
        `${name(children[i])} overlaps ${name(children[i + 1])} by ${(a.right - b.left).toFixed(1)}px`,
      );
    }
  }
  return out;
}
