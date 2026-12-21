// Shared helpers used by slide type registry + renderers.

import { clamp } from '../number-utils.js';
import { SLIDE_BG_ID_RE } from '../theme-slide-backgrounds.js';
import { sharedOption } from '../ui-i18n-keys.js';
import { hostMatches, hostMatchesAny, parseUrl } from '../url-host.js';

export function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Normalize a string value: trim whitespace and return empty string if falsy.
 * Use this for content fields that may be empty or contain only whitespace.
 */
export function nonEmpty(s) {
  const t = String(s || '').trim();
  return t || '';
}

/**
 * A media field's value as the slide uses it: the one reading of an `image`
 * field, a slide background, an embed page and a video source (DY-811).
 *
 * A string, trimmed the way JavaScript trims (Unicode white space included, so
 * more than the browser's URL parser strips); anything else is no media at
 * all. Every renderer of such a field reads it through here, and so does the
 * rule that keeps a model's answer from naming a host of its own
 * (`server/utils/ai/model-media.js`): what the rule judges is exactly what
 * the browser is handed, so the two cannot drift apart.
 *
 * @param {unknown} raw
 * @returns {string}
 */
export function mediaValue(raw) {
  return typeof raw === 'string' ? raw.trim() : '';
}

/** The host a media value is resolved against: this installation. */
export const MEDIA_OWN_HOST = 'installation.invalid';

/** Two bases, because `https:host` is a path under https and a host under http. */
const MEDIA_BASES = [`https://${MEDIA_OWN_HOST}/`, `http://${MEDIA_OWN_HOST}/`];

/**
 * A media value resolved the way a page on this installation resolves it,
 * once under https and once under http, or `null` when the URL parser refuses
 * it on either base (DY-811).
 *
 * `null` is not "loads nothing". An attribute (`src`, an iframe, a video)
 * loads nothing from such a value, but a CSS `url()` loads it anyway from the
 * host it names, query included (Chrome: `https://host\uff1a/p`, and
 * `https:://host/p` on an http page). So every reader that decides whether a
 * value may be used treats a refused value as unusable: the AI media rule
 * (`server/utils/ai/model-media.js`) as another host, the background layer as
 * no background. A conforming browser fetches nothing from it where it is a
 * URL, so nothing legitimate is lost.
 *
 * @param {string} value - as {@link mediaValue} reads it
 * @returns {URL[]|null}
 */
export function resolveMediaUrl(value) {
  const urls = [];
  for (const base of MEDIA_BASES) {
    try {
      urls.push(new URL(value, base));
    } catch {
      return null;
    }
  }
  return urls;
}

/**
 * Standard background field definition for slide types.
 * Use this constant instead of duplicating the field definition.
 *
 * One object literal, spread into 26 slide types — so without explicit keys it
 * mints 26 copies of "Background" and 26 of each option, and eleven translators
 * translate the same three words 78 times. The `editor.slideField.*` keys make
 * it one key per text: the field is type-independent, which is what that
 * namespace means since D60 (see registry.js).
 */
export const BACKGROUND_FIELD = {
  key: 'background',
  label: 'Background',
  labelKey: 'editor.slideField.background.label',
  type: 'enum',
  required: false,
  options: [
    sharedOption('editor.slideField.background.option.lime', 'lime', 'Lime'),
    sharedOption('editor.slideField.background.option.mist', 'mist', 'Mist'),
  ],
};

/**
 * Named table style variants for the structured Table slide type.
 * Each variant maps to a `md-table--<value>` class whose colours resolve from
 * the theme palette (see `client/styles/slides/.../35-table-slide.css`), so a
 * table looks designed on any theme with zero per-theme work — the planes
 * follow the accent pair and the shared surface roles; there are no
 * table-specific theme tokens.
 *  - `plain`: transparent surface, gridlines only (the historical look).
 *  - `panel`: filled panel with an emphasized header row + first (label) column.
 *  - `soft` : near-white panel with a coloured header and a faint label column.
 *  - `ruled`: full-width and compact, a filled header band over hairline rows;
 *    number columns align right and missing values are muted (tabular.js).
 */
export const TABLE_STYLE_FIELD = {
  key: 'tableStyle',
  label: 'Table style',
  labelKey: 'editor.slideField.tableStyle.label',
  type: 'enum',
  required: false,
  options: [
    sharedOption('editor.slideField.tableStyle.option.plain', 'plain', 'Plain'),
    sharedOption('editor.slideField.tableStyle.option.panel', 'panel', 'Panel'),
    sharedOption('editor.slideField.tableStyle.option.soft', 'soft', 'Soft'),
    sharedOption('editor.slideField.tableStyle.option.ruled', 'ruled', 'Ruled'),
  ],
};

/**
 * Map a table style value to its CSS class. Unknown/empty values fall back to
 * `plain` (the transparent historical look), so old decks render unchanged.
 * @param {string} style - Table style value (plain, panel, soft, ruled)
 * @returns {string} CSS class name (e.g. 'md-table--panel')
 */
export function tableStyleClass(style) {
  const v = String(style || 'plain');
  if (v === 'panel') return 'md-table--panel';
  if (v === 'soft') return 'md-table--soft';
  if (v === 'ruled') return 'md-table--ruled';
  return 'md-table--plain';
}

