# Publication editions

How a deck becomes an immutable edition, and what the database promises about it. The bytes an edition stores are made by the edition-input preparer ([renderer-bundle.md § The edition input](renderer-bundle.md#the-edition-input)); this page is about keeping them.

**Status:** every publish makes an edition (T1.5). The internal and v1 publish routes call `publishEdition()`, unpublishing revokes the deck's editions, and the old `/p/:id-:slug` links redirect to the first edition the one-off conversion made of their deck. The flow around it (routes, feed, Public tab, conversion) is [publishing.md](publishing.md); an authoring surface for a single edition's revocation follows later (T1.6).

## Media and upgrade readiness

**v1.94.0 upgrade blocker:** its preparer reads only local served files. An installation with S3 uploads must postpone the edition cutover until it has a release containing the provider-aware preparer described below. A successful database migration is not evidence that existing public links can be converted. Run the publication conversion without `--apply` on a restored production copy first; account for every refusal before deploying or converting production.

The provider-aware preparer reads public uploads through the configured S3 provider. It recognizes the exact `S3_PUBLIC_URL` base (including a configured CDN/path prefix), or the bucket base derived from `S3_ENDPOINT` and `S3_BUCKET` when no public URL is set. Root-relative `/uploads/…` image refs use that same bucket on an S3 installation. Public object keys must begin with `uploads/`; private keys, credentials in URLs, query strings, fragments, traversal and encoded separators are refused. The input URL is never fetched: only the validated key is passed to the configured bucket's SDK. Reads have an eight-second deadline and a 20 MiB source-byte ceiling; the complete sealed input still has the runner's 16 MiB ceiling. Local `/assets/` and `/custom/assets/` continue to use their served directories. Image compression runs before the bytes are sealed. The size scan measures S3 uploads using object metadata, but remains a lower bound; the actual preparer/dry-run is the publication gate.

Other dependencies have these explicit policies:

- **ImageKit and other external images:** copy into the installation's own media before publishing. The ImageKit picker already does this through `createImagePickerSeam()` in `client/views/editor/media/picker-provider.js`; it keeps ImageKit provenance separately. There is no edition-specific remote-host allowlist. For existing decks that still refer directly to ImageKit, the operator must prepare a one-time, reviewed copy-and-rewrite migration through the existing media-copy path. Preserve alt text, credits and provenance, map each old URL once, cover themes and every language, and keep a dry-run/report. This can be automated; authors need not download and upload each image manually. Do not silently rewrite the working deck during edition preparation.
- **Database slide types:** refused until their rendering dependencies are actually carried by an approved render bundle. Convert affected slides to bundled types before publishing, with an explicit mapping and content/render checks. Reading the current database template at visit time cannot produce a fixed edition. This release does not add database-type sealing.
- **Bunny and other live embeds:** remain refused as `live_embed`. An author may replace a video slide with a bundled slide containing a poster/text and a normal link; the target video is outside the edition's frozen-content promise. No automatic iframe-to-link conversion takes place.

Fork-specific URL aliases, missing source objects, missing alt text and incomplete slides require separate correction before cutover. A dry-run's expected conversion count must follow the measured production inventory; do not assume every active source passes these gates. Deleted sources require an explicit owner decision rather than automatic restoration or republication.

## Three records

| Table                    | Holds                                                                                                                  | Lifecycle                                                                                      |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `publications`           | The series: a random public UUID, the managing organization, an optional `presentation_id`, the `last_version` counter | One per deck per organization. Deleting the deck sets `presentation_id` to null, nothing else. |
| `publication_editions`   | `(publication_id, version)`, `source_revision`, `renderer_hash`, `manifest_hash`, the manifest and input bytes         | Append-only. A trigger refuses every `UPDATE`; the version is never reused.                    |
| `publication_deliveries` | `(edition_id, destination)`, `status`, `receipt`                                                                       | Only `local` exists. A later destination adds a row for the same edition, never a new edition. |

Beside them:

- `publication_edition_assets` lists the closed asset set of an edition, copied from its manifest (`sha256`, `media_type`, `bytes`). The asset bytes themselves are inline in the input, so an edition keeps them for as long as it exists: deleting or replacing the upload, pruning restore versions or deleting the deck does not reach them.
- `publication_edition_audit` records who published (`actor_user_id`, internal). It is a separate table because a user can be deleted and an edition row cannot be updated; the actor never enters the manifest.
- `publication_staging` holds prepared bytes until their commit. It is never served.
- `publication_edition_revocations` marks an edition as revoked (§ Revocation).
- `publication_legacy_links` points an old eight-hex publish id at the first edition the conversion made of its deck (§ Old links).

Restore versions (`presentation_versions`) are unrelated: an edition is never derived from one and is not subject to their retention.

## One publish

`publishEdition()` in `server/services/publish-edition.js` takes a scope, an identity and `{presentationId, expectedRevision, idempotencyKey}`; `createEdition()` is the same from step 3 on, for a deck the caller already loaded (the conversion has no acting user):

1. The installation's gate (`assertPublishingEnabled()`: sandbox, or no renderer runner configured), then input validation.
2. Load the deck for an actor with `write` access (`loadPresentationForActor`). The caller's key is stored as `actor:<userId>:<key>`, so keys of two users never meet; the conversion's keys are `migration:<deckId>`.
3. **Idempotency first.** If the organization already has an edition under this key, the same request (same deck, revision and destination, compared by `editionRequestHash()`) gets that edition back with `replayed: true`, even when the deck has moved on since. Any other request under the key is refused with `idempotency_key_reused` (409).
4. A deck that is no longer at `expectedRevision` is refused with `conflict` (409) before anything is prepared.
5. `prepareEdition()`: the existing publish gates (`assertSlidesComplete`, `assertImagesNamed`), then the installation's render bundle (`openCurrentRendererBundle`), without which there is nothing to publish with, then `prepareEditionInput()`, which seals one snapshot of the deck. It writes nothing; the conversion's dry run calls it alone.
6. `stageEditionInput()` verifies the bytes against their manifest and stores them in staging.
7. `commitEdition()` makes the edition in one transaction.
8. `publishEdition()` only: a new edition (not a replay) fires the `presentation.published` webhook once, naming the edition by id, publication, version and manifest hash.

## The commit transaction

`commitEdition()` in `server/storage/editions.js`:

1. Creates the deck's series on first publish (`INSERT … SELECT` from a deck **in the scope's organization**, `ON CONFLICT DO NOTHING`) and row-locks it (`FOR UPDATE`). Concurrent publishes of one deck queue on this lock.
2. Looks the idempotency key up again under the lock: the check that counts. A replay drops its staging row.
3. Takes `last_version + 1`, copies the staged bytes into the edition inside the database (`INSERT … SELECT`, so the lock is held only for that copy), inserts the asset references, the audit row and the `local` delivery (`delivered`, receipt `{editionId, manifestHash}`), and deletes the staging row.

A failure anywhere rolls back all of it, including a series created in the same transaction: no edition, no consumed number, the staging row kept. The same key used concurrently on two different decks is ordered by the unique index `(organization_id, idempotency_key)`; the loser is answered as a replay or a refusal, never a 500, and its staging row is deleted on the spot.

There is no write addressed by publication id. Organization B can only reach a series through a deck of B, so it cannot append to a series of A; every storage function takes a storage scope, and only the staging sweep may run cross-organization.

## Public read path

### Which view the bare address answers

The bare address answers the reader, for an edition whose bundle says so. The bundle declares it in the document it renders: a reader with `<meta name="deckyard:default-view" content="reader" />` in its head is the default view, and without that line the canvas is (`server/render/renderer-bundle/default-view.js`). So it is a property of the bundle version, frozen per edition, with no installation or organization setting and nothing retroactive: an edition from an older bundle keeps the canvas on its bare address, with the chrome that says so, byte for byte (D374).

The declaration travels in the document because the runner's wire contract returns the two documents and discards every other guest value. It lets a guest choose between its own two documents and nothing else.

`/slides` and `/reader` name a view on every edition, so a link that wants a particular view needs no knowledge of the bundle: an old `/p/{publishId}-{slug}` link and the PDF's video link go to `/slides`. Where such an address duplicates the bare one, the document's canonical link says which is which. In a new bundle both views name the bare address as canonical, and a language switch stays on its view.

A `#slide=N` link made for a bare address that used to be the canvas still arrives: the reader runs no script, so each section carries an element with the id `slide=N`, 0-based as the canvas counts, next to its own `#slide-N`.

### Addresses

An edition is public at `/p/{publicationId}/{version}`, served by `server/routes/static/edition.js` through `server/services/public-edition.js`. The version is part of the address: no route resolves "the latest" edition, and none reaches the deck.

| Path                 | Serves                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `…/{version}`        | The view its bundle declares (§ Which view the bare address answers). `?lang=` picks a version.               |
| `…/{version}/slides` | The canvas, rendered from the stored input in the edition's own renderer bundle.                              |
| `…/{version}/reader` | The reader, from the same render.                                                                             |
| `…/manifest.json`    | The stored manifest bytes, unchanged.                                                                         |
| `…/edition.zip`      | The verification package (§ Verification package).                                                            |
| `…/og`               | The first image the edition shows, from its own bytes; a redirect to the installation's default card if none. |

What each view reads, and what it never reads:

- **Bytes and record only.** The canvas and reader are one call of `renderEditionInBundle(rendererHash, input)`: the stored input, plus two request values that are not stored. `canonicalUrl` is built from the edition record (`origin/p/{publicationId}/{version}`, with the origin from `APP_URL`/`DOMAIN` when set and the request's only otherwise, so a forged `Host` header changes neither the address nor the cache entry), never taken from the input, which leaves it empty because the number exists only once the edition is committed. `lang` is the version on screen, accepted only when the edition has that version (any other `?lang=` falls back to the edition's own language, so a crafted query cannot make the runner render views that do not exist). The deck, the theme store, the installation default, the slide-type registry and the upload store are not consulted.
- **The chrome is frozen too.** Canonical and alternate links, the Open Graph and Twitter card, the JSON-LD block, the language switches, the links between the views and the canvas's `<noscript>` line are written by the render entry (`server/render/renderer-bundle/bundle/edition-chrome.js`) from the edition's title, description and address, with labels from the frozen slide copy. Prism and KaTeX are carried inline from the bundle rather than linked from the installation's `/client/vendor/`. The serving installation adds HTTP headers and nothing else; the one remaining reference to it is the icon SVGs the renderer itself emits ([renderer-bundle.md § Limits](renderer-bundle.md#limits)).
- **No fallback.** An unknown `(publicationId, version)` is a 404, also when the id happens to be a deck's. A render the runner refuses or cannot do is an error (503 when unavailable, 500 otherwise), never the current renderer.

Rendered HTML is a disposable derivative: an in-memory cache (64 views, 64 MiB) keyed by edition, language and canvas address, rebuilt from the same bytes when it is gone. The per-edition facts read from the input (languages, preview image) have their own cache, bounded the same way (256 editions, 64 MiB of image bytes). `/og` serves an image only under a plain `image/…` media type; anything else gets the installation's card. Every response carries `Cache-Control: no-store`, so nothing in front of the server keeps a copy that revocation could not reach.

## Revocation

`revokeEdition(scope, publicationId, version)` records a revocation in `publication_edition_revocations` (migration 104): one row per edition, in the edition's organization, with the internal actor. An edition row itself cannot be updated, so revocation is not a column on it. Revoking twice keeps the first revocation; organization B cannot revoke an edition of A. `revokeDeckEditions(scope, presentationId)` revokes every public edition of a deck's series at once: that is what unpublishing does.

From then on every subresource of that edition answers 410 with a content-free tombstone (no title, no author, `noindex`, `no-store`). The check runs on every request before any cache is consulted and drops what is cached; `getPublicEdition()` does not even return the bytes of a revoked edition, so a caller that forgets to check cannot serve them. A render that was in flight when the revocation landed is not cached. Other editions of the series are served as before. Wiping the bytes of a revoked edition is a separate, later operation. Who may revoke is the publish service's question: whoever may write the deck (`unpublishPresentation()`).

## Old links

Before editions a deck was published at `/p/{publishId}-{slug}` and showed its HEAD. `scripts/migrate-publications-to-editions.js` (logic in `server/services/publication-migration.js`, [publishing.md § Converting old publications](publishing.md#converting-old-publications)) seals each such deck once and writes a `publication_legacy_links` row per old id. `resolveLegacyPublication()` answers the old id with `{publicationId, version}` of that edition, in whatever organization it lives, and `server/routes/static/published.js` redirects `/p/…`, `/p/…/reader` and `/embed/…` there with a 301. A link never moves: `linkLegacyPublication()` keeps the first target on a second run, and a revoked first edition is a 410 at its own address.

## Verification package

`/edition.zip` is built by `server/export/edition-package.js` from the stored bytes, the same bytes on every download:

- `edition.json` - the edition record in canonical JSON (`deckyard.edition-record/1`): series, version, publication time, renderer hash, manifest hash and `previousManifestHash`, the manifest hash of version − 1 (null for version 1).
- `manifest.json` - the stored manifest, byte for byte.
- `input.json` - the stored input, byte for byte, except that every font face in `css.fontCss` is replaced by `deckyard-withheld:<media type>;sha256,<hex>`, the media type verbatim so the rebuild is exact. Fonts are licensed bytes; a package anyone can download names them by hash, while the edition keeps them. Images stay: every reader of the edition already receives them.

`node scripts/verify-edition.js <package.zip>… [--font <file>]…` checks packages offline, with no database, network or installation, and reports three things apart:

1. **Bytes**, per package: valid, or each problem by name (`manifest_hash_mismatch`, `content_hash_mismatch`, `theme_hash_mismatch`, `asset_mismatch`, `input_hash_mismatch`, …). Without the fonts it checks the manifest, the deck and theme hashes and the asset inventory, and lists the withheld fonts by hash. With the font files the stored input is rebuilt exactly and checked as a whole, input hash included.
2. **Withheld fonts**: each by media type, hash and length.
3. **Chain**: between the packages given, a version whose predecessor was not supplied is a missing link (incomplete evidence, exit 2); a predecessor whose manifest hash differs, a version 1 that names one, or packages of two publications are a mismatch (exit 1).

A matching hash proves equality with the bytes received. It does not prove who published them or when, and a chain without a trusted root shows only that the packages given agree with each other.

## Abandoned staging

A staging row whose commit never came (a crash, a refused commit, a client that went away) is removed by the daily retention job once it is older than `EDITION_STAGING_TTL_MS` (24 hours), through `deleteAbandonedEditionStaging()`. Editions are never swept.

## Errors

| Code                      | Status | When                                                                                                        |
| ------------------------- | ------ | ----------------------------------------------------------------------------------------------------------- |
| `invalid`                 | 400    | `expectedRevision` is not a revision, or `idempotencyKey` is empty or over 200 characters (`details.field`) |
| `conflict`                | 409    | The deck is no longer at `expectedRevision`                                                                 |
| `idempotency_key_reused`  | 409    | The key already named a different request                                                                   |
| `edition_staging_missing` | 409    | The staging row is gone (swept); prepare again                                                              |
| `edition_input_invalid`   | 422    | The prepared bytes do not verify against their manifest                                                     |

Refusals of the preparer (`renderer_edition_input_unsealable`) and of the bundle store pass through unchanged.

## Tests

`tests/pg/publication-edition-reads.pgtest.js` proves the read path against real PostgreSQL and real render bundles: an old edition's canvas, reader (both languages), manifest, package and preview image stay byte-identical after the deck, the theme record, the installation default, the slide-type code and the upload change or disappear, and the next edition shows every change; the address comes from the record; unknown editions are 404 without falling back to the deck; revocation answers 410 on every subresource, cached or not; a failed render is an error; and the packages verify, with corruption and gaps reported apart. `tests/edition-package.test.js` and `tests/renderer-bundle-edition-views.test.js` pin the package and the entry's views without a database.

`tests/pg/publication-editions.pgtest.js` proves the write guarantees above against real PostgreSQL: two concurrent publishes waiting on one lock and getting two numbers, sequential and concurrent identical retries, key reuse on the same and another deck, a failure injected before commit, edits/prune/deck deletion and a refused `UPDATE`, cross-organization writes, and asset bytes after the upload is gone.

## Visit analytics

After serving a successful request, the HTTP route records one anonymous, completed `view_sessions` row: source type `published` for the canvas, `reader` for the reader, at whichever address it was served, and `embed` for `/embed/{publicationId}/{version}`. The existing `source_id` holds `{publicationId}/{version}`, also returned by the deck analytics session list; its source badge shows the version and its tooltip identifies the series. The existing deck dashboard totals and source breakdown include these visits. Refreshes, language changes, switching between canvas and reader, and repeated iframe loads each count as another request. There is no browser session or visitor deduplication: the dashboard's unique-viewer count treats each anonymous request as distinct. Bots are not filtered.

The visit is already ended, with zero measured duration and no slide journey, so it never appears as an active viewer. No cookie, device identifier, IP, user agent or viewer attribution is collected. The installation feature switch (`ANALYTICS_ENABLED`), instance analytics setting and source deck opt-out apply; the edition stays readable when analytics is off or unavailable. A deleted source deck has no analytics destination; a source moved outside the publication's organization receives no visit there. Analytics runs as a guarded background task and does not delay the document response; it is best effort, not an access log.

Manifest, package and OG requests, missing or revoked editions and refused renders record no visit. No tracking script is added and no frozen input, manifest or HTML bytes are changed. Instance-health surface counting remains independent.
