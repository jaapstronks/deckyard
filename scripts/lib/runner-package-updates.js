/**
 * Which of the renderer runner's pinned Ubuntu packages has a newer noble
 * version, and what the tracking issue should say about it (DY-893).
 *
 * Since D377 the runner runs on its own copy of glibc, libstdc++, libseccomp,
 * libcap and json-c, pinned in `build-runtime.sh`. A host's unattended upgrades
 * no longer reach it: a fix reaches the runner only when upstream re-pins. The
 * runbook (`docs/ops/renderer-runner.md` § Host updates and the runner's
 * libraries) promises that re-pin for a notice that affects the runner, and
 * this module is what makes the promise observable. It compares the pins with
 * the `noble-security` and `noble-updates` indexes and renders one issue; the
 * maintainer re-pins, or writes there why the update does not reach the runner
 * and closes it. A closed issue stays closed until a newer version appears.
 *
 * Everything here is pure; `scripts/runner-package-updates.js` does the
 * fetching and the `gh` calls.
 *
 * @module scripts/lib/runner-package-updates
 */

import { createHash } from 'node:crypto';

/** The Ubuntu series the runner's libraries come from. */
const SERIES = 'noble';

/**
 * Where each pocket's `main` index is read. The release pocket is the
 * reference every pin must exist in; the other two are where fixes land.
 * Security comes from `security.ubuntu.com`, where notices publish first.
 */
export const POCKETS = Object.freeze({
  noble:
    'https://archive.ubuntu.com/ubuntu/dists/noble/main/binary-amd64/Packages.gz',
  'noble-security':
    'https://security.ubuntu.com/ubuntu/dists/noble-security/main/binary-amd64/Packages.gz',
  'noble-updates':
    'https://archive.ubuntu.com/ubuntu/dists/noble-updates/main/binary-amd64/Packages.gz',
});

/** The pockets a newer version can come from, in report order. */
const UPDATE_POCKETS = Object.freeze(['noble-security', 'noble-updates']);

/** The one issue this check opens and refreshes. Matched by exact title. */
export const ISSUE_TITLE =
  'Runner libraries: a pinned Ubuntu package has a newer noble version';

/** Repo-relative path of the script that holds the pins. */
export const PINS_PATH =
  'server/render/renderer-bundle/runner/build-runtime.sh';

const MARKER_PREFIX = '<!-- runner-package-updates:';
const CHANGELOG_LIMIT = 6000;

/**
 * @typedef {object} Pin
 * @property {string} name     binary package name
 * @property {string} version  version as in the file name (no epoch)
 * @property {string} file     the `.deb` file name
 */

/**
 * Read the pinned packages from `build-runtime.sh`'s `PACKAGES` here-document.
 * Refuses an empty or malformed list: a check that silently reads nothing
 * reports "all current" forever.
 *
 * @param {string} script - the text of build-runtime.sh
 * @returns {Pin[]}
 */
export function parsePins(script) {
  const block = /<<'PACKAGES'\n([\s\S]*?)\nPACKAGES\n/.exec(script);
  if (!block) throw new Error(`no PACKAGES here-document in ${PINS_PATH}`);
  const pins = block[1].split('\n').map((line) => {
    const match =
      /^[0-9a-f]{64} (([a-z0-9][a-z0-9+.-]*)_([^_\s]+)_amd64\.deb)$/.exec(line);
    if (!match) throw new Error(`unreadable pin line: ${line}`);
    return {
      name: match[2],
      version: decodeURIComponent(match[3]),
      file: match[1],
    };
  });
  if (!pins.length) throw new Error(`no pins in ${PINS_PATH}`);
  return pins;
}

/**
 * @typedef {object} IndexEntry
 * @property {string} version        binary version, with epoch when it has one
 * @property {string} source         source package name
 * @property {string} sourceVersion  source version (the binary's unless stated)
 */

/**
 * Read the entries for `names` from an apt `Packages` index. When a package
 * occurs twice, the highest version wins.
 *
 * @param {string} text - the decompressed index
 * @param {Set<string>} names
 * @returns {Map<string, IndexEntry>}
 */
export function parseIndex(text, names) {
  const entries = new Map();
  for (const stanza of text.split(/\n\n+/)) {
    const field = (key) =>
      new RegExp(`^${key}: (.+)$`, 'm').exec(stanza)?.[1].trim();
    const name = field('Package');
    if (!name || !names.has(name)) continue;
    const version = field('Version');
    if (!version) continue;
    const source = /^(\S+)(?: \((\S+)\))?$/.exec(field('Source') || name);
    const entry = {
      version,
      source: source[1],
      sourceVersion: source[2] || version,
    };
    const known = entries.get(name);
    if (!known || compareVersions(version, known.version) > 0) {
      entries.set(name, entry);
    }
  }
  return entries;
}

