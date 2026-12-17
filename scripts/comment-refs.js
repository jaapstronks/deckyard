#!/usr/bin/env node
// Gate on comments in code: no path to a file this repo deleted, and per file
// no more item-number lines than comment-refs-baseline.json allows.
//
//   node scripts/comment-refs.js           check; exit 1 on a finding, 2 when it cannot check
//   node scripts/comment-refs.js --apply   lower the baseline to the current counts (never raises)
//   node scripts/comment-refs.js --init    write a first baseline; refuses when one exists
//
// Needs the full git history: a shallow clone cannot tell a deleted file from
// another repo's, so it refuses (exit 2) rather than pass. CI checks out with
// `fetch-depth: 0` and `filter: blob:none`: every commit and tree, no old file
// contents. The checks themselves live in scripts/lib/comment-refs.js.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseArgs } from './lib/cli-args.js';
import {
  BASELINE,
  DEAD_PATH_EXCEPTIONS,
  applyExceptions,
  deadPaths,
  itemCounts,
  loadRepo,
  ratchet,
} from './lib/comment-refs.js';
import { isCli } from './lib/is-cli.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * @param {Record<string, number>} counts
 * @returns {string}
 */
function serialize(counts) {
  const kept = Object.fromEntries(
    Object.entries(counts)
      .filter(([, n]) => n > 0)
      .sort(([a], [b]) => a.localeCompare(b)),
  );
  return `${JSON.stringify(kept, null, 2)}\n`;
}

/**
 * Run the gate on the repo at `root`; returns the exit code.
 *
 * @param {string[]} argv
 * @param {{root?: string, exceptions?: typeof DEAD_PATH_EXCEPTIONS}} [options]
 */
export function main(
  argv,
  { root = ROOT, exceptions = DEAD_PATH_EXCEPTIONS } = {},
) {
  const { flags } = parseArgs(argv, {
    usage: 'node scripts/comment-refs.js [--apply | --init]',
    flags: ['--apply', '--init'],
  });
  if (flags.has('--apply') && flags.has('--init')) {
    console.error('comment-refs: --apply and --init exclude each other');
    return 2;
  }

  let repo;
  try {
    repo = loadRepo(root);
  } catch (error) {
    console.error(`comment-refs: ${/** @type {Error} */ (error).message}`);
    return 2;
  }
  const current = itemCounts(repo.files);
  const baselinePath = path.join(root, BASELINE);

  if (flags.has('--init')) {
    if (existsSync(baselinePath)) {
      console.error(`comment-refs: ${BASELINE} exists; use --apply`);
      return 2;
    }
    writeFileSync(baselinePath, serialize(current));
    const total = Object.values(current).reduce((a, b) => a + b, 0);
    console.log(
      `comment-refs: baseline written, ${total} lines in ${Object.keys(current).length} files`,
    );
    return 0;
  }
  if (!existsSync(baselinePath)) {
    console.error(
      `comment-refs: ${BASELINE} is missing; write one with --init`,
    );
    return 2;
  }
  /** @type {Record<string, number>} */
  const ceilings = JSON.parse(readFileSync(baselinePath, 'utf8'));

  if (flags.has('--apply')) {
    const lowered = Object.fromEntries(
      Object.entries(ceilings).map(([file, c]) => [
        file,
        Math.min(c, current[file] ?? 0),
      ]),
    );
    writeFileSync(baselinePath, serialize(lowered));
    const total = Object.values(lowered).reduce((a, b) => a + b, 0);
    console.log(`comment-refs: baseline lowered to ${total} lines`);
    return 0;
  }

  const { findings, stale } = applyExceptions(
    deadPaths(repo.files, repo.tracked, repo.deleted),
    exceptions,
  );
  const { grew, shrank } = ratchet(current, ceilings);

  for (const d of findings) {
    console.error(`${d.file}:${d.line}: ${d.ref} was deleted from this repo`);
  }
  for (const e of stale) {
    console.error(
      `${e.file}: no dead path left; remove it from DEAD_PATH_EXCEPTIONS`,
    );
  }
  if (grew.length) {
    console.error(
      'Name the constraint instead of the item it came from (renamed a file? move its baseline entry):',
    );
    for (const g of grew) {
      console.error(
        `  ${g.file}: ${g.count} comment lines with an item number, ceiling ${g.ceiling}`,
      );
    }
  }
  if (shrank.length) {
    console.error(
      `Fewer item numbers, good: run node scripts/comment-refs.js --apply and commit ${BASELINE}:`,
    );
    for (const s of shrank)
      console.error(`  ${s.file}: ${s.count} < ${s.ceiling}`);
  }
  if (findings.length || stale.length || grew.length || shrank.length) return 1;

  const total = Object.values(current).reduce((a, b) => a + b, 0);
  console.log(
    `comment-refs: no dead paths; ${total} item-number lines, none above the baseline`,
  );
  return 0;
}

if (isCli(import.meta.url)) process.exitCode = main(process.argv.slice(2));