/**
 * Extended background field with additional theme colors.
 * Use for slide types that support more background options.
 *
 * Shares `lime`/`mist` with BACKGROUND_FIELD by pointing at the same keys —
 * same text, same key, whichever of the two constants a type spreads.
 */
export const BACKGROUND_FIELD_EXTENDED = {
  key: 'background',
  label: 'Background',
  labelKey: 'editor.slideField.background.label',
  type: 'enum',
  required: false,
  options: [
    sharedOption('editor.slideField.background.option.lime', 'lime', 'Lime'),
    sharedOption('editor.slideField.background.option.mist', 'mist', 'Mist'),
    sharedOption('editor.slideField.background.option.dark', 'dark', 'Dark'),
    sharedOption(
      'editor.slideField.background.option.accent',
      'accent',
      'Accent',
    ),
    sharedOption(
      'editor.slideField.background.option.brand-1',
      'brand-1',
      'Brand 1',
    ),
    sharedOption(
      'editor.slideField.background.option.brand-2',
      'brand-2',
      'Brand 2',
    ),
    sharedOption(
      'editor.slideField.background.option.custom',
      'custom',
      'Custom color',
    ),
  ],
};

/**
 * Standard image-role field: does this picture carry meaning, or is it decor?
 *
 * Type-independent (D60), and the two types that ask it — image-slide and
 * image-text-slide — offer the identical choice, so it is one declaration
 * rather than two verbatim copies. One of the few options whose `title` really
 * does say something the label does not — a full sentence of explanation — so
 * it declares that key per option rather than going through sharedOption().
 * The `ariaLabel` slot stays undeclared: the visible label *is* the accessible
 * name (option-copy.js falls back to it), and an aria-label that repeats it
 * costs every translator a second string, while one that differs breaks
 * "speak what you see" for voice control (WCAG 2.5.3).
 */
export const IMAGE_ROLE_FIELD = {
  key: 'imageRole',
  label: 'Image role',
  labelKey: 'editor.slideField.imageRole.label',
  type: 'enum',
  required: false,
  options: [
    {
      value: 'content',
      label: 'Meaningful',
      labelKey: 'editor.slideField.imageRole.option.content.label',
      title: 'This image conveys information and should have alt text.',
      titleKey: 'editor.slideField.imageRole.option.content.title',
    },
    {
      value: 'decorative',
      label: 'Decorative',
      labelKey: 'editor.slideField.imageRole.option.decorative.label',
      title: 'This image is decorative; it will be hidden from screen readers.',
      titleKey: 'editor.slideField.imageRole.option.decorative.title',
    },
  ],
};

/**
 * The three fields that describe the image AREA rather than any one image:
 * which side it sits on, how wide it is, and what shows behind a `contain`
 * image. image-text-slide and image-set-slide ask exactly the same three
 * questions with exactly the same words, so they are one declaration and one
 * key each (D60 + the shared-copy gate) rather than two verbatim copies.
 *
 * They belong to the image area, not to a type, which is why they are
 * `editor.slideField.*` and not `slideType.<type>.field.*`: a third type that
 * grows an image area asks the same question and gets the same translation.
 */
export const IMAGE_SIDE_FIELD = {
  key: 'imageSide',
  label: 'Image position',
  labelKey: 'editor.slideField.imageSide.label',
  type: 'enum',
  required: false,
  options: [
    {
      ...sharedOption(
        'editor.slideField.imageSide.option.left',
        'left',
        'Left',
      ),
      icon: 'side-left',
    },
    {
      ...sharedOption(
        'editor.slideField.imageSide.option.right',
        'right',
        'Right',
      ),
      icon: 'side-right',
    },
  ],
  formLayout: 'pair',
};

/**
 * How much of the width the image area takes. narrow/half/wide double as the
 * layout catalogue's 37%, 50% and 63% splits (37/63 mirrors 63/37, so no
 * fourth value is needed). The stored values are the vocabulary; what the
 * author sees is one set of labels everywhere, small to large, each with the
 * same split glyph the layout switcher draws (D337): the inspector's
 * `split-<pct>` icon is the 28×18 rendition of the switcher's
 * `{ split: <pct> }` schematic. The percentage stays beside the glyph
 * (`labelBeside`), since the number is the name.
 */
export const IMAGE_WIDTH_FIELD = {
  key: 'imageWidth',
  label: 'Image width',
  labelKey: 'editor.slideField.imageWidth.label',
  type: 'enum',
  required: false,
  formLayout: 'pair',
  options: [
    {
      ...sharedOption(
        'editor.slideField.imageWidth.option.narrow',
        'narrow',
        '37%',
      ),
      icon: 'split-37',
      labelBeside: true,
    },
    {
      ...sharedOption(
        'editor.slideField.imageWidth.option.half',
        'half',
        '50%',
      ),
      icon: 'split-50',
      labelBeside: true,
    },
    {
      ...sharedOption(
        'editor.slideField.imageWidth.option.wide',
        'wide',
        '63%',
      ),
      icon: 'split-63',
      labelBeside: true,
    },
  ],
};

