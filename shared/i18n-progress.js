/**
 * Translation status of a deck: which language version to read, what is still
 * missing in it, and the blank target a fill-job writes into.
 *
 * Shared, not server-only. It lived under `server/utils/translation-status.js`
 * while the only reader was the API; the editor chrome now asks the same
 * question ("how far along is the `de` version?"), and the answer may not be
 * computed twice with two spellings. Its one dependency, the text-field spec
 * in `slide-types/text-fields.js`, was already shared (B182/D72).
 *
 * The counters are **derived, never stored**. A deck used to carry
 * `i18n.progress` — two NL/EN-shaped numbers written on every save — which is
 * a cache of this module's output that could disagree with the versions beside
 * it. Schema step v10 -> v11 drops it.
 */
import {
  mapItemTexts,
  perLanguageKeys,
  textFieldSpecForType,
  valueAtPath,
} from './slide-types/text-fields.js';
import { normalizeLang, isNonEmptyString } from './i18n-utils.js';

function buildSlideIndex(slides) {
  const arr = Array.isArray(slides) ? slides : [];
  const byId = new Map();
  for (let i = 0; i < arr.length; i += 1) {
    const s = arr[i];
    if (s && typeof s === 'object' && typeof s.id === 'string' && s.id)
      byId.set(s.id, { slide: s, idx: i });
  }
  return { arr, byId };
}

const textOf = (v) => (typeof v === 'string' ? v : '');

/**
 * Every translatable text of a deck, as rows that pair a source version with
 * a target version: the deck title, then per slide each per-language field
 * and each item text, at every nesting level.
 *
 * This is the one walk over "the text of a deck in two languages". The
 * missing-translation scan is a filter on it, and the translation view lists
 * its rows, so the two cannot disagree on which fields exist (B762). A target
 * slide is matched by id, else by index; an item by index, the same per-index
 * match `mapItemTexts` makes for the merge. Structure follows the source: an
 * item only the target carries has no row.
 *
 * `path` is relative to the slide's `content` (`['title']`,
 * `['items', 1, 'title']`); the deck title row has `path: ['title']` and no
 * `slideId`. `source` and `target` are the stored strings, `''` where a
 * version holds none.
 *
 * @param {{title?: string, slides?: any[]}} [source] - the version read from
 * @param {{title?: string, slides?: any[]}} [target] - the version written to
 * @param {Object} [opts]
 * @param {Object} [opts.slideTypes] - slide-type registry (forks, tests and
 *   DB-backed custom types); omitted falls back to the core registry
 * @returns {Array<{kind: 'deck'|'slide', slideId: string|null,
 *   slideIndex: number|null, type: string, key: string,
 *   path: Array<string|number>, source: string, target: string}>}
 */
export function slideTextRows(source, target, { slideTypes } = {}) {
  const rows = [
    {
      kind: 'deck',
      slideId: null,
      slideIndex: null,
      type: '',
      key: 'title',
      path: ['title'],
      source: textOf(source?.title),
      target: textOf(target?.title),
    },
  ];

  const srcIdx = buildSlideIndex(source?.slides);
  const tgtIdx = buildSlideIndex(target?.slides);

  for (let i = 0; i < srcIdx.arr.length; i += 1) {
    const s = srcIdx.arr[i];
    if (!s || typeof s !== 'object') continue;
    const type = typeof s.type === 'string' ? s.type : '';
    const spec = textFieldSpecForType(type, slideTypes);

    const srcContent =
      s.content && typeof s.content === 'object' ? s.content : {};

    // Prefer match by id, else fallback to same index.
    const match =
      (typeof s.id === 'string' && s.id && tgtIdx.byId.get(s.id)) || null;
    const t = match?.slide || tgtIdx.arr[i] || null;
    const tgtContent =
      t?.content && typeof t.content === 'object' ? t.content : {};
    const slideId = typeof s.id === 'string' ? s.id : '';
    const row = (path, sv, tv) => ({
      kind: 'slide',
      slideId,
      slideIndex: i,
      type,
      key: path[path.length - 1],
      path,
      source: textOf(sv),
      target: textOf(tv),
    });

    // An undeclared string counts too: it is prose the type never declared
    // (a renamed key, a retired type), and prose is translated like any
    // other (D79).
    for (const k of perLanguageKeys(spec, srcContent, tgtContent)) {
      rows.push(row([k], srcContent[k], tgtContent[k]));
    }

    // Item texts, at every nesting level. `mapItemTexts` is the same walk the
    // merge uses; here it records paths and returns `undefined`, so the array
    // it rebuilds is thrown away.
    for (const [arrKey, itemSpec] of spec.items) {
      if (!Array.isArray(srcContent[arrKey])) continue;
      mapItemTexts(srcContent[arrKey], itemSpec, {
        path: [arrKey],
        resolve: (path, srcValue) => {
          rows.push(row(path, srcValue, valueAtPath(tgtContent, path)));
          return undefined;
        },
      });
    }
  }

  return rows;
}

