# The CI contract

What Deckyard's GitHub Actions workflows prove, when they run, which limits they carry and how they are kept up to date. The workflows are the source for the steps; this file holds the choices behind them. Update both in the same pull request.

## Visibility and trust

- The repository is public under the MIT license. Standard GitHub-hosted runners are free for public repositories, so the budget here is waiting time. A private fork pays per minute.
- Pull requests run on `pull_request`, never on `pull_request_target`. Code from an outside fork gets a read-only token and no secrets.
- `ci.yml` runs with `contents: read`. Only `release-please` (contents and pull requests) and `runner-package-updates` (issues) may write. `release-please` runs on pushes to `main` only. `runner-package-updates` also runs on a pull request that touches the pins, where it only reports; GitHub makes its token read-only when that pull request comes from an outside fork.
- Everything runs on GitHub-hosted Linux runners. The jobs that use PostgreSQL stay on `ubuntu-24.04`, because that image ships PostgreSQL 16 (`.github/actions/postgres/action.yml`).

## What runs when

| Event                                                   | Jobs                                                    |
| ------------------------------------------------------- | ------------------------------------------------------- |
| Pull request                                            | all of `ci.yml`                                         |
| Push to `main` or `collab`                              | all of `ci.yml`                                         |
| Push to `main`                                          | `release-please` as well (upstream only)                |
| Daily, by hand, or a pull request that touches the pins | `check` in `runner-package-updates.yml` (upstream only) |
| Push to any other branch                                | nothing; the pull request is the check                  |

There is no merge queue, and no workflow deploys.

**The full route is the default.** `classify` compares the complete diff with the fork manifest (`scripts/ci-doc-only.js`). Only Markdown that a fork owns, in the documentation trees listed in `scripts/lib/ci-doc-only.js`, takes the short route: `test` then runs the formatting check and the documentation guards, and `test-fork`, `test-postgres`, `migrations` and `vendor-freshness` are skipped. Upstream owns no such paths, so upstream always runs the full route, also for `docs/`: the suite reads those files. An empty diff, an unknown base or a failed `classify` means the full route.

`comment-refs` does not depend on `classify` and runs on both routes. `test-fork` runs in `jaapstronks/deckyard` only (`docs/reference/fork-setup.md`, Step 1).

## The required check

The ruleset on `main` requires the status `test`, on a branch that is up to date with `main`. The other jobs are not required by GitHub, but a reviewer waits for them: a red one blocks the merge by agreement, unless the pull request explains why it is not about the change.

`test` is always started unless the run is cancelled, because GitHub counts a skipped job as a passed required check. That is why its choice between the routes sits on the steps and not on the job.

## Cancelling

- `ci.yml` cancels an older run of the same branch or pull request. The jobs use `!cancelled()`: a cancelled run starts nothing more, while a failed or timed-out `classify` still leads to the full route.
- This also applies to `main`: a second push cancels the run of the first. The pull request run on an up-to-date branch is therefore the evidence for a merge, and a release needs a completed run on the exact commit it tags.
- `release-please` and `runner-package-updates` never cancel a running pass, because they write to GitHub.

`tests/ci-workflow-gates.test.js` pins the job conditions, the action pins and the time limits.

## Time limits

A limit stops a job that hangs; it must never stop a slow but healthy one. The rule: at least one and a half times the slowest successful run measured, in upstream or in a fork, with a minimum of 5 minutes. GitHub's own default is 360 minutes.

Successful jobs, measured on 2026-12-23. Upstream: the 60 most recent runs of `ci.yml`, 25 of `release-please` and 19 of `runner-package-updates`. Fork: the 30 most recent `ci.yml` runs of one private fork, which gets smaller runners.

| Job                | Limit  | Upstream median | Upstream slowest | Fork slowest |
| ------------------ | ------ | --------------- | ---------------- | ------------ |
| `classify`         | 5 min  | 10 s            | 19 s             | 15 s         |
| `comment-refs`     | 5 min  | 11 s            | 19 s             | 19 s         |
| `vendor-freshness` | 10 min | 20 s            | 30 s             | 37 s         |
| `migrations`       | 10 min | 27 s            | 38 s             | 48 s         |
| `test-postgres`    | 15 min | 171 s           | 263 s            | 212 s        |
| `test-fork`        | 30 min | 430 s           | 562 s            | 1306 s       |
| `test`             | 45 min | 488 s           | 623 s            | 1416 s       |
| `release-please`   | 10 min | 21 s            | 31 s             | not run      |
| `check`            | 10 min | 15 s            | 40 s             | not run      |