/** What shows behind an image that does not fill its frame. */
export const IMAGE_BACKGROUND_FIELD = {
  key: 'imageBackground',
  label: 'Image background',
  labelKey: 'editor.slideField.imageBackground.label',
  type: 'enum',
  required: false,
  options: [
    sharedOption(
      'editor.slideField.imageBackground.option.white',
      'white',
      'White',
    ),
    sharedOption(
      'editor.slideField.imageBackground.option.match',
      'match',
      'Match slide',
    ),
  ],
};

/**
 * What an interactive slide does once its round closes — shared by the two
 * audience-input types (poll, likert), which offer the identical choice.
 *
 * Pairs with ON_CLOSE_TARGET_FIELD: spread both, in that order.
 */
export const ON_CLOSE_FIELD = {
  key: 'onClose',
  label: 'When closed',
  labelKey: 'editor.slideField.onClose.label',
  type: 'enum',
  required: false,
  options: [
    sharedOption(
      'editor.slideField.onClose.option.stay',
      'stay',
      'Stay on slide',
    ),
    sharedOption(
      'editor.slideField.onClose.option.next',
      'next',
      'Go to next slide',
    ),
    sharedOption(
      'editor.slideField.onClose.option.goto',
      'goto',
      'Go to specific slide',
    ),
  ],
};

/**
 * The one text-size vocabulary, in one place: what a `density` field may say
 * across every type that has one.
 *
 * Three stands, largest first, and each is a distinct promise about the type
 * on the slide — measured on `list-slide`, the only type that renders all
 * three, by sweeping item count x content shape x column preference through
 * `resolveListLayout` (2026-09-07, A2.3): 36 of 126 shapes resolve differently
 * under `comfortable` than under `auto`.
 *
 *  - `auto` has no size opinion. It holds the column preference and takes the
 *    largest size that fits there, so a short list comes out large and a wordy
 *    one settles at the default fit.
 *  - `comfortable` asks for the largest size and means it. It outranks the
 *    column preference — a four-item wordy list that `auto` renders normal in
 *    one column comes out large in two — and when no column count can hold it
 *    the size steps down and says so (`steppedDownFrom`).
 *  - `compact` shrinks the type so more content fits on one slide.
 *
 * A type offers the SUBSET it actually renders, never the whole set: only
 * `list-slide` has a `comfortable` branch, so `content-slide` and
 * `image-text-slide` offer two. A stored value a type does not offer folds to
 * the field's `foldUnofferedTo` — one fold, in `normalize-content.js` and in
 * the migration funnel, instead of a hand-written one per type.
 */
export const DENSITY_OPTIONS = {
  auto: sharedOption('editor.slideField.density.option.auto', 'auto', 'Auto'),
  comfortable: sharedOption(
    'editor.slideField.density.option.comfortable',
    'comfortable',
    'Large',
  ),
  compact: sharedOption(
    'editor.slideField.density.option.compact',
    'compact',
    'Small',
  ),
};

/** The vocabulary in canonical order, largest first. */
export const DENSITY_VALUES = Object.freeze(['auto', 'comfortable', 'compact']);

/**
 * Build a type's `density` field from the shared vocabulary.
 *
 * @param {string[]} offered - the subset this type renders, e.g.
 *   `['auto', 'compact']`. Must contain `auto`: it is the stand a value the
 *   type no longer offers folds to, so a field without it would fold to
 *   something it does not offer either.
 * @returns {Object} the field definition
 */
export function densityField(offered) {
  const values = DENSITY_VALUES.filter((v) => offered.includes(v));
  return {
    key: 'density',
    label: 'Text density',
    labelKey: 'editor.slideField.density.label',
    type: 'enum',
    required: false,
    options: values.map((v) => DENSITY_OPTIONS[v]),
    foldUnofferedTo: 'auto',
  };
}

/**
 * The destination for ON_CLOSE_FIELD's `goto` mode.
 *
 * The condition used to live in prose ("Only used when …"), which meant the
 * form showed a dead control in the other two modes and the reader printed its
 * value as a paragraph. Declared, both surfaces agree; and a slide id is
 * machine data even when the field IS live, hence `presentational`.
 */
export const ON_CLOSE_TARGET_FIELD = {
  key: 'onCloseTarget',
  label: 'Target slide ID',
  labelKey: 'editor.slideField.onCloseTarget.label',
  type: 'string',
  required: false,
  maxLength: 100,
  visibleWhen: { field: 'onClose', in: ['goto'] },
  presentational: true,
};

function inferAltFromUrl(urlOrPath) {
  const raw = String(urlOrPath || '').trim();
  if (!raw) return '';
  const u = parseUrl(raw);
  // A bare path (`img/photo.png`) is not a URL; take the last segment by hand.
  const base = u
    ? decodeSegment(u.pathname.split('/').pop() || '')
    : raw.split('?')[0].split('#')[0].split('/').pop() || '';
  return humanizeFilename(base);
}

/**
 * Decode one path segment, or keep it as it is when it is not valid
 * percent-encoding (`100%.png`): a field value never makes the render throw
 * (DY-866).
 */
