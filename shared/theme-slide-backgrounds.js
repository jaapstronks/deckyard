// Theme-defined slide background variants.
//
// A theme may ship named slide backgrounds beyond the built-in lime/mist pair:
//
//   // theme.json
//   "slideBackgrounds": [
//     { "id": "calm", "label": "Calm",
//       "value": "radial-gradient(...), #140a26",
//       "textColor": "#ffffff",
//       "textColorMuted": "rgba(255, 255, 255, 0.72)",
//       "linkColor": "#8fd0ff" }
//   ]
//
// Normalization (client `client/lib/theme/theme.js` + server
// `server/utils/themes.js`) turns each entry into
// `--t-slide-bg-<id>[-text[-muted]][-link]` cssVars, and the generated CSS
// rules below map the `slide-bg-<id>` class (emitted by `bgClass()` in
// shared/slide-types/helpers.js) onto those vars. The rules redirect
// `--slide-on-surface` / `--slide-on-surface-muted` / `--slide-link` the same
// way the background-image contrast classes do (see
// client/styles/slides/01-layout-and-title/00-base.css), so per-variant
// contrast reaches every component without per-slide-type CSS.
//
// `textColor` is not only a colour: it declares how light or dark the ground
// is. `slideBackgroundContrastClass()` below publishes that declaration as the
// same `has-slide-bg-light-text` / `-dark-text` class the background-image path
// emits, so CSS can select on the luminance instead of inferring it from a
// background NAME. `renderSlideHtml` puts it on the slide root.
//
// The editor's background picker (client/views/editor/fields/background.js)
// appends these entries to the base lime/mist options; swatches resolve via
// the existing `--t-slide-bg-<id>` convention.

import { hexToRgb, pickTextColorForBg } from './color-utils.js';

/** Valid variant ids: css-class-safe slugs. */
export const SLIDE_BG_ID_RE = /^[a-z0-9][a-z0-9-]{0,31}$/;

/**
 * Ids a theme may NOT claim as variants: the built-in background values and
 * the classes that per-slide-type CSS already styles (countdown's extended
 * set). Relabeling lime/mist stays a `theme.backgroundLabels` job.
 */
export const RESERVED_SLIDE_BG_IDS = new Set([
  'lime',
  'mist',
  'dark',
  'accent',
  'brand-1',
  'brand-2',
  'custom',
  'transparent',
]);