`test-fork` keeps to upstream's own times: forks skip it, and the fork figure dates from before that. The jobs that install packages get 10 minutes, so a slow registry does not turn them red. Inside `npm test` and `npm run test:pg`, `--test-timeout` stops a single hanging test after 120 seconds.

Measure again when a job comes within two thirds of its limit, or when a test layer is added:

```sh
gh run list -w ci.yml -L 60 --json databaseId,conclusion
gh api "repos/jaapstronks/deckyard/actions/runs/<id>/jobs" \
  --jq '.jobs[] | [.name, .conclusion, .started_at, .completed_at] | @tsv'
```

## Action versions

Every external action is pinned to a full commit SHA, with the version it belongs to in a comment: `uses: owner/action@<sha> # vX.Y.Z`. A tag can be moved to other code; a commit cannot. Actions under `.github/actions/` belong to this repository and need no pin; today they call no external action themselves.

**Updating.** Dependabot (`.github/dependabot.yml`, ecosystem `github-actions`) checks weekly and opens a pull request that changes the SHA and the comment together. The reviewer:

1. confirms that the SHA belongs to the tag: `git ls-remote --tags https://github.com/<owner>/<action>`. For an annotated tag, compare the line that ends in `^{}`;
2. confirms that the commit is on the action's own main branch: `gh api repos/<owner>/<action>/compare/main...<sha> --jq .status` says `behind` or `identical`;
3. reads the release notes between the two versions, and waits for a green run.

A bump by hand follows the same steps. A fork takes the pins from upstream in its merge round and does not bump them itself.

## Package versions

Dependabot groups the minor and patch updates of npm packages in one weekly pull request. It does not run our install scripts, so that pull request stays red when it touches a vendored package: `client/vendor/` still holds the old copies. It can also leave the root of `package-lock.json` out of step with `package.json`, which `tests/optional-dependencies-gate.test.js` refuses. Rebasing it does not help; replace it with a pull request of your own:

1. Branch from a fresh `main` and take over `package.json` and `package-lock.json` from the Dependabot branch. Keep any newer version `main` has in the meantime.
2. Run `npm install --package-lock-only --ignore-scripts`, which settles the root of the lockfile.
3. Run `npm ci` and `npm run vendor:collab`, and commit everything that changes in `client/vendor/`. The install itself rewrites the icons, KaTeX, hls.js and the other vendored copies; only `collab.js` needs its own command.
4. List what moved in the lockfile, the indirect packages too: a patch can pull in a new major of its own dependency. Read the release notes of every package that runs in production, and look for new install scripts.
5. Run `npm run lint`, `npm run format:check`, `npm test`, `npm run test:pg` and `npm audit`.
6. Check by hand what the suite does not see: with a new `lucide-static`, the icons whose drawing changed; with a new Hocuspocus, live editing in two tabs.
7. Close the Dependabot pull request with a link to the replacement.

The reviewer of the replacement repeats steps 3 and 4 and waits for a green run. A pull request that only touches development tools and is green needs no replacement: read the lockfile diff and the source changes, and run the lint.

## Running it locally

| Job                | Command                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `test`             | `npm ci`, `npm run lint`, `npm run format:check`, `npm test`                                                    |
| `test-fork`        | the same suite, with `tests/fixtures/fork-slide-types/` and `tests/fixtures/fork-styles/` copied into `custom/` |
| `test-postgres`    | `npm run test:pg` against a throwaway database ([pg-test-suite.md](../developer/pg-test-suite.md))              |
| `migrations`       | `node scripts/migration-smoke-test.js` ([migration-smoke-test.md](../developer/migration-smoke-test.md))        |
| `vendor-freshness` | `npm ci`, `npm run vendor:collab`, then `git status -- client/vendor`                                           |
| `comment-refs`     | `node scripts/comment-refs.js`                                                                                  |
| `check`            | `node scripts/runner-package-updates.js`                                                                        |

A local run is for quick feedback. The evidence for a merge is the CI run on the pull request.

## Storage and deployment

- The npm cache is keyed on the lockfile by `actions/setup-node`. No workflow uploads artifacts.
- No workflow builds or publishes an image, so there is no deployment to budget here. An installation is upgraded from a release tag ([versioning.md](versioning.md), [self-hosting.md](../ops/self-hosting.md)).

## When this contract changes

A pull request that adds a job, a trigger or a heavy test layer states the effect on running time and on private forks, shows the run it was tried on, and updates the tables above. A check may only move to a later moment if the failure it catches is still caught before a release.
