/**
 * The comment-refs gate (`scripts/comment-refs.js`) on throwaway repos.
 *
 * Each case builds a small git repo with its own history, so the dead-path
 * check sees real deletions and renames, and the ratchet a real baseline. The
 * gate run against this checkout is a CI job of its own: it needs the full
 * history, which the `test` job's shallow checkout does not have.
 *
 * Run with: node --test tests/comment-refs.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { main } from '../scripts/comment-refs.js';
import {
  commentLines,
  hasItemNumber,
  pathsIn,
} from '../scripts/lib/comment-refs.js';

/** Signing, hooks and a global identity stay out of a throwaway repo. */
const GIT_ISOLATION = [
  '-c',
  'user.name=t',
  '-c',
  'user.email=t@example.invalid',
  '-c',
  'commit.gpgsign=false',
  '-c',
  'core.hooksPath=/dev/null',
];

/**
 * @param {string} cwd
 * @param {string[]} args
 */
function git(cwd, args) {
  return execFileSync('git', [...GIT_ISOLATION, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

/**
 * A repo whose first commit holds `files`; returns helpers to change it.
 *
 * @param {import('node:test').TestContext} t
 * @param {Record<string, string>} files
 */
function repo(t, files) {
  const root = mkdtempSync(path.join(tmpdir(), 'deckyard-comment-refs-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  git(root, ['init', '-q', '-b', 'main']);
  const write = (/** @type {Record<string, string>} */ more) => {
    for (const [file, text] of Object.entries(more)) {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), text);
    }
  };
  const commit = (/** @type {string} */ message) => {
    git(root, ['add', '-A']);
    git(root, ['commit', '-q', '-m', message]);
  };
  write(files);
  commit('first');
  return {
    root,
    write,
    commit,
    git: (/** @type {string[]} */ a) => git(root, a),
  };
}

/**
 * Run the gate quietly; returns the exit code and what it printed.
 *
 * @param {import('node:test').TestContext} t
 * @param {string} root
 * @param {string[]} [argv]
 * @param {Parameters<typeof main>[1]} [options]
 */
function run(t, root, argv = [], options = {}) {
  /** @type {string[]} */
  const out = [];
  const log = t.mock.method(console, 'log', (/** @type {string} */ s) =>
    out.push(s),
  );
  const err = t.mock.method(console, 'error', (/** @type {string} */ s) =>
    out.push(s),
  );
  try {
    const code = main(argv, { root, exceptions: [], ...options });
    return { code, out: out.join('\n') };
  } finally {
    log.mock.restore();
    err.mock.restore();
  }
}

const EMPTY_BASELINE = { 'comment-refs-baseline.json': '{}\n' };

test('a comment naming a deleted file fails, in JS, CSS and shell', (t) => {
  const r = repo(t, {
    ...EMPTY_BASELINE,
    'client/lib/old-theme.js': 'export const x = 1;\n',
    'client/a.js': 'export const a = 1;\n',
  });
  r.git(['rm', '-q', 'client/lib/old-theme.js']);
  r.commit('delete');
  assert.equal(run(t, r.root).code, 0, 'clean before the comments land');

  r.write({
    'client/a.js':
      '// normalized in client/lib/old-theme.js\nexport const a = 1;\n',
    'client/b.css': '/* drawn by lib/old-theme.js */\n.b { color: red; }\n',
    'scripts/c.sh': '#!/bin/sh\n# see client/lib/old-theme.js\necho ok\n',
  });
  r.commit('comments');
  const { code, out } = run(t, r.root);
  assert.equal(code, 1);
  assert.match(out, /client\/a\.js:1: client\/lib\/old-theme\.js was deleted/);
  assert.match(out, /client\/b\.css:1: lib\/old-theme\.js was deleted/);
  assert.match(out, /scripts\/c\.sh:2: client\/lib\/old-theme\.js was deleted/);
});

test('a renamed file counts as deleted', (t) => {
  const r = repo(t, {
    ...EMPTY_BASELINE,
    'client/lib/theme.js': 'export const x = 1;\n',
  });
  mkdirSync(path.join(r.root, 'client/lib/theme'));
  r.git(['mv', 'client/lib/theme.js', 'client/lib/theme/theme.js']);
  r.write({ 'shared/n.js': '// mirrors client/lib/theme.js\nexport {};\n' });
  r.commit('move');
  const { code, out } = run(t, r.root);
  assert.equal(code, 1);
  assert.match(out, /shared\/n\.js:1: client\/lib\/theme\.js was deleted/);
});

test('a path that never existed here (another repo) passes, and so does one in a string', (t) => {
  const r = repo(t, {
    ...EMPTY_BASELINE,
    'server/gone.js': 'export {};\n',
    'server/a.js': [
      '// the planning lives in docs/plans/briefs/comment-refs.md',
      '// the fork overrides custom/slide-types/quote-slide.js',
      "export const p = 'server/gone.js';",
      '',
    ].join('\n'),
  });
  r.git(['rm', '-q', 'server/gone.js']);
  r.commit('delete');
  assert.deepEqual(run(t, r.root), {
    code: 0,
    out: 'comment-refs: no dead paths; 0 item-number lines, none above the baseline',
  });
});

test('an exception keeps a frozen file green, and a stale one fails', (t) => {
  const r = repo(t, {
    ...EMPTY_BASELINE,
    'server/utils/slug.js': 'export {};\n',
  });
  r.git(['rm', '-q', 'server/utils/slug.js']);
  r.write({
    'server/db/migrations/001_x.js':
      '// copied from server/utils/slug.js\nexport {};\n',
  });
  r.commit('migration');
  const exception = {
    file: 'server/db/migrations/001_x.js',
    reason: 'a migration is frozen',
  };
  assert.equal(run(t, r.root, [], { exceptions: [exception] }).code, 0);

  r.write({ 'server/db/migrations/001_x.js': 'export {};\n' });
  r.commit('comment gone');
  const { code, out } = run(t, r.root, [], { exceptions: [exception] });
  assert.equal(code, 1);
  assert.match(out, /001_x\.js: no dead path left/);
});

test('an extra item number fails: #n, the DY kwestie key and a planning code', (t) => {
  for (const ref of ['#2057', 'DY-895', 'B426']) {
    const r = repo(t, {
      'comment-refs-baseline.json': '{\n  "server/a.js": 1\n}\n',
      'server/a.js': '// fixed in #12\nexport {};\n',
    });
    assert.equal(run(t, r.root).code, 0, `${ref}: at the ceiling`);
    r.write({
      'server/a.js': `// fixed in #12\n// and again (${ref})\nexport {};\n`,
    });
    r.commit('one more');
    const { code, out } = run(t, r.root);
    assert.equal(code, 1, ref);
    assert.match(
      out,
      /server\/a\.js: 2 comment lines with an item number, ceiling 1/,
    );
  }
});

test('a new file starts at ceiling zero', (t) => {
  const r = repo(t, EMPTY_BASELINE);
  r.write({ 'shared/new.js': '/* see DY-12 */\nexport {};\n' });
  r.commit('new');
  const { code, out } = run(t, r.root);
  assert.equal(code, 1);
  assert.match(
    out,
    /shared\/new\.js: 1 comment lines with an item number, ceiling 0/,
  );
});

test('what a fork owns is not counted', (t) => {
  const r = repo(t, {
    ...EMPTY_BASELINE,
    'custom/fork.json': '{ "owned": ["tests/fork-only.test.js"] }\n',
    'tests/fork-only.test.js': '// pins the fork fix (FORK-3)\nexport {};\n',
  });
  assert.equal(run(t, r.root).code, 0);
});

test('fewer item numbers ask for --apply, which lowers and never raises', (t) => {
  const r = repo(t, {
    'comment-refs-baseline.json':
      '{\n  "server/a.js": 2,\n  "server/b.js": 1\n}\n',
    'server/a.js': '// (B1)\n// (B2)\nexport {};\n',
    'server/b.js': '// (B3)\nexport {};\n',
  });
  r.write({
    'server/a.js': '// (B1)\nexport {};\n',
    'server/b.js': '// (B3)\n// (B4)\nexport {};\n',
  });
  r.commit('one down, one up');
  const { code, out } = run(t, r.root);
  assert.equal(code, 1);
  assert.match(out, /--apply/);

  assert.equal(run(t, r.root, ['--apply']).code, 0);
  const lowered = JSON.parse(
    readFileSync(path.join(r.root, 'comment-refs-baseline.json'), 'utf8'),
  );
  assert.deepEqual(lowered, { 'server/a.js': 1, 'server/b.js': 1 });
});

test('--init writes a first baseline and refuses a second', (t) => {
  const r = repo(t, { 'client/a.js': '// (D63)\nexport {};\n' });
  assert.equal(run(t, r.root, ['--init']).code, 0);
  assert.deepEqual(
    JSON.parse(
      readFileSync(path.join(r.root, 'comment-refs-baseline.json'), 'utf8'),
    ),
    { 'client/a.js': 1 },
  );
  assert.equal(run(t, r.root, ['--init']).code, 2);
});

test('a shallow clone refuses instead of passing', (t) => {
  const r = repo(t, EMPTY_BASELINE);
  r.write({ 'server/a.js': 'export {};\n' });
  r.commit('second');
  const clone = mkdtempSync(
    path.join(tmpdir(), 'deckyard-comment-refs-shallow-'),
  );
  t.after(() => rmSync(clone, { recursive: true, force: true }));
  git(tmpdir(), ['clone', '-q', '--depth', '1', `file://${r.root}`, clone]);
  const { code, out } = run(t, clone);
  assert.equal(code, 2);
  assert.match(out, /shallow clone/);
});

test('the scanner reads comments, not strings, regexes or URLs', () => {
  const js = [
    "const re = /'/; // after a regex with a quote: see a/b.js",
    "const s = '// not a comment a/c.js';",
    'const tpl = `',
    '  // still a string a/d.js',
    '`; /* block a/e.js */',
    'const div = 4 / 2; // half a/f.js',
    // A template nested in a substitution, with an escaped backtick: the
    // backticks do not pair up per line, so counting them hid the rest.
    'const n = `of ${xs.map((r) => `\\`${r}\\``).join(`, `)}.`;',
    'const m = `${{ a: 1 }.a} ${f({',
    '  // inside a substitution a/g.js',
    '})}`; // after it a/h.js',
  ].join('\n');
  assert.deepEqual(
    [...commentLines(js, 'slash')].map(([line, body]) => [line, pathsIn(body)]),
    [
      [1, ['a/b.js']],
      [5, ['a/e.js']],
      [6, ['a/f.js']],
      [9, ['a/g.js']],
      [10, ['a/h.js']],
    ],
  );
  assert.deepEqual(
    [
      ...commentLines(
        '.a { background: url(https://x.example/a/b.png); }\n',
        'block',
      ),
    ],
    [],
  );
  assert.deepEqual(
    pathsIn(' see https://example.com/a/b.js and `<name>/x.js`'),
    [],
  );
});

test('standards and colours are no item numbers', () => {
  for (const body of [
    'a BCP-47 tag',
    'UTF-8 and ISO-8601',
    'TEST-NET-3',
    '&#39;',
    'see https://x.example/#12',
  ]) {
    assert.equal(hasItemNumber(body), false, body);
  }
  for (const body of [
    'fixed in #12',
    'DY-895',
    'SL-20 trial',
    '(B426)',
    'per D63',
  ]) {
    assert.equal(hasItemNumber(body), true, body);
  }
});