function decodeSegment(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function humanizeFilename(filename) {
  const f = String(filename || '').trim();
  if (!f) return '';
  const noExt = f.replace(/\.[a-z0-9]{2,5}$/i, '');
  const cleaned = noExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  // Capitalize first letter, keep the rest as-is.
  return cleaned[0].toUpperCase() + cleaned.slice(1);
}

export function pickAltText({
  explicit,
  src,
  fallbacks = [],
  hardFallback = '',
} = {}) {
  const e = String(explicit || '').trim();
  if (e) return e;
  for (const f of fallbacks) {
    const t = String(f || '').trim();
    if (t) return t;
  }
  const inferred = inferAltFromUrl(src);
  if (inferred) return inferred;
  return String(hardFallback || '').trim();
}

export function normalizeUrl(s) {
  const t = mediaValue(s);
  if (!t) return '';
  // Allow protocol-relative URLs too (//...)
  if (/^https?:\/\//i.test(t) || t.startsWith('//')) return t;
  return t;
}

/**
 * Allowlist a URL for use as a link `href` in projected / exported output.
 * Returns the URL when it is safe to render as a link, else `''`.
 *
 * Allows http(s) and mailto absolute URLs plus root-/protocol-relative paths
 * (`/path`, `//host`); rejects `javascript:`, `data:`, `vbscript:` and
 * control-character smuggling (`java\nscript:`). This is an allowlist, not a
 * blocklist, and is belt-and-braces with escapeHtml — which only escapes the
 * attribute quotes, not a dangerous scheme. Mirrors the scheme policy of
 * `shared/comment-mentions.js#safeLinkUrl`, extended to allow relative links
 * (a slide's link field may point at an internal path).
 *
 * @param {unknown} value
 * @returns {string}
 */
export function safeHref(value) {
  const raw = String(value == null ? '' : value).trim();
  if (!raw) return '';
  if (/[\x00-\x20]/.test(raw)) return '';
  if (raw.startsWith('/')) return raw; // /path (root-relative) or //host (protocol-relative)
  return /^(?:https?:\/\/|mailto:)/i.test(raw) ? raw : '';
}

/**
 * Normalise an **author-typed** link into a safe absolute URL, or `''` when it
 * isn't usable as one.
 *
 * The forgiving sibling of {@link safeHref}, for the one place the two differ:
 * a field whose whole point is that a human types a short link into it
 * (`go.example.nl/our-video`). Forgiving about the missing scheme, strict about
 * everything else — only http(s) survives, and a bare word ("intranet") that
 * parses fine once prefixed is rejected for having no real host, so a
 * `javascript:` or `data:` URL can never ride into an exported document as a
 * clickable link.
 *
 * It lives here, beside `safeHref`, because both the PDF export's watch-link
 * ladder (`server/export/video-watch-url.js`) and the reader's media stand-in
 * (`semantic-projection.js`) resolve the same authored field: two normalisers
 * would mean the same typed link works in one document and vanishes from the
 * other.
 *
 * @param {unknown} raw
 * @returns {string}
 */
export function normalizeAuthoredUrl(raw) {
  const s = String(raw == null ? '' : raw).trim();
  if (!s) return '';
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`;
  let url;
  try {
    url = new URL(candidate);
  } catch {
    return '';
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
  // A bare word ("intranet") parses fine once prefixed; require a real host.
  if (!url.hostname.includes('.')) return '';
  return url.href;
}

function looksLikeUuid(s) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(s || '').trim(),
  );
}

export function youtubeEmbedUrl(input) {
  const raw = mediaValue(input);
  if (!raw) return '';
  const u = parseUrl(raw);
  if (!u) return '';
  const host = u.hostname;
  if (hostMatches(host, 'youtu.be')) {
    const id = u.pathname.replace(/^\//, '').trim();
    if (!id) return '';
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
      id,
    )}?rel=0&modestbranding=1`;
  }
  if (hostMatchesAny(host, ['youtube.com', 'youtube-nocookie.com'])) {
    const v = u.searchParams.get('v');
    if (v) {
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
        v,
      )}?rel=0&modestbranding=1`;
    }
    const m = u.pathname.match(/\/embed\/([^/]+)/);
    if (m?.[1]) {
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
        m[1],
      )}?rel=0&modestbranding=1`;
    }
    const s = u.pathname.match(/\/shorts\/([^/]+)/);
    if (s?.[1]) {
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
        s[1],
      )}?rel=0&modestbranding=1`;
    }
  }
  return '';
}

export function vimeoEmbedUrl(input) {
  const raw = mediaValue(input);
  if (!raw) return '';
  const u = parseUrl(raw);
  if (u && hostMatches(u.hostname, 'vimeo.com')) {
    let id = '';
    const m1 = u.pathname.match(/\/video\/(\d+)/);
    if (m1?.[1]) id = m1[1];
    else {
      const m2 = u.pathname.match(/\/(\d+)/);
      if (m2?.[1]) id = m2[1];
    }
    if (!id) return '';
    return `https://player.vimeo.com/video/${encodeURIComponent(id)}`;
  }
  return '';
}