/** dpkg's ordering of one character in a non-digit run. */
function order(char) {
  if (char === undefined) return 0;
  if (char === '~') return -1;
  if (/[A-Za-z]/.test(char)) return char.charCodeAt(0);
  return char.charCodeAt(0) + 256;
}

/** dpkg's `verrevcmp` for one upstream version or revision. */
function compareFragment(a, b) {
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    let first = 0;
    while (
      (i < a.length && !/\d/.test(a[i])) ||
      (j < b.length && !/\d/.test(b[j]))
    ) {
      const ac = i < a.length && !/\d/.test(a[i]) ? order(a[i]) : 0;
      const bc = j < b.length && !/\d/.test(b[j]) ? order(b[j]) : 0;
      if (ac !== bc) return ac - bc;
      i++;
      j++;
    }
    while (a[i] === '0') i++;
    while (b[j] === '0') j++;
    while (/\d/.test(a[i] ?? '') && /\d/.test(b[j] ?? '')) {
      if (!first) first = a.charCodeAt(i) - b.charCodeAt(j);
      i++;
      j++;
    }
    if (/\d/.test(a[i] ?? '')) return 1;
    if (/\d/.test(b[j] ?? '')) return -1;
    if (first) return first;
  }
  return 0;
}

/** Split `[epoch:]upstream[-revision]`. */
function splitVersion(version) {
  const colon = version.indexOf(':');
  const epoch = colon === -1 ? 0 : Number(version.slice(0, colon));
  const rest = colon === -1 ? version : version.slice(colon + 1);
  const dash = rest.lastIndexOf('-');
  return dash === -1
    ? { epoch, upstream: rest, revision: '' }
    : { epoch, upstream: rest.slice(0, dash), revision: rest.slice(dash + 1) };
}

/**
 * Compare two Debian versions the way `dpkg --compare-versions` does.
 *
 * @param {string} a
 * @param {string} b
 * @returns {number} negative, zero or positive
 */
export function compareVersions(a, b) {
  const x = splitVersion(a);
  const y = splitVersion(b);
  return (
    x.epoch - y.epoch ||
    compareFragment(x.upstream, y.upstream) ||
    compareFragment(x.revision, y.revision)
  );
}

/** A version without its epoch, as file names and changelog URLs spell it. */
function withoutEpoch(version) {
  return version.replace(/^\d+:/, '');
}

/**
 * @typedef {object} Behind
 * @property {string} name
 * @property {string} pinned     pinned version, with the package's epoch
 * @property {string} newest     newest version in an update pocket
 * @property {string[]} pockets  update pockets that carry `newest`
 * @property {string} source
 * @property {string} sourceVersion
 */

/**
 * The pins an update pocket has a newer version of.
 *
 * A file name carries no epoch, so a pin takes its package's epoch from the
 * release pocket, which every pin must exist in. A pin newer than every
 * pocket, or missing from the release pocket, is refused: it names a package
 * the archive does not have, and comparing it would prove nothing.
 *
 * @param {Pin[]} pins
 * @param {Record<string, Map<string, IndexEntry>>} indexes - by pocket name
 * @returns {Behind[]}
 */
export function findBehind(pins, indexes) {
  const behind = [];
  for (const pin of pins) {
    const release = indexes[SERIES].get(pin.name);
    if (!release) throw new Error(`${pin.name} is not in ${SERIES}/main`);
    const epoch = /^(\d+):/.exec(release.version)?.[1];
    const pinned = epoch ? `${epoch}:${pin.version}` : pin.version;
    const found = [SERIES, ...UPDATE_POCKETS]
      .map((pocket) => [pocket, indexes[pocket].get(pin.name)])
      .filter(([, entry]) => entry);
    const newest = found.reduce(
      (best, [, entry]) =>
        compareVersions(entry.version, best.version) > 0 ? entry : best,
      release,
    );
    const pockets = found
      .filter(([, entry]) => entry.version === newest.version)
      .map(([pocket]) => pocket);
    const cmp = compareVersions(newest.version, pinned);
    if (cmp < 0) {
      throw new Error(
        `${pin.name} ${pinned} is newer than every ${SERIES} pocket (${newest.version})`,
      );
    }
    if (cmp > 0) {
      behind.push({
        name: pin.name,
        pinned,
        newest: newest.version,
        pockets,
        source: newest.source,
        sourceVersion: newest.sourceVersion,
      });
    }
  }
  return behind;
}

/**
 * The changelog URL Ubuntu publishes for a source version in `main`.
 *
 * @param {string} source
 * @param {string} sourceVersion
 */
