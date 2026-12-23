/**
 * Pins the job gates in `.github/workflows/ci.yml` (B814). Every job that
 * needs `classify` must survive a failed classify (fail-closed: the full path
 * runs) but must not start when the run itself is cancelled, which
 * `cancel-in-progress` does to a superseded push. `always()` is true in both
 * cases; `!cancelled()` only in the first.
 *
 * It also pins the two rules `docs/reference/ci.md` sets for every upstream
 * workflow: external actions on a commit SHA, and a time limit on every job.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const readRepoFile = (rel) =>
  fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

const workflow = parse(readRepoFile('.github/workflows/ci.yml'));

// Named, not globbed: a fork may add workflows of its own, and those follow the
// fork's rules. A new upstream workflow is added here and to the contract.
const UPSTREAM_WORKFLOWS = [
  '.github/workflows/ci.yml',
  '.github/workflows/release-please.yml',
  '.github/workflows/runner-package-updates.yml',
];
const FULL_PATH =
  "needs.classify.result != 'success' || needs.classify.outputs.doc_only != 'true'";

const dependents = Object.entries(workflow.jobs).filter(([, job]) =>
  [job.needs].flat().includes('classify'),
);

test('the follow-up jobs of classify are the expected five', () => {
  assert.deepEqual(dependents.map(([name]) => name).sort(), [
    'migrations',
    'test',
    'test-fork',
    'test-postgres',
    'vendor-freshness',
  ]);
});

test('no job gates on always(), which outlives a cancelled run', () => {
  for (const [name, job] of Object.entries(workflow.jobs)) {
    assert.doesNotMatch(String(job.if ?? ''), /always\(\)/, name);
  }
});

test('test runs unless cancelled; its steps pick the light or full path', () => {
  const job = workflow.jobs.test;
  assert.equal(job.if, '${{ !cancelled() }}');
});

test('the other follow-up jobs run the full path unless cancelled', () => {
  for (const [name, job] of dependents) {
    if (name === 'test' || name === 'test-fork') continue;
    assert.equal(job.if, `\${{ !cancelled() && (${FULL_PATH}) }}`, name);
  }
});

test('test-fork runs the full path in upstream only', () => {
  // Its fixtures prove that core tolerates a fork. In a fork, `test` already
  // runs over the fork's own custom/, so the second full suite is skipped.
  assert.equal(
    workflow.jobs['test-fork'].if,
    `\${{ !cancelled() && github.repository == 'jaapstronks/deckyard' && (${FULL_PATH}) }}`,
  );
});

test('every external action is pinned to a commit SHA with its version', () => {
  for (const rel of [
    ...UPSTREAM_WORKFLOWS,
    '.github/actions/postgres/action.yml',
  ]) {
    for (const line of readRepoFile(rel).split('\n')) {
      const uses = line.match(/^\s*(?:-\s+)?uses:\s*(.+)$/)?.[1];
      if (!uses || uses.startsWith('./')) continue;
      assert.match(
        uses,
        /^[\w.-]+(?:\/[\w.-]+)+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/,
        rel,
      );
    }
  }
});

test('every job has the time limit the contract documents', () => {
  const contract = readRepoFile('docs/reference/ci.md');
  for (const rel of UPSTREAM_WORKFLOWS) {
    for (const [name, job] of Object.entries(parse(readRepoFile(rel)).jobs)) {
      const limit = job['timeout-minutes'];
      assert.ok(Number.isInteger(limit), `${rel} ${name}: no timeout-minutes`);
      const row = contract
        .split('\n')
        .find((line) => line.startsWith(`| \`${name}\` `));
      assert.ok(row, `docs/reference/ci.md has no row for ${name}`);
      assert.equal(row.split('|')[2].trim(), `${limit} min`, name);
    }
  }
});
