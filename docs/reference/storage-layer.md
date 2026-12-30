# Storage layer

## Purpose & scope

The storage layer is everything under `server/storage/` — the seam between
route/business code and the database. It owns two jobs: **tenancy** (no query
runs without an explicit organization scope) and the **query contract** (one
Postgres-only backend reached by every facade through direct Kysely on
`getDb()` — there is no adapter class; B79/D34 stripped it). Route handlers
never touch SQL directly; they call a per-domain facade
(`server/storage/presentations/`, `server/storage/themes.js`, …) with a _scope_
as the first argument, and the facade runs its own Kysely queries.

This document maps the layer: the module inventory, the query seam, the
config (there is only one backend choice), how a facade signals failure, and
how the scope threads org-isolation through every call. It does not re-document the deck data format
([`deck-format.md`](deck-format.md)) or the isolation rules
([`tenant-isolation.md`](tenant-isolation.md)); it points at them.

## Module map

`server/storage/` holds **82 `.js` files** — 37 top-level facades/helpers and
the rest under 8 subdirectories. Rather than list all 82, this is the shape;
each path resolves.

**The seam (read these first):**

- `server/storage/scope.js` — defines and validates storage _scopes_, and
  reduces a caller scope to a `StorageContext` via `toStorageContext()`; the
  tenancy gate (see _Authz & tenancy_). Every facade calls this once, then
  passes the context down to its queries.
- `server/db/client.js` — the single Kysely handle. Every facade reaches
  PostgreSQL through `getDb()` directly (there is no adapter class; B79/D34
  stripped it), which throws before init so a premature query fails loud. It
  also holds `withDbGuard(fallback, fn)`, the availability guard every store
  wraps its queries in.
- `server/db/lifecycle.js` — the database lifecycle for consumers outside the
  storage layer (`initializeStorage` / `closeStorage`), thin lazy wrappers over
  `client.js`'s idempotent `initializeDatabase()` / `closeDatabase()`.
- `server/db/boot-check.js` — refuses to start while migrations are pending, or
  on an empty DB while legacy on-disk data still exists.

The three database-layer modules act for no organization, so they live in
`server/db/`, outside the storage scope convention (B665).

**Domain subdirectories** (each takes a scope as first arg):

- `server/storage/presentations/` — the deck facade + `crud/`, `slides.js`,
  `ownership.js`, `i18n.js`, `slide-notes.js`, `sandbox.js`, `sandbox-quota.js`,
  `cache.js`, `comments.js`, `subscriptions.js`, `ydocs.js`,
  `snapshot-identity.js`.
- `server/storage/share-links/` — token share links (`crud.js`, `guests.js`).
- `server/storage/live-sessions/` — live present/follow sessions (`sessions.js`,
  `sse.js`, `control.js`, `state.js`, `close.js`, `db.js`). See
  [`live-sessions.md`](live-sessions.md).
- `server/storage/user-organizations/` — memberships/roles (`memberships.js`) and
  organization CRUD (`organizations.js`).
- `server/storage/analytics/` — dashboard/aggregation/report/view-session
  storage (incl. the GDPR view-session path), behind an `index.js` barrel.
- `server/storage/cache/` — `permission-cache.js`.
- `server/storage/utils/` — not a store: the cross-store helpers behind one
  `index.js` seam (`parseJson`, `escapeLikePattern`, `dateColumnToDay` for the
  stored day of a `date` column in any server time zone, and the scope-first
  `getUserIdByEmail(scope, db, email)` from `helpers.js`). Slug generation and validation live in `shared/slug.js`, shared with the browser.
- `server/storage/identity-resolver.js` /
  `server/storage/identity-verification.js` — map an external identifier to a
  stable `users.id`, and check that every dual key still agrees (see
  _Identity dual keys_ below).

