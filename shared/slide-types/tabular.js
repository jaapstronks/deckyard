/**
 * Row and column shape for a `tabular` items field.
 *
 * A tabular field (`structure: 'tabular'`, see ./structure.js) stores its cells
 * as an array of flat `c1…cN` objects plus a sibling column count, declared on
 * the field as `columnCountKey`. Two surfaces mutate that shape — the form's
 * table-grid widget (client/views/editor/fields/table-grid.js) and the canvas
 * inline editor (client/views/editor/inline-edit/inline-editor.js) — and before
 * this module they each had their own answer to "what is an empty row": the
 * grid wrote `{c1:'',…,cN:''}`, the canvas wrote `{}` (the `items` field has no
 * `itemDefaults`, so the generic skeleton resolved to nothing). The renderer
 * normalizes both, so nothing looked broken while two shapes for one concept
 * sat in decks side by side.
 *
 * One authority, here. The caller supplies the key names because the two
 * surfaces know them from different places — the canvas reads the field schema
 * (`columnCountKey`), the grid owns its type's fixed keys.
 */

/**
 * @param {*} n
 * @param {number} min
 * @param {number} max
 * @returns {number} `n` as an integer clamped to [min, max]; `min` when NaN.
 */
function clampInt(n, min, max) {
  const x = Number(n);
  if (Number.isNaN(x)) return min;
  return Math.max(min, Math.min(max, Math.floor(x)));
}

/**
 * The column count a tabular field currently has.
 *
 * A slide without a count takes the one its type declares in `defaults` - the
 * same seed a new slide clones, and the same one the semantic projection reads
 * - so there is no second default here. With neither, the table is one column
 * wide (the clamp's floor).
 *
 * @param {Object} content - the slide content holding the count
 * @param {Object} opts
 * @param {string} opts.columnCountKey - content key holding the count
 * @param {number} opts.maxCols
 * @param {Object} [opts.defaults] - the type's language-less `defaults`
 * @returns {number}
 */
export function tabularColumnCount(
  content,
  { columnCountKey, maxCols, defaults },
) {
  const count = content?.[columnCountKey] || defaults?.[columnCountKey];
  return clampInt(count, 1, maxCols);
}

/**
 * An empty row of `colCount` cells — the canonical new-row shape.
 *
 * @param {number} colCount
 * @returns {Object} `{ c1: '', …, cN: '' }`
 */
export function emptyTabularRow(colCount) {
  const row = {};
  const cols = clampInt(colCount, 1, Number.MAX_SAFE_INTEGER);
  for (let c = 1; c <= cols; c += 1) row[`c${c}`] = '';
  return row;
}

/**
 * Append a column: raise the count and give every existing row the new cell.
 *
 * @param {Object} content - mutated in place
 * @param {Object} opts
 * @param {string} opts.rowsKey - content key holding the row array
 * @param {string} opts.columnCountKey
 * @param {number} opts.maxCols
 * @param {Object} [opts.defaults] - the type's `defaults` (see tabularColumnCount)
 * @returns {boolean} false when already at `maxCols` (nothing mutated)
 */
export function addTabularColumn(
  content,
  { rowsKey, columnCountKey, maxCols, defaults },
) {
  if (!content) return false;
  const cols = tabularColumnCount(content, {
    columnCountKey,
    maxCols,
    defaults,
  });
  if (cols >= maxCols) return false;
  const next = cols + 1;
  content[columnCountKey] = String(next);
  const k = `c${next}`;
  for (const r of content[rowsKey] || []) {
    if (!r || typeof r !== 'object') continue;
    if (typeof r[k] !== 'string') r[k] = '';
  }
  return true;
}

/**
 * Delete column `cIdx` (1-based) and shift the columns after it left, so
 * removing a middle column keeps the remaining content.
 *
 * @param {Object} content - mutated in place
 * @param {number} cIdx
 * @param {Object} opts
 * @param {string} opts.rowsKey
 * @param {string} opts.columnCountKey
 * @param {number} opts.maxCols
 * @param {Object} [opts.defaults] - the type's `defaults` (see tabularColumnCount)
 * @returns {boolean} false when only one column is left (nothing mutated)
 */
