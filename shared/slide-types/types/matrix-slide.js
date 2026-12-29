import {
  bgClass,
  escapeHtml,
  renderSubheadingHtml,
  renderBottomSubheadingHtml,
  hasBottomSubheading,
  BACKGROUND_FIELD,
} from '../helpers.js';
import { markdownToSafeHtml } from '../../markdown.js';
import { eyebrowHtml } from '../partials.js';

function safeItemsArr(items) {
  return Array.isArray(items) ? items : [];
}

const POSITIONS = ['tl', 'tr', 'bl', 'br'];
const VALID_TONES = ['default', 'positive', 'negative', 'neutral'];

function cellHtml(cell, idx) {
  const position = POSITIONS[idx] || 'tl';
  const title = typeof cell?.title === 'string' ? cell.title.trim() : '';
  const body = typeof cell?.body === 'string' ? cell.body.trim() : '';
  const toneRaw = typeof cell?.tone === 'string' ? cell.tone.trim() : 'default';
  const tone = VALID_TONES.includes(toneRaw) ? toneRaw : 'default';

  const titleHtml = title
    ? `<h3 class="cell-title" data-inline-field="cells.${idx}.title" dir="auto">${escapeHtml(title)}</h3>`
    : '';
  const bodyHtml = body
    ? `<div class="cell-body" data-inline-field="cells.${idx}.body">${markdownToSafeHtml(body)}</div>`
    : '';

  return `
    <div class="matrix-cell on-surface-light" data-position="${position}" data-tone="${tone}" role="region" aria-label="${escapeHtml(title || `Cell ${idx + 1}`)}" data-inline-item="cells" data-inline-item-index="${idx}">
      ${titleHtml}
      ${bodyHtml}
    </div>
  `;
}

