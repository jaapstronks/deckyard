/**
 * Two checks on comments in code: no path to a file this repo deleted, and per
 * file no more lines with an item number than the baseline allows.
 *
 * 1. **Dead path.** A comment names a file that does not exist now but once did
 *    in this repo (`git log --no-renames --diff-filter=D`; without
 *    `--no-renames` a renamed file never shows as deleted). Such a comment sends
 *    the next reader to a module that was split or moved. A path that never
 *    existed here is taken to point at another repo and is left alone.
 * 2. **Ceiling on item numbers.** Per file, the number of comment lines that
 *    carry an item number (`#123`, a kwestie key such as `DY-436`, or a
 *    planning code such as `B426`) may only go down against
 *    `comment-refs-baseline.json`. A new constraint is written as the
 *    constraint; where it came from belongs in git.
 *
 * Comments are found by a small scanner per language, one file at a time;
 * strings, regex literals and template literals (with their `${…}` read as
 * code) are skipped. A misread string can only add a finding, never hide one,
 * except where the regex guess is wrong (a quote in a regex it does not
 * recognise, a division after `++`) or a shell or YAML word holds an
 * apostrophe. Rejected: a real tokenizer per language, for a ratchet.
 *
 * The CLI is `scripts/comment-refs.js`; this module holds the pure parts and the
 * git read, so the test drives both on throwaway repos.
 *
 * @module scripts/lib/comment-refs
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import { PLAN_CODE } from './codebase-counts.js';
import { isForkOwned, readForkManifest } from './fork-manifest.js';

/** The baseline of item-number lines per file, at the repo root. */
export const BASELINE = 'comment-refs-baseline.json';

/**
 * Where code lives. What a fork owns (`custom/`, and the paths its
 * `custom/fork.json` declares) is the fork's own business and is skipped in
 * `loadRepo`; vendored bundles are third-party code with their own references.
 */
const SCOPE = /^(?:client|server|shared|scripts|capture|tests|\.github)\//;
const OUT_OF_SCOPE = /^(?:client\/vendor|vendor|tests\/fixtures)\//;

/** @typedef {'slash' | 'block' | 'hash'} Syntax */

/** @type {Record<string, Syntax>} */
const SYNTAX = {
  '.js': 'slash',
  '.mjs': 'slash',
  '.cjs': 'slash',
  '.css': 'block',
  '.sh': 'hash',
  '.yml': 'hash',
  '.yaml': 'hash',
};

/**
 * Files whose comments may name a deleted file, each with why. An entry that
 * no longer has a dead path fails, so the list cannot outlive its reason.
 *
 * @type {{file: string, reason: string}[]}
 */
export const DEAD_PATH_EXCEPTIONS = [
  {
    file: 'server/db/migrations/059_settings_to_tables.js',
    reason:
      'a migration is frozen once it shipped; it names the module it copied from',
  },
  {
    file: 'server/db/migrations/060_live_session_tables.js',
    reason:
      'a migration is frozen once it shipped; it names the stores it replaced',
  },
];

/**
 * A hash and digits, but not an entity (`&#39;`), a URL fragment, a double hash
 * or a shell `$#`.
 */
