# CSS breakpoints

> The other CSS scales — spacing, z-index, typography, radius — live in
> [CSS design tokens](css-tokens.md). Spacing is gated the same way this
> ladder is (`tests/css-spacing-tokens.test.js`, plus
> `tests/slide-css-tokens.test.js` for the slide layer); z-index, typography
> and radius are not yet test-enforced.

Deckyard has **one** breakpoint ladder. Every width-based `@media` in
`client/styles/**` must land on a rung of it. This is enforced by
`tests/css-breakpoints.test.js`, not by the language — see
[Why not a variable](#why-not-a-variable).

## The ladder

Five rungs, chosen so they absorb the historic clusters and coincide with real
device widths. `max-width` is the "at most this wide" side; the `min-width`
counterpart is one pixel up, so the two never overlap.

`lg` is the one rung with the device width on its `min-width` side: an iPad in landscape is exactly 1024px wide and gets the full three-column editor, so the rung is `max-width: 1023px` / `min-width: 1024px`. The other rungs have the device width on their `max-width` side.

| Name | `max-width` | `min-width` | Intended for                            |
| ---- | ----------- | ----------- | --------------------------------------- |
| `xs` | 480px       | 481px       | small phone, portrait                   |
| `sm` | 640px       | 641px       | phone, portrait                         |
| `md` | 768px       | 769px       | iPad portrait / topbar collapses        |
| `lg` | 1023px      | 1024px      | below iPad landscape: editor two-column |
| `xl` | 1280px      | 1281px      | roomy desktop                           |

### Ultra-wide

A separate, deliberate scale for progressive enhancement on very large
displays. `min-width` only — these never appear as a `max-width`.

| `min-width` | Intended for      |
| ----------- | ----------------- |
| 1400px      | wide desktop      |
| 1600px      | very wide desktop |
| 1800px      | ultra-wide        |

## Rules

1. **Pick a rung, don't invent a width.** If a layout breaks at 860px, use the
   rung below (768) or above (1023) and adjust the layout — do not add 860.
2. **Bands pair a rung with the next rung's counterpart**, e.g.
   `(max-width: 1023px) and (min-width: 769px)` for "wider than `md`, narrower than an
   iPad in landscape".
3. **`min-width` and `max-width` for the same rung must not overlap.** Use
   `max-width: 768px` / `min-width: 769px`, never `min-width: 768px`.
4. **Non-width conditions are out of scope** and unrestricted: `hover`,
   `pointer`, `orientation`, `prefers-reduced-motion`, `prefers-color-scheme`,
   `print`, `max-height`, `min-resolution`.
5. **Widths are always `px`.** `em`/`rem` media widths are not used: in a media
   query they follow the browser's default text size, not the page's own. Where
   a fold has to follow enlarged text, use a container query in `rem` at the
   rung's default-size equivalent. The top bars of the editor and Home do:
   40rem is `sm`, 63.9375rem is `lg` (1023px). Both are a container named
   `topbar`. A container query cannot style the container itself, so a bar
   whose own padding or gap changes needs a box around it (`.topbar-frame`).
6. **Always the `min-width:` / `max-width:` colon form.** The Media Queries 4
   range syntax — `(width <= 600px)`, `(400px <= width <= 900px)` — is rejected:
   it expresses the same thing in a shape the ladder check cannot compare, so
   allowing it would leave a way to write an off-ladder breakpoint that passes.

## Worked example: the editor topbar's fold ladder

The ladder is a list of widths; what a layout _does_ at each of them is the
layout's own business. The editor topbar is the worked example, because it has
the hardest version of the problem — more controls than a phone row can hold —
and because it got the answer wrong first.

Its rule: a control has exactly one home at any width, the bar or the ⋯ menu,
and `.topbar-fold-<rung>` marks **both halves** of one control so the two
cannot flip at different widths. It folds in container queries in `rem`
(rule 5), so enlarged text folds it earlier. The rungs it folds at, the widths
each band needs, and why the notification bell never folds are documented where the
rules live: `client/styles/app/shell/10-shell-topbar-dropdown.css`, section
_Topbar Responsive_. `tests/topbar-fold-ladder.test.js` fails if a rung is
only half wired.

The lesson worth copying is the ordering: **pick what leaves the row from a
measured budget, not from taste.** Each of that bar's rungs had once been
chosen by eye, and the bar overflowed at every width below ~870px and again just
above each breakpoint — the rungs existed, but nobody had added up what was left
after them (B354).

## Why not a variable

`@media (max-width: var(--bp-md))` does not work — custom properties are not
allowed in media conditions. `@custom-media` (Media Queries 5) has no browser
support, and Deckyard has no bundler or PostCSS step, so there is nowhere to
compile it.

The mechanism is therefore **a fixed ladder plus a test that fails on
deviation**. `tests/css-breakpoints.test.js` parses every `@media` under
`client/styles/**` and rejects any width condition off the ladder.

## The allowlist

The test carries an allowlist of not-yet-migrated values. **It is now empty**:
every width `@media` in `client/styles/**` is on the ladder, so the guard
enforces it with no exceptions. The mechanism is kept because it still matters:

- **Adding to the allowlist is not allowed.** It existed to let the original
  migration land in reviewable pieces, not to grant exceptions. If a layout
  wants an off-ladder width, change the layout, not the list.
- **The allowlist is checked for staleness.** Any entry that no longer appears
  in a stylesheet fails the test until it is removed, so the list can only ever
  shrink.
