/**
 * table-slide `tableStyle: 'ruled'`: the dense table (hairlines, a filled
 * header band, full width). Pinned here: which columns count as numbers and
 * which cells as missing, that no other style carries those classes, the
 * theme's band pair, and in Chrome that 17 rows fit on a dark and a light
 * ground.
 *
 * Run with: node --test tests/table-ruled-style.test.js
 */

import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { initSanitizer } from '../shared/sanitize.js';
await initSanitizer();

import { renderSlideHtml } from '../shared/slide-types/presentation.js';
import {
  isMissingCell,
  numericColumns,
} from '../shared/slide-types/tabular.js';
import { normalizeTheme } from '../shared/theme-normalize.js';
import { buildThemeConfig } from '../server/utils/theme-builder.js';
import { buildSlidePngHtml } from '../server/render/png.js';
import {
  closePuppeteerBrowser,
  getPuppeteerBrowser,
  resolveChromeExecutablePath,
} from '../server/utils/puppeteer-browser.js';
import { seedRow } from './helpers/theme-seed.js';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const isCi = /^(1|true|yes)$/i.test(String(process.env.CI || '').trim());
const skip =
  !isCi && !(await resolveChromeExecutablePath())
    ? 'no Chrome/Chromium found'
    : false;

const LONG_STATUS =
  'On schedule, round four is published, five and six are in preparation';
const GOALS = ['72', '3.000', '30%', '€ 1,2 mln', '5'];
const STANDS = ['15', 'n.v.t.', '±3.000', '>200', '–'];

/** 17 synthetic indicator rows under a five-column header. */
const ROWS = [
  { c1: 'KPI', c2: 'Description', c3: 'Goal phase 1', c4: 'Now', c5: 'Status' },
  ...Array.from({ length: 17 }, (_v, i) => ({
    c1: String(i + 1),
    c2:
      i % 8 === 1
        ? 'Number of actively participating professionals (consortium partners)'
        : `Synthetic indicator ${i + 1}`,
    c3: GOALS[i % GOALS.length],
    c4: STANDS[i % STANDS.length],
    c5: i % 8 === 2 ? LONG_STATUS : 'On schedule',
  })),
];

const slide = (content = {}) => ({
  id: 'ruled',
  type: 'table-slide',
  content: {
    title: 'State of the indicators',
    colCount: '5',
    headerRow: 'on',
    rows: ROWS,
    tableStyle: 'ruled',
    ...content,
  },
});

describe('which cells and columns the ruled table tells apart', () => {
  const isNumeric = (text) => numericColumns([{ c2: text }], 2).has(2);

  it('reads figures with their signs, separators, currency and unit', () => {
    for (const text of [
      '72',
      '3.000',
      '12 000',
      '±3.000',
      '>200',
      '+15%',
      '2.4M',
      '$120K',
      '€ 1,2 mln',
      '10–15',
      '**12**',
      'EUR 12',
      'USD 1.200',
      '-EUR 5',
    ]) {
      assert.equal(isNumeric(text), true, text);
    }
  });

  it('leaves dates, prose and prose with a figure in it alone', () => {
    for (const text of [
      '2026-10-12',
      '2026-10',
      'Dec 2026',
      'mei 2026',
      'JAN 2026',
      'Top 10',
      'Eur 12',
      '5 and 6',
      '24/7 Priority',
      'North',
    ]) {
      assert.equal(isNumeric(text), false, text);
    }
  });

  it('knows a missing value from an empty cell and from a word', () => {
    for (const text of ['n.v.t.', 'n/a', 'N/A', 'n.b.', 'k.A.', '-', '–']) {
      assert.equal(isMissingCell(text), true, text);
    }
    for (const text of ['', undefined, 'No', 'Na', 'NB', '0', '-5']) {
      assert.equal(isMissingCell(text), false, String(text));
    }
  });

  it('one cell of prose makes a text column; the label column never counts', () => {
    assert.deepEqual([...numericColumns(ROWS.slice(1), 5)], [3, 4]);
    const prose = [...ROWS.slice(1), { c1: '18', c3: 'unknown yet', c4: '' }];
    assert.deepEqual([...numericColumns(prose, 5)], [4]);
    assert.equal(numericColumns([{ c2: 'n/a' }, { c2: '' }], 2).size, 0);
  });

  it('keeps a column of months or a ranking as text', () => {
    const months = [{ c2: 'Dec 2026' }, { c2: 'mei 2026' }, { c2: '2026-10' }];
    assert.equal(numericColumns(months, 2).size, 0);
    assert.equal(
      numericColumns([{ c2: 'Top 10' }, { c2: 'Top 5' }], 2).size,
      0,
    );
    const ranges = [{ c2: '2019-20' }, { c2: '10–15' }];
    assert.deepEqual([...numericColumns(ranges, 2)], [2]);
  });
});

