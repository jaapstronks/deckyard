# Versioning & releases

How Deckyard version numbers work, what counts as a breaking change, and how a
release gets cut. The automation is [`release-please`](https://github.com/googleapis/release-please);
this doc is the human-readable contract around it.

## The version number

Deckyard follows [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH`
(e.g. `1.4.2`). The three parts are independent counters, not decimals — `1.9.0`
is followed by `1.10.0`, not `2.0`.

| Part      | Bumped when …                                      | Signal to someone running Deckyard                                             |
| --------- | -------------------------------------------------- | ------------------------------------------------------------------------------ |
| **MAJOR** | a backward-incompatible change ships               | Read the notes before upgrading; you may need to adjust config or an API call. |
| **MINOR** | a backward-compatible feature ships (resets PATCH) | Safe to upgrade; nothing you had breaks, and there's something new.            |
| **PATCH** | a backward-compatible fix ships                    | Blindly safe; often you want it (bug/security).                                |

`1.0.0` was the commitment to honor the MAJOR rule from there on. A rewrite that
breaks nothing stays `1.x`; MAJOR moves to `2` only on a genuine break.

### While Deckyard is in beta: no MAJOR bumps

Deckyard went open source and launched publicly in July 2026, and still carries a
**beta** badge. The foundation is being reworked in the open: modules are moving,
slide types are being consolidated, seams are being cut. In that phase a MAJOR
bump communicates the wrong thing — `2.0.0` reads as "a second era of the
product", not as "we removed a slide type nobody used while tidying up".

So until the beta badge comes off, **the version stays in `1.x`**. Breaking
changes are still _documented_ (the `⚠ BREAKING CHANGES` section in the changelog
is the point), but they ship as a MINOR bump, not a MAJOR one. `2.0.0` is reserved
for a deliberate moment: leaving beta.

Keep writing the `BREAKING CHANGE:` trailer when a change genuinely meets the
criteria below — the warning in the notes is worth more than the digit. But
`BREAKING CHANGE:` and `!` force a MAJOR bump automatically, and no
release-please setting caps that. So during beta the Release PR's version is
**reviewed, not trusted**: if it proposes a `2.x`, override it down to the next
MINOR before merging (see [Correcting a version](#correcting-a-version)). A
`1.x` release carrying a `⚠ BREAKING CHANGES` section is the intended shape
while the badge is up, not a mistake.

### The beta stance: purity over compatibility

The no-MAJOR rule above is about the _number_; this is about the policy the
number serves. Deckyard went public weeks ago, with essentially no marketing:
the installed base is deliberately near zero (one fork, run by the maintainer,
upgrading in lockstep). While the beta badge is up, the priority order is
explicit — and it is the standing lens for planning, refactoring, PR review
and docs alike:

1. **A clean, consistent spec and API beat backward compatibility.** Every
   month of public life raises the price of tightening; right now that price is
   as low as it will ever be. Structural corrections — one canonical spelling,
   one write path, one meaning per name — ship _now_, as documented breaking
   changes, rather than surviving as permanent caveats. Being open source with
   a published spec must not breed fear of refactoring; that fear is how a
   codebase clouds over.
2. **A breaking change is announced, not feared.** It ships as MINOR with a
   `⚠ BREAKING CHANGES` note (the beta rule above) and a migration for stored
   data where one applies. Forks sync on tags and should expect breaking
   releases while the badge is up — the beta badge _is_ that warning.
   **Stored data is migrated, never tolerated.** The only stored decks that
   count are those of the one production fork; dev and sandbox data are
   disposable. "An old deck might still carry X" is therefore not a reason to
   keep a lenient read or write path: measure X on that instance if it
   matters, and ship a one-off migration that brings it to the strict form.
   Do not design compatibility layers, dry-run/rollback machinery or
   transition periods for installs that do not exist.
3. **Tolerance is not compatibility.** Accepting several shapes or spellings
   for one meaning, without normalizing to a single canonical form, is drift
   wearing a friendly face. The rule at every boundary: accept what you must,
   normalize immediately, persist and emit only the canonical form. A second
   accepted shape without a normalize-and-remove story is a blocking review
   finding, not a style nit.
4. **"It already accepts X" is never a design argument.** Current behaviour
   describes the codebase; it does not justify the contract. When most
   surfaces are inconsistent, the inconsistency is the defect to fix, not the
   precedent to follow.
5. **A half-built feature is stripped, not parked.** A feature that never ran
   in production, was never really exercised, and needs substantial surrounding
   machinery to be honest — consent, retention, erasure, notification — is not
   improved by leaving it in place behind a `deprecated` flag. Remove it, and
   write the plan for doing it properly as a separate, deliberate project.
   Parking keeps the maintenance surface, the half-shape and the wrong
   assumptions; stripping keeps only the lesson. The plan is the deliverable
   that replaces the code, and it is not optional — "strip and forget" loses
   what the attempt taught.
6. **The promises start when the badge comes off.** From that moment the
   [evolution rule](./deck-format.md#evolution-rule) binds absolutely and
   MAJOR means MAJOR. The beta window is the one chance to correct structure
   cheaply, and it is spent deliberately.

**Plan against actual use (clarified 2026-09-27).** During this controlled beta, protect the data that is actually in use with a bounded, one-time migration. A manual fork upgrade is acceptable. Compatibility readers, aliases and migration frameworks require evidence of real consumers or exported files that need them. A hypothetical installed base is not an acceptance criterion. Where no exported files are in circulation, a format change may replace the previous reader outright; local test exports can be regenerated. Keep authorization, input validation and protection of existing stored data intact.

Adopted 2026-08-01, triggered by the type-id one-spelling decision (an early
draft argued for keeping three spellings because most write paths already
tolerated them — the exact reasoning rule 4 forbids). Rule 5 was added
2026-08-22, triggered by the lead-capture decision: a feature parked in
July 2026 "until consent is wired" was still parked in August, still carrying a
GDPR self-service page, a retention job, a webhook event and two runtimes for
something no deck had ever used. This section is the anchor other docs,
`docs/developer/maintaining.md` rituals and review checklists point at.

## Merges are not releases

Merging to `main` is **continuous integration** — internal, may happen dozens of
times a day. A **release** is an **outward signal** to people running Deckyard
that a moment is worth updating to. The two are deliberately decoupled: merges
flow continuously, releases are cut when enough has accumulated to be worth it.
Cutting a release 20× a day would destroy the signal value of the number.

## What counts as a breaking change (MAJOR)

Breaking means nothing until the stable surface is named. For Deckyard, a change
is **MAJOR** only if it breaks one of these for an existing install:

1. **The public HTTP API** (`/api/v1`, the OpenAPI spec) — removing or reshaping a route or field.
2. **The MCP tool surface** — removing or reshaping a tool or parameter agents depend on.
3. **The on-disk deck JSON format** — an existing deck that no longer loads after upgrade.
4. **Config** (`.env` keys, Docker setup) — a required new variable with no default, or a renamed key.

Everything else — internal refactors, UI microcopy — is MINOR or PATCH. When in doubt, if a fork or self-hoster has to change something on upgrade,
it's MAJOR (during beta: MINOR with a breaking note — see above).

Two things this list deliberately does _not_ make breaking:

- **Retiring a slide type nobody stored.** A deck that carries the removed type
  still loads; the slide falls back to the archived-slide placeholder, which
  names the retired type, points at its successor and keeps the stored content
  readable (`shared/slide-types/unresolved.js`). That is a degraded render, not a
  load failure, and `scripts/scan-slide-type.js` is how you check the deck
  population before removing. This is what the `freeform-slide` removal (#377)
  was, and it should not have carried a `BREAKING CHANGE:` trailer.
- **Splitting a module behind an unchanged import path.** A file that becomes
  concern modules behind the same seam changes nothing a fork imports. A fork
  that patched the file's _contents_ has to reconcile — that is what forking
  costs, and it is not a version signal.

A module whose **import path moves** is the opposite case: a fork imports core
modules by path (`tests/custom-imports-resolvable.test.js` is how it finds out),
so the move is something it has to change on upgrade. It carries a breaking note
(`!` plus a `BREAKING CHANGE:` footer listing the old and new paths), with no
shim at the old path (`AGENTS.md` § _Module layout_), and during beta the Release
PR gets the `Release-As: 1.<next>.0` override below (D276).

The same review applies to removed helper exports: replacing `safeSlug` with `generateSlug`, or moving QR helpers to a new module, changes a fork's imports even when upstream callers are already updated. Name the old and new paths in the breaking-change note.

### Wire changes are never titled `refactor:`

The changelog is generated from commit titles (release-please), and
`refactor:` commits are dropped from it. So the title is not a description of
the diff — it is a routing decision about whether the change reaches the
changelog. The rule (decided 2026-08-25, after the 1.17–1.25 note backfill):

**A commit that changes any public contract — a webhook event name, an API or
MCP parameter, a response status, an export artifact's shape — is titled
`feat:` or `fix:` (with a `!`/`BREAKING CHANGE:` footer when breaking), even
when the diff is internally refactor-shaped.** `refactor:` is reserved for
changes with no observable effect on any of the surfaces above.

**What a slide renders counts as observable.** A change to the rendered output
of an existing slide type (a size, a spacing step, a colour) shows in every
existing deck and export, so it is titled `fix:` or `feat:` as well, however
refactor-shaped the diff (D281). #1400 moved four card types onto one ladder
under a `refactor(css):` title and was retitled at the merge.

This was learned the expensive way: the webhook rename (#829), the MCP
`scope` → `ownership` argument (#798), the shelf-axis rename in the bulk-export
ZIP (#806/#827), two retracted wizard endpoints (#835) and the follow-API's
status-code change (#830) were all titled `refactor:` and all fell out of the
changelog; the public notes had to be reconstructed from briefings.

Related, same lesson: a release briefing describes what a migration does by
reading **the migration and the PR body**, never by inferring from the
changelog line — the 1.24.0 briefing claimed migration 080 deletes slides when
it only drops two lead-capture tables and the slide degrades to the
archived-slide placeholder.

### Renamed slide-type classes go in the release notes

The class names a slide type renders are a **public contract**, on the same
footing as the four surfaces above for the purpose of _announcing_ a change —
though not for the version number, since during beta nothing bumps MAJOR.

Renaming one is the quietest breakage Deckyard has shipped. v1.8.0 replaced the
title slide's `.slide-title` / `.title-*` / `.logo-*` family with
`.slide-title-universal` and `tsu-*`, and only the new names carried CSS. A
fork's own title slide still emitted the old ones and fell back to bare document
flow — a full-bleed title became an inline image with the heading underneath.
(The root class has since gone back to `.slide-title`; the `tsu-*` family stands.)
Nothing that CI or an agent watches broke: no import failed, the HTML was valid,
the suite was green, the site returned 200. A human found it hours after deploy.

So: **when a slide type's emitted classes are renamed or removed, say so in the
release notes, under the same heading as breaking changes.** One line per rename.
A fork styling its own slide types against core CSS is relying on those names,
and the release notes are the only place it can learn they moved.

`tests/slide-type-css-contract.test.js` enforces it on both halves: every class
a core type emits must resolve to a CSS rule, and in a fork's checkout every
class a fork type emits must resolve to one in core's or the fork's
`custom/styles/`. So a rename cannot silently leave one side behind; the fork's
suite goes red on the merge of the tag. What it cannot say is what the new name
is, which is why the release-notes line matters. Details:
`docs/reference/slide-type-css-contract.md`.

## Commit conventions

Releases are computed from [Conventional Commits](https://www.conventionalcommits.org/).
Prefix each commit (or the squash-merge PR title, since we squash-merge):

| Prefix                                                                        | Bump  | Changelog section       |
| ----------------------------------------------------------------------------- | ----- | ----------------------- |
| `feat:`                                                                       | MINOR | Added                   |
| `fix:`                                                                        | PATCH | Fixed                   |
| `security:`                                                                   | PATCH | Security                |
| `perf:` / `revert:`                                                           | PATCH | Changed                 |
| `docs:` `chore:` `refactor:` `style:` `test:` `ci:` `build:`                  | none  | hidden                  |
| any of the above with **`!`** (e.g. `feat!:`) or a `BREAKING CHANGE:` trailer | MAJOR | Added, flagged breaking |

Only `feat`/`fix`/`security`/`perf`/`revert` and breaking changes surface in the
changelog and move the version; the rest are invisible to consumers by design.
A scope is optional: `feat(theme): …`. Because we squash-merge, the **PR title**
is what release-please reads — keep it a valid Conventional Commit.

## How a release is cut

1. You merge feature PRs to `main` as usual (with Conventional-Commit titles).
2. On every push to `main`, the `release-please` workflow maintains **one open
   Release PR** titled `chore(main): release X.Y.Z`. It carries the computed next
   version and a generated `CHANGELOG.md` entry, and grows as more merges land.
3. When enough has accumulated to be worth shipping, you **merge the Release PR**.
   That single merge bumps `package.json`, finalizes the changelog, tags
   `vX.Y.Z`, and publishes a **GitHub Release**. You never pick the number by
   hand — it's derived from what's in the PR.

### Agent-managed release cadence

The maintainer delegates release timing and execution to agents (2026-10-12). After substantive merges, evaluate the unreleased changes and release-dependent briefings. Schedule a separate release-cut review-and-merge session when a security fix, breaking change or concrete release blocker warrants it; otherwise use about fifteen user-facing changes or roughly a week with worthwhile unreleased changes as a guideline. These are judgment calls, not a mandatory calendar: internal churn alone does not warrant a release, and an urgent fix can ship sooner.

The closing `/handoff` announces that release review, its Release PR and resolved model. It is an announcement under the standing mandate, not a request for a new timing decision. The maintainer can override or cancel it. Check the shared queue and claims so only one lane schedules the same release. Preserve pending feature reviews and audits explicitly in the queue; the release review hands back to them afterward. An unready Release PR keeps its concrete blocker visible while other useful work continues.

The receiving session independently reviews the current release scope, version, changelog, migrations, configuration and CI before merging the release-please PR. A routine release gets tier `workhorse`; escalate substantive unresolved risks according to the item tiers. Do not bypass required checks or hand-bump a version. After merging, verify the tag and GitHub Release, deliver the website notes and sandbox upgrade using the upstream recipes below, and register evidence for briefings whose release condition was actually met. A tag alone does not complete downstream fork, capture or deployment verification.

The [`merge-housekeeping`](../../.claude/skills/merge-housekeeping/SKILL.md) skill evaluates this cadence and records scheduling in the maintainer's private release ledger. It schedules the separate reviewer; it does not cut a release as a side effect of a feature merge.

## Correcting a version

Step 3 above says you never pick the number by hand, and that holds for the
normal path. The exception is when a commit already on `main` computed the wrong
bump — a `BREAKING CHANGE:` trailer on something that isn't breaking, or a MAJOR
during beta. The trailer can't be unwritten (history is history), so you override
the result instead.

Push a commit to `main` whose message carries a `Release-As:` trailer with the
version you actually want:

```
docs: recalibrate the versioning policy for beta

Release-As: 1.4.0
```

On the next push, release-please rewrites the open Release PR to that version —
title, `package.json`, tag, changelog heading. The generated changelog _body_
still reflects the commits (a `⚠ BREAKING CHANGES` section stays), which is
correct: the note was accurate, only the digit was wrong.

Keep the override commit focused: put `Release-As:` in its own final paragraph and verify the bot actually updates every version file. A trailer buried in a long squash body is not proof that the override was applied. Likewise, check that generated breaking notes retain the complete old/new import-path list; restore omitted details in the Release PR before merging.
The override commit can be documentation-only; let release-please update the generated version files instead of editing them by hand.

Release 1.91.0 applies this beta rule to strict content-key writes and migration 102. Before upgrading, review the breaking notes for removed stored keys, collaboration-state invalidation and custom-field removal.

Release 1.98.0 applies it to two security fixes under a plain `security:` title: an MCP tool result is no longer bare JSON, and a user prompt in `custom/ai/prompts.js` must be fenced. A fork or client has to change something on upgrade, so the title does not decide the digit; the Release PR's version is reviewed.

Release 1.101.0 applies it to a `fix:` title: the stdio MCP server now refuses to start on a `DECKYARD_MCP_OWNER_EMAIL` no user has, which an auth-off install with the documented example config did not do before. It also carries the removal of the `context` and `mode` options from the export builders, under a `refactor:` title the changelog drops.

Release 1.103.0 applies it the other way round: a `security!:` title made the Release PR propose 2.0.0, and the beta rule takes it back to the next MINOR. The breaking note stays: an MCP client or fork that let a model's plan write without naming the slides has to pass `apply` with indexes.

Release 1.104.0 applies it again to a `security!:` title: a model's answer keeps no remote media of its own. A fork that imported `imagesInBatch`, calls `convertSlideWithAi` or `analyzePresentation` without `slideTypes`, or writes a media field into CSS `url()` with its own reading has to change something on upgrade.

Release 1.107.0 applies it to a `fix!:` title: the renderer runner carries its own pinned libc instead of the host's. A runner host has to reinstall from this release (new `runnerId`, `build.json` schema 2, and the `build` command takes the runtime directory instead of the crun path); the wire contract, `host.js` and the webapp are unchanged.

Release 1.109.0 applies it to a `perf:` title: the image no longer runs `postinstall`, and its Dockerfile needs BuildKit. A fork with its own step in `postinstall` has to add that step to `vendor:all`, and a host on the classic Docker builder has to switch.

Release 1.110.0 applies it to a `security!:` title: a new deck needs an owner with an account, and on a multi-organization instance a current membership. An API key made for an address that never signed in, and every key on an installation with authentication off, is refused on create and duplicate until a user with that address exists.

Release 1.111.0 applies it to a `security!:` title again: an API key works only while its owner has an account, and on a multi-organization instance a current membership of the key's organization. A key made for an address without a user, and every key on an installation with authentication off where no user was added, answers 401 on every request until a user with that address exists.

Release 1.114.0 applies it to a `fix!:` title again for the renderer runner: every load path of its host-side processes stays inside the installation (a crun without a plugin directory or user-name lookup, a check of the mapped libraries for every job). A runner host needs a fresh installation from this release, which changes its `runnerId`; an installed runner keeps working until then, and nothing changes in the webapp or in a fork's own code.

When editing the Release PR body, preserve the generated robot introduction, separators and Release Please footer. The bot parses that wrapper to recognize the merged PR and publish its tag; correct version files and green CI alone do not establish that publication will run. If the wrapper was removed, restore it on the merged PR, close any duplicate release PR and rerun the release-please job before deploying.

During a lane handoff, a release claim may be transferred explicitly by the maintainer. Record the new owner in the shared queue before continuing the release review and its deployment steps.

Use this sparingly. It is the release equivalent of a manual override — every
use means the commit convention failed upstream, so fix that too (in this case:
[the beta rule](#while-deckyard-is-in-beta-no-major-bumps) and the two
non-breaking cases named above).

## One-time setup

- **`RELEASE_PLEASE_TOKEN` secret (recommended).** PRs opened by the built-in
  `GITHUB_TOKEN` don't trigger other workflows, so the Release PR wouldn't run CI
  and the required `test` check on `main` would never pass. Add a **fine-grained
  PAT** (repository access: this repo; permissions: **Contents: Read and write**,
  **Pull requests: Read and write**) as a repo secret named
  `RELEASE_PLEASE_TOKEN`. The workflow uses it if present and falls back to
  `GITHUB_TOKEN` otherwise (in which case the Release PR must be admin-merged).
- **First release.** The current `CHANGELOG.md` has a hand-curated `[Unreleased]`
  section written before this automation. The first Release PR will generate its
  own `1.1.0` notes from commit history and prepend them **above** that section.
  Reconcile once during review — keep the curated prose as the `1.1.0` body, or
  the generated list, or a merge of both — then delete the stale `[Unreleased]`.
  From the next cycle on, the changelog is fully machine-maintained.

## Upstream release recipes

Upstream's maintainer steps around a release, moved out of `docs/developer/maintaining.md` (B553); that file keeps a one-line summary.

- **No MAJOR bumps while Deckyard is in beta.** The version stays in `1.x` until
  the beta badge comes off; `2.0.0` is reserved for leaving beta, not for a
  tidy-up that happens to break something. `BREAKING CHANGE:` / `!` still force a
  MAJOR automatically, so if the Release PR proposes a `2.x`, override it down
  with a `Release-As: 1.<next>.0` trailer before merging. Retiring an unused
  slide type and moving internal modules are explicitly **not** breaking —
  rationale and procedure in `docs/reference/versioning.md`.
- **Releases are automated** via `release-please`: it keeps one open Release PR
  (`chore(main): release X.Y.Z`) up to date on every push to `main`. Cutting a
  release = **merging that Release PR** (bumps `package.json`, finalizes
  `CHANGELOG.md`, tags `vX.Y.Z`, publishes a GitHub Release). You never bump the
  number by hand. Merges to `main` are internal CI; a release is the deliberate
  outward signal — the two are decoupled. Forks sync on tags, not `main`.
  Details + one-time PAT setup: `docs/reference/versioning.md`.
- **Release → release notes on `deckyard-website`** is a hub → spoke recipe
  (this repo is the hub of `deckyard-website`, `deckyard-planning`,
  `deckyard-cloud` and `deckyard-video`; rules and the test question in
  the multi-repo protocol in `../../_meta/` § Cross-repo, `hub:` in
  `../../_meta/REPOS.yaml`).
  After a Release PR merges, write the note in
  `../deckyard-website/src/content/releases/{en,nl}/X.Y.Z.md` from the
  `CHANGELOG.md` section (selection criterion: what a user notices, not the
  commit prefix; bump `SLIDE_TYPE_COUNT` in its `src/lib/facts.ts` if the count
  changed), run its `npm run verify`, commit and push there with the tag in the
  message. No briefing. A briefing stays the route when the website has an open
  PR or plan touching those pages, or the note needs a positioning call rather
  than a rewrite. The other way round never: `deckyard-website` does not change
  this repo.
- **Release → sandbox on the tag.** `sandbox.deckyard.eu` runs a release tag,
  never `main`, and whoever merges the Release PR moves it to the new tag in the
  same session. On the box, in the sandbox checkout: dump the database first,
  then `git fetch --tags origin && git checkout <tag>`, then bring up only
  `app` and `postgres` with both compose files (the base file plus the
  override; the base file alone starts a Caddy that collides with the host's
  and runs the app without its env). Verify on the box and in the browser
  (open an example deck from the sandbox Home). Host, key and file names live
  in the private runbook, `deckyard-website` `internal/ops/hetzner-sandbox-vps.md`
  § Updates; they do not belong in this public repo.
- **Release → website captures on the tag.** A release can move the source
  files behind the website's screenshots and clips, which turns the website's
  Docs sync check red on that tag. After checking the tag and upgrading the
  sandbox, the session that merged the Release PR records the tag and the
  website SHA in the release record and, when Docs sync reports gated drift,
  requests recovery from `deckyard-website` by briefing. Website owns registry
  sources, image and text acceptance, and publication; `deckyard-video` owns
  capture and rendering on dev-server-1; core owns only recipe repairs. A broken
  recipe comes back as a briefing and needs a regular release, so nobody patches
  an older tag. The batch is every gated ID on the tag, and the run succeeds on
  gated zero against the same tag and ID cohort, with accepted images and text,
  a green deploy and live SHA-256s equal to the merged files. Core attaches the
  returned record to the release record and checks it against the raw before and
  after JSON. When capture or review fails, the old baseline stays and the
  delivery stays open; nothing is baselined on a source hash alone, with a
  blanket `--update --all`, or by a second scheduler. The weekly
  `deckyard-capture` timer remains the fallback, and no release is cut only for
  this. Steps and failure routes: `deckyard-website` `docs-sync/README.md`
  § Release recovery.
- **Release → register the renderer on every runner host.** An installation
  with `RENDERER_RUNNER_SOCKET` set renders frozen editions only with a
  renderer its runner has registered, and nearly every release builds a new
  one into its image. Whoever deploys a release to such an installation runs,
  on the runner host, `scripts/export-renderer-bundle.sh <container> <dir>`,
  then the register command it prints, then `node scripts/doctor.js` in the
  container until `renderer-runner` is green. Until then, publication with the
  new release refuses with `renderer_bundle_unknown`. Keep older registrations:
  editions name the renderer they were published with. Steps and the reasons:
  `docs/ops/renderer-runner.md` § Registering a release.
- **Long-running feature tracks** (integration-branch history) use an integration branch: sub-PRs target
  that branch (not `main`), which gets one umbrella PR to `main` when the
  whole track is accepted. **No integration branch is active right now** —
  the `collab` track (ADR 001) shipped to `main` and its branch is gone, so
  everything currently bases on `main`. When a track _does_ open one:
  **the base branch is set at PR creation** and GitHub defaults to `main`,
  so always pass it explicitly (`gh pr create --base <track> …`) and
  double-check the "wants to merge into" line before finishing up.

## How people hear about a release

- **GitHub Releases + "Watch → Custom → Releases".** Ingebouwd; a watcher is
  mailed on each release and only on releases — the best reason to keep them scarce.
- **The releases feed:** `https://github.com/jaapstronks/deckyard/releases.atom`.
- **Forks sync on tags, not on `main`** — a new tag is itself how a fork (e.g. the
  CIIIC fork) learns there's something to pull.
- **Not yet:** Deckyard surfaces its own running version nowhere (no
  `/api/version`, no footer). Adding that, then an in-app "update available" check
  against the latest GitHub Release, is a sensible later step — see `ROADMAP.md`.

Release 1.97.0 applies the beta MINOR rule to signed sandbox guest cookies. Before upgrading a sandbox, install a random `AUTH_SECRET` of at least 32 characters and disable `COLLAB_ENABLED`. Existing unsigned guest cookies become invalid and their ephemeral decks become inaccessible.
