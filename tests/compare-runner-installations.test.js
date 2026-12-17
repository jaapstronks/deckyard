/**
 * scripts/compare-runner-installations.js tells "same build, other mapping"
 * from "other build" for two runner installation configs, which runnerId
 * cannot: it hashes the caller and subordinate-id mapping too.
 * Run with: node --test tests/compare-runner-installations.test.js
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  compareInstallations,
  formatComparison,
} from '../scripts/compare-runner-installations.js';

const TMPFILES = '/etc/tmpfiles.d/deckyard-render.conf';
const UNIT = '/etc/systemd/system/deckyard-render-broker.service';

function installation(patch = {}) {
  return {
    schema: 'deckyard.renderer-runner.installation/1',
    installation: 'f'.repeat(32),
    callerUid: 1001,
    callerGid: 1001,
    subuid: 700000000,
    subgid: 700000000,
    build: { schema: 2, node: 'n'.repeat(64), selfTestHash: 'e'.repeat(64) },
    files: [
      { path: 'code', mode: 0o755, directory: true },
      { path: 'code/runner/index.js', mode: 0o444, sha256: 'a'.repeat(64) },
    ],
    serviceFiles: { [UNIT]: 'b'.repeat(64), [TMPFILES]: 'c'.repeat(64) },
    ...patch,
  };
}

// The CIIIC case from DY-894: same release, its own caller and group, so the
// tmpfiles policy (which names the group) and the runnerId differ.
const ciiic = installation({
  installation: '0'.repeat(32),
  callerUid: 4177,
  callerGid: 4178,
  serviceFiles: { [UNIT]: 'b'.repeat(64), [TMPFILES]: 'd'.repeat(64) },
});

test('another caller mapping is the same build with another runnerId', () => {
  const result = compareInstallations(installation(), ciiic);
  assert.equal(result.sameBuild, true);
  assert.deepEqual(result.mapping, [
    'callerUid 1001 → 4177',
    'callerGid 1001 → 4178',
  ]);
  assert.notEqual(result.runnerIds[0], result.runnerIds[1]);
  assert.match(
    formatComparison(result, installation()),
    /^same build: build, 2 files and 1 unit files are identical\ndifferent mapping: /,
  );
});

test('a changed file, build field or unit is a different build', () => {
  for (const [patch, field, expected] of [
    [
      {
        files: [
          { path: 'code', mode: 0o755, directory: true },
          { path: 'code/runner/index.js', mode: 0o444, sha256: '1'.repeat(64) },
        ],
      },
      'files',
      ['code/runner/index.js'],
    ],
    [
      { build: { ...installation().build, node: '2'.repeat(64) } },
      'build',
      ['node'],
    ],
    [
      { serviceFiles: { [UNIT]: '3'.repeat(64), [TMPFILES]: 'd'.repeat(64) } },
      'serviceFiles',
      [UNIT],
    ],
  ]) {
    const result = compareInstallations(installation(), { ...ciiic, ...patch });
    assert.equal(result.sameBuild, false);
    assert.deepEqual(result[field], expected);
  }
});

test('the tmpfiles policy is a build difference when the group is the same', () => {
  const other = installation({
    serviceFiles: { [UNIT]: 'b'.repeat(64), [TMPFILES]: '4'.repeat(64) },
  });
  const result = compareInstallations(installation(), other);
  assert.equal(result.sameBuild, false);
  assert.deepEqual(result.serviceFiles, [TMPFILES]);
  assert.deepEqual(result.mapping, []);
});

test('property order and the installation nonce are not differences', () => {
  const a = installation();
  const b = Object.fromEntries(Object.entries(installation()).reverse());
  b.installation = '1'.repeat(32);
  b.build = Object.fromEntries(Object.entries(a.build).reverse());
  const result = compareInstallations(a, b);
  assert.equal(result.sameBuild, true);
  assert.equal(result.runnerIds[0], result.runnerIds[1]);
});

test('the command exits 0 for the same build, 1 for another, 2 for bad input', (t) => {
  const dir = mkdtempSync(path.join(tmpdir(), 'compare-runner-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const write = (name, value) => {
    const file = path.join(dir, name);
    writeFileSync(file, JSON.stringify(value));
    return file;
  };
  const script = fileURLToPath(
    new URL('../scripts/compare-runner-installations.js', import.meta.url),
  );
  const run = (...args) =>
    spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  const a = write('a.json', installation());
  assert.equal(run(a, write('b.json', ciiic)).status, 0);
  assert.equal(
    run(a, write('c.json', { ...ciiic, build: { schema: 3 } })).status,
    1,
  );
  assert.equal(run(a, write('d.json', { schema: 'other' })).status, 2);
  assert.equal(run(a).status, 2);
});
