# Table styles

`eu.deckyard.slide.table` carries one table model (`rows`, `colCount`,
`headerRow`) and a `tableStyle` that decides how it looks. The style never
changes the stored rows, the reader document or the editable PowerPoint table.

| `tableStyle` | Look                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------- |
| `plain`      | Transparent, gridlines between rows and columns. The default, and what an unknown value falls to. |
| `panel`      | A filled panel, header row and label column on the emphasis plane.                                |
| `soft`       | A near-white panel, coloured header, faint label column.                                          |
| `ruled`      | Dense and full width: a filled header band, hairlines between rows, none between columns.         |

`plain`, `panel` and `soft` size the table to its content and follow
`cornerCell`. `ruled` always fills the slide width, and its header band always
includes the top-left cell, because it has no label-column plane for that cell
to belong to; the editor hides the `cornerCell` choice there.

## The ruled style

- Body text stays at the body step (20px on the 1600×900 canvas) with 4px row
  padding, so a single-line row is 31px high. Seventeen rows with a few
  two-line cells fit under a one-line title.
- The first column is semibold. Cells are transparent, except on a background
  image with light text, where the table gets the same scrim as `plain`.
- **Number columns align right**, header included, with tabular figures. The
  column is read from its content (`numericColumns()` in
  `shared/slide-types/tabular.js`), nothing is stored: a column counts when at
  least one body cell is a figure and every other body cell is a figure, empty
  or missing. A figure may carry signs (`±3.000`, `>200`, `~600`), separators,
  a currency symbol or ISO code in capitals (`€ 12`, `EUR 12`), a unit (`30%`,
  `2.4M`, `1,2 mln`) or be a range (`10–15`). Three letters that name no
  currency (`Dec 2026`, `Top 10`) and a year-month (`2026-10`) are text. One
  cell of prose makes it a text column. The first column labels the rows and
  never counts.
- **Missing values are muted**: a cell that holds only a dash, an ellipsis or
  an abbreviation such as `n.v.t.`, `n/a`, `n.b.` or `k.A.`
  (`isMissingCell()`).

## What a theme sets

| Token                     | Decides                        | Without it                                    |
| ------------------------- | ------------------------------ | --------------------------------------------- |
| `--t-color-band`          | the header band                | the accent                                    |
| `--t-color-band-contrast` | the text on the band           | the pole that reads on the band, or on-accent |
| `--t-font-mono`           | the header's font (uppercased) | the default monospace stack                   |

They go in a theme record under `config.cssVarOverrides` (or
`config.typography.mono` for the font). The hairline is 18% of the ground's
text colour and the muted value is its muted text colour, so both follow each
background variant and need no token.

```json
{
  "cssVarOverrides": {
    "--t-color-band": "#dbff00",
    "--t-color-band-contrast": "#094330"
  }
}
```

No other style reads the band, so setting it leaves existing tables as they
are.