describe('the ruled markup', () => {
  it('marks the number column with its header, and the missing values', () => {
    const html = renderSlideHtml(slide());
    assert.match(html, /class="md-table md-table--ruled"/);
    assert.match(html, /<th scope="col" class="table-cell-number"[^>]*>Now</);
    assert.match(
      html,
      /<td class="table-cell-number table-cell-missing"[^>]*>n\.v\.t\.</,
    );
    assert.match(html, /<td data-inline-field="rows\.1\.c5"/);
  });

  it('no other style carries the classes', () => {
    for (const tableStyle of ['plain', 'panel', 'soft', undefined]) {
      assert.doesNotMatch(
        renderSlideHtml(slide({ tableStyle })),
        /table-cell-/,
      );
    }
  });
});

/** The corporate seed with a dark background variant and its own band colour. */
async function bandTheme() {
  const row = await seedRow('corporate');
  return normalizeTheme(
    buildThemeConfig({
      ...row,
      config: {
        ...row.config,
        slideBackgrounds: [
          {
            id: 'night',
            label: 'Night',
            value: '#0a0d0e',
            textColor: '#ffffff',
          },
        ],
        cssVarOverrides: {
          '--t-color-band': '#dbff00',
          '--t-color-band-contrast': '#094330',
        },
      },
    }),
  );
}

it('a theme that sets only the band gets the text that reads on it', () => {
  const vars = (cssVars) => normalizeTheme({ id: 't', cssVars }).cssVars;
  assert.equal(
    vars({ '--t-color-band': '#101010' })['--t-color-band-contrast'],
    '#ffffff',
  );
  assert.equal(vars({})['--t-color-band-contrast'], undefined);
});

describe('17 rows on one slide', { skip }, () => {
  after(() => closePuppeteerBrowser());

  for (const [background, ink] of [
    ['night', 'rgb(255, 255, 255)'],
    ['mist', null],
  ]) {
    it(`fits and is styled on ${background}`, async () => {
      const html = await buildSlidePngHtml(repoRoot, slide({ background }), {
        theme: await bandTheme(),
      });
      const browser = await getPuppeteerBrowser({ featureName: 'ruled table' });
      const page = await browser.newPage();
      try {
        await page.setViewport({ width: 1600, height: 900 });
        await page.setContent(html, { waitUntil: 'domcontentloaded' });
        const seen = await page.evaluate(() => {
          const wrap = document.querySelector('.md-table-wrap');
          const table = wrap.querySelector('table');
          const inner = document.querySelector('.slide-inner');
          const css = (sel) => {
            const s = getComputedStyle(table.querySelector(sel));
            return {
              bg: s.backgroundColor,
              color: s.color,
              align: s.textAlign,
              weight: s.fontWeight,
              right: s.borderRightWidth,
              bottom: s.borderBottomWidth,
              size: s.fontSize,
            };
          };
          return {
            rows: table.rows.length,
            tableWidth: table.offsetWidth,
            innerWidth: inner.clientWidth,
            overflow: [
              wrap.scrollHeight - wrap.clientHeight,
              wrap.scrollWidth - wrap.clientWidth,
            ],
            bottom: table.getBoundingClientRect().bottom,
            corner: css('thead th:first-child'),
            head: css('thead th:nth-child(3)'),
            label: css('tbody th'),
            text: css('tbody td:nth-child(2)'),
            number: css('tbody td:nth-child(3)'),
            missing: css('.table-cell-missing'),
          };
        });

        assert.equal(seen.rows, 18);
        assert.deepEqual(seen.overflow, [0, 0]);
        assert.ok(seen.bottom <= 836, `the table ends at ${seen.bottom}`);
        assert.equal(seen.tableWidth, seen.innerWidth);
        for (const cell of [seen.corner, seen.head]) {
          assert.equal(cell.bg, 'rgb(219, 255, 0)');
          assert.equal(cell.color, 'rgb(9, 67, 48)');
        }
        assert.equal(seen.head.align, 'right');
        assert.equal(seen.number.align, 'right');
        assert.equal(seen.text.align, 'start');
        assert.equal(seen.label.weight, '600');
        assert.equal(seen.text.size, '20px');
        assert.equal(seen.text.bg, 'rgba(0, 0, 0, 0)');
        assert.equal(seen.text.right, '0px');
        assert.equal(seen.text.bottom, '1px');
        if (ink) assert.equal(seen.text.color, ink);
        assert.notEqual(seen.missing.color, seen.text.color);
      } finally {
        await page.close();
      }
    });
  }
});