const HASH_REF = /(?<![\w&#/$-])#\d+\b/;

/** A kwestie key: an uppercase handle, a dash, a number. */
const KEY_REF = /\b([A-Z]{2,6})-\d+\b/g;

/** Standards and versions share the kwestie-key shape. */
const NOT_KEYS = new Set([
  'UTF',
  'ISO',
  'SHA',
  'RFC',
  'PDF',
  'AES',
  'RSA',
  'HMAC',
  'TLS',
  'IPV',
  'BCP',
  'NET',
  'OWASP',
  'ES',
  'ECMA',
  'CVE',
  'GHSA',
  'WCAG',
  'XX',
]);

const URL = /\b[a-z][a-z0-9+.-]*:\/\/\S+/g;

/**
 * A repo-relative path with at least one slash and a file extension:
 * `shared/theme-normalize.js`, `dom/segmented.js:14`. Directories, globs and
 * placeholders (`<name>.js`, `${id}.css`) are not checked.
 */
const PATH =
  /(?<![\w./~<>${}*@-])((?:\.\.?\/)*[\w+-][\w.+-]*(?:\/[\w.+-]+)+\.[A-Za-z0-9]{1,8})\b(?![/<>*{}])/g;

/**
 * The scanner a file's comments are read with, or `null` when it is no code.
 *
 * @param {string} file  repo-relative path
 * @returns {Syntax | null}
 */
function syntaxOf(file) {
  return SYNTAX[path.extname(file)] ?? null;
}

/**
 * Whether the check reads `file`.
 *
 * @param {string} file  repo-relative path
 */
function inScope(file) {
  return SCOPE.test(file) && !OUT_OF_SCOPE.test(file) && !!syntaxOf(file);
}

/**
 * The comment text per line number, strings left out.
 *
 * @param {string} text
 * @param {Syntax} syntax
 * @returns {Map<number, string>}
 */
export function commentLines(text, syntax) {
  if (syntax === 'hash') return hashComments(text);
  return slashComments(text, syntax === 'slash');
}

/** @param {string} text */
function hashComments(text) {
  /** @type {Map<number, string>} */
  const out = new Map();
  text.split('\n').forEach((line, index) => {
    let quote = '';
    for (let i = 0; i < line.length; i += 1) {
      const c = line[i];
      if (quote) {
        if (c === '\\') i += 1;
        else if (c === quote) quote = '';
      } else if (c === '"' || c === "'") {
        quote = c;
      } else if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
        // Shell reads `#` as a comment only after a blank (`$#`, `${#a[@]}` are code).
        out.set(index + 1, line.slice(i + 1));
        break;
      }
    }
  });
  return out;
}

/**
 * The characters after which a `/` starts a regex literal rather than a
 * division. A keyword such as `return /x/` is rare enough to accept the miss.
 */
const BEFORE_REGEX = new Set([...'(,=:[!&|?{};+-*%<>~^']);

/**
 * `//` and `/* *\/` comments. `lineComments` is false for CSS, where `//` is no
 * comment and an unquoted `url(https://…)` would read as one.
 *
 * @param {string} text
 * @param {boolean} lineComments
 */
function slashComments(text, lineComments) {
  /** @type {Map<number, string>} */
  const out = new Map();
  const quotes = lineComments ? '"\'`' : '"\'';
  const n = text.length;
  let line = 1;
  let inBlock = false;
  let quote = '';
  let last = ''; // the last non-blank code character, to tell a regex from a division
  // A `${` in a template literal returns to code until its own `}`; the brace
  // depth at each open substitution, so a nested template closes the right one.
  /** @type {number[]} */
  const substitutions = [];
  let depth = 0;
  let i = 0;

  /** @param {string} chunk */
  const keep = (chunk) => out.set(line, (out.get(line) ?? '') + chunk);

  while (i < n) {
    const c = text[i];
    if (c === '\n') {
      line += 1;
      // A quote other than a template literal cannot span lines.
      if (quote && quote !== '`') quote = '';
      i += 1;
    } else if (inBlock) {
      if (text.startsWith('*/', i)) {
        inBlock = false;
        i += 2;
      } else {
        const ends = [text.indexOf('\n', i), text.indexOf('*/', i)].filter(
          (x) => x >= 0,
        );
        const end = ends.length ? Math.min(...ends) : n;
        keep(text.slice(i, end));
        i = end;
      }
    } else if (quote) {
      if (c === '\\') {
        // A backslash before a newline continues the string; the line still counts.
        if (text[i + 1] === '\n') line += 1;
        i += 2;
      } else if (quote === '`' && text.startsWith('${', i)) {
        substitutions.push(depth);
        quote = '';
        last = '{';
        i += 2;
      } else {
        if (c === quote) quote = '';
        i += 1;
      }
    } else if (lineComments && text.startsWith('//', i)) {
      const nl = text.indexOf('\n', i);
      const end = nl < 0 ? n : nl;
      keep(text.slice(i + 2, end));
      i = end;
    } else if (text.startsWith('/*', i)) {
      inBlock = true;
      i += 2;
    } else if (quotes.includes(c)) {
      quote = c;
      last = c;
      i += 1;
    } else if (
      lineComments &&
      c === '/' &&
      (last === '' || BEFORE_REGEX.has(last))
    ) {
      i = skipRegex(text, i);
      last = '/';
    } else if (c === '}' && depth === substitutions.at(-1)) {
      substitutions.pop();
      quote = '`';
      i += 1;
    } else {
      if (c === '{') depth += 1;
      else if (c === '}') depth -= 1;
      if (!/\s/.test(c)) last = c;
      i += 1;
    }
  }
  return out;
}

/**
 * The index just past a regex literal that starts at `start`, or `start + 1`
 * when no closing slash follows on the same line.
 *
 * @param {string} text
 * @param {number} start  index of the opening `/`
 */
function skipRegex(text, start) {
  let inClass = false;
  for (let i = start + 1; i < text.length; i += 1) {
    const c = text[i];
    if (c === '\n') return start + 1;
    if (c === '\\') i += 1;
    else if (c === '[') inClass = true;
    else if (c === ']') inClass = false;
    else if (c === '/' && !inClass) return i + 1;
  }
  return start + 1;
}

/**
 * Whether one comment line carries an item number.
 *
 * @param {string} body
 */
export function hasItemNumber(body) {
  const text = body.replace(URL, ' ');
  if (HASH_REF.test(text) || PLAN_CODE.test(text)) return true;
  for (const match of text.matchAll(KEY_REF)) {
    if (!NOT_KEYS.has(match[1])) return true;
  }
  return false;
}

/**
 * The repo-relative paths one comment line names.
 *
 * @param {string} body
 * @returns {string[]}
 */
export function pathsIn(body) {
  return [...body.replace(URL, ' ').matchAll(PATH)].map((m) => m[1]);
}

/**
 * Every tail of every path at a slash, plus every directory on the way:
 * `a/b/c.js` gives `c.js`, `b/c.js`, `a/b/c.js`, `a`, `a/b`, `b`.
 *
 * @param {Iterable<string>} paths
 */
function suffixes(paths) {
  /** @type {Set<string>} */
  const out = new Set();
  for (const p of paths) {
    const parts = p.split('/');
    for (let k = 0; k < parts.length; k += 1) {
      out.add(parts.slice(k).join('/'));
      for (let j = 0; j < k; j += 1) out.add(parts.slice(j, k).join('/'));
    }
  }
  return out;
}

/**
 * @typedef {object} DeadRef
 * @property {string} file  the file with the comment
 * @property {number} line
 * @property {string} ref   the path as the comment writes it
 */

/**
 * Each comment path that matches nothing here now but did match a file this
 * repo deleted. Matching is by tail, so `lib/dom/segmented.js` written from
 * inside `client/` finds `client/lib/dom/segmented.js`.
 *
 * @param {Map<string, string>} files     repo-relative path to contents
 * @param {string[]} tracked              every file tracked now
 * @param {string[]} deleted              every file ever deleted
 * @returns {DeadRef[]}
 */
export function deadPaths(files, tracked, deleted) {
  const now = suffixes(tracked);
  const gone = new Set(
    [...suffixes(deleted)].filter((s) => s.includes('/') || s.includes('.')),
  );
  /** @type {DeadRef[]} */
  const findings = [];
  for (const [file, text] of [...files].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    for (const [line, body] of commentLines(text, syntaxOf(file) ?? 'slash')) {
      for (const ref of pathsIn(body)) {
        const clean = ref.replace(/^(?:\.\.?\/)+/, '');
        if (!now.has(clean) && gone.has(clean))
          findings.push({ file, line, ref });
      }
    }
  }
  return findings;
}

/**
 * Per file, the number of comment lines with an item number; files with none
 * are left out.
 *
 * @param {Map<string, string>} files
 * @returns {Record<string, number>}
 */
export function itemCounts(files) {
  /** @type {Record<string, number>} */
  const out = {};
  for (const [file, text] of [...files].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    let n = 0;
    for (const body of commentLines(text, syntaxOf(file) ?? 'slash').values()) {
      if (hasItemNumber(body)) n += 1;
    }
    if (n) out[file] = n;
  }
  return out;
}

/**
 * Files above their ceiling, and files below it (the baseline must come down
 * with them, or the slack lets a later item number in unseen).
 *
 * @param {Record<string, number>} current
 * @param {Record<string, number>} ceilings
 */
export function ratchet(current, ceilings) {
  const grew = Object.entries(current)
    .filter(([file, n]) => n > (ceilings[file] ?? 0))
    .map(([file, n]) => ({ file, count: n, ceiling: ceilings[file] ?? 0 }));
  const shrank = Object.entries(ceilings)
    .filter(([file, c]) => (current[file] ?? 0) < c)
    .map(([file, c]) => ({ file, count: current[file] ?? 0, ceiling: c }));
  return { grew, shrank };
}

/**
 * Split dead paths into findings and the exceptions they matched; an exception
 * nothing matched is stale.
 *
 * @param {DeadRef[]} dead
 * @param {typeof DEAD_PATH_EXCEPTIONS} exceptions
 */
export function applyExceptions(dead, exceptions) {
  const used = new Set();
  const findings = dead.filter((d) => {
    const hit = exceptions.find((e) => e.file === d.file);
    if (hit) used.add(hit);
    return !hit;
  });
  const stale = exceptions.filter((e) => !used.has(e));
  return { findings, stale };
}

/**
 * @param {string} root
 * @param {string[]} args
 */
function git(root, args) {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
}

/**
 * Read what the checks need from the repo at `root`. Throws `ShallowClone` on
 * a shallow clone: there a deleted file looks like another repo's, so the dead
 * path check would pass without having checked.
 *
 * @param {string} root
 */
export function loadRepo(root) {
  if (git(root, ['rev-parse', '--is-shallow-repository']).trim() === 'true') {
    const error = new Error(
      'shallow clone, so a deleted file looks like another repo. Fetch the full history (fetch-depth: 0).',
    );
    error.name = 'ShallowClone';
    throw error;
  }
  const tracked = git(root, ['ls-files', '-z']).split('\0').filter(Boolean);
  const deleted = git(root, [
    'log',
    '--no-renames',
    '--diff-filter=D',
    '--name-only',
    '--format=',
  ])
    .split('\n')
    .filter(Boolean);
  const manifest = readForkManifest(root);
  /** @type {Map<string, string>} */
  const files = new Map();
  for (const file of tracked) {
    if (!inScope(file) || isForkOwned(manifest, file)) continue;
    const full = path.join(root, file);
    // A file deleted in the working tree but not yet in the index is skipped.
    if (existsSync(full) && statSync(full).isFile()) {
      files.set(file, readFileSync(full, 'utf8'));
    }
  }
  return { files, tracked, deleted };
}