**Top-level facades** cover the remaining domains: auth/account
(`users.js`, `sso.js`, `magic-link.js`, `password-reset.js`, `api-keys.js`,
`api-usage.js`, `access-attempts.js`), instance telemetry
(`instance-health.js`, the one writer of `instance_health` —
[`instance-health.md`](instance-health.md)), presentation-adjacent
(`slide-locks.js`), collaboration/live (`collaborators.js`, `notifications.js`,
`activity-events.js`, `feedback.js`, `leads.js`, `questions.js`,
`interactions.js`, `follow-codes.js`), content
(`themes.js`, `font-families.js`, `custom-slide-types.js`, `settings.js`,
`email-templates.js`, `uploads.js`), publishing (`published.js` — the one
deliberately cross-org read, `getPublishedById`), and the reusable-content
shelf (`slide-library.js`, `slide-library-usage.js`, `collections.js`,
`image-library.js`, `tags.js`). Each facade maps its own snake_case rows
into camelCase API objects inline (there is no shared `mappers.js` module).

**The folder shape is the contract, and it is enforced.** A bare file
(`server/storage/tags.js`) is an undecomposed store; a folder's barrel
(`server/storage/share-links/index.js`) is the seam over a decomposed one, and
consumers never import a concern file directly.
`tests/module-layout.test.js` fails on the two shapes that break that
reading — a folder holding nothing but an `index.js`, and a multi-file folder
with no `index.js` — with no allowlist (A7.36, D57). A third rule in the same
file covers all of `server/`: no eponymous wrapper `P/X.js` beside a folder
`P/X/`.

## Data model

Schema lives in `server/db/migrations/` (**79 numbered migrations**,
`001_initial_schema.js` … `079_comment_author_identity.js`).
`001_initial_schema.js` creates the core: `organizations`, `users`,
`presentations` (the deck table), `presentation_versions`,
`published_presentations`, plus `follow_codes`, `present_sessions`,
`interactions`, `interaction_votes`, `feedback`. Later migrations add domain
tables — share links, collaborators, tags, themes, `custom_slide_types`,
`user_organizations`, `slide_collections`, analytics `view_sessions`, and the
2026-08 org-threading migrations (`062`–`065`) that carry `organization_id`
onto collaborators/owners. Roughly 45 distinct tables in total; each domain's
columns live with its facade and migration, not duplicated here.

### Identity dual keys

Ownership and ACLs used to key on an **e-mail string**. Migrations `062`
(collaborators), `063` (presentation owner/creator/editor) and `067`
(`user_settings`) put a nullable `users.id` column beside each of those e-mail
columns and backfilled it. Five pairs exist today:

| Table                        | id column            | e-mail column |
| ---------------------------- | -------------------- | ------------- |
| `presentations`              | `owner_user_id`      | `owner_email` |
| `presentations`              | `created_by_user_id` | `created_by`  |
| `presentations`              | `updated_by_user_id` | `updated_by`  |
| `presentation_collaborators` | `user_id`            | `user_email`  |
| `user_settings`              | `user_id`            | `email`       |

The **id leads and the e-mail is the fallback**, under one invariant: _id
present ⇒ the e-mail column equals that user's current address_. Facades that
write by id re-stamp the e-mail so the two never drift. A NULL id is a defined
state, not a defect — external collaborators, the shared `anonymous` settings
bucket and rows imported off disk stay NULL forever.

`verifyIdentityConsistency()` (`server/storage/identity-verification.js`) is the
per-row check of that invariant; it sorts every row into **linked**,
**external**, **unlinked** (id NULL while a `users` row exists — repairable by
re-running the migrations) or **mismatched** (id and e-mail name two different
people — the only hard defect). It is read-only, so re-running it is a no-op.
Two entry points, one implementation:

```sh
node scripts/verify-identity-migration.js           # after deploying 062/063/067
node scripts/verify-identity-migration.js --strict  # also fail on repairable rows
```

and `tests/pg/identity-verification.pgtest.js` in CI.

