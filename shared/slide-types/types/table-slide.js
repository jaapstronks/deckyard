import {
  bgClass,
  escapeHtml,
  BACKGROUND_FIELD,
  TABLE_STYLE_FIELD,
  tableStyleClass,
} from '../helpers.js';
import { inlineMarkdownToSafeHtml } from '../../markdown.js';
import {
  isMissingCell,
  numericColumns,
  tabularColumnCount,
} from '../tabular.js';

export const MAX_COLS = 10;
export const MAX_ROWS = 40;

// The language-less seed: what every path with no deck language clones.
// Key-identical to the `defaultsByLang` maps; see `defaults` in
// validate-definition.js. Its `colCount` is also the one place the default
// column count lives: a slide without a count renders, grows and projects at
// this width (`tabularColumnCount` reads it here, the semantic projection
// reads the same `defaults`).
const DEFAULTS = {
  title: 'New table',
  caption: '',
  headerRow: 'on',
  animateByCell: 'off',
  colCount: '4',
  rows: [
    { c1: 'Column A', c2: 'Column B', c3: 'Column C', c4: 'Column D' },
    { c1: 'Row 1', c2: '…', c3: '…', c4: '…' },
    { c1: 'Row 2', c2: '…', c3: '…', c4: '…' },
  ],
  tableStyle: 'plain',
  cornerCell: 'label',
  background: 'lime',
};

/**
 * The count keys of this type's `rows` field, for `tabularColumnCount` and the
 * column mutations in ../tabular.js.
 */
export const TABLE_COLUMN_KEYS = Object.freeze({
  rowsKey: 'rows',
  columnCountKey: 'colCount',
  maxCols: MAX_COLS,
  defaults: DEFAULTS,
});

function normalizeRows(content, colCount) {
  const raw = Array.isArray(content?.rows) ? content.rows : [];
  const rows = raw
    .filter((r) => r && typeof r === 'object')
    .slice(0, MAX_ROWS)
    .map((r) => {
      const out = {};
      for (let c = 1; c <= colCount; c += 1) {
        const k = `c${c}`;
        out[k] = typeof r?.[k] === 'string' ? r[k] : '';
      }
      return out;
    });
  return rows;
}

/**
 * One row's cells. `cellTag` is the row's tag (`th` in the header, `td` in the
 * body); a header cell is `<th scope="col">`, the corner cell included, and a
 * body row whose field declares `rowHeader: 'first'` makes its first cell
 * `<th scope="row">`, so the canvas says what the reader says (D148, D225).
 * `numeric` is the set of number columns, `null` for a style that does not
 * tell them apart: its cells then carry no classes for it.
 */
function rowToCellsHtml(
  rowObj,
  colCount,
  cellTag,
  { stepByCell = false, rowIdx = -1, rowHeader = false, numeric = null } = {},
) {
  let out = '';
  for (let c = 1; c <= colCount; c += 1) {
    const k = `c${c}`;
    const v = rowObj?.[k] || '';
    const classes = [];
    if (stepByCell) classes.push('table-step-cell');
    if (numeric?.has(c)) classes.push('table-cell-number');
    if (numeric && cellTag === 'td' && isMissingCell(v)) {
      classes.push('table-cell-missing');
    }
    const cellClass = classes.length ? ` class="${classes.join(' ')}"` : '';
    // rowIdx < 0 marks the layout-stability placeholder row (not real data).
    const inlineAttr =
      rowIdx >= 0 ? ` data-inline-field="rows.${rowIdx}.${k}"` : '';
    const heads = rowHeader && c === 1;
    const tag = heads ? 'th' : cellTag;
    const scope = heads ? ' scope="row"' : tag === 'th' ? ' scope="col"' : '';
    out += `<${tag}${scope}${cellClass}${inlineAttr} dir="auto">${inlineMarkdownToSafeHtml(v)}</${tag}>`;
  }
  return out;
}