export default {
  structure: 'fixed-collection',
  // Quadrants are rows and columns; the count carrying meaning is exactly what
  // a table preserves and a list does not.
  fallback: 'table-slide',
  runtime: 'static',
  fidelity: { pptx: 'raster' },
  label: 'Matrix',
  fields: [
    {
      key: 'title',
      role: 'heading',
      label: 'Title',
      labelKey: 'editor.slideField.title.label',
      type: 'string',
      required: false,
      maxLength: 120,
    },
    {
      key: 'subheading',
      label: 'Subheading',
      labelKey: 'editor.slideField.subheading.label',
      type: 'string',
      required: false,
      maxLength: 200,
    },
    {
      key: 'bottomSubheading',
      label: 'Bottom subheading',
      labelKey: 'editor.slideField.bottomSubheading.label',
      type: 'string',
      required: false,
      maxLength: 200,
    },
    {
      key: 'cells',
      essential: true,
      label: 'Cells',
      type: 'items',
      required: true,
      minItems: 4,
      maxItems: 4,
      // The four cells are a 2x2 grid read row by row (tl, tr, bl, br), and
      // the two sibling strings name what its columns and rows measure. With
      // either filled the reader projects a table headed by them instead of a
      // list (D139); `fallback: 'table-slide'` already promised that shape.
      axes: { columns: 2, xKey: 'xAxis', yKey: 'yAxis' },
      itemDefaults: {
        title: 'Cell',
        body: '- Item 1\n- Item 2',
        tone: 'default',
      },
      itemDefaultsByLang: {
        nl: {
          title: 'Cel',
          body: '- Punt 1\n- Punt 2',
          tone: 'default',
        },
      },
      itemFields: [
        {
          key: 'title',
          label: 'Cell title',
          type: 'string',
          required: true,
          maxLength: 40,
        },
        {
          key: 'body',
          label: 'Cell content',
          type: 'markdown',
          required: true,
          maxLength: 1000,
        },
        {
          key: 'tone',
          label: 'Tone',
          type: 'enum',
          required: false,
          // Good news or bad news per quadrant: `data-tone` on the reader's
          // <li>, and on `.matrix-cell` in cellHtml above (D130b).
          semantic: true,
          options: [
            { value: 'default', label: 'Default' },
            { value: 'positive', label: 'Positive (green)' },
            { value: 'negative', label: 'Negative (red)' },
            { value: 'neutral', label: 'Neutral (gray)' },
          ],
        },
      ],
    },
    {
      key: 'xAxis',
      label: 'Horizontal axis',
      type: 'string',
      required: false,
      maxLength: 60,
      helpText: 'What the columns measure, low to high (e.g. "Effort").',
    },
    {
      key: 'yAxis',
      label: 'Vertical axis',
      type: 'string',
      required: false,
      maxLength: 60,
      helpText: 'What the rows measure, low to high (e.g. "Impact").',
    },
    BACKGROUND_FIELD,
  ],
  defaultsByLang: {
    nl: {
      title: 'SWOT-analyse',
      subheading: '',
      bottomSubheading: '',
      xAxis: '',
      yAxis: '',
      cells: [
        {
          title: 'Sterktes',
          body: '- Sterke merkherkenning\n- Ervaren team\n- Loyale klanten',
          tone: 'positive',
        },
        {
          title: 'Zwaktes',
          body: '- Beperkt budget\n- Kleine marktpositie\n- Afhankelijk van leveranciers',
          tone: 'negative',
        },
        {
          title: 'Kansen',
          body: '- Groeiende markt\n- Nieuwe technologie\n- Internationale expansie',
          tone: 'positive',
        },
        {
          title: 'Bedreigingen',
          body: '- Sterke concurrentie\n- Regelgeving\n- Economische onzekerheid',
          tone: 'negative',
        },
      ],
      background: 'mist',
    },
    'en-GB': {
      title: 'SWOT Analysis',
      subheading: '',
      bottomSubheading: '',
      xAxis: '',
      yAxis: '',
      cells: [
        {
          title: 'Strengths',
          body: '- Strong brand recognition\n- Experienced team\n- Loyal customer base',
          tone: 'positive',
        },
        {
          title: 'Weaknesses',
          body: '- Limited budget\n- Small market share\n- Supplier dependency',
          tone: 'negative',
        },
        {
          title: 'Opportunities',
          body: '- Growing market\n- New technology\n- International expansion',
          tone: 'positive',
        },
        {
          title: 'Threats',
          body: '- Strong competition\n- Regulatory changes\n- Economic uncertainty',
          tone: 'negative',
        },
      ],
      background: 'mist',
    },
  },
  // The language-less seed: what every path with no deck language clones.
  // Key-identical to the maps above; see `defaults` in validate-definition.js.
  defaults: {
    title: 'SWOT Analysis',
    subheading: '',
    bottomSubheading: '',
    xAxis: '',
    yAxis: '',
    cells: [
      {
        title: 'Strengths',
        body: '- Strong brand recognition\n- Experienced team\n- Loyal customer base',
        tone: 'positive',
      },
      {
        title: 'Weaknesses',
        body: '- Limited budget\n- Small market share\n- Supplier dependency',
        tone: 'negative',
      },
      {
        title: 'Opportunities',
        body: '- Growing market\n- New technology\n- International expansion',
        tone: 'positive',
      },
      {
        title: 'Threats',
        body: '- Strong competition\n- Regulatory changes\n- Economic uncertainty',
        tone: 'negative',
      },
    ],
    background: 'mist',
  },
  renderHtml: (content) => {
    const bg = bgClass(content?.background);
    const title =
      typeof content?.title === 'string' && content.title.trim()
        ? `<h2 class="heading" data-morph-role="title" data-inline-field="title" dir="auto">${escapeHtml(content.title.trim())}</h2>`
        : '';
    const subheadingHtml = renderSubheadingHtml(
      content,
      'subheading',
      'subtitle',
    );
    const bottomSubheadingHtml = renderBottomSubheadingHtml(content);
    const hasBottom = hasBottomSubheading(content);
    const hasHeader = !!(title || subheadingHtml);

    // Always render exactly 4 cells
    const cells = safeItemsArr(content?.cells).slice(0, 4);
    // Pad with empty cells if needed
    while (cells.length < 4) {
      cells.push({ title: '', body: '', tone: 'default' });
    }

    const cellsHtml = cells.map((cell, idx) => cellHtml(cell, idx)).join('');
    const gridHtml = `<div class="matrix-grid">${cellsHtml}</div>`;

    // The axes name what the columns and rows measure (D139). The label is the
    // eyebrow partial (the caption-scale label `--slide-font-size-label` is
    // for); the wrapper only places it. Without either the grid is exactly the
    // one it was before the axes existed.
    const xAxisHtml = eyebrowHtml(content?.xAxis, { field: 'xAxis' });
    const yAxisHtml = eyebrowHtml(content?.yAxis, { field: 'yAxis' });
    const plotHtml =
      xAxisHtml || yAxisHtml
        ? `<div class="matrix-plot">
            ${yAxisHtml ? `<div class="matrix-axis matrix-axis-y">${yAxisHtml}</div>` : ''}
            ${gridHtml}
            ${xAxisHtml ? `<div class="matrix-axis matrix-axis-x">${xAxisHtml}</div>` : ''}
          </div>`
        : gridHtml;

    return `
      <div class="slide slide-matrix ${bg}${hasHeader ? ' has-header' : ''}${hasBottom ? ' has-bottom-subheading' : ''}">
        <div class="slide-inner">
          ${hasHeader ? `<div class="header">${title}${subheadingHtml}</div>` : ''}
          ${plotHtml}
          ${bottomSubheadingHtml}
        </div>
      </div>
    `;
  },
};