Identity deliberately does **not** live in `presentation_versions.
presentation_data`: `stripIdentityForSnapshot()` keeps it out of new snapshots
and migration `068` erased it from the old ones, so a deck's history cannot
stamp a person's address into every row or name a previous owner after a
transfer. `presentation_versions.created_by` is still a bare e-mail column —
that one has no id beside it yet.

## Flows

- **A scoped read/write.** Route handler builds a scope (org + actor) →
  facade validates it through `toStorageContext` (`scope.js`, wrapping
  `resolveScope`), which hands the adapter a `StorageContext` → the Postgres
  mixin runs a query filtered by `organization_id`. No org on the scope and no
  declared cross-org reason → `TypeError` before any SQL.
- **A deliberate cross-org read.** Published decks, share tokens and follow
  codes are authorized by the _token_, not the org. These go through
  `crossOrganizationScope(repoRoot, reason, …)` — the mandatory `reason` string
  makes `grep -r crossOrganization` a complete census of every unscoped path.
- **A list read.** A list that grows per organization is read one page at a
  time through **one contract** (D358, B819). In: `{ limit, cursor }` as
  query parameters (internal API and v1) or tool arguments (MCP). Out:
  `{ <collection>: [...], nextCursor }`, where `nextCursor: null` is the end;
  no `total`, `hasMore`, `offset` or `pagination` object. A screen that shows
  a count asks a separate count function. The order is fixed per list,
  `(<time column> desc, id desc)`, with the uuid `id` as the unique
  tiebreaker; there is no sort parameter.
  - `server/services/list-page.js` owns the transport: `parseListPage()`
    checks `limit` (1..100, a surface default at or below 50; out of range
    is a 400 `invalid` with `details.field = 'limit'`, never clamped),
    refuses `offset` (`details = { field: 'offset', use: 'cursor' }`) and
    decodes the opaque cursor, refusing one that is unreadable, from another
    list or made under other filters (`details.field = 'cursor'`). The
    cursor carries the order's name, a fingerprint of the normalized filters
    and the position; filters are sent again with every page. It grants
    nothing: every page applies the caller's scope again, so a cursor from
    org A used in org B yields only B's rows, and it is not signed.
    `listPageResult()` builds the output.
  - `server/storage/keyset.js` owns the query: `keysetPage()` adds
    `WHERE (<column>, id) < (:value::timestamptz, :id)`, the order and
    `LIMIT limit + 1`; `keysetRows()` splits off the extra row into the next
    position. The sort value leaves SQL as `<column>::text` and returns as
    `::timestamptz`, never through a JS `Date`: PostgreSQL keeps
    microseconds, a `Date` milliseconds, and rows inside one millisecond
    would be skipped or repeated. The column is NOT NULL, and the list's
    index is its scope columns followed by `(<column> DESC, id DESC)`.
  - A facade takes `{ limit, after }` (the decoded position, never the
    cursor string: storage does not know the transport) and returns
    `{ items, next }`. **Every predicate that decides whether a row belongs in
    the list is part of the query**; nothing is filtered after the LIMIT, so
    a page is short only at the end of the list. Stamping rows after the
    read (`canEdit`, display names) is fine, it removes nothing.
  - On the contract now: the notification inbox (`listNotifications`,
    `GET /api/notifications`), the deck list (`listDecks` in
    `server/storage/presentations/deck-list.js`: `GET /api/v1/presentations`
    and MCP `list_presentations` since B820, and the internal Home grid
    `GET /api/presentations` and `GET /api/presentations/shared-with-me`
    since B821) and the trash (`listTrashedDecks` in
    `server/storage/presentations/trash-list.js`,
    `GET /api/presentations/trash`, B821). The deck list's predicate (who
    sees which deck per `ownership`) is SQL, the same rule as the per-deck
    `belongsInCollection`; Home's two narrowing filters, `visibility` and
    `tags` (a deck carrying one of the named tags, compared on
    `lower(name)`), are in the same query. The trash's predicate is the
    per-deck `canRestorePresentation` in SQL (owner, maker or trasher by id;
    an admin or the auth-off operator sees all). `tests/pg/deck-list-page.pgtest.js`
    and `tests/pg/trash-list-page.pgtest.js` hold each pair equal. Without
    `limit` the deck query answers the whole list, which search (a result
    set in relevance order) still reads.
  - The libraries (B822), all through `server/services/library-lists.js`:
    the slide-library shelves and their trash (`listLibraryShelf` in
    `server/storage/slide-library.js`: `GET /api/slide-library/{personal,organization}`
    with `view`, `theme`, `type`, `tag` (every one), `lang` and `q` in the
    query, ordered `(created_at desc, id desc)` and in the trash
    `(trashed_at desc, id desc)`; `GET /api/v1/slide-library`, untrashed),
    the collection shelves (`GET /api/slide-collections/{personal,organization}`)
    and the image library (`listImageLibrary`: `GET /api/image-library` with
    `section`, `tag` and `q`; `GET /api/v1/image-library` with `search` and
    `category`). Their counts are their own queries: the shelf facets
    (`GET …/facets`: total, per slide type, per tag) and the image tags
    (`GET /api/image-library/tags`, `GET /api/v1/image-library/categories`).
    A collection's members come from `GET …/:id/slides`, bounded by the
    collection. `tests/pg/library-list-page.pgtest.js` carries the six
    checks for each. The backup (bulk export) reads them whole, without
    `limit`.
  - The activity feed (B823): `listActivityEvents` in
    `server/storage/activity-events.js`, behind `GET /api/activity` and the
    Home rail in `GET /api/home` (one parse, `parseActivityQuery`), ordered
    `(created_at desc, id desc)`. Which events a reader sees is in the query:
    an event on no deck for every reader of the organization, an event on a
    deck only when the reader may open that deck by id
    (`deckReadableExpression` in `deck-list.js`: the `all` terms over the deck
    in this organization, without the trash filter, because a trashed deck
    still opens by id). `tests/pg/activity-list-page.pgtest.js` holds it equal
    to `loadPresentationForActor`. The unread badge
    (`GET /api/activity/unread-count`) stays its own count.
  - The comments (B824), through `listComments` and `listRecentComments` in
    `server/services/comments.js`, ordered `(created_at desc, id desc)`. A
    deck's comments (`listComments` in
    `server/storage/presentations/comments.js`: the internal
    `GET /api/presentations/:id/comments`, the guest's
    `GET /api/share/:token/comments`, v1 and MCP `list_comments`) are paged
    by thread: a page holds top-level comments, each with all its replies
    (with `includeReplies`, every comment is a row). Each surface keeps its
    own gate (deck reader, or the guest of a link to that deck); the deck is
    part of the cursor's fingerprint. The recent comments across decks
    (`listRecentComments`, MCP `list_recent_comments`) join the deck and
    keep a comment only when that deck is on the reader's list under
    `ownership` (`deckListedCondition` in `deck-list.js`, the same terms as
    `listDecks`), leaving out organization-visible decks while sharing is off
    (`presentationCommentsEnabled`). `tests/pg/comment-list-page.pgtest.js`
    holds it equal to the comments on `listDecks`. The open count beside a
    deck's list stays its own count.
  - The rest (B825). A deck's viewer sessions (`listViewSessions`,
    `GET /api/presentations/:id/analytics/sessions`, `(started_at desc, id
desc)`, the date window in the fingerprint; the count is the overview's
    `totalViews`) and reports (`listAnalyticsReports`, `…/analytics/reports`).
    The analytics dashboard's decks (`listDashboardPresentations`,
    `GET /api/analytics/presentations`) in the deck order `(modified_at desc,
id desc)`; the old `sort` (`views`, `duration`, `recent`) is refused with
    `details.field = 'sort'`, a ranking by views being the dashboard's
    top-ten. Which decks a dashboard covers is one SQL subquery every
    aggregation filters on (`dashboardDeckIds` in
    `server/storage/analytics/dashboard.js`): owner by address, or a
    collaborator row with `edit`/`admin`, narrower than reading a deck.
    `tests/pg/analytics-dashboard-scope.pgtest.js` holds the decks and every
    aggregate equal to the id list it replaced. An organization's members
    (`listOrganizationMembers`, `GET /api/organizations/:id/members`, the
    membership's `(created_at desc, id desc)`, newest first) with the count
    on its own path (`…/members/count`), and the admin user list
    (`listUsers`, `GET /api/admin/users`). `tests/pg/remaining-list-page.pgtest.js`
    carries the six checks for these four.
  - The typeahead reads (`GET /api/tags/search`, `GET /api/users/search`)
    take their `limit` through `parseListLimit()`, the same 1..100 bound
    without a cursor. A list that reads a whole set does so on purpose and
    carries no row cap: an accidental `.limit(100)` once silently dropped the
    tail for any org past 100 items (B79, B85).
  - **The growth gate** (`tests/list-page-growth-gate.test.js`): every
    exported `list*` function under `server/storage/` builds its page with
    `keysetPage()`, or stands on the gate's closed list of lists bounded by
    nature with the reason why. The list only shrinks.
  - Outside the contract: typeahead and top-N reads (one bounded query, no
    next page), lists bounded by nature (collaborators, share links, api
    keys, themes, versions, …) and search results in relevance order.
- **Storage boot.** `initializeStorage()` (server/db/lifecycle.js) opens
  the shared Kysely pool via `initializeDatabase()`; it is idempotent, and
  `getDb()` throws `"Database not initialized"` before it has run.
- **Boot safety.** `server/db/boot-check.js` aborts startup if the DB is empty but legacy
  file data still sits on disk, so an accidental empty-DB boot cannot silently
  shadow real data.

## Config & flags

Storage selection lives in `server/config/database.js`:

- `STORAGE_MODE` — accepts exactly `postgres` (the default when unset).
  `storageModeError()` rejects anything else, with targeted messages for the
  removed `file` mode (→ unset the variable; there is no import path left) and
  the misspelling `postgresql` (→ `postgres`).
- Connection: `DATABASE_URL` **or** the discrete `DATABASE_HOST/PORT/NAME/USER/
PASSWORD` set (`DATABASE_URL` wins when both are present), plus
  `DATABASE_SSL`, `DATABASE_SSL_REJECT_UNAUTHORIZED`, `DATABASE_POOL_MIN/MAX`.
- `DEFAULT_ORGANIZATION_ID` — single-organization default org
  (`00000000-0000-0000-0000-000000000001`), used only where a scope is legitimately
  org-less (see below).

## Failure signalling

A storage facade answers in exactly one of three shapes, decided by what the
call _is_ — not by what it happens to have returned since it was written.

**Reads** — an export that answers a question about stored state (`get*`,
`find*`, `list*`, `count*`, `search*`, `aggregate*`) returns the value it was
asked for, `null` when there is no such thing, and `[]` for an empty
collection. Absence is not a failure; it is an answer, and the caller branches
on the value itself.

**Mutations** — an export that changes stored state returns
`{ ok: true, … }` on success and `{ ok: false, reason }` for **every**
non-throwing failure branch, including the trivial ones (a blank id, a missing
row, a lost race). It never signals failure with `null`, `undefined` or a bare
`false`. The success payload rides along on the same object
(`{ ok: true, question }`, `{ ok: true, controlEnabled }`), so a caller reads
one field to branch and one to use.

`reason` is a short snake_case token, drawn from the layer-wide vocabulary
before a domain-specific one is minted:

| `reason`         | Means                                                            |
| ---------------- | ---------------------------------------------------------------- |
| `not_found`      | The target row does not exist (or is not visible in this scope). |
| `invalid`        | The caller's input is malformed — blank id, unparseable field.   |
| `forbidden`      | The row exists but this scope may not change it.                 |
| `already_exists` | A uniqueness rule bites: that row, slug or variant is taken.     |
| `unavailable`    | The database is not reachable; the `withDbGuard` fallback.       |

A result may carry **`field`** next to `reason` to say _which_ input was bad:
`{ ok: false, reason: 'invalid', field: 'id' }`. It belongs to `invalid` and
nothing else — every other reason already names its own meaning — and
`storageError()` puts it on the wire as `details.field`.

Domain-specific reasons are fine where they carry information a route or UI
acts on (`slug_exists`, `last_owner`, `limit_exceeded`, `expired`). What is not
fine is a second spelling for a meaning that already has one.

### The register: one place a reason is minted

[`server/storage/reasons.js`](../../server/storage/reasons.js) holds `REASONS`,
the closed vocabulary. Every code the layer can answer is listed there with two
fields:

- **`status`** — the HTTP status it answers with. One reason, one status, on
  every route; a handler never picks its own.
- **`kind`** — `'caller'` (4xx, the request is at fault) or `'ours'` (5xx, the
  server is). `unavailable`, `database_error`, `create_failed`, `update_failed`
  and `write_failed` are the `'ours'` codes.

`getErrorStatus(reason)` in `server/utils/http.js` is the only reader, and it
takes **no default status**. A reason the register does not know is a hole in
our own vocabulary, not a malformed request: it throws outside production (so a
test, a dev run or CI fails on it) and answers `500` in production. Adding a
code means adding a register entry — there is nowhere else to mint one.

`tests/storage-reason-vocabulary.test.js` is the gate. It parses every
`{ ok: false, reason: '<literal>' }` under `server/storage/**`,
`server/routes/api/**` and `shared/**` and asserts membership, **with an empty
allowlist**; it
also refuses a code that is not a `snake_case` token, a `kind`/`status` pair
that disagrees, a register entry nobody mints, and any `getErrorStatus(reason,
<default>)` call.

**Throws** — programmer errors (a missing scope, an impossible argument) and
infrastructure failures raise. `toStorageContext()` throwing on an absent scope
is the canonical case. A caller is not expected to catch these; they are bugs
or outages, not outcomes. The one softened edge is `withDbGuard(fallback, fn)`
(`server/db/client.js`), which returns `fallback` instead of
throwing when the pool is down — pass `null`/`[]` from a read and
`{ ok: false, reason: 'unavailable' }` from a mutation, so the guard hands back
that call kind's own failure shape.

### Implementation status: the vocabulary (as of 2026-08-22)

**The vocabulary is closed, the gate is green with an empty allowlist, and no
route decides a status any more** (B104, PRs 1–3). Before it, `ERROR_STATUS_MAP` in `server/utils/http.js` covered 23
of the 91 codes the layer mints and the other 68 fell through to a `400`
default — so `createSlideCollection` answering `create_failed` because its
insert returned nothing reached the client as _"your request was malformed"_,
and never showed up on a dashboard watching 5xx. Two shape defects went with the
default: three `reason`s were English sentences (`'No device id provided'`),
which the envelope puts on the wire as the machine code clients branch on, and
five were `camelCase` (`bad_slideIndex`, `missing_questionId`). All eight are
now tokens from the register.

**The call sites followed** (B104 PR 2). The 25 `badRequest(res, <reason>)`
sites are gone — that form put the snake_case reason in the human `message`
field under a `bad_request` code, the inversion
[`api-error-format.md`](api-error-format.md) forbids — and so are the
hand-written status ladders, the six-line not_found/forbidden/else chains that
flattened every reason they did not name into a 400. Display copy moved to
per-route message maps (the `INVITE_FAILURE_MESSAGES` pattern in
`routes/api/collaborators.js`), where a status is not a thing a route can pick.
Both are gated in `tests/storage-reason-vocabulary.test.js`: `badRequest` at a
hard zero, the ladders against a documented exception list plus a shrink-only
burndown that is now **empty** — the last entry, the public `/api/v1` comments
route, has gone too: it reads `getErrorStatus()` and the openapi op grew the
`'500'` response that made the move honest (D52).

**The synonyms collapsed last** (B104 PR 3, D48; finished in D52). Seven codes
left the register first: `slug_taken` was a spelling of `slug_exists` and
`variant_exists` one of `already_exists`; `key_id_required` of
`api_key_id_required`; and `invalid_id`, `invalid_name`, `invalid_fields` and
`invalid_params` were four more ways of saying `invalid`.
The first three now ride as `field` on the result, which is strictly more than
the suffix carried — a client reads `details.field` instead of parsing a code —
and `invalid_params` guarded several arguments at once, so it said nothing
`invalid` does not.

The first collapse stopped there, on the argument that the remaining
`invalid_<thing>` codes "name a domain concept a UI acts on" (D48). **Measured,
that argument did not hold** (D52): not one route or client branched on a status
per code, and the display copy that keyed on them moved to the same `field` map
the first four already used. So the other 21 — `invalid_email`, `invalid_slug`,
`invalid_permission` and their kin — collapsed too. **`invalid` is now the only
code for "your input is bad", and it always carries a `field`.**

The **401** codes are deliberately not part of this: `invalid_password`,
`invalid_token`, `invalid_or_expired`, `invalid_or_revoked` and
`owner_not_allowed` (an API key whose owner may not act here) say the
credential does not hold, which is a different answer at a different status,
not a second spelling of malformed input.

That cut also gave the routes one emitter, `storageError(res, result, message?)`
in `server/utils/http.js`. A route that spread the result by hand would drop
`details.field`, so the gate refuses `jsonError(res, getErrorStatus(…), …)` under
`server/routes/**`. The share-access validators in `routes/api/analytics-track.js`
answered `{ ok: false, code, message }` until then; they say `reason` now, since
one meaning gets one field name. The service layer has the emitter's twin: `throwStorageFailure(result, message?)` in `server/utils/errors.js` turns the same result into an `AppError` for the contract's error handler to render (D254), so the facade's `{ ok, reason }` contract stays as it is and the service boundary is where a result becomes an exception.

### Implementation status: failure shapes (as of 2026-08-21)

**No mutation export signals failure with `null` any more.**
[`tests/storage-call-convention-burndown.json`](../../tests/storage-call-convention-burndown.json)
is `[]`, and `tests/storage-call-convention.test.js` stays on as a regression
guard: it fails on the first export that reintroduces the shape, and the list
is shrink-only, so a violation cannot be waved through by appending to it.

The sweep ran in three steps: the live-session surface (#825), the
interaction/feedback cluster, and the presentation trash/duplicate,
image-library and publishing exports. The two boolean-shaped verdicts the gate
could not see went with them — `deleteImageLibraryItem` and
`removePublishedEntry` now answer `{ ok: true }` / `{ ok: false, reason }`
rather than `true`/`false`. A boolean that is a _payload_ is untouched and
stays correct: `toggleImageFavorite` returns the new favourite state, not "it
worked".

Behaviour is pinned against a real database, both directions per export, in
`tests/pg/live-sessions.pgtest.js`, `tests/pg/live-interactions.pgtest.js` and
`tests/pg/storage-mutation-shapes.pgtest.js` — a static gate cannot tell which
branch PostgreSQL actually takes.

The gate is a syntax check with stated edges, not a proof, so drift it cannot
see is still drift rather than something the convention permits. It follows
delegation exactly one level and only in return position (`return helper(…)`
to a same-module private function), so a `null` reached through an imported
helper or stored in a variable first reads as clean. It only looks at exports
whose name starts with a mutation verb from its whitelist, so a new
state-changing verb must be added there before the gate sees it. And it cannot
judge `return false` at all, which is why the two boolean verdicts above needed
finding by hand.

The vocabulary followed the shape. The audience-facing interaction exports
(`voteInteraction`, `submitFeedback`) used to answer `bad_request` / `no_session`
/ `empty` — three spellings for meanings the table above already names (B93).
They now answer `invalid` for a blank slide or device id and for empty feedback
text, and they hand back whatever `ensureInteractionSlide` answered instead of
flattening it, so a session that is gone reads `not_found` and a pool that is
down reads `unavailable`. The follow routes map those through
`getErrorStatus()`, which is where the change is visible: a vanished session is
now a 404 rather than a 400, and a database outage a 503 rather than a 400. Both
are only reachable on a race — the handlers pre-check live-ness and the current
slide — and both are the honest status for what happened.
Those three spellings cannot come back: they are not in the `REASONS` register,
so the vocabulary gate refuses them (it superseded the flat blocklist that used
to live in `tests/storage-call-convention.test.js`).

One known gap sits outside the shape itself: several facades let a malformed
caller id reach PostgreSQL, which raises `22P02` on a `uuid` column instead of
the facade answering `invalid` — a throw where the convention wants a
non-throwing failure branch.

## Authz & tenancy

`server/storage/scope.js` is the enforcement point. Its rule: _a storage call
may not invent an organization the caller did not give it — there is no
fallback._ The entry points:

- `resolveScope(storageScope, operation, { allowCrossOrganization })` — validates the
  scope object and reduces it to `{organizationId, actorEmail, crossOrganization}`;
  throws on a bare-string/objectless scope or a missing org with no cross-org
  reason. Writes may never run cross-org.
- `crossOrganizationScope(repoRoot, reason, …)` — the only sanctioned unscoped
  read path (token-authorized).
- `singleOrganizationScope(repoRoot, entryPoint, …)` — org-less entry points (CLI,
  stdio MCP, maintenance) resolve to `DEFAULT_ORGANIZATION_ID` **only** when
  `isMultiOrgEnabled()` is false; otherwise it throws.
- `jobScope(jobData, operation)` — background jobs carry `organizationId` in the
  payload, else fall back to `singleOrganizationScope`.

Two facades hold per-instance tables with no organization column and take no
scope: `api-usage.js` (quota per API key) and `instance-health.js` (surface
counters, D246). A scope would state an organization their queries have
nothing to bind to; see [`storage-scope.md`](storage-scope.md) § _Instance
telemetry takes no scope_.

The scope says _which organization_; it does not say _who may do what_. That
is not the facade's (D252): a by-id deck load for a person goes through
`loadPresentationForActor(scope, identity, id, { access })` in
`server/services/presentations.js`, which loads through the facade, asks the
deciders and throws `NotFoundError` (no row in this scope) or `ForbiddenError`
(the row is there, the right is not; D255). Every contract's adapter
(`withPresentationAuth`, v1 `getPresentationWithAccess`, MCP
`loadPresentationChecked`) calls it and only renders the refusal (B519).

The full isolation model (hosting shapes, `MULTI_ORG_ENABLED`, rules
R1–R3) is in [`tenant-isolation.md`](tenant-isolation.md); it is not repeated
here.

## Implementation status (as of 2026-08-21)

Postgres is the **only** backend today. The file/JSON backend was removed during
1.x, and the adapter class that had abstracted over the two went after it (B79,
D34): every facade now reaches PostgreSQL through direct Kysely on `getDb()`,
and `STORAGE_MODE` accepts only `postgres`. This is the beta stance — one
canonical backend, one canonical way to reach it, no compatibility shim for the
old on-disk store and no abstract base kept alive for a second backend that does
not exist. If one is ever reintroduced it would grow its own seam then; nothing
in the tree carries that weight today.
