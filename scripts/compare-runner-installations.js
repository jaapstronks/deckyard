#!/usr/bin/env node

/**
 * Do two renderer runner installations run the same build?
 *
 * Usage:
 *   node scripts/compare-runner-installations.js <a.json> <b.json>
 *
 * Each file is a copy of an installation's `/etc/deckyard-render.json` (root
 * only, mode 0600: copy it out with sudo). Exit 0 when the builds match, 1
 * when they differ, 2 on bad input. Runbook: docs/ops/renderer-runner.md
 * § Comparing two installations.
 *
 * `runnerId` cannot answer this across hosts: it hashes the caller uid/gid
 * and the subordinate id range as well, so the same release installed with
 * another mapping has another runnerId. The build is `build`, the `files`
 * inventory (runtime, image, native modules and the runner code itself) and
 * the unit files in `serviceFiles`. The one other `serviceFiles` entry, the
 * tmpfiles policy, names the caller group: the installed code writes it from
 * `callerGid`, so with identical `files` its digest differs exactly when the
 * gid does, and it counts as mapping, not build.
 *
 * This script lives outside the runner on purpose: every byte under
 * `server/render/renderer-bundle/runner/` is installed and part of `files`, so
 * a tool there would change the runnerId it is meant to explain.
 */

import { readFileSync } from 'node:fs';

import { runnerIdentity } from '../server/render/renderer-bundle/runner/identity.js';
import { isCli } from './lib/is-cli.js';

const SCHEMA = 'deckyard.renderer-runner.installation/1';
const TMPFILES = '/etc/tmpfiles.d/deckyard-render.conf';
const MAPPING = ['callerUid', 'callerGid', 'subuid', 'subgid'];
const LISTED = 10;

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  return value;
}
const same = (a, b) =>
  JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

/** Keys of two records whose values differ, sorted. */
function differingKeys(a = {}, b = {}) {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((key) => !same(a[key], b[key]))
    .sort();
}

/**
 * Compare two parsed installation configs.
 *
 * @param {object} a
 * @param {object} b
 * @returns {{ sameBuild: boolean, build: string[], files: string[],
 *   serviceFiles: string[], mapping: string[], runnerIds: [string, string] }}
 *   the differing `build` keys, `files` paths and unit files, plus the
 *   mapping fields that differ, each as `field a → b`
 */
export function compareInstallations(a, b) {
  for (const config of [a, b])
    if (config?.schema !== SCHEMA)
      throw new Error(`not a runner installation (schema ${SCHEMA})`);
  const byPath = (config) =>
    Object.fromEntries(config.files.map((entry) => [entry.path, entry]));
  const units = (config) =>
    Object.fromEntries(
      Object.entries(config.serviceFiles).filter(([file]) => file !== TMPFILES),
    );
  const build = differingKeys(a.build, b.build);
  const files = differingKeys(byPath(a), byPath(b));
  const serviceFiles = differingKeys(units(a), units(b));
  const mapping = MAPPING.filter((key) => a[key] !== b[key]).map(
    (key) => `${key} ${a[key]} → ${b[key]}`,
  );
  // Same code and same group must give the same policy; anything else is
  // a build difference, not a mapping one.
  if (
    a.callerGid === b.callerGid &&
    a.serviceFiles[TMPFILES] !== b.serviceFiles[TMPFILES]
  )
    serviceFiles.push(TMPFILES);
  return {
    sameBuild: !build.length && !files.length && !serviceFiles.length,
    build,
    files,
    serviceFiles,
    mapping,
    runnerIds: [runnerIdentity(a), runnerIdentity(b)],
  };
}

/** Human-readable report, one finding per line. */
export function formatComparison(result, a) {
  const list = (items) =>
    items.slice(0, LISTED).join(', ') +
    (items.length > LISTED ? ` and ${items.length - LISTED} more` : '');
  const lines = [];
  if (result.sameBuild)
    lines.push(
      `same build: build, ${a.files.length} files and ${
        Object.keys(a.serviceFiles).length - 1
      } unit files are identical`,
    );
  else {
    lines.push('different build');
    if (result.build.length) lines.push(`  build: ${list(result.build)}`);
    if (result.files.length) lines.push(`  files: ${list(result.files)}`);
    if (result.serviceFiles.length)
      lines.push(`  serviceFiles: ${list(result.serviceFiles)}`);
  }
  lines.push(
    result.mapping.length
      ? `different mapping: ${result.mapping.join(', ')}`
      : 'same mapping',
  );
  const [first, second] = result.runnerIds;
  lines.push(
    first === second
      ? `runnerId: ${first} (both)`
      : `runnerId: ${first} vs ${second}`,
  );
  return lines.join('\n');
}

function main(args) {
  if (args.length !== 2) {
    console.error(
      'usage: node scripts/compare-runner-installations.js <a.json> <b.json>',
    );
    return 2;
  }
  let a, b, result;
  try {
    [a, b] = args.map((file) => JSON.parse(readFileSync(file, 'utf8')));
    result = compareInstallations(a, b);
  } catch (error) {
    console.error(`compare-runner-installations: ${error.message}`);
    return 2;
  }
  console.log(formatComparison(result, a));
  return result.sameBuild ? 0 : 1;
}

if (isCli(import.meta.url)) process.exitCode = main(process.argv.slice(2));