/**
 * Scan one language version against another and list the text that is present
 * in the source but empty in the target.
 *
 * A filter on {@link slideTextRows}: the rows whose source is filled and whose
 * target is empty. A deck whose only untranslated prose sits in
 * `rows[].blocks[]` is therefore not reported complete, and the translation
 * view shows exactly the fields this counts.
 *
 * @param {Object} [args]
 * @param {{title?: string, slides?: any[]}} [args.source] - the version read from
 * @param {{title?: string, slides?: any[]}} [args.target] - the version written to
 * @param {Object} [args.slideTypes] - slide-type registry, as for {@link slideTextRows}
 * @returns {{missingCount: number, missing: Array<Object>}}
 */
export function computeMissingTranslation({ source, target, slideTypes } = {}) {
  const missing = [];
  for (const r of slideTextRows(source, target, { slideTypes })) {
    if (!isNonEmptyString(r.source) || isNonEmptyString(r.target)) continue;
    if (r.kind === 'deck') {
      missing.push({ kind: 'deck', key: r.key });
      continue;
    }
    const { kind, slideId, slideIndex, type, key, path } = r;
    missing.push({ kind, slideId, slideIndex, type, key, path });
  }
  return {
    missingCount: missing.length,
    missing,
  };
}

/**
 * The `{title, slides}` of one language version of a deck.
 *
 * Falls back to the deck's top-level fields when the version is absent or the
 * language is off-axis — those are kept aligned with the dominant version on
 * every write (`normalizeI18n`), so the fallback is the dominant version.
 *
 * @param {Object} [pres] - a presentation
 * @param {*} lang - the language version to read
 * @returns {{title: string, slides: any[]}}
 */
export function pickVersion(pres, lang) {
  const l = normalizeLang(lang);
  if (
    l &&
    pres?.i18n?.versions &&
    typeof pres.i18n.versions === 'object' &&
    pres.i18n.versions?.[l]
  ) {
    const v = pres.i18n.versions[l];
    return {
      ...(v.translationSources
        ? { translationSources: v.translationSources }
        : {}),
      title: typeof v?.title === 'string' ? v.title : '',
      slides: Array.isArray(v?.slides) ? v.slides : [],
    };
  }
  // Back-compat fallback to top-level
  return {
    title: typeof pres?.title === 'string' ? pres.title : '',
    slides: Array.isArray(pres?.slides) ? pres.slides : [],
  };
}

/**
 * A copy of a version with every translatable string emptied — the target a
 * fill-job starts from when the language does not exist yet.
 *
 * Item texts are blanked at every level too: leaving them as the source's prose
 * makes a fresh version look "already translated" to the missing-scan.
 *
 * @param {{title?: string, slides?: any[]}} source
 * @param {Object} [opts]
 * @param {Object} [opts.slideTypes] - slide-type registry, as for
 *   {@link slideTextRows}: the blank must empty the fields the scan reads
 * @returns {{title: string, slides: any[]}}
 */