function cleanCssValue(raw) {
  const v = String(raw || '').trim();
  // cssVars are trusted theme content, but these values also land in a
  // generated <style> block — reject anything that could close a declaration
  // or block and smuggle in extra rules.
  if (!v || /[{};]/.test(v) || /<\//.test(v)) return '';
  return v;
}

/**
 * Normalize a theme's raw `slideBackgrounds` array. Drops entries with
 * missing/unsafe ids or values, reserved ids, and duplicates. `textColorMuted`
 * and `linkColor` only apply when `textColor` is set — both hang off the
 * contrast-redirect block that only exists once the variant flips its text
 * colour (a muted/link override without a base text colour has no rule to
 * attach to, same reasoning as `textColorMuted`).
 *
 * @param {unknown} raw - `theme.slideBackgrounds` as authored
 * @returns {Array<{id: string, label: string, value: string, textColor?: string, textColorMuted?: string, linkColor?: string}>}
 */
export function normalizeSlideBackgrounds(raw) {
  const list = Array.isArray(raw) ? raw : [];
  const out = [];
  const seen = new Set();
  for (const e of list) {
    if (!e || typeof e !== 'object') continue;
    const id = String(e.id || '')
      .trim()
      .toLowerCase();
    if (!SLIDE_BG_ID_RE.test(id)) continue;
    if (RESERVED_SLIDE_BG_IDS.has(id)) continue;
    if (seen.has(id)) continue;
    const value = cleanCssValue(e.value);
    if (!value) continue;
    seen.add(id);
    const entry = {
      id,
      label: String(e.label || '').trim() || id,
      value,
    };
    const textColor = cleanCssValue(e.textColor);
    if (textColor) {
      entry.textColor = textColor;
      const muted = cleanCssValue(e.textColorMuted);
      if (muted) entry.textColorMuted = muted;
      const link = cleanCssValue(e.linkColor);
      if (link) entry.linkColor = link;
    }
    out.push(entry);
  }
  return out;
}

/**
 * cssVars contributed by normalized variants. Merged into `theme.cssVars`, so
 * they flow through the existing plumbing for free: inline per-slide
 * application (`applyThemeVarsToElement`) and export CSS (`themeVarsCssText`).
 *
 * @param {ReturnType<typeof normalizeSlideBackgrounds>} entries
 * @returns {Record<string, string>}
 */
export function slideBackgroundCssVars(entries) {
  const vars = {};
  for (const e of Array.isArray(entries) ? entries : []) {
    vars[`--t-slide-bg-${e.id}`] = e.value;
    if (e.textColor) vars[`--t-slide-bg-${e.id}-text`] = e.textColor;
    if (e.textColorMuted)
      vars[`--t-slide-bg-${e.id}-text-muted`] = e.textColorMuted;
    if (e.linkColor) vars[`--t-slide-bg-${e.id}-link`] = e.linkColor;
  }
  return vars;
}

/**
 * The backgrounds one slide type actually offers under one theme: the options
 * its `background` field declares, extended with every variant the theme ships.
 *
 * The merge order and the dedupe-by-value rule are the picker's
 * (`client/views/editor/fields/background.js`), and they live here because a
 * second surface now asks the same question — the `theme:preview` contact sheet
 * walks exactly this set per type. A type's own options are not always
 * lime/mist: `countdown-slide` declares seven, and a fork's custom type declares
 * its own. Any harness that hardcodes the pair renders a matrix the editor
 * would never offer.
 *
 * Labels pass through untouched: the picker feeds translated ones in, the
 * contact sheet only reads `value`.
 *
 * @param {Array<{value: string, label?: string}>} fieldOptions - the
 *   `background` field's declared options, already label-resolved by the caller
 * @param {ReturnType<typeof normalizeSlideBackgrounds>} entries - the theme's
 *   normalized variants
 * @returns {Array<{value: string, label: string}>} deduped, declaration order
 */
export function mergeBackgroundOptions(fieldOptions, entries) {
  const variants = (Array.isArray(entries) ? entries : []).map((e) => ({
    value: String(e?.id ?? ''),
    label: String(e?.label || e?.id || ''),
  }));
  const seen = new Set();
  const out = [];
  for (const o of [
    ...(Array.isArray(fieldOptions) ? fieldOptions : []),
    ...variants,
  ]) {
    const value = String(o?.value ?? '');
    if (!value || seen.has(value)) continue;
    seen.add(value);
    out.push({ value, label: String(o?.label ?? '') });
  }
  return out;
}

/**
 * How much of the brand accent a bullet dot keeps on a ground that flipped its
 * text colour, as a percentage; the rest is that ground's text colour. One
 * number for the generated variant rules below and for the background-image
 * classes in 00-base.css, which a test holds equal.
 *
 * 20 and not more, because the ground can be the accent itself (a theme's
 * accent-coloured variant): the dot then has to clear the 3:1 of WCAG 1.4.11
 * on the colour it is tinted with. `tests/marker-color-contrast.test.js` sweeps
 * that case.
 */
export const MARKER_ACCENT_SHARE = 20;

/**
 * Generated CSS rules for normalized variants. Injected client-side per theme
 * (`injectThemeSlideBgStyles` in client/lib/theme/theme.js) and appended to the
 * export theme CSS (`themeVarsCssText` in server/utils/themes.js).
 *
 * `background` is set at two-class specificity so variants also override the
 * slide types whose roots hardcode `background: var(--slide-bg-mist)` — that's
 * what makes variants work "without per-type code changes". Every var has a
 * fallback so a stale `background` value (variant id from another theme)
 * degrades to the theme's default background + text instead of invalid CSS.
 *
 * @param {ReturnType<typeof normalizeSlideBackgrounds>} entries
 * @returns {string} CSS text ('' when there are no variants)
 */
export function slideBackgroundsCssText(entries) {
  const rules = [];
  for (const e of Array.isArray(entries) ? entries : []) {
    const lines = [
      `  --slide-bg: var(--t-slide-bg-${e.id}, var(--slide-surface));`,
      '  background: var(--slide-bg, var(--slide-surface));',
    ];
    if (e.textColor) {
      // Same token-redirect pattern as .has-slide-bg-light-text/-dark-text.
      lines.push(
        `  --slide-bg-text: var(--t-slide-bg-${e.id}-text, var(--t-color-text, #0b0b0b));`,
        `  --slide-bg-text-muted: var(--t-slide-bg-${e.id}-text-muted, color-mix(in srgb, var(--slide-bg-text) 70%, transparent));`,
        '  --slide-on-surface: var(--slide-bg-text);',
        '  --slide-on-surface-muted: var(--slide-bg-text-muted);',
        // A variant that flips the text colour has moved the ground out from
        // under the brand accent too, and a bullet dot has no --slide-on-surface to
        // follow. Same treatment the background-image classes get in
        // 00-base.css; see the marker note there.
        `  --slide-marker-color: color-mix(in srgb, var(--slide-accent) ${MARKER_ACCENT_SHARE}%, var(--slide-bg-text));`,
        // The brand accent is tuned for the default background, so a link that
        // keeps the raw accent can go near-invisible once the variant flips the
        // ground — the #222 defect, one layer up. Mirror that fix: mix the
        // accent toward the variant's own text colour, which lightens on a dark
        // variant and darkens on a light one, so it adapts without needing to
        // know which it is. `--t-slide-bg-<id>-link` (from `linkColor`) is the
        // theme author's explicit override on top.
        `  --slide-link: var(--t-slide-bg-${e.id}-link, color-mix(in srgb, var(--slide-accent) 42%, var(--slide-bg-text)));`,
        // The inverted plane (primary action chip, .text-block.is-black)
        // fills with --slide-on-surface, which this rule just redirected to
        // the variant's text colour — so its on-colour is the opposite pole,
        // picked by the text colour's own luminance. The root pairing
        // (page-surface text) would be same-on-same here. Unparseable
        // textColor (non-hex) lands on the dark pole, matching
        // pickTextColorForBg's fallback.
        `  --slide-on-inverted: ${
          pickTextColorForBg(e.textColor) === '#ffffff'
            ? 'var(--slide-on-dark)'
            : 'var(--slide-on-light)'
        };`,
        '  color: var(--slide-bg-text);',
      );
    }
    rules.push(`.slide.slide-bg-${e.id} {\n${lines.join('\n')}\n}`);
  }
  return rules.join('\n');
}

/**
 * The luminance a variant declares about its own ground, as the slide-level
 * contrast class the rest of the CSS already keys on.
 *
 * Setting `textColor` is not only a colour choice: it is a statement that this
 * ground needs light (or dark) text, which is the same as saying how light or
 * dark the ground is. Until now that statement only reached the four token
 * redirects in {@link slideBackgroundsCssText}; per-slide-type CSS had to infer
 * it from the background NAME instead (`.slide-bg-calm` meant "dark ground",
 * `.slide-bg-lime` meant "light ground"), a contract written down nowhere that
 * no new variant could join. Publishing the class puts the statement in the
 * markup, where a selector can reach it.
 *
 * The light/dark reading matches the `--slide-on-inverted` decision above: a
 * text colour that a WHITE pole reads better against is itself dark, so the
 * ground under it is light. An unparseable colour (a `var()`, an `rgba()`
 * string) declares nothing — better no class than a guessed one.
 *
 * @param {ReturnType<typeof normalizeSlideBackgrounds>} entries
 * @param {string} id - the slide's `background` value
 * @returns {'has-slide-bg-light-text'|'has-slide-bg-dark-text'|''}
 */
export function slideBackgroundContrastClass(entries, id) {
  const v = String(id || '')
    .trim()
    .toLowerCase();
  if (!SLIDE_BG_ID_RE.test(v)) return '';
  const entry = (Array.isArray(entries) ? entries : []).find(
    (e) => e && e.id === v,
  );
  if (!entry?.textColor || !hexToRgb(entry.textColor)) return '';
  return pickTextColorForBg(entry.textColor) === '#ffffff'
    ? 'has-slide-bg-dark-text'
    : 'has-slide-bg-light-text';
}