// The cell rows. `editor: 'table-grid'` (field-editors.js) swaps the generic
// collection editor for the full table widget — cell grid, row/column
// add/remove, markdown import — which also manages the sibling `colCount` and
// `headerRow` keys. Hoisted so the canvas reads the same `rowHeader`
// declaration the semantic projection reads.
const ROWS_FIELD = {
  key: 'rows',
  essential: true,
  label: 'Rows',
  labelKey: 'editor.slideField.rows.label',
  type: 'items',
  required: false,
  maxItems: MAX_ROWS,
  editor: 'table-grid',
  // What the semantic projection needs to render these rows as a real
  // <table> instead of a bullet list — the `tabular` structure contract
  // (shared/slide-types/structure.js). Declared rather than branched on by
  // name, so an external reader gets the same three facts through
  // /api/slide-types.
  columnCountKey: TABLE_COLUMN_KEYS.columnCountKey,
  headerRowKey: 'headerRow',
  captionKey: 'caption',
  // The canvas styles column 1 as the label column on every table, with no
  // switch, so its cells head their rows: <th scope="row"> (D130).
  rowHeader: 'first',
  itemFields: Array.from({ length: MAX_COLS }, (_v, idx) => ({
    key: `c${idx + 1}`,
    label: `C${idx + 1}`,
    type: 'string',
    required: false,
    maxLength: 400,
  })),
};