export function buildBlankTargetFromSource(source, { slideTypes } = {}) {
  const slides = Array.isArray(source?.slides) ? source.slides : [];
  const outSlides = slides.map((s, idx) => {
    const type = typeof s?.type === 'string' ? s.type : '';
    const spec = textFieldSpecForType(type, slideTypes);
    const srcContent =
      s?.content && typeof s.content === 'object' ? s.content : {};
    const nextContent = { ...srcContent };
    // Undeclared strings are prose too, so they are blanked like any other:
    // carrying the source's wording over makes the fresh version look
    // translated to the missing-scan (D79).
    for (const k of perLanguageKeys(spec, srcContent)) nextContent[k] = '';
    // Item texts are blanked too, at every level. Leaving them as the source's
    // prose makes a fresh version look "already translated" to fillMissing.
    for (const [arrKey, itemSpec] of spec.items) {
      if (!Array.isArray(srcContent[arrKey])) continue;
      nextContent[arrKey] = mapItemTexts(srcContent[arrKey], itemSpec, {
        path: [arrKey],
        resolve: (_path, srcValue) =>
          typeof srcValue === 'string' ? '' : undefined,
      });
    }
    return {
      id: typeof s?.id === 'string' && s.id ? s.id : `missing-${idx}`,
      type,
      content: nextContent,
      notes: typeof s?.notes === 'string' ? s.notes : '',
    };
  });
  return { title: '', slides: outSlides };
}

/**
 * The deck languages this deck actually has a version for, in the order the
 * versions were written.
 *
 * The one answer to "which languages does this deck offer" — the follow API's
 * `availableLangs`, the editor's language menu and the progress scan all read
 * it here. It used to be asked as `versions.nl` plus `versions['en-GB']`, which
 * is why a German version was invisible to every surface but the viewer.
 *
 * A key counts only in its canonical spelling, exactly as {@link pickVersion}
 * reads it. This used to normalize the key, so a stored `versions.en` was
 * reported as `en-GB` while `pickVersion('en-GB')` found nothing there: one
 * deck, two answers (B481). The write seam now refuses such a key
 * (`normalizeI18n`), so the canonical spelling is the only one there is.
 *
 * @param {Object} [pres] - a presentation
 * @returns {string[]}
 */
export function existingVersionLangs(pres) {
  const versions =
    pres?.i18n?.versions && typeof pres.i18n.versions === 'object'
      ? pres.i18n.versions
      : {};
  const out = [];
  for (const key of Object.keys(versions)) {
    if (!versions[key] || typeof versions[key] !== 'object') continue;
    if (normalizeLang(key) === key) out.push(key);
  }
  return out;
}

/**
 * How far along every translation of a deck is, measured from the dominant
 * version outwards.
 *
 * `missing[lang]` is the number of translatable strings the dominant version
 * fills and `lang` does not, for **every existing version except the dominant
 * one** — that is the whole question, and it is answered where it is read
 * rather than cached on the deck (D72). The dominant version is the source, so
 * it never appears in the map.
 *
 * @param {Object} [pres] - a presentation
 * @param {Object} [opts]
 * @param {Object} [opts.slideTypes] - the deck organization’s slide-type registry
 * @returns {{dominant: string|null, missing: Record<string, number>}}
 */
export function translationProgress(pres, { slideTypes } = {}) {
  const dominant =
    normalizeLang(pres?.i18n?.dominant) || normalizeLang(pres?.lang) || null;
  const missing = {};
  if (!dominant) return { dominant: null, missing };
  const source = pickVersion(pres, dominant);
  for (const lang of existingVersionLangs(pres)) {
    if (lang === dominant) continue;
    missing[lang] = computeMissingTranslation({
      source,
      target: pickVersion(pres, lang),
      slideTypes,
    }).missingCount;
  }
  return { dominant, missing };
}
