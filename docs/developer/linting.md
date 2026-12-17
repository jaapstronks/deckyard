# Linting

Deckyard uses [ESLint](https://eslint.org/) (flat config, ESLint 9+) as a
CI-gating baseline plus an advisory structural-discovery pass. There is no
bundler and no type checker, so the linter is the main automated guard against
whole classes of bugs (undefined references, unused variables, unreachable
code, duplicate keys).

## Commands

| Command                    | What it does                                                                                                     |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `npm run lint`             | The **gate**. Must stay green; CI runs it before the tests.                                                      |
| `npm run lint:fix`         | Auto-fix what ESLint can fix safely.                                                                             |
| `npm run lint:deadcode`    | **Advisory** dead-exports + import-cycle discovery (runs `lint:deadexports` then the cycle config). Never gates. |
| `npm run lint:deadexports` | **Advisory** unused-export discovery on its own (the Node scanner). Never gates.                                 |
| `npm run lint:deadcss`     | A **gate**: fails on a CSS selector nothing references. CI runs it via `tests/dead-css-gate.test.js`.            |
| `npm run format`           | Prettier, writes. Formatting is not a lint concern — see [Formatting](#formatting-prettier).                     |
| `npm run format:check`     | Prettier, checks. A **gate**; CI runs it next to `npm run lint`.                                                 |

## The gate (`npm run lint`)

Config: [`eslint.config.js`](../../eslint.config.js). It starts from
`eslint:recommended` and tunes a few rules so the baseline is green on a large
codebase that was never linted before. Environments are split by path:

- `client/**` → browser globals
- `server/**`, `scripts/**`, `test-suite/**` → node globals
- `tests/**` → both (they exercise client code through jsdom)
- `shared/**` → both (runs in either environment)

Vendored bundles (`client/vendor/`), generated assets, data dirs, and
gitignored drop-ins (`custom/`) are ignored.

### `import-x/no-unresolved` + `import-x/extensions` — the rules that are not about style

Every import must point at something that exists, and every relative import must
say so the way Node's ESM loader demands: with its extension.

This repo has no bundler, so a moved module is **not a build error**. ESM fails
at runtime, on the import that never loads — which means a behaviour-preserving
reorganisation passes `npm test` while the app no longer boots. Splitting
`client/lib/` into sub-folders did exactly that to a fork: `client/app.js` still
imported `./lib/branding.js`, the suite was green, and the breakage was found by
a hand-written scan afterwards.

They ride this gate rather than being their own test because
`eslint-plugin-import-x` was already a devDependency (the advisory pass uses
it), so the rules cost no extra CI minutes and add no new mechanism.

**Why both rules and not just `no-unresolved`.** The resolver ESLint uses is
Node's _CommonJS_ one: it tries extensions and directory `index.js` files. So
`import './foo'` (for `foo.js`) and `import './bar'` (for `bar/index.js`) both
resolve to the linter and both throw `ERR_MODULE_NOT_FOUND` in the app. That is
a green gate certifying a broken import, so `import-x/extensions` is set to
`ignorePackages`: relative specifiers must carry the extension, bare package
specifiers (`node:fs`, `es-module-lexer`) keep their normal form.

Covered trees: `client/`, `server/`, `shared/`, `scripts/`, `capture/`,
`tests/`, `test-suite/`, and the root `*.config.js` files.

`npm run lint` therefore needs a **complete install**. Bare specifiers are
checked against what is on disk in `node_modules`, so a skipped optional
dependency or a partial `npm install` turns the gate red on imports that are
perfectly correct. Run `npm ci` before believing a resolution failure.

What is _not_ covered — the honest boundaries:

- **`custom/` cannot be covered here** — it is in `ignores`, being a fork's
  gitignored drop-in tree. `tests/custom-imports-resolvable.test.js` covers it
  instead, and that is the half a fork actually needs.
- **JSDoc type imports** — `@param {import('../x.js').Thing}` is a comment to
  ESLint. `import-x` can check these (`checkTypeImports`), but only for real
  `import type` syntax, which this repo does not have. A moved module still rots
  every JSDoc reference to it silently; that was part of the #425 lesson and it
  is still open.
- **Computed dynamic imports** — `await import(someVariable)`, and the same with
  a template literal built from a name, have no static specifier to resolve.
  The slide-type registry, the route dispatcher and the migration runner all
  load this way, so the trees that most want the check get the least of it.
- **Paths inside strings** — a module path in a config value, a template, a
  `fs.readFile` argument or a doc is not an import. Docs are covered separately
  by `tests/docs-paths-resolvable.test.js`; the rest is not covered at all.

One suppression exists, with its reason inline:

- **`tests/fixtures/fork-slide-types/payoff-slide.js`** — a fork fixture whose
  specifier is written for its _runtime_ home (`custom/slide-types/`, one level
  shallower than where it is tracked). The `test-fork` CI job copies it into
  place, and `tests/custom-imports-resolvable.test.js` resolves it for real
  there.

### `no-restricted-syntax` on single-argument `t()` — the i18n fallback rule

Scoped to `client/**`, this rule rejects `t('some.key')` written without its
English fallback. `t(key, fallback)` is the only accepted form.

That second argument is what Tier-2 locales degrade to when a key is missing
(`client/lib/ui-i18n.js`); without it a missing key renders the raw key string
instead of English, which is the one way the tiering safety net breaks. See
[`docs/reference/i18n-locale-tiers.md`](../reference/i18n-locale-tiers.md).

### `no-restricted-imports` on `zod` — one validation vocabulary

`zod` may be imported **only** from `server/utils/ai/schemas/`. Anywhere else
the gate fails with a message pointing at
[`server/utils/request-validators.js`](../../server/utils/request-validators.js).

The dependency earns its place parsing what a model hands back — genuinely
untyped input, genuinely worth a schema library. On _request bodies_ it would be
a second validation vocabulary next to `request-validators.js`, with
[`docs/openapi.yaml`](../openapi.yaml) as a third place the same contract is
written down. Deckyard has no build step to collect zod's real payoff (type
inference) either, so what would be left is runtime validation the twelve
existing helpers already do.

Widening the allowance is a design decision, not a lint fix: argue it in a PR
rather than adding a path to the config.

`tests/zod-scope-guard.test.js` asserts the same thing, so a plain local
`npm test` catches it without the lint pass having run — and fails the other way
too, if `server/utils/ai/schemas/` ever stops using zod and the carve-out
outlives its reason.

### `no-restricted-syntax` on control class names — one class per control

Scoped to `client/**`, this rule rejects `class: 'input'`, `'select'`,
`'form-select'`, `'input-sm'` and `'form-select-xs'` on an `h()` attrs object.
`form-input` is the canonical class for a text input, a `<select>` and a
`<textarea>`; size and role modifiers ride along next to it
(`form-input form-input-sm font-mono`).

The rejected spellings were never a competing style — they were **undefined**.
`.form-input` in [`client/styles/app/components.css`](../../client/styles/app/components.css)
is the only place a control is drawn; `.input`/`.select`/`.form-select` had no
rule anywhere except three layout-scoped ones (`flex: 1`, `width: 100%`). A view
that reached for one shipped a browser-default control — 2px inset border,
square corners, 21px tall — next to styled neighbours. That is why this is a
gate and not a style preference (A7.16 cluster 10).

It is a syntax rule rather than a greptest because the selector can bind to the
`class:` property specifically and match **whole tokens** only: `input-group`
and `select-all` are untouched, and the error lands on the construction site
instead of in a file:line list. Its honest boundary: `classList.add('select')`
and `className =` assignment are not covered — there are none in the tree, and
`.add('select')` is ambiguous with `Set#add`, so a rule there would buy false
positives and no burndown.

### `no-restricted-syntax` on the `h` parameter — one element factory

Scoped to `client/**`, this rule rejects `h` arriving as a **parameter**, as a
**destructured property** (in a parameter or out of a context object), or as a
**shorthand `{ h }`** handed to someone else. The only accepted form is
`import { h } from '…/lib/dom/index.js'`.

`h()` has exactly one implementation —
[`client/lib/dom/index.js`](../../client/lib/dom/index.js) — and no shadow implementations.
Even so it used to reach the rest of the client in three spellings at once:
positional (`createModal(h, opts)`, 153 call sites), an opt-in option with a
default (`h = defaultH`, 7 helpers), and `{ h, … }` pass-through plumbing
across 167 of 503 client modules. Canonical form and injected form sat at
parity, so every new modal-shaped helper had to pick which of the three to copy
(A7.33).

The **allowlist is empty**, `client/lib/dom/index.js` included: the factory is a
function _declaration_ there, never a parameter. Whole-token by construction
(`[name='h']` / `[key.name='h']`), so `hue`, `height` and `hsl` are untouched,
and a geometry `{ h: rowH }` — a value property, not a shorthand — stays legal.
Its honest boundary: a non-shorthand `{ h: someFactory }` is not covered, but
no callee can accept it any more, so it would be dead data rather than a second
spelling.

[`tests/h-parameter-gate.test.js`](../../tests/h-parameter-gate.test.js) pins
each restricted shape, both legal look-alikes, and that the client is clean —
so a plain `npm test` catches a reintroduction without the lint pass having run.

### `no-restricted-syntax` on `document.createElement` — one element factory, one head-asset recipe

Scoped to `client/**`, this rule rejects `document.createElement(...)`. Elements
are built with `h()`; head assets — a `<style>`, `<link rel=stylesheet>` or
`<script>` in `document.head` — go through
[`client/lib/dom/head-assets.js`](../../client/lib/dom/head-assets.js)
(`ensureStyle` / `ensureStylesheet` / `ensureScript`), and the three third-party
font providers through
[`client/lib/theme/font-assets.js`](../../client/lib/theme/font-assets.js).

`h()` from `client/lib/dom/index.js` is the first frontend rule in `AGENTS.md` and was
the last one with no mechanical backing: widespread `h` imports alongside surviving raw `document.createElement` sites (B150). The survivors were
largely **one recipe written five times** — create the tag, set a property or
two, dedupe on an `id`, append to the head — and the copies had drifted on the
one detail that has to agree, the id. The same Google stylesheet was requested
as `gf-preview-<slug>` by two modules and `google-font-preview-<slug>` by a
third, so the "already in the DOM?" check missed and the browser fetched it
twice. Deriving the id in one place is what makes the dedupe real.

`<canvas>` is **not** an exception: `h('canvas', { width, height })` sets the
same reflected content attributes the two offscreen-canvas sites used to assign
directly.

Boundary: **`document.createElementNS` is untouched**. `h()` itself calls it for
SVG tags, and `client/lib/slide-runtime/likert.js` builds SVG through a local
`svgEl()` helper for the shape attributes `h()` does not model.

Only [`client/lib/dom/index.js`](../../client/lib/dom/index.js), where the factory is implemented, is exempt.

[`tests/create-element-gate.test.js`](../../tests/create-element-gate.test.js)
pins each restricted shape, the two legal look-alikes, the exact exemption list,
and that the client is clean.

### `no-restricted-syntax` on handle keys — one teardown word, one element word

Scoped to `client/**`, this rule rejects `destroy`, `teardown`, `cleanup` and
`element` as **object-literal or destructuring keys**. A client factory hands
back one shape: `{ el, detach }` — the DOM node it built, and the function that
unwires it again.

Both halves of that handle had grown a second spelling. The disposer was
`detach` 24 times, `destroy` 17, `teardown` 4 and `cleanup` 1 — 46 sites, four
names, one meaning. The node was `el` 121 times and `element` 29. Inside a
single directory, `views/editor/modals/share-modal/`, `collaborators-section.js`
returned `{ element, detach }` while every sibling returned `{ el, detach }`
(B150).

`detach` wins on plurality, and because it is the exact antonym of the verb
that already names the other half of the lifecycle: `attachThumbScale`,
`attachSwipeNavigation`, `attachMentions`, `attachStageScale`, plus the
`detachers` arrays the views already collect disposers into. `el` wins 121 to
29 and matches `h()`'s own vocabulary.

**Key-shaped, not a whole-token identifier ban** — this is the boundary that
makes the rule safe. `.destroy()` is also a _third-party_ method: yjs's
`UndoManager` and `WebsocketProvider` and hls.js all expose one, and those
three call sites are their vocabulary, not ours. A `MemberExpression` is not a
`Property`, so the selector leaves them alone by construction rather than by
allowlist. Likewise `element` stays legal as a local variable or a DOM-spec
noun.

`close` (37 sites) and `stop` (4) are deliberately **not** gated. Both name
something a caller can undo — a user action on a modal, halting a stream or a
timer — which a teardown is not.

There are no exceptions to the teardown-key gate.

[`tests/teardown-vocabulary-gate.test.js`](../../tests/teardown-vocabulary-gate.test.js)
pins each retired key, the canonical pair, the third-party `.destroy()`
boundary, the un-gated `close`/`stop`, that the DOM factory also follows the teardown vocabulary, and that the client is clean.

### `no-restricted-syntax` on the `nav` parameter — one router singleton

Scoped to `client/**`, this rule rejects `nav` arriving as a **parameter**, as a
**destructured property** (in a parameter or out of a context object), or as a
**shorthand `{ nav }`** handed to someone else. The only accepted form is
`import { nav } from '…/lib/state/router.js'`.

`nav` is one export of
[`client/lib/state/router.js`](../../client/lib/state/router.js) — a module
singleton that pushes history state and re-renders. Exactly one file imported
it, `client/app.js`; from there it was threaded as an option through the client module graph
to reach 54 call sites, sometimes four levels deep, in four spellings at once:
`nav?.(x)` (54), `if (typeof nav === 'function') nav(x)` (3), `if (nav) nav(x)`
(1) and bare `nav(x)` (1). A fifth alias, `onNavigate: (path) => nav?.(path)`,
wrapped the same function for the notification bell and activity feed (B150).

The optional chaining was the tell, not caution. `app.js` handed `{ nav }` to
`renderFollow`, `renderShareViewer` and `renderPresentWindow`, none of which
destructured it — the defensive `nav?.` was covering for a wire that had
already been cut, and the two `else` fallbacks behind it
(`location.href = dest`) were dead code that no call site could reach.

Restricted as a parameter/destructuring shape rather than a whole-token
identifier ban (the `overlayClosers` treatment), because `nav` is also a
legitimate **local** name for a `<nav>` element — `const nav = h('nav', …)` in
`views/list/sidebar.js` and `views/share-viewer/index.js`. Those are plain
declarators and stay legal;
only taking or passing `nav`, where it can mean nothing but the router, is
restricted. `navigator` and `navUrl` are untouched by construction
(`[name='nav']` / `[key.name='nav']`).

The **allowlist is empty**, `router.js` included: `nav` is a function
_declaration_ there, never a parameter.

[`tests/nav-parameter-gate.test.js`](../../tests/nav-parameter-gate.test.js)
pins each restricted shape, both legal look-alikes, the empty allowlist, and
that the client is clean.

### `no-restricted-syntax` on `overlayClosers` — one overlay register

Scoped to `client/**`, this rule rejects the identifiers `overlayClosers` and
`openOverlayClosers` outright — as a parameter, an options property, a
destructured binding, a locally owned `new Set()`, anywhere.

The set of "close functions of everything currently open" was the optional 4th
positional argument of `openModal`/`confirmModal`/`promptModal` and travelled as
pass-through plumbing through the client module graph. Being **optional** is what made it
worse than the `h` thread above: a caller that forgot it still compiled, still
opened its modal, and silently dropped that overlay out of close-all — nothing
at the call site showed which half of the tree remembered.

[`client/lib/dom/modal.js`](../../client/lib/dom/modal.js) now keeps the
register itself: `registerOverlayCloser(el, close)` and `closeAllOverlays(doc)`
over a `WeakMap<Document, Set>`. `createOverlay` registers on show and
deregisters on close, so every overlay built through the helpers is in it by
construction; a hand-rolled popover (the layout switcher) calls
`registerOverlayCloser` directly. Keying on `Document` rather than a bare module
singleton keeps the presenter's second window — and each jsdom test — on its own
register (D44).

Restricted as a whole-token **identifier** rather than a parameter shape,
because the old spelling appeared as a parameter, an options property, a
destructured binding and a shorthand pass-through all at once: the name itself
is the thing that must not come back. The **allowlist is empty**, `modal.js`
included — its own state is named `overlayClosersByDocument`, which the rule
leaves alone (whole-token).

[`tests/overlay-closers-gate.test.js`](../../tests/overlay-closers-gate.test.js)
pins each restricted shape, the legal look-alikes, and that the client is clean.

### `no-restricted-syntax` on empty catches — no silent failures

Scoped to `server/**`, `client/**` **and `shared/**`** (widened to the client
by B150, to shared by B178), two selectors reject the silent swallow in both
its shapes:

- **`.catch(() => {})`** — a background promise that drops its rejection into
  an empty callback produces the one failure you cannot debug: no log line,
  no stack, nothing that says anything went wrong. It hid v1 request/AI-usage
  tracking failures and every live-session broadcast error (B106).
- **`try { … } catch {}`** — the synchronous twin. When the gate reached the
  client, ~270 of 849 client catch sites swallowed without a stated reason —
  and a client-side failure is exactly what a bug report cannot reconstruct.

Accepted forms, all named:

- [`fireAndForget(promise, label)`](../../server/utils/fire-and-forget.js) —
  the server default. Keeps an unhandled rejection from killing the process
  (Node's `--unhandled-rejections=throw`) and leaves a labelled `log.error`
  behind.
- `ignoreRejection` — the deliberate opposite, for a rejection that is an
  expected _and_ frequent outcome where a log line would be noise (today: two
  Puppeteer request-interception calls on a page that closed mid-flight).
  Named rather than anonymous so every silent swallow is one `grep` away.
- [`disposeAll([...])`](../../client/lib/dom/disposal.js) — the client
  disposal/teardown form. Runs every disposer best-effort, in order, and
  records each failure through `debugLog` instead of a per-handle empty catch.
- A catch body that records the failure —
  [`debugLog(label, err)`](../../client/lib/state/debug.js) on the client — or
  handles it, or an inline `eslint-disable` with the reason after `--`.
- **Not throwing in the first place** — the shared form, and the one that
  retired most of that tree's burndown. `new URL()` is a throwing parser, so
  nine of `shared/`'s ten empty catches were a `try` around "not a URL, carry
  on". [`parseUrl()`](../../shared/url-host.js) converts the throw to a `null`
  return once, and the call sites branch instead of catching (B178).

`shared/**` runs in **both** environments, so neither `fireAndForget` nor
`disposeAll` is importable there: its remedy is a sentinel-returning helper as
above, or `console.warn` with a `[module]` prefix — the trace its registry and
sanitizer already use. Its rule set is therefore stated separately, and the
`shared/organization-role.js` exemption (which may read `user.isAdmin` raw)
**re-states** the silent-failure rules rather than switching
`no-restricted-syntax` off, for the same replace-not-merge reason as
`server/config/**` below.

The **allowlist is empty**, `server/config/**` included — it is exempt from the
env-accessor rules in the same block, so the selectors are re-stated for it
(flat-config rule entries replace per rule name rather than merge).

The rule's honest boundary: it reads the AST, where a comment is not a
statement, so `.catch(() => { /* why */ })` and `catch { /* ignore */ }` count
as empty. That is deliberate — a comment does not survive into a log, and a
bare "ignore" states no reason.

### `no-restricted-syntax` on `void someCall()` — no unguarded rejections

The other half of the same gate, with the same `server/**` + `client/**` +
`shared/**` scope. The empty-catch rules above catch the _silent_ swallow; this one
catches the _absent_ catch.

`void doThing()` reads as a deliberate decision and is the opposite of one: it
discards the promise without attaching anything, so a rejection is unhandled —
and under Node's default `--unhandled-rejections=throw` that takes the whole
process down. Strictly worse than hiding the error, and invisible to the
empty-catch selector, which looks for a `.catch` that is not there.

It was also a **false signal half the time**. Of the 50 sites this rule retired
(B111), 16 applied `void` to a _synchronous_ call — `broadcastToPresentation`,
which writes to open SSE responses and returns `undefined`. There was no promise
to discard, so the operator said "deliberately un-awaited" about something that
was never awaitable.

Accepted outcomes, in order of how often they apply:

- `fireAndForget(promise, label)` — the server default, same primitive as
  above. On the client, a `.catch` that records the failure (`debugLog`).
- `.catch(ignoreRejection)` — expected _and_ frequent rejections only.
- **Nothing at all** — when the callee is synchronous, or async but handles
  every rejection itself (the notes autosave documents exactly that). Drop
  the `void`; a bare expression statement is the honest spelling.

The **allowlist is empty**, `server/config/**` included. `void 0` and other
non-call operands are untouched: the selector requires a `CallExpression`
operand.

### `no-restricted-syntax` on `.isAdmin` — the workspace-scoped admin gate

Scoped to `client/**`, this rule rejects any member access named `isAdmin`.

Two role systems meet on the user object and they are not the same thing.
`user.isAdmin` comes from `users.role` and is **instance-wide**;
`user.organizationRole` is the membership role in the organization the session
is currently in, and only exists in multi-workspace mode. Gating UI on the
instance flag alone means an admin of organization A keeps every destructive
affordance the moment they switch to organization B — the delete button on a
shared image, the Q&A remove button, the raw-JSON editor.

[`isOrganizationAdmin(user)`](../../shared/organization-role.js) is the
conjunction: instance admin **and**, where a membership exists, `admin` or
`owner` of the active organization. Without a membership role it collapses to
the old check, so single-workspace instances (and the dev bypass and the
sandbox) are unchanged.

The helper predates the rule and was losing: at the time the gate went up, four
call sites used it against **ten** that read `.isAdmin` raw (B144). The rule is
what makes the helper the default rather than the minority.

Restricted as a **MemberExpression** rather than a bare identifier, because the
name is legitimate in every other shape: `{ isAdmin }` destructuring, a jsdoc
`@param {boolean} isAdmin`, and prop-threading
(`isAdmin: isOrganizationAdmin(user)`) all pass. Only the read off an object —
which is always a gate — is rejected.

The rule covers `client/**` **and `shared/**`**: the helper moved to
`shared/organization-role.js` (B171), and a rule that stopped at the client
tree would have left the raw flag freely readable in exactly the place the
gate now lives. The allowlist is exactly one file:
`shared/organization-role.js`, where the helper reads the instance flag in
order to narrow it.

Server-side `.isAdmin` reads are **out of scope and correct**: instance-scoped
APIs (admin users, email, integrations, API keys, analytics) check the instance
role on purpose. Where a server route is organization-scoped but still gates on
the instance flag, that is a separate defect from this rule.

### `no-restricted-syntax` on `'nl'` / `'en-GB'` — one deck-language axis

Scoped to `client/**`, this rule rejects the two legacy deck-language codes as
bare string literals.

The **deck-language axis** — what language a deck can be written, stored and
translated into — is one open list, `TRANSLATION_LANGS` in
[`shared/i18n-utils.js`](../../shared/i18n-utils.js), with one membership test,
`normalizeLang()`. It did not used to be. It was a two-value enum
(`['nl','en-GB']`) declared in **five** places, with a sixth hardcode in
`getLang()` and a seventh as a `Set` in the deck-settings picker, above an
accessor (`getSupportedLangs`/`setSupportedLangs`) whose setter filtered its own
input back down to that pair — so the configurability the admin UI advertised
could never work. Around it sat **206** bare literals in 62 client files, each
answering "is this a language?" or "what is the default?" privately.

The remedies, all from `shared/i18n-utils.js`:

| you were writing                      | write instead                        |
| ------------------------------------- | ------------------------------------ |
| `x === 'nl' \|\| x === 'en-GB'`       | `normalizeLang(x)`                   |
| `x \|\| 'nl'`                         | `x \|\| DEFAULT_DECK_LANG`           |
| `for (const l of ['nl','en-GB'])`     | `for (const l of TRANSLATION_LANGS)` |
| `['nl','en-GB']` as a shipped default | `DEFAULT_SUPPORTED_DECK_LANGS`       |

A literal cannot say which axis it means, so **both** codes are restricted and
the selector matches the string value exactly — `nl-NL`, a `class:` token
containing `nl`, and `en-GB-oxendict` are untouched.

Note the rule is about the **deck** axis. `'nl'` as a **UI locale**
(`client/i18n/nl/`, twelve manifest locales, tier-gated) is a different
vocabulary that happens to share a spelling; those modules sit on the allowlist
rather than being rewritten. The two axes also stopped sharing a query key:
`?lang=` is the deck language, `?locale=` is the interface (D61) — before the
split, a shared editor link carrying `?lang=nl` switched the recipient's whole
interface to Dutch.

`deckLangLiteralAllowlist` in `eslint.config.js` names the files that still
carry literals, each under one of two reasons: **bilingual chrome** (the paired
alt-text inputs, the translate modals, the viewer's fixed NL/EN link pair —
widening those to N languages is a UI design job, tracked separately) and
**UI-locale axis**. The editor's own NL⇄EN toggle used to head that list; it is
now a language menu over every version the deck has (B182, phase 2).
The list may only shrink: `tests/deck-language-axis.test.js` fails when an entry
stops matching a real literal, so a cleaned-up file cannot quietly keep its
exemption. That same test pins the other two gates — one definition site for the
axis, one client module reading `?lang=`.

### The suppressions baseline (burndown)

The first run surfaced **397 `no-unused-vars`** and **10 `no-useless-escape`**
pre-existing violations. Rather than fix ~400 things in the setup change (huge,
unreviewable) or downgrade the rules to warnings (no regression protection),
those existing violations are recorded in
[`eslint-suppressions.json`](../../eslint-suppressions.json).

The same move recurs when a gate widens: the gate on empty catches and `void`
in `client/**`, plus the `try {} catch {}` selector everywhere, surfaced ~490
pre-existing silent catches, and they were baselined as `no-restricted-syntax`
suppressions after burning down the presenter teardown cluster (B150). One
caveat that count carries: suppressions match per file + rule name, so a file
with suppressed `no-restricted-syntax` entries can absorb that many violations
of _any_ restricted-syntax selector. The burndown shrinking to zero is what
closes that gap.

What this buys:

- The rules stay at **`error`**, so **new** violations fail CI. Regression is
  blocked from day one.
- The existing violations are an explicit, shrinking **burndown list**. Most of
  the `no-unused-vars` entries are genuinely dead code (unused imports, dead
  locals) — exactly the backlog the "dead-exports sweep" in the planning TODO
  drives to zero.

Working the burndown:

```sh
# See what's still suppressed and where.
cat eslint-suppressions.json

# After removing dead code, prune entries that are no longer needed.
npx eslint . --prune-suppressions
```

Never _add_ to the suppressions file to make a red build green — fix the code.
The file only shrinks.

## The advisory pass (`npm run lint:deadcode`)

Two halves, run back to back:

- **Dead exports** — [`scripts/lint-dead-exports.js`](../../scripts/lint-dead-exports.js),
  a plain Node scan (`npm run lint:deadexports`). It builds a static import graph
  over `git ls-files` and reports every export in `client/ server/ shared/
scripts/` that no tracked module imports.
- **Import cycles** — [`eslint.deadcode.config.js`](../../eslint.deadcode.config.js)'s
  `import-x/no-cycle`.

**Why the export half is a Node script, not an ESLint rule.** It used to be
`import-x/no-unused-modules`, but ESLint 10 removed the `FileEnumerator` API that
rule depends on, so under this repo's ESLint 10 it became a **silent no-op** —
zero unused exports reported, with only an easy-to-miss "rule disabled" notice
(B47). A gate that silently reports nothing is drift, so the mechanism moved
in-house, matching `lint:deadcss` and `audit-codebase.js`, and is now immune to
ESLint major bumps. `import-x/no-cycle` still works on ESLint 10 and is precise,
so it stayed in the ESLint config.

**This is a triage tool, not a gate.** The export scan over-reports because the
app loads a lot of code by directory scan and string-keyed registry (route
dispatchers, DB migrations, slide-type registries, MCP tools) — those exports
have no static importer but are reached at runtime. Treat every hit as a
_candidate_ and confirm it by hand against the reachability method in the
dead-code audit brief before deleting anything. The import-cycle hits, by
contrast, are precise.

The scanner is deliberately generous about what counts as _used_ (the safe
direction is "alive"): a named/default/namespace import, a re-export, and a
dynamic `import('…')` or JSDoc `{import('…')}` type ref all keep an export
alive, and importers anywhere in the tracked tree count — including tests and
`capture/`, so a test-only export is not flagged. That is why its candidate
count is a fresh baseline and not comparable to the old `no-unused-modules`
numbers.

**Hand-verification does not stop at this repo's edge.** Some exports have their
only consumer in a _sibling_ repo: `deckyard-website`'s docs generator imports
several `shared/slide-types/` modules directly, so a sweep that greps only this
repo sees a module-local const where a live contract sits. That is not
hypothetical — sweep #536 demoted `SLIDE_STRUCTURES` and the website generator
crashed on it, twice in one day (#558/#559 restored it plus
`SLIDE_RUNTIMES`/`LIVE_INTERACTIONS`).
[`tests/cross-repo-consumer-exports.test.js`](../../tests/cross-repo-consumer-exports.test.js)
pins every module that generator reads, as a deliberately hand-written statement
about that consumer; removing an entry there means coordinating with
`deckyard-website` first (a `_meta` briefing), never editing the list to make a
sweep pass. If a second external consumer ever appears, give it its own pinned
list the same way.

## The dead-CSS gate (`npm run lint:deadcss`)

Script: [`scripts/lint-dead-css.js`](../../scripts/lint-dead-css.js). Where
`lint:deadcode` counts unused JS _exports_, this counts CSS class selectors that
no source file references — the blind spot that let `.editor-form-header-left`
survive a header-row removal (#393) unnoticed.

**A gate, and deliberately conservative** (B191). Class names here are
_composed_ (`slide-bg-${id}`, `is-${state}`, `tf-align-${x}`, `renderHtml`
template builds), so a naive scanner flags every composed class as dead and is
worse than nothing. The scanner therefore errs towards **alive**: it harvests
every class-shaped token from `client/**` + `shared/**` + `server/**` as "used"
and reports a selector only when it cannot account for it. Under-reporting is the
intended failure mode; over-reporting is the one that would make the gate
untrustworthy.

It shipped report-only on purpose and stayed that way while the backlog was
triaged (#1041–#1050 took the report from ~124 to zero). A clean report that
nothing enforces goes stale the week after, so the exit code is now real.

**A composed name must be assemblable, not merely prefixed.** The first cut
treated any static chunk before a `${` as a live prefix and absolved every name
starting with it. That is an unbounded wildcard, and `slideRootClass()` writes
`` `slide-${canonicalTypeName(name)}` `` — so `slide-` became a live prefix and
the **entire slide layer** was declared alive sight unseen. The dead half of
`00-patterns.css` never reached the report; #1037 had to lean on grep and a
render sweep instead. The same loophole let junk tails (`c`, `n`, `v`, `row`)
harvested from unrelated template literals whitelist whole families. So a class
counts as composed only when the interpolated part is a **value the source
actually writes**:

| Build                                  | Evidence   | Alive when                                   |
| -------------------------------------- | ---------- | -------------------------------------------- |
| `` `slide-bg-${id}` ``                 | prefix     | the remainder is a harvested token…          |
| `` `chart-slice-${i % 8}` ``           | prefix     | …or a run of digits (an index hole)          |
| `` ` ${base}--${t}` `` (`partials.js`) | infix `--` | both sides of the joint are harvested tokens |

A two-hole build leaves no usable prefix at all (the chunk before the first hole
is whitespace), so the separator between the holes is the evidence. Only runs of
two or more separators count: a single `-` joins nearly every class in the tree,
and accepting it would rescue any hyphenated selector whose halves happen to
appear as strings somewhere.

**`server/**` is in the corpus** because eighteen of its modules write class
attributes (export, embed, published pages, the PNG/PDF renderers) and because
the enum members that fill client-side holes live there —
`analyze-category-${cat}` draws its categories from
`server/utils/ai/analyze-presentation.js`.

**`client/vendor/**` is not.** Vendored bundles are not our source, and the
harvester demonstrably desyncs inside them: the quoted-string pass loses its
place in the 300 KB single line of `katex.min.js`, so the `"katex-error"` literal
in there never reached the evidence set anyway. Half-reading vendor buys false
confidence — a genuinely dead selector can hide behind "vendor probably writes
it". Excluding it is also what made the eight Prism token types (`.operator`,
`.prolog`, …) visible: they were being absolved by the grammars, and are now
named explicitly instead.

**Tokens are cut on any non-`[\w-]` run, not on whitespace.** The two commonest
ways a class is named here are `class="a b"` inside a larger string and
`querySelector('.a .b')`; splitting on whitespace yields `class="a` and `.a`,
neither of which is a class token, so both classes read as dead. Class
attributes are additionally harvested straight from the raw text, because the
string scanner desyncs on quote characters inside a regex literal on the same
line. Those two together account for 28 of the 164 the first cut reported.

Two properties worth knowing:

- **It measures `git ls-files`, not the working tree.** A class used only by an
  untracked scratch file still counts as dead — otherwise "green for the author"
  is not "green in CI" (the #413 lesson).
- **A hit is still a candidate, not a verdict.** Verify before deleting: a fully
  dynamic `class` built from a variable the scanner cannot see is a false
  positive, and so is a class written outside the corpus.

### The survivors allowlist

[`dead-css-allowlist.json`](../../dead-css-allowlist.json) maps a class name to
`{ kind, reason, see }`. Only a writer **outside the scanned corpus** earns an
entry, and there are exactly two:

| `kind`              | Who writes the class              | Example                                                                               |
| ------------------- | --------------------------------- | ------------------------------------------------------------------------------------- |
| `vendor-emitted`    | a vendored library, at runtime    | Prism's `class="token operator"`, KaTeX's `.katex-error`                              |
| `author-vocabulary` | deck content and fork stylesheets | the `on-surface-*` names from [`nested-surfaces.md`](../reference/nested-surfaces.md) |

There is deliberately no third kind for "the scanner is confused" — that is a
scanner bug to fix, not a selector to excuse.

Every field is required and checked: an entry with an empty `reason`, a missing
`see` or an unknown `kind` fails the gate, because a bare list of names is the
tolerance creep the allowlist exists to prevent. The long argument for a survivor
lives in a comment at the CSS rule itself; the entry points at it rather than
duplicating it.

The list is **stale-guarded in both directions**. An entry whose selector no
longer exists, or whose selector the harvester now accounts for, fails the gate —
in both cases the fix is to delete the entry, and the gate is green afterwards
because there is nothing left to excuse. So the list can only shrink by decision,
never grow by neglect.

### Where it runs

`tests/dead-css-gate.test.js` runs the same scan inside `npm test`, which is what
CI runs — the same place the other CSS gates hang (`css-spacing-tokens`,
`slide-css-tokens`), so a red mark reads as "a stylesheet grew an orphan" without
opening the run. `npm run lint:deadcss` is the identical check as a standalone
command, with a report you can read; `tests/lint-dead-css.test.js` unit-tests the
scanner and the allowlist audit against an injected reader.

## The comment-refs gate (`npm run lint:comment-refs`)

Script: [`scripts/comment-refs.js`](../../scripts/comment-refs.js), logic in
[`scripts/lib/comment-refs.js`](../../scripts/lib/comment-refs.js). A comment
that points somewhere sends the next reader there, so two kinds of pointer are
held to account:

- **A path to a deleted file fails.** A comment names a file that does not exist
  now but once did in this repo, by `git log --no-renames --diff-filter=D` (a
  rename counts as a deletion). Matching is by tail, so `lib/dom/segmented.js`
  written from inside `client/` is found. A path that never existed here points
  at another repo or the private planning tree and is left alone. Point the
  comment at where the code lives now, or drop the history: where code came
  from belongs in git, not in the comment.
- **Item numbers only go down.** Per file, the number of comment lines with an
  item number (`#123`, a kwestie key such as `DY-12`, or a planning code)
  may not rise above [`comment-refs-baseline.json`](../../comment-refs-baseline.json).
  A new constraint is written as the constraint. A file with fewer lines than
  its ceiling fails too, until `npm run -s lint:comment-refs -- --apply`
  lowers the baseline in the same PR; a renamed file takes its entry along.

Frozen files that must keep naming a deleted file (a migration that shipped)
sit in `DEAD_PATH_EXCEPTIONS` in the lib, each with a reason; an entry that
stops matching fails. The scope is `client/`, `server/`, `shared/`, `scripts/`,
`capture/`, `tests/` and `.github/`, minus vendored code, test fixtures and
what a fork owns (`custom/` and the paths in its `custom/fork.json`).

It needs the full history, so it refuses a shallow clone (exit 2) rather than
pass. CI runs it as the `comment-refs` job with `fetch-depth: 0`;
`tests/comment-refs.test.js` (in `npm test`) drives it on throwaway repos.

## Formatting (Prettier)

Formatting is deliberately _not_ ESLint's job: the gate config carries no style
rules. The repo is formatted with [Prettier](https://prettier.io) on its
defaults plus `singleQuote: true` (`.prettierrc`); `.prettierignore` mirrors the
ESLint ignore list and adds the tool-written files (`CHANGELOG.md`,
`package-lock.json`, the generated baselines under `tests/fixtures/export-metrics/`)
and the gitignored planning symlink (see `docs/developer/maintaining.md`).

- `npm run format` writes, `npm run format:check` gates in CI. There are no
  editor hooks and no lint-staged: CI is the gate.
- Generators that emit committed source (`scripts/generate-slide-*.js`) pass
  their output through `scripts/lib/format-generated.js`, so their byte-for-byte
  tests and the formatter agree on one spelling.
- The one-time repo-wide reformat is a single commit listed in
  `.git-blame-ignore-revs`. Run
  `git config blame.ignoreRevsFile .git-blame-ignore-revs` once per clone so
  `git blame` looks through it (GitHub's blame view honours the file by itself).
- `// prettier-ignore` is allowed where Prettier's output genuinely hurts
  readability (a hand-aligned table of constants), always with a reason on the
  line above. Every ignore is an exception, not a second style.

## Cadence — what runs when

- **`npm run lint` (gate): every push/PR, automatically.** CI runs it before the
  tests; you don't run it by hand except to check your own change.
- **`npm run lint:deadcode` (advisory): periodically, by hand.** It can't be
  automated because it over-reports (see above), so it needs a human to run and
  triage every few weeks — and specifically at these moments:
  - when starting a cleanup/refactor session (it's the discovery tool for it),
  - after a large feature or a big deletion lands (that's when exports get
    orphaned and cycles appear),
  - as part of the periodic reorganization audit (the deep-reconcile pass).

  `npm run lint:deadcss` no longer needs that cadence — it gates on every push
  via `npm test`. Run it by hand only to read the report when the suite goes red.

  Each `lint:deadcode` run, also prune the burndown so it stays honest:

  ```sh
  npm run lint:deadcode          # triage the candidates + cycles
  npx eslint . --prune-suppressions   # drop suppressions that are now fixed
  ```

  The suppressions file should only ever shrink. If a run shows it could be
  pruned, prune it — a stale suppression hides real dead code behind an
  "already known" marker.

## Adding or tightening rules

- Prefer turning a rule on as `error` only if the current tree is clean or
  cheap to fix. Otherwise generate a suppressions baseline for it
  (`npx eslint . --suppress-rule <rule>`) and burn it down.
- The codebase carries dormant `eslint-disable-next-line no-console` /
  `no-bitwise` directives from before this config existed. `no-console` /
  `no-bitwise` are intentionally **not** enabled (server logging is legitimate),
  and `reportUnusedDisableDirectives` is off so those directives are left in
  place, forward-compatible if either rule is ever switched on.

Route modules import parameter extractors from `server/utils/request-validators.js`. ESLint refuses local function declarations or function-valued variables named `get*Params` under `server/routes/`, so a second extractor cannot quietly diverge from the shared request contract.