export default {
  structure: 'tabular',
  runtime: 'static',
  fidelity: { pptx: 'native' },
  label: 'Table',
  fields: [
    {
      key: 'title',
      essential: true,
      role: 'heading',
      label: 'Title',
      labelKey: 'editor.slideField.title.label',
      type: 'string',
      required: true,
      maxLength: 120,
    },
    {
      key: 'caption',
      label: 'Caption',
      labelKey: 'editor.slideField.caption.label',
      type: 'string',
      required: false,
      maxLength: 240,
    },
    // Header toggle and table style are two compact enums that read as one
    // appearance choice, so they share a form row (see form-layout.js).
    {
      key: 'headerRow',
      label: 'Header row',
      type: 'enum',
      required: false,
      options: [
        { value: 'on', label: 'On' },
        { value: 'off', label: 'Off' },
      ],
      formLayout: 'pair',
    },
    { ...TABLE_STYLE_FIELD, formLayout: 'pair' },
    {
      key: 'cornerCell',
      label: 'Top-left cell',
      type: 'enum',
      required: false,
      // The ruled header band is always whole, so there is nothing to choose.
      visibleWhen: { field: 'tableStyle', in: ['plain', 'panel', 'soft'] },
      options: [
        { value: 'label', label: 'Label column' },
        { value: 'header', label: 'Header row' },
      ],
      helpText:
        'Which band the top-left corner cell belongs to. "label" (default) ' +
        'keeps it the label-column colour, so it reads as the head of the ' +
        'first column (the historical look). "header" gives it the header-row ' +
        'colour instead, so the entire top row is one colour. Orthogonal to ' +
        'Table style — works with every style.',
    },
    {
      key: 'animateByCell',
      label: 'Animate by cell',
      type: 'enum',
      required: false,
      options: [
        { value: 'off', label: 'Off' },
        { value: 'on', label: 'On' },
      ],
    },
    ROWS_FIELD,
    {
      // Managed by the table-grid widget (add/remove column); never a form
      // control of its own.
      key: 'colCount',
      label: 'Columns',
      type: 'enum',
      required: false,
      options: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
      hidden: true,
    },
    BACKGROUND_FIELD,
  ],
  defaultsByLang: {
    nl: {
      title: 'Nieuwe tabel',
      caption: '',
      headerRow: 'on',
      animateByCell: 'off',
      colCount: '4',
      rows: [
        { c1: 'Kolom A', c2: 'Kolom B', c3: 'Kolom C', c4: 'Kolom D' },
        { c1: 'Rij 1', c2: '…', c3: '…', c4: '…' },
        { c1: 'Rij 2', c2: '…', c3: '…', c4: '…' },
      ],
      tableStyle: 'plain',
      cornerCell: 'label',
      background: 'lime',
    },
    'en-GB': {
      title: 'New table',
      caption: '',
      headerRow: 'on',
      animateByCell: 'off',
      colCount: '4',
      rows: [
        { c1: 'Column A', c2: 'Column B', c3: 'Column C', c4: 'Column D' },
        { c1: 'Row 1', c2: '…', c3: '…', c4: '…' },
        { c1: 'Row 2', c2: '…', c3: '…', c4: '…' },
      ],
      tableStyle: 'plain',
      cornerCell: 'label',
      background: 'lime',
    },
  },
  defaults: DEFAULTS,
  renderHtml: (content) => {
    const bg = bgClass(content?.background);
    const tableStyle = tableStyleClass(content?.tableStyle);
    // cornerCell: 'header' folds the top-left cell into the header band (whole
    // top row one colour). Default/absent/unknown → 'label' (historical look),
    // so old decks render byte-for-byte unchanged. Orthogonal to tableStyle:
    // one modifier class, works with every style incl. future ones.
    const cornerClass =
      String(content?.cornerCell || 'label') === 'header'
        ? ' md-table--corner-header'
        : '';
    const colCount = tabularColumnCount(content, TABLE_COLUMN_KEYS);
    const rows = normalizeRows(content, colCount);
    const animateByCell = String(content?.animateByCell || 'off') === 'on';
    const rowHeader = ROWS_FIELD.rowHeader === 'first';

    const headerEnabled = String(content?.headerRow || 'on') !== 'off';
    const hasHeader = headerEnabled && rows.length > 0;
    const header = hasHeader ? rows[0] : null;
    const bodyRows = hasHeader ? rows.slice(1) : rows;
    const numeric =
      tableStyle === 'md-table--ruled'
        ? numericColumns(bodyRows, colCount)
        : null;

    // Header row: if stepping by cell, mark individual cells; otherwise no step class on header
    const thead = header
      ? `<thead><tr data-inline-item="rows" data-inline-item-index="0">${rowToCellsHtml(header, colCount, 'th', { stepByCell: animateByCell, rowIdx: 0, numeric })}</tr></thead>`
      : '';

    const safeBody =
      bodyRows.length > 0
        ? bodyRows
        : [
            // Render a minimal empty table to keep layout stable.
            Object.fromEntries(
              Array.from({ length: colCount }, (_v, idx) => [
                `c${idx + 1}`,
                '',
              ]),
            ),
          ];

    // Body rows: if stepping by cell, mark cells; otherwise mark entire row
    const isPlaceholderBody = bodyRows.length === 0;
    const tbody = `<tbody>${safeBody
      .map((r, i) => {
        const rowClass = animateByCell ? '' : ' class="table-step-row"';
        const rowIdx = isPlaceholderBody ? -1 : hasHeader ? i + 1 : i;
        const itemAttrs =
          rowIdx >= 0
            ? ` data-inline-item="rows" data-inline-item-index="${rowIdx}"`
            : '';
        return `<tr${rowClass}${itemAttrs}>${rowToCellsHtml(r, colCount, 'td', {
          stepByCell: animateByCell,
          rowIdx,
          rowHeader,
          numeric,
        })}</tr>`;
      })
      .join('')}</tbody>`;

    const caption = String(content?.caption || '').trim();
    const captionHtml = caption
      ? `<div class="table-caption" data-inline-field="caption" dir="auto">${escapeHtml(caption)}</div>`
      : '';

    return `
      <div class="slide slide-table ${bg}">
        <div class="slide-inner">
          <h2 class="heading" data-morph-role="title" data-inline-field="title" dir="auto">${escapeHtml(content?.title)}</h2>
          <div class="md-table-wrap">
            <table class="md-table ${tableStyle}${cornerClass}">
              ${thead}
              ${tbody}
            </table>
          </div>
          ${captionHtml}
        </div>
      </div>
    `;
  },
};