export function appendQuery(url, params) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  const u = parseUrl(raw);
  if (u) {
    for (const [k, v] of Object.entries(params || {})) {
      if (v == null) continue;
      u.searchParams.set(k, String(v));
    }
    return u.toString();
  }
  // Not a URL (a bare path, say): append textually, and only once.
  const qs = Object.entries(params || {})
    .filter(([, v]) => v != null)
    .map(
      ([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`,
    )
    .join('&');
  if (!qs) return raw;
  return raw.includes('?') ? `${raw}&${qs}` : `${raw}?${qs}`;
}

/**
 * The Bunny embed URL for what an author pasted into `source`.
 *
 * A pasted play or embed URL carries its own library, so it needs no
 * configuration. A bare video UUID is a shorthand that only means something
 * against a library, and that library is instance configuration (B650) — so
 * without one this returns `''` and the slide shows its empty state, rather
 * than pointing at whichever library happened to be written down in core.
 *
 * @param {*} input - What the author pasted: a UUID, a play URL or an embed URL.
 * @param {{libraryId?: string}} [options] - The configured Bunny library.
 * @returns {string} The embed URL, or `''` when there is nothing to embed.
 */
export function bunnyEmbedUrlFromInput(input, { libraryId = '' } = {}) {
  const raw = mediaValue(input);
  if (!raw) return '';

  // A pasted play or embed URL is read for its two ids and nothing else: the
  // scheme has to be https, the host Bunny's player, and the path a library
  // id followed by a video UUID. The embed URL is then rebuilt from those
  // ids, never copied from the paste. The `/embed/` branch used to hand the
  // paste back as the iframe `src` after a substring test on the host, so
  // `javascript:…//iframe.mediadelivery.net/embed/` rendered as a frame that
  // ran in the page's own origin (docs/reference/llm-threat-model.md § Sinks).
  const u = parseUrl(raw);
  if (u) {
    if (u.protocol !== 'https:' || !hostMatches(u.hostname, BUNNY_PLAYER_HOST))
      return '';
    const m = u.pathname.match(
      /^\/(?:play|embed)\/(\d+)\/([0-9a-f-]{36})\/?$/i,
    );
    return m && looksLikeUuid(m[2]) ? bunnyEmbedUrl(m[1], m[2]) : '';
  }
  if (looksLikeUuid(raw)) {
    const lib = String(libraryId || '').trim();
    if (!lib) return '';
    return bunnyEmbedUrl(lib, raw);
  }
  return '';
}

const BUNNY_PLAYER_HOST = 'iframe.mediadelivery.net';

/**
 * The one spelling of a Bunny embed URL, built from the two ids that identify
 * a video. Every Bunny `src` the video slide renders comes out of here.
 * @param {string} libraryId
 * @param {string} videoId
 * @returns {string}
 */
function bunnyEmbedUrl(libraryId, videoId) {
  return `https://${BUNNY_PLAYER_HOST}/embed/${encodeURIComponent(
    libraryId,
  )}/${encodeURIComponent(videoId)}`;
}

export function curlyQuote(raw) {
  // Wrap in curly double quotes, but avoid double-wrapping if the user already typed quotes.
  let t = String(raw || '').trim();
  if (!t) return '';

  const OPEN = new Set(['"', '“', '„', '«']);
  const CLOSE = new Set(['"', '”', '“', '»']);
  if (t.length >= 2 && OPEN.has(t[0]) && CLOSE.has(t[t.length - 1])) {
    t = t.slice(1, -1).trim();
  }
  if (!t) return '';
  return `“${t}”`;
}

export function bgClass(bg) {
  const v = String(bg || 'lime')
    .trim()
    .toLowerCase();
  if (v === 'mist') return 'slide-bg-mist';
  if (v === 'lime') return 'slide-bg-lime';
  // Theme-defined variant (see shared/theme-slide-backgrounds.js). The class
  // is inert unless the active theme ships CSS for it, so an id from another
  // theme degrades to the slide type's default background.
  if (SLIDE_BG_ID_RE.test(v)) return `slide-bg-${v}`;
  return 'slide-bg-lime';
}

/**
 * Extended background class helper that includes additional theme colors.
 * Returns the appropriate CSS class for the given background value.
 * @param {string} bg - Background value (lime, mist, dark, accent, brand-1, brand-2, custom)
 * @returns {string} CSS class name
 */
export function bgClassExtended(bg) {
  const v = String(bg || 'lime')
    .trim()
    .toLowerCase();
  switch (v) {
    case 'mist':
      return 'slide-bg-mist';
    case 'dark':
      return 'slide-bg-dark';
    case 'accent':
      return 'slide-bg-accent';
    case 'brand-1':
      return 'slide-bg-brand-1';
    case 'brand-2':
      return 'slide-bg-brand-2';
    case 'custom':
      return 'slide-bg-custom';
    case 'lime':
      return 'slide-bg-lime';
    default:
      // Theme-defined variant, same rules as bgClass().
      return SLIDE_BG_ID_RE.test(v) ? `slide-bg-${v}` : 'slide-bg-lime';
  }
}

function hash32(str) {
  // Small deterministic hash for seeding PRNG (FNV-1a style).
  let h = 0x811c9dc5;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    // eslint-disable-next-line no-bitwise
    h = (h * 0x01000193) >>> 0;
  }
  // eslint-disable-next-line no-bitwise
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    // eslint-disable-next-line no-bitwise
    a = (a + 0x6d2b79f5) >>> 0;
    // eslint-disable-next-line no-bitwise
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    // eslint-disable-next-line no-bitwise
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    // eslint-disable-next-line no-bitwise
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pct(n) {
  return `${Math.round(n)}%`;
}

export function gradientVarsForSlide(slideId, salt) {
  if (!slideId) return null;
  const rnd = mulberry32(hash32(`${salt}:${slideId}`));

  // Base positions (similar to current quote), with small deterministic jitter.
  // g1: top-middle-ish, slightly right
  // g2: bottom-right
  // g3: bottom-left
  const g1x = clamp(56 + rnd() * 12, 52, 68);
  const g1y = clamp(10 + rnd() * 18, 8, 32);
  const g2x = clamp(84 + rnd() * 14, 70, 96);
  const g2y = clamp(72 + rnd() * 20, 58, 96);
  const g3x = clamp(8 + rnd() * 18, 4, 30);
  const g3y = clamp(72 + rnd() * 20, 58, 96);

  return {
    '--g1x': pct(g1x),
    '--g1y': pct(g1y),
    '--g2x': pct(g2x),
    '--g2y': pct(g2y),
    '--g3x': pct(g3x),
    '--g3y': pct(g3y),
  };
}

export function styleAttrFromVars(vars) {
  if (!vars) return '';
  const parts = Object.entries(vars).map(([k, v]) => `${k}:${v}`);
  return ` style="${parts.join(';')}"`;
}

function normalizePct01to100(raw) {
  // Accept numbers or numeric strings; return integer 0..100 or null.
  if (raw == null) return null;
  if (typeof raw === 'string' && !raw.trim()) return null;
  const n = Number(raw);
  if (Number.isNaN(n)) return null;
  return Math.round(clamp(n, 0, 100));
}

/**
 * An image's focus point from its stored `focusX`/`focusY`, as whole
 * percentages: the point a cover crop keeps in view and a contain frame aligns
 * to. `null` when the slide sets neither, which means the centre; an axis left
 * empty is the centre on that axis. The one reading of the two fields, shared
 * by the canvas (`object-position`) and the PPTX export's crop.
 *
 * @param {{ focusX?: unknown, focusY?: unknown }} [content]
 * @returns {{ x: number, y: number }|null}
 */
export function focusFromContent({ focusX, focusY } = {}) {
  const x = normalizePct01to100(focusX);
  const y = normalizePct01to100(focusY);
  if (x == null && y == null) return null;
  return { x: x == null ? 50 : x, y: y == null ? 50 : y };
}

export function objectPositionStyleAttrFromFocus(content = {}) {
  const focus = focusFromContent(content);
  if (!focus) return '';
  return styleAttrFromVars({
    'object-position': `${focus.x}% ${focus.y}%`,
  });
}

export function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

/**
 * Clamp a number to an integer within [min, max], with a fallback if NaN.
 */
export function clampInt(n, min, max, fallback) {
  const v = Number(n);
  if (Number.isFinite(v)) return Math.max(min, Math.min(max, Math.round(v)));
  return fallback;
}

/**
 * Get subheading text from slide content.
 * @param {object} content - Slide content object
 * @returns {string} Trimmed subheading text or empty string
 */
export function getSubheadingText(content) {
  return (
    (typeof content?.subheading === 'string' && content.subheading.trim()) || ''
  );
}

/**
 * Render subheading HTML.
 * @param {object} content - Slide content object
 * @param {string} className - CSS class name (default: 'subheading')
 * @param {string|null} morphRole - optional `data-morph-role` value (e.g.
 *   'subtitle') so morph transitions can target the subheading. Omit for none.
 * @returns {string} HTML string or empty string
 */
export function renderSubheadingHtml(
  content,
  className = 'subheading',
  morphRole = null,
) {
  const text = getSubheadingText(content);
  if (!text) return '';
  const morphAttr = morphRole ? ` data-morph-role="${morphRole}"` : '';
  return `<p class="${className}"${morphAttr} data-inline-field="subheading" dir="auto">${escapeHtml(text)}</p>`;
}

/**
 * Render bottom subheading HTML.
 * @param {object} content - Slide content object
 * @returns {string} HTML string or empty string
 */
export function renderBottomSubheadingHtml(content) {
  const text =
    typeof content?.bottomSubheading === 'string'
      ? content.bottomSubheading.trim()
      : '';
  return text
    ? `<p class="bottom-subheading" data-inline-field="bottomSubheading" dir="auto">${escapeHtml(text)}</p>`
    : '';
}

/**
 * Check if content has a bottom subheading.
 * @param {object} content - Slide content object
 * @returns {boolean}
 */
export function hasBottomSubheading(content) {
  return (
    typeof content?.bottomSubheading === 'string' &&
    content.bottomSubheading.trim().length > 0
  );
}

export function isIsoString(v) {
  return typeof v === 'string' && !Number.isNaN(Date.parse(v));
}

export function isUuid(v) {
  return (
    typeof v === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      v,
    )
  );
}

export function cryptoUuid() {
  // Browser-safe fallback if crypto.randomUUID isn't available.
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  // eslint-disable-next-line no-bitwise
  const rnd = (n) => (Math.random() * n) | 0;
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = rnd(16);
    // eslint-disable-next-line no-bitwise
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * A slide's repeating-item collection, or an empty array.
 *
 * There is one key per collection. This used to take a list of legacy fallback
 * spellings (`steps`, `stages`) and a companion `getCollectionKey()` that told
 * renderers WHICH of them a slide happened to store — a second accepted shape
 * that also had to be threaded through the inline editor and skipped in the
 * form. Schema migration v6 -> v7 folds those keys into `items` at read time,
 * so the question "which key holds the collection?" no longer has two answers
 * and neither the fallback nor its plumbing survives.
 *
 * @param {object} content - Slide content object
 * @param {string} [key='items'] - the collection's content key
 * @returns {Array} Array of items or empty array
 */
export function getCollectionItems(content, key = 'items') {
  const arr = content?.[key];
  return Array.isArray(arr) ? arr : [];
}

/**
 * The authored answer texts of a live-interaction slide, in stored order.
 *
 * The read half of the live content contract (see
 * shared/slide-types/runtime.js § *The content contract*): a `live` type whose
 * audience picks from a list carries one `options[]` array of `{ text }`, and
 * an option's **index is its identity** — the rendered letter or scale number,
 * the results bar, the reader projection, and the `option_index` a vote is
 * stored under (`server/storage/interactions.js`) are all the same number.
 *
 * Deliberately positional and unfiltered. The flat `option1..optionN` families
 * this replaced had to skip empty slots, because a numbered family can have
 * holes; that made blanking the second answer mid-session silently re-point
 * every vote already cast on the third. An array has no holes — the author
 * removes a card instead of emptying it — so nothing here compacts.
 *
 * @param {object} [content] - slide content object
 * @returns {string[]} one entry per stored option, `''` for a blank one
 */
export function liveInteractionOptions(content) {
  return getCollectionItems(content, 'options').map((o) =>
    o && typeof o === 'object' && o.text != null ? String(o.text) : '',
  );
}

/**
 * The audience's follow-along path for one version of a deck:
 * `/follow/<id>?lang=<lang>`. One builder for every live type that points an
 * audience at it (the invite's and feedback's QR, the poll's join line), so
 * the URL a QR encodes and the URL a slide prints cannot drift. Relative on
 * purpose: `renderHtml` stays pure, and the runtime makes it absolute where a
 * QR needs a host (`follow-invite-runtime.js`).
 *
 * @param {string} presentationId - the deck id; empty → `''` (no path)
 * @param {string} lang - the normalized deck language of the version shown
 * @returns {string}
 */
export function followPath(presentationId, lang) {
  const id = String(presentationId || '').trim();
  if (!id) return '';
  return `/follow/${encodeURIComponent(id)}?lang=${encodeURIComponent(lang)}`;
}

/**
 * Resolve a raw per-card `link` value into an anchor descriptor, or `null`.
 *
 * Shared across clickable card/tile slide types (icon-card-grid, logo-wall, …).
 * Supported author input:
 *  - `#slide:<id>` — jump to the deck slide with that id (chosen via the editor
 *    slide picker). Stable across reordering; resolved to a live index by the
 *    presenter. In-deck only, so ignored outside `present`.
 *  - `#N` — jump to the Nth slide (1-based) of the deck's stored order (the
 *    portable form; {@link slideJumpId}). Also in-deck only.
 *  - an `http(s):` or `mailto:` URL — opens in a new tab. Suppressed in
 *    non-interactive previews: thumbnails (`mode === 'thumb'`) and the
 *    inline-edit canvas (`mode === 'edit'`), where an overlay anchor would
 *    intercept click-to-edit. Live modes (present/follow) and exports (mode
 *    undefined) keep the clickable link.
 * Anything else (relative paths, `javascript:`, bare words) is ignored.
 *
 * @param {string} raw
 * @param {string} [mode] render mode from ctx ('present' | 'follow' | 'thumb' | 'edit' | undefined)
 * @returns {{ kind: 'nav', index: number } | { kind: 'nav-id', id: string } | { kind: 'external', href: string } | null}
 */
function resolveCardLink(raw, mode) {
  const link = String(raw || '').trim();
  if (!link) return null;
  const jump = slideJumpTarget(link);
  if (jump) {
    if (mode !== 'present') return null;
    return 'id' in jump
      ? { kind: 'nav-id', id: jump.id }
      : { kind: 'nav', index: jump.index };
  }
  if (mode === 'thumb' || mode === 'edit') return null;
  if (!/^(https?:|mailto:)/i.test(link)) return null;
  return { kind: 'external', href: link };
}

/**
 * Parse an in-deck slide jump, the one link a `url` value may hold that is not
 * a web address: `#slide:<id>` (what the editor's slide picker writes) or `#N`
 * (a 1-based position). One parser, because the canvas, the validator and the
 * reader all have to agree on what a jump is.
 *
 * @param {unknown} raw
 * @returns {{ id: string } | { index: number } | null}
 */
export function slideJumpTarget(raw) {
  const link = String(raw == null ? '' : raw).trim();
  const byId = /^#slide:(.+)$/.exec(link);
  if (byId && byId[1].trim()) return { id: byId[1].trim() };
  const byIndex = /^#(\d{1,3})$/.exec(link);
  if (byIndex && Number(byIndex[1]) > 0) return { index: Number(byIndex[1]) };
  return null;
}

/**
 * The id of the slide an in-deck jump lands on (B695). `#slide:<id>` names it;
 * `#N` is the Nth slide of the deck in its stored order, the order the
 * portable export writes `#N` in, never a place in a filtered view. Every
 * renderer (presenter, reader) translates a jump here and then follows the id,
 * so a slide it leaves out is no target, whichever form the jump took.
 *
 * @param {{ id: string } | { index: number } | null} jump - a parsed jump
 *   ({@link slideJumpTarget})
 * @param {readonly unknown[]|null|undefined} deckSlideIds - the deck's slide
 *   ids, in stored order
 * @returns {string} the target slide id, or '' when the deck has no such slide
 */
export function slideJumpId(jump, deckSlideIds) {
  if (!jump) return '';
  if ('id' in jump) return jump.id;
  const id =
    Array.isArray(deckSlideIds) && Number.isInteger(jump.index)
      ? deckSlideIds[jump.index - 1]
      : '';
  return typeof id === 'string' ? id : '';
}

/**
 * Build a full-card overlay anchor for a resolved card link, or `''` when the
 * card has no usable link in this mode. Callers append the returned string as
 * the last child of a `position: relative` card container and add a `has-link`
 * class for the pointer cursor. Styling lives in the shared `.slide .card-link`
 * rule.
 *
 * @param {string} raw raw `link` field value
 * @param {string} [mode] render mode from ctx
 * @param {string} [ariaLabel] accessible name (escaped here)
 * @returns {string} anchor HTML or ''
 */
export function cardLinkOverlayHtml(raw, mode, ariaLabel) {
  const info = resolveCardLink(raw, mode);
  if (!info) return '';
  const aria = escapeHtml(ariaLabel || 'Card link');
  if (info.kind === 'nav')
    return `<a class="card-link" data-card-nav="${info.index}" href="#" aria-label="${aria}"></a>`;
  if (info.kind === 'nav-id')
    return `<a class="card-link" data-card-nav-id="${escapeHtml(info.id)}" href="#" aria-label="${aria}"></a>`;
  return `<a class="card-link" href="${escapeHtml(info.href)}" target="_blank" rel="noopener noreferrer" aria-label="${aria}"></a>`;
}

/**
 * The picture glyph used inside every empty-image placeholder. Decorative:
 * the placeholder itself is `aria-hidden`, and the accessible affordance is
 * the editor's "Add image" chip, not this.
 */
const IMAGE_PLACEHOLDER_ICON =
  '<svg class="image-placeholder-icon" viewBox="0 0 24 24" role="presentation" focusable="false" aria-hidden="true">' +
  '<path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm0 16H5V5h14v14Zm-3-4-2.5-3.2a1 1 0 0 0-1.6 0L10 14l-.9-1.2a1 1 0 0 0-1.6 0L6 15.2V18h13v-3Zm-8.5-6.5A1.5 1.5 0 1 0 9 7a1.5 1.5 0 0 0-1.5 1.5Z"></path>' +
  '</svg>';

/**
 * Inner content of an empty-image placeholder: icon + label.
 *
 * Every slide type used to inline its own copy of the SVG, and the label was
 * hardcoded per type — image-text said "Afbeelding", image-slide said "Image",
 * neither localised. One helper keeps the glyph in one place and routes the
 * label through the presentation language.
 *
 * Callers own the outer box, because its class is what each type's CSS targets
 * (`.image-placeholder`, `.gallery-image-placeholder`, …).
 *
 * @param {string} [label] Localised label; omit for an icon-only placeholder.
 * @returns {string} HTML for the placeholder's inner content
 */
export function imagePlaceholderInnerHtml(label) {
  const text = nonEmpty(label)
    ? `<div class="image-placeholder-text">${escapeHtml(label)}</div>`
    : '';
  return `<div class="image-placeholder-inner">${IMAGE_PLACEHOLDER_ICON}${text}</div>`;
}

/**
 * A complete empty-image placeholder box.
 *
 * Every slide type with an image slot renders one of these, so they share a
 * base class (`image-placeholder`), the glyph, the `is-empty` hook the inline
 * editor keys off, and `aria-hidden` — the box is decorative, the accessible
 * affordance is the editor's "Add image" chip.
 *
 * What stays per type is the *modifier* class, because that is what each
 * type's own CSS targets to size and colour its slot (a 112px round portrait
 * and a full-bleed image frame have nothing in common there).
 *
 * @param {Object} [options]
 * @param {string} [options.className] - Type modifier, e.g. `quote-portrait`.
 * @param {string} [options.label] - Localised label; omit for icon-only.
 * @param {number|string} [options.index] - `data-inline-photo` value. Omit to
 *   leave the attribute off entirely (types with their own hooks).
 * @param {boolean} [options.compact] - Small slot: shrink the glyph, drop the
 *   label. For round portraits and logo cells, where a label cannot fit.
 * @param {string} [options.attrs] - Extra pre-rendered attributes.
 * @returns {string}
 */
export function imagePlaceholderHtml({
  className = '',
  label = '',
  index,
  compact = false,
  attrs = '',
} = {}) {
  const classes = [
    'image-placeholder',
    className,
    compact ? 'is-compact' : '',
    'is-empty',
  ]
    .filter(Boolean)
    .join(' ');
  // String() first: escapeHtml() collapses falsy input to '', which would silently
  // drop index 0 — the first slot of every deck.
  const photoAttr =
    index === undefined || index === null
      ? ''
      : ` data-inline-photo="${escapeHtml(String(index))}"`;
  const inner = imagePlaceholderInnerHtml(compact ? '' : label);
  return `<div class="${classes}"${photoAttr}${attrs} aria-hidden="true">${inner}</div>`;
}