export function deleteTabularColumn(
  content,
  cIdx,
  { rowsKey, columnCountKey, maxCols, defaults },
) {
  if (!content) return false;
  const cols = tabularColumnCount(content, {
    columnCountKey,
    maxCols,
    defaults,
  });
  if (cols <= 1) return false;
  for (const r of content[rowsKey] || []) {
    if (!r || typeof r !== 'object') continue;
    for (let c = cIdx; c < cols; c += 1) {
      const next = r[`c${c + 1}`];
      r[`c${c}`] = typeof next === 'string' ? next : '';
    }
    delete r[`c${cols}`];
  }
  content[columnCountKey] = String(cols - 1);
  return true;
}

/** A dash, an ellipsis or a "not applicable / not available" abbreviation. */
const MISSING_CELL_RE =
  /^(?:[-\u2010-\u2015\u2212]+|\u2026|\.{3}|n\/[abdv]|n\.\s?[abdv]\.?|nvt|n\.\s?v\.\s?t\.?|k\.\s?a\.?|s\.\s?o\.?)$/i;

const NUMBER = String.raw`\d+(?:[.,'\u2019\u00a0\u202f ]\d+)*`;
const SIGN = String.raw`[-+\u2212\u00b1~\u2248<>\u2264\u2265]`;
// A currency code is three capitals; whether they name a real currency is
// checked after the match, so "Dec 2026" or "JAN 2026" stays a word.
const CURRENCY = String.raw`(?:\p{Sc}|(?<code>[A-Z]{3})(?=[\s\d]))`;
// Units are matched in either case (`2.4M`, `$120k`); the pattern itself is
// case-sensitive so that the currency code above is.
const UNIT = String.raw`(?:%|\u2030|\p{Sc}|[xX\u00d7]|[kK]|[mM]|[bB]|[bB][nN]|[mM][lL][nN]|[mM][lL][dD])`;

/** One figure: `72`, `3.000`, `±3.000`, `>200`, `30%`, `€ 1,2 mln`, `EUR 12`, `10–15`. */
const NUMERIC_CELL_RE = new RegExp(
  `^(?:${SIGN}\\s?)*(?:${CURRENCY}\\s?)?(?:${SIGN}\\s?)*${NUMBER}` +
    `(?:\\s?[-\\u2013]\\s?${NUMBER})?(?:\\s?${UNIT}){0,2}\\+?\\*{0,2}$`,
  'u',
);

/** A year and a month, `2026-10`: a date, not the range 2026 to 10. */
const YEAR_MONTH_RE = /^\d{4}-(?:0[1-9]|1[0-2])$/;

/** The ISO 4217 codes the runtime knows; `null` where it cannot list them. */
const CURRENCY_CODES =
  typeof Intl.supportedValuesOf === 'function'
    ? new Set(Intl.supportedValuesOf('currency'))
    : null;

/**
 * Whether a cell holds one figure ({@link NUMERIC_CELL_RE}), with a currency
 * code only if it is a real one and never a year-month date.
 *
 * @param {string} text - the cell as read ({@link cellText})
 * @returns {boolean}
 */
function isNumericCell(text) {
  if (YEAR_MONTH_RE.test(text)) return false;
  const match = NUMERIC_CELL_RE.exec(text);
  if (!match) return false;
  const code = match.groups?.code;
  return !code || !CURRENCY_CODES || CURRENCY_CODES.has(code);
}

/** The cell as read: trimmed, without the emphasis markers around it. */
function cellText(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  const wrapped = /^(\*{1,3}|_{1,3})(.+)\1$/.exec(text);
  return wrapped ? wrapped[2].trim() : text;
}

/**
 * Whether a cell says that there is no value: a dash, an ellipsis, `n.v.t.`,
 * `n/a` and their like. An empty cell says nothing, so it is not one.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isMissingCell(value) {
  return MISSING_CELL_RE.test(cellText(value));
}

/**
 * The number columns of a table, read from its body: a column in which at
 * least one cell is a figure and every other cell is a figure, empty or
 * missing ({@link isMissingCell}). One cell of prose makes it a text column.
 * The first column labels the rows and never counts, whatever it holds.
 *
 * @param {Object[]} bodyRows - the rows below the header
 * @param {number} colCount
 * @returns {Set<number>} 1-based column numbers
 */
export function numericColumns(bodyRows, colCount) {
  const numeric = new Set();
  for (let c = 2; c <= colCount; c += 1) {
    const cells = bodyRows
      .map((row) => cellText(row?.[`c${c}`]))
      .filter((text) => text && !isMissingCell(text));
    if (cells.length && cells.every(isNumericCell)) {
      numeric.add(c);
    }
  }
  return numeric;
}
