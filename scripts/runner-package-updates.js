/**
 * Check the renderer runner's pinned Ubuntu packages against noble's update
 * pockets (DY-893). Run daily by `.github/workflows/runner-package-updates.yml`;
 * the route is in `docs/ops/renderer-runner.md` § Host updates and the
 * runner's libraries.
 *
 *   node scripts/runner-package-updates.js          report only
 *   node scripts/runner-package-updates.js --apply  also open, refresh or close
 *                                                   the tracking issue (`gh`)
 *
 * Exits 1 when the pins or an index cannot be read: a check that cannot look
 * must not read as "all current". A pin that is behind is not a failure; the
 * issue is the signal.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { parseArgs } from './lib/cli-args.js';
import { isCli } from './lib/is-cli.js';
import {
  ISSUE_TITLE,
  PINS_PATH,
  POCKETS,
  changelogUrl,
  decideIssue,
  entriesSince,
  findBehind,
  parseIndex,
  parsePins,
  renderIssue,
} from './lib/runner-package-updates.js';

const root = fileURLToPath(new URL('../', import.meta.url));

async function fetchOk(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
}

/** Read every pocket's index for the pinned names. */
async function readIndexes(names) {
  const indexes = {};
  for (const [pocket, url] of Object.entries(POCKETS)) {
    const bytes = Buffer.from(await (await fetchOk(url)).arrayBuffer());
    indexes[pocket] = parseIndex(gunzipSync(bytes).toString('utf8'), names);
  }
  return indexes;
}

/** Changelog excerpts per package; a package whose changelog fails is left out. */
async function readChanges(behind) {
  const changes = new Map();
  for (const b of behind) {
    try {
      const response = await fetchOk(changelogUrl(b.source, b.sourceVersion));
      changes.set(b.name, entriesSince(await response.text(), b.pinned));
    } catch (error) {
      console.warn(`changelog for ${b.name}: ${error.message}`);
    }
  }
  return changes;
}

function gh(args, input) {
  return execFileSync('gh', args, { input, encoding: 'utf8' });
}

/** Open, refresh or close the tracking issue; returns what it did. */
function syncIssue(behind, body) {
  const issues = JSON.parse(
    gh([
      'issue',
      'list',
      '--state',
      'all',
      '--search',
      `"${ISSUE_TITLE}" in:title`,
      '--json',
      'number,state,title,body',
      '--limit',
      '100',
    ]),
  ).filter((issue) => issue.title === ISSUE_TITLE);
  const { action, issue } = decideIssue(behind, issues);
  if (action === 'create') {
    const url = gh(
      ['issue', 'create', '--title', ISSUE_TITLE, '--body-file', '-'],
      body,
    );
    return `opened ${url.trim()}`;
  }
  if (action === 'update') {
    gh(['issue', 'edit', String(issue.number), '--body-file', '-'], body);
    gh(
      ['issue', 'comment', String(issue.number), '--body-file', '-'],
      `Refreshed: ${behind.map((b) => `\`${b.name}\` ${b.newest}`).join(', ')}.`,
    );
    return `refreshed #${issue.number}`;
  }
  if (action === 'close') {
    gh([
      'issue',
      'close',
      String(issue.number),
      '--comment',
      'Every pinned runner package matches the newest noble version again.',
    ]);
    return `closed #${issue.number}`;
  }
  return issue ? `left #${issue.number} as it is` : 'no issue needed';
}

async function main() {
  const { flags } = parseArgs(process.argv.slice(2), {
    usage: 'node scripts/runner-package-updates.js [--apply]',
    flags: ['--apply'],
  });
  const pins = parsePins(readFileSync(path.join(root, PINS_PATH), 'utf8'));
  const indexes = await readIndexes(new Set(pins.map((pin) => pin.name)));
  const behind = findBehind(pins, indexes);
  const lines = behind.length
    ? behind.map(
        (b) =>
          `${b.name}: pinned ${b.pinned}, newest ${b.newest} (${b.pockets.join(', ')})`,
      )
    : [`All ${pins.length} pinned packages match the newest noble version.`];
  let summary = lines.join('\n');
  if (flags.has('--apply')) {
    const body = behind.length
      ? renderIssue(behind, await readChanges(behind))
      : '';
    summary += `\nIssue: ${syncIssue(behind, body)}`;
  }
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `## Runner packages\n\n\`\`\`\n${summary}\n\`\`\`\n`,
    );
  }
}

if (isCli(import.meta.url)) {
  main().catch((error) => {
    console.error(`runner-package-updates: ${error.message}`);
    process.exit(1);
  });
}
