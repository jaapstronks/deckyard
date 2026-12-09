/**
 * The runner-package check (DY-893): reads the pins, compares Debian versions
 * the way dpkg does, and opens, refreshes, leaves or closes one issue.
 *
 * Run with: node --test tests/runner-package-updates.test.js
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ISSUE_TITLE,
  PINS_PATH,
  changelogUrl,
  compareVersions,
  decideIssue,
  entriesSince,
  findBehind,
  fingerprint,
  marker,
  parseIndex,
  parsePins,
  renderIssue,
} from '../scripts/lib/runner-package-updates.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = readFileSync(path.join(root, PINS_PATH), 'utf8');

const index = (entries) =>
  entries
    .map(([name, version, source]) =>
      [
        `Package: ${name}`,
        source && `Source: ${source}`,
        `Version: ${version}`,
        'Architecture: amd64',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    .join('\n\n') + '\n';

test('reads every pin from build-runtime.sh', () => {
  const pins = parsePins(script);
  assert.deepEqual(
    pins.map((pin) => pin.name),
    [
      'libc6',
      'libgcc-s1',
      'libstdc++6',
      'libseccomp2',
      'libcap2',
      'libjson-c5',
    ],
  );
  assert.ok(
    pins.every((pin) => /^\d/.test(pin.version) && pin.file.endsWith('.deb')),
  );
});

test('refuses a pin list it cannot read', () => {
  assert.throws(() => parsePins('#!/bin/sh\n'), /no PACKAGES here-document/);
  assert.throws(
    () => parsePins("x <<'PACKAGES'\nnot a pin\nPACKAGES\n"),
    /unreadable pin line/,
  );
});

test('compares versions as dpkg does', () => {
  const ordered = [
    '2.39-0ubuntu8',
    '2.39-0ubuntu8.9',
    '2.39-0ubuntu8.13',
    '2.39-0ubuntu9',
    '14-20240412-0ubuntu1',
    '14.2.0-4ubuntu2~24.04',
    '14.2.0-4ubuntu2~24.04.1',
    '14.2.0-4ubuntu2',
    '1:0.1-1',
  ];
  for (let i = 1; i < ordered.length; i++) {
    assert.ok(
      compareVersions(ordered[i - 1], ordered[i]) < 0,
      `${ordered[i - 1]} < ${ordered[i]}`,
    );
    assert.ok(
      compareVersions(ordered[i], ordered[i - 1]) > 0,
      `${ordered[i]} > ${ordered[i - 1]}`,
    );
  }
  assert.equal(compareVersions('1.0-1', '1.00-1'), 0);
  assert.ok(compareVersions('1.0a', '1.0') > 0);
  assert.ok(compareVersions('1.0~rc1', '1.0') < 0);
  assert.ok(compareVersions('1.0+b1', '1.0') > 0);
});

test('reads source and version from an index, highest version wins', () => {
  const entries = parseIndex(
    index([
      ['libc6', '2.39-0ubuntu8.12', 'glibc'],
      ['libc6', '2.39-0ubuntu8.13', 'glibc'],
      [
        'libgcc-s1',
        '14.2.0-4ubuntu2~24.04.1',
        'gcc-14 (14.2.0-4ubuntu2~24.04.1)',
      ],
      ['libcap2', '1:2.66-5ubuntu2.4'],
      ['unrelated', '1.0'],
    ]),
    new Set(['libc6', 'libgcc-s1', 'libcap2']),
  );
  assert.deepEqual(entries.get('libc6'), {
    version: '2.39-0ubuntu8.13',
    source: 'glibc',
    sourceVersion: '2.39-0ubuntu8.13',
  });
  assert.equal(entries.get('libgcc-s1').source, 'gcc-14');
  assert.equal(entries.get('libcap2').source, 'libcap2');
  assert.equal(entries.has('unrelated'), false);
});

const pins = [
  {
    name: 'libc6',
    version: '2.39-0ubuntu8.11',
    file: 'libc6_2.39-0ubuntu8.11_amd64.deb',
  },
  {
    name: 'libcap2',
    version: '2.66-5ubuntu2.4',
    file: 'libcap2_2.66-5ubuntu2.4_amd64.deb',
  },
];
const names = new Set(['libc6', 'libcap2']);
const indexes = {
  noble: parseIndex(
    index([
      ['libc6', '2.39-0ubuntu8', 'glibc'],
      ['libcap2', '1:2.66-5ubuntu2'],
    ]),
    names,
  ),
  'noble-security': parseIndex(
    index([
      ['libc6', '2.39-0ubuntu8.13', 'glibc'],
      ['libcap2', '1:2.66-5ubuntu2.4'],
    ]),
    names,
  ),
  'noble-updates': parseIndex(
    index([
      ['libc6', '2.39-0ubuntu8.12', 'glibc'],
      ['libcap2', '1:2.66-5ubuntu2.4'],
    ]),
    names,
  ),
};

test('finds a pin an update pocket is ahead of, with the epoch from the release pocket', () => {
  assert.deepEqual(findBehind(pins, indexes), [
    {
      name: 'libc6',
      pinned: '2.39-0ubuntu8.11',
      newest: '2.39-0ubuntu8.13',
      pockets: ['noble-security'],
      source: 'glibc',
      sourceVersion: '2.39-0ubuntu8.13',
    },
  ]);
});

test('refuses a pin the archive does not have', () => {
  assert.throws(
    () => findBehind([{ name: 'libnope1', version: '1', file: 'x' }], indexes),
    /libnope1 is not in noble\/main/,
  );
  assert.throws(
    () => findBehind([{ ...pins[0], version: '2.39-0ubuntu8.99' }], indexes),
    /newer than every noble pocket/,
  );
});

test('builds the changelog URL from the source package', () => {
  assert.equal(
    changelogUrl('glibc', '2.39-0ubuntu8.13'),
    'https://changelogs.ubuntu.com/changelogs/pool/main/g/glibc/glibc_2.39-0ubuntu8.13/changelog',
  );
  assert.equal(
    changelogUrl('libcap2', '1:2.66-5ubuntu2.4'),
    'https://changelogs.ubuntu.com/changelogs/pool/main/libc/libcap2/libcap2_2.66-5ubuntu2.4/changelog',
  );
});

test('keeps only the changelog entries newer than the pin', () => {
  const changelog = [
    'glibc (2.39-0ubuntu8.13) noble-security; urgency=medium',
    '',
    '  * SECURITY UPDATE: thirteen',
    '',
    ' -- A <a@example.org>  Mon, 07 Dec 2026 10:00:00 +0000',
    '',
    'glibc (2.39-0ubuntu8.12) noble; urgency=medium',
    '',
    '  * twelve',
    '',
    ' -- A <a@example.org>  Mon, 01 Dec 2026 10:00:00 +0000',
    '',
    'glibc (2.39-0ubuntu8.11) noble; urgency=medium',
    '',
    '  * eleven',
  ].join('\n');
  const text = entriesSince(changelog, '2.39-0ubuntu8.11');
  assert.match(text, /thirteen/);
  assert.match(text, /twelve/);
  assert.doesNotMatch(text, /eleven/);
});

test('decides one issue: open, refresh, leave a closed one closed, close when current', () => {
  const behind = findBehind(pins, indexes);
  const body = renderIssue(
    behind,
    new Map([['libc6', 'glibc (2.39-0ubuntu8.13) …']]),
  );
  assert.ok(body.startsWith(marker(fingerprint(behind))));
  assert.match(
    body,
    /\| `libc6` \| `2\.39-0ubuntu8\.11` \| `2\.39-0ubuntu8\.13` \| noble-security \|/,
  );

  assert.deepEqual(decideIssue(behind, []), { action: 'create' });
  const open = { number: 7, state: 'OPEN', body };
  assert.equal(decideIssue(behind, [open]).action, 'none');
  const stale = { number: 7, state: 'OPEN', body: marker('0000000000000000') };
  assert.equal(decideIssue(behind, [stale]).action, 'update');
  const dismissed = { number: 7, state: 'CLOSED', body };
  assert.equal(decideIssue(behind, [dismissed]).action, 'none');
  const newer = [{ ...behind[0], newest: '2.39-0ubuntu8.14' }];
  assert.deepEqual(decideIssue(newer, [dismissed]), { action: 'create' });
  assert.deepEqual(decideIssue([], [open]), { action: 'close', issue: open });
  assert.deepEqual(decideIssue([], [dismissed]), { action: 'none' });
  assert.match(ISSUE_TITLE, /^Runner libraries:/);
});
