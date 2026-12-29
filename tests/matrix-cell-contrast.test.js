/**
 * A matrix cell reads on every ground, in all four tones.
 *
 * The defect this guards: a cell was a 12% tint over whatever the slide's
 * ground was, while its text assumed a light one. On a theme background in the
 * accent colour that put dark text at 3.8:1, and the title and bullets of a
 * positive cell (accent on accent) disappeared.
 *
 * Measured in the export document, because that is a real browser resolving
 * the real cascade: every painted layer behind the text is composited, and a
 * bullet is read from its `::marker`.
 *
 * Run with: node --test tests/matrix-cell-contrast.test.js
 */

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { initSanitizer } from '../shared/sanitize.js';
import { normalizeTheme } from '../shared/theme-normalize.js';
import { WCAG_THRESHOLDS } from '../shared/contrast.js';
import {
  contrastRatioFromLuminance,
  getRelativeLuminance,
} from '../shared/color-utils.js';
import {
  resolveChromeExecutablePath,
  closePuppeteerBrowser,
  getPuppeteerBrowser,
} from '../server/utils/puppeteer-browser.js';
import { buildSlidesPdfHtml } from '../server/export/pdf-slides.js';
import { settleRenderedPage } from '../server/utils/settle-rendered-page.js';
import { seedThemeConfig } from './helpers/theme-seed.js';

await initSanitizer();
after(closePuppeteerBrowser);

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);

const chromePath = await resolveChromeExecutablePath();
const isCi = /^(1|true|yes)$/i.test(String(process.env.CI || '').trim());
const skip = !isCi && !chromePath ? 'no Chrome/Chromium found' : false;

const TONES = ['default', 'positive', 'negative', 'neutral'];

/** One ground that wants light text and one that wants dark text. */
const VARIANTS = [
  { id: 'deep', label: 'Deep', value: '#c700bf', textColor: '#ffffff' },
  { id: 'pale', label: 'Pale', value: '#f2c14e', textColor: '#1c1917' },
];

/**
 * The theme the report came from: its accent is also a slide background. The
 * neutral tone is white, the hardest colour to keep readable on a light cell.
 */
const accentGroundTheme = () =>
  normalizeTheme({
    id: 'accent-ground',
    label: 'Accent ground',
    cssVars: { '--t-color-accent': '#c700bf', '--t-chart-4': '#ffffff' },
    slideBackgrounds: VARIANTS,
  });

const matrix = (background) => ({
  id: `matrix-${background}`,
  type: 'matrix-slide',
  content: {
    title: 'SWOT',
    background,
    cells: TONES.map((tone) => ({
      title: `Title ${tone}`,
      body: 'Plain text with [a link](https://example.org)\n\n- Bullet',
      tone,
    })),
  },
});

/**
 * Render a matrix on each background and read the colours back.
 * @returns {Promise<Array<{background: string, tone: string, part: string,
 *   fg: number[], bg: number[]}>>}
 */
async function measure(theme, backgrounds) {
  const html = await buildSlidesPdfHtml(
    repoRoot,
    { id: 'deck', title: 'Deck', slides: backgrounds.map(matrix) },
    { theme },
  );
  const browser = await getPuppeteerBrowser({ featureName: 'test' });
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1600, height: 900 });
    await page.setContent(html, { waitUntil: 'load' });
    await settleRenderedPage(page);
    return await page.evaluate((names) => {
      const ctx = Object.assign(document.createElement('canvas'), {
        width: 1,
        height: 1,
      }).getContext('2d', { willReadFrequently: true });
      // Paint the layers bottom to top and read the pixel: the canvas does the
      // alpha compositing and understands every colour syntax Chrome prints.
      const flatten = (layers) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 1, 1);
        for (const colour of layers) {
          ctx.fillStyle = colour;
          ctx.fillRect(0, 0, 1, 1);
        }
        return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const layersBehind = (el) => {
        const out = [];
        for (let n = el; n; n = n.parentElement) {
          out.unshift(getComputedStyle(n).backgroundColor);
          if (n.classList.contains('slide')) break;
        }
        return out;
      };
      return [...document.querySelectorAll('.slide-matrix')].flatMap(
        (slide, i) =>
          [...slide.querySelectorAll('.matrix-cell')].flatMap((cell) =>
            [
              ['title', '.cell-title', null],
              ['text', '.cell-body p', null],
              ['link', '.cell-body a', null],
              ['bullet', '.cell-body li', '::marker'],
            ].map(([part, selector, pseudo]) => {
              const el = cell.querySelector(selector);
              const behind = layersBehind(el);
              const colour = getComputedStyle(el, pseudo).color;
              return {
                background: names[i],
                tone: cell.dataset.tone,
                part,
                fg: flatten([...behind, colour]),
                bg: flatten(behind),
              };
            }),
          ),
      );
    }, backgrounds);
  } finally {
    await page.close();
  }
}

const luminance = ([r, g, b]) => getRelativeLuminance({ r, g, b });

/** Every part under its bar, as readable lines. */
function failures(label, rows) {
  return rows.flatMap(({ background, tone, part, fg, bg }) => {
    const want =
      part === 'bullet' ? WCAG_THRESHOLDS.large.aa : WCAG_THRESHOLDS.body.aa;
    const ratio = contrastRatioFromLuminance(luminance(fg), luminance(bg));
    return ratio >= want
      ? []
      : [
          `${label}/${background}/${tone} ${part}: rgb(${fg}) on rgb(${bg}) = ${ratio.toFixed(2)}:1, wants ${want}`,
        ];
  });
}

test(
  'on a theme ground with light and with dark text every tone reads',
  { skip },
  async () => {
    const rows = await measure(accentGroundTheme(), ['deep', 'pale']);
    assert.equal(rows.length, 2 * TONES.length * 4, 'every part was measured');
    assert.deepEqual(failures('accent-ground', rows), []);
  },
);

test(
  'every shipped theme reads on its own mist and lime',
  { skip },
  async () => {
    const found = [];
    for (const id of [
      'amethyst',
      'brand',
      'corporate',
      'editorial',
      'midnight',
      'playful',
    ]) {
      const rows = await measure(await seedThemeConfig(id), ['mist', 'lime']);
      assert.equal(rows.length, 2 * TONES.length * 4, `${id} was measured`);
      found.push(...failures(id, rows));
    }
    assert.deepEqual(found, []);
  },
);
