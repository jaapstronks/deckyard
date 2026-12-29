/**
 * A bullet stays visible on a ground in the accent colour.
 *
 * The defect this guards: a theme ships a slide background in its own accent
 * colour, and every bullet that carried the raw accent vanished on it. Only
 * the list slide read `--slide-marker-color`; the markdown lists of four other
 * types did not. And the token itself, at 35% accent, measured 2.67:1 on such
 * a ground: under the 3:1 a graphic has to clear (WCAG 1.4.11).
 *
 * Two things are checkable here. The DERIVATION: at `MARKER_ACCENT_SHARE` the
 * dot clears 3:1 on every ground that is the accent itself and whose text
 * clears 4.5:1. And the WIRING: both rules that set the token use that share,
 * and no bullet on the slide's own ground still reads the raw accent.
 *
 * Run with: node --test tests/marker-color-contrast.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

import {
  contrastRatioFromLuminance,
  getRelativeLuminance,
  hexToRgb,
} from '../shared/color-utils.js';
import { WCAG_THRESHOLDS } from '../shared/contrast.js';
import {
  MARKER_ACCENT_SHARE,
  slideBackgroundsCssText,
} from '../shared/theme-slide-backgrounds.js';
import { walkFiles } from './helpers/walk-files.js';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const SLIDES_CSS = join(repoRoot, 'client', 'styles', 'slides');
const BASE_CSS = readFileSync(
  join(SLIDES_CSS, '01-layout-and-title', '00-base.css'),
  'utf8',
);

const GRAPHIC_MIN = WCAG_THRESHOLDS.large.aa;
const TEXT_MIN = WCAG_THRESHOLDS.body.aa;

/** `color-mix(in srgb, a share%, b)`: a straight blend of the encoded channels. */
function mixSrgb(a, b, share) {
  const p = share / 100;
  return {
    r: a.r * p + b.r * (1 - p),
    g: a.g * p + b.g * (1 - p),
    b: a.b * p + b.b * (1 - p),
  };
}

function ratio(c1, c2) {
  return contrastRatioFromLuminance(
    getRelativeLuminance(c1),
    getRelativeLuminance(c2),
  );
}

function markerRatioOnAccentGround(ground, text, share = MARKER_ACCENT_SHARE) {
  return ratio(mixSrgb(ground, text, share), ground);
}

test('the reported ground: 35% failed, the shipped share passes', () => {
  const ground = hexToRgb('#c700bf');
  const white = hexToRgb('#ffffff');
  assert.ok(ratio(white, ground) >= TEXT_MIN, 'the text itself reads');
  assert.ok(
    markerRatioOnAccentGround(ground, white, 35) < GRAPHIC_MIN,
    'the old share is the defect this test exists for',
  );
  assert.ok(markerRatioOnAccentGround(ground, white) >= GRAPHIC_MIN);
});

test('on any ground in the accent colour the dot clears 3:1', () => {
  // Every ground on an 18-step grid per channel, against both text poles; a
  // pair counts when the text itself clears body contrast there, because that
  // is what a variant's `textColor` promises.
  const poles = [hexToRgb('#ffffff'), hexToRgb('#0b0b0b')];
  let checked = 0;
  let worst = { value: Infinity };
  for (let r = 0; r <= 255; r += 15) {
    for (let g = 0; g <= 255; g += 15) {
      for (let b = 0; b <= 255; b += 15) {
        const ground = { r, g, b };
        for (const text of poles) {
          if (ratio(text, ground) < TEXT_MIN) continue;
          checked += 1;
          const value = markerRatioOnAccentGround(ground, text);
          if (value < worst.value) worst = { value, ground, text };
        }
      }
    }
  }
  assert.ok(checked > 4000, `expected a real sweep, checked ${checked}`);
  assert.ok(
    worst.value >= GRAPHIC_MIN,
    `worst pair ${JSON.stringify(worst)} is under ${GRAPHIC_MIN}:1`,
  );
});

test('both rules that set the token use the one share', () => {
  const generated = slideBackgroundsCssText([
    { id: 'accent', label: 'Accent', value: '#c700bf', textColor: '#ffffff' },
  ]);
  const want = `var(--slide-accent) ${MARKER_ACCENT_SHARE}%`;
  assert.ok(generated.includes(want), 'the generated variant rule');

  const block = BASE_CSS.match(
    /\.slide\.has-slide-bg-light-text,\s*\.slide\.has-slide-bg-dark-text\s*\{[^}]*\}/,
  );
  assert.ok(block, 'expected the background-image marker rule in 00-base.css');
  assert.ok(
    block[0].replace(/\s+/g, ' ').includes(want),
    `00-base.css mixes a different share than MARKER_ACCENT_SHARE (${MARKER_ACCENT_SHARE})`,
  );
});

test('no bullet on the slide ground reads the raw accent', () => {
  // A `::marker` on a surface the type paints itself is not on the slide's
  // ground, so the slide's marker token is the wrong colour for it.
  const OWN_SURFACE = new Map([
    [
      '01-layout-and-title/88-matrix-slide.css',
      'the list sits in a matrix cell, a surface with its own tone colours',
    ],
  ]);

  const offenders = [];
  const reading = [];
  for (const file of walkFiles(SLIDES_CSS, { extensions: ['.css'] })) {
    const rel = relative(SLIDES_CSS, file).split('\\').join('/');
    const css = readFileSync(file, 'utf8');
    for (const m of css.matchAll(/([^{}]*::marker[^{}]*)\{([^}]*)\}/g)) {
      const selector = m[1].trim().split('\n').pop().trim();
      const body = m[2];
      if (/color:\s*var\(--slide-marker-color\b/.test(body)) reading.push(rel);
      if (!/color:\s*var\(--slide-accent\)/.test(body)) continue;
      if (OWN_SURFACE.has(rel)) continue;
      offenders.push(`${rel}: ${selector}`);
    }
  }
  assert.deepEqual(offenders, []);

  for (const rel of [
    '01-layout-and-title/30-content.css',
    '01-layout-and-title/55-image-set-slide.css',
    '01-layout-and-title/82-comparison-slide.css',
    '02-content-and-media/10-image-text.css',
  ]) {
    assert.ok(reading.includes(rel), `${rel} should read --slide-marker-color`);
  }
});