export function changelogUrl(source, sourceVersion) {
  const prefix = source.startsWith('lib') ? source.slice(0, 4) : source[0];
  const version = withoutEpoch(sourceVersion);
  return `https://changelogs.ubuntu.com/changelogs/pool/main/${prefix}/${source}/${source}_${version}/changelog`;
}

/**
 * The changelog entries newer than `pinned`, newest first, cut at a length an
 * issue can carry.
 *
 * @param {string} changelog - a Debian changelog
 * @param {string} pinned - the pinned version
 * @returns {string}
 */
export function entriesSince(changelog, pinned) {
  const entries = [];
  for (const entry of changelog.split(/\n(?=\S)/)) {
    const version = /^\S+ \(([^)]+)\)/.exec(entry)?.[1];
    if (!version) continue;
    if (compareVersions(withoutEpoch(version), withoutEpoch(pinned)) <= 0)
      break;
    entries.push(entry.trimEnd());
  }
  const text = entries.join('\n\n');
  return text.length > CHANGELOG_LIMIT
    ? `${text.slice(0, CHANGELOG_LIMIT)}\n[… cut; see the full changelog]`
    : text;
}

/**
 * A stable identity for a set of findings: the same packages behind on the
 * same versions give the same fingerprint, so a refresh is only written when
 * something changed and a closed issue is not reopened for what it closed.
 *
 * @param {Behind[]} behind
 */
export function fingerprint(behind) {
  const lines = behind
    .map(({ name, pinned, newest }) => `${name} ${pinned} ${newest}`)
    .sort();
  return createHash('sha256')
    .update(lines.join('\n'))
    .digest('hex')
    .slice(0, 16);
}

/** The marker an issue body carries for `print`. */
export function marker(print) {
  return `${MARKER_PREFIX} ${print} -->`;
}

/**
 * The issue body for a non-empty set of findings.
 *
 * @param {Behind[]} behind
 * @param {Map<string, string>} changes - package name → changelog excerpt
 *   (missing when the changelog could not be read)
 * @returns {string}
 */
export function renderIssue(behind, changes) {
  const rows = behind.map(
    (b) =>
      `| \`${b.name}\` | \`${b.pinned}\` | \`${b.newest}\` | ${b.pockets.join(', ')} | [${b.source}](${changelogUrl(b.source, b.sourceVersion)}) |`,
  );
  const details = behind.map((b) => {
    const text = changes.get(b.name);
    const body = text
      ? `\n\n\`\`\`\n${text.replaceAll('```', "'''")}\n\`\`\``
      : `\n\nThe changelog could not be read; follow the link in the table.`;
    return `<details><summary><code>${b.name}</code> ${b.pinned} → ${b.newest}</summary>${body}\n</details>`;
  });
  return [
    marker(fingerprint(behind)),
    'A package the renderer runner pins in ' +
      `\`${PINS_PATH}\` has a newer version in Ubuntu ${SERIES}. ` +
      'Host updates do not reach the runner (D377); only a re-pin in a ' +
      'Deckyard release does.',
    '',
    '| Package | Pinned | Newest | Pocket | Changelog |',
    '| --- | --- | --- | --- | --- |',
    ...rows,
    '',
    '**What to do** ([runbook](../blob/main/docs/ops/renderer-runner.md#host-updates-and-the-runners-libraries)):',
    '',
    '- The update affects what the runner does: re-pin the package in `build-runtime.sh` and `RUNNER_LIBRARIES` in `build.js`, run the full gate and release. This issue closes by itself once the pins are current.',
    '- It does not (most libc notices: resolver, iconv, locale, setuid loader): write why here and close the issue. It stays closed until a newer version of one of these packages appears.',
    '',
    ...details,
    '',
    '_Opened and refreshed by `.github/workflows/runner-package-updates.yml`._',
  ].join('\n');
}

/**
 * @typedef {object} Issue
 * @property {number} number
 * @property {'OPEN'|'CLOSED'} state
 * @property {string} body
 */

/**
 * What to do with the tracking issue.
 *
 * @param {Behind[]} behind
 * @param {Issue[]} issues - issues carrying {@link ISSUE_TITLE}, any state
 * @returns {{action: 'none'|'create'|'update'|'close', issue?: Issue}}
 */
export function decideIssue(behind, issues) {
  const open = issues.find((issue) => issue.state === 'OPEN');
  if (!behind.length)
    return open ? { action: 'close', issue: open } : { action: 'none' };
  const mark = marker(fingerprint(behind));
  if (open) {
    return open.body.includes(mark)
      ? { action: 'none', issue: open }
      : { action: 'update', issue: open };
  }
  const closed = issues.find((issue) => issue.body.includes(mark));
  return closed ? { action: 'none', issue: closed } : { action: 'create' };
}
