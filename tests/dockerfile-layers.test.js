/**
 * The image keeps packages, fonts and app code in separate layers, so a code
 * change stores only the last one (DY-907). Two things in that split would
 * break without an error at build time, and are pinned here:
 *
 * - the `fonts` stage copies the downloader's inputs by name;
 * - the `runtime-modules` stage deletes packages the server does not read.
 *
 * Run with: node --test tests/dockerfile-layers.test.js
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CUSTOM_FONTS_FILE_REL,
  CUSTOM_FONTS_LOCK_REL,
} from '../shared/custom-fonts-loader.js';
import { walkFiles } from './helpers/walk-files.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const dockerfile = read('Dockerfile');

/** The instructions of one named stage, comments dropped, lines joined. */
function stage(name) {
  const body = dockerfile
    .split(/^(?=FROM )/m)
    .find((part) => new RegExp(`^FROM \\S+ AS ${name}\\n`).test(part));
  assert.ok(body, `the Dockerfile has a stage "${name}"`);
  return body
    .split('\n')
    .filter((line) => !line.startsWith('#'))
    .join('\n')
    .replace(/\\\n\s*/g, '')
    .split('\n')
    .filter(Boolean);
}

/** Sources of the `COPY`s that read the build context. */
const contextSources = (name) =>
  stage(name)
    .filter((line) => /^COPY (?!--from)/.test(line))
    .flatMap((line) => line.split(/\s+/).slice(1, -1));

const SPECIFIER = /(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"]+)['"]/g;
const specifiers = (rel) =>
  [...read(rel).matchAll(SPECIFIER)].map((match) => match[1]);

test('the dependency install sees no app code', () => {
  assert.deepEqual(contextSources('manifest'), [
    'package.json',
    'package-lock.json',
  ]);
  for (const name of ['deps', 'bundle-scanner'])
    assert.deepEqual(contextSources(name), ['vendor'], name);
});

test('the fonts stage has everything the downloader reads', () => {
  const copied = contextSources('fonts');
  const seen = new Set();
  const visit = (rel) => {
    if (seen.has(rel)) return;
    seen.add(rel);
    for (const spec of specifiers(rel))
      if (spec.startsWith('.'))
        visit(path.posix.join(path.posix.dirname(rel), spec));
  };
  visit('scripts/download-google-fonts.js');
  assert.ok(seen.size > 1, 'the import walk found the downloader’s modules');

  // A trailing `*` marks a fork's file, which upstream does not have.
  assert.deepEqual(
    [...copied].sort(),
    [
      ...seen,
      'scripts/google-fonts.lock.json',
      `${CUSTOM_FONTS_FILE_REL}*`,
      `${CUSTOM_FONTS_LOCK_REL}*`,
    ].sort(),
  );
});

test('postinstall is what the image runs in two halves', () => {
  assert.equal(
    JSON.parse(read('package.json')).scripts.postinstall,
    'npm run vendor:all && node scripts/download-google-fonts.js',
  );
  assert.ok(stage('app').some((line) => line.includes('npm run vendor:all')));
  assert.ok(
    stage('fonts').includes('RUN node scripts/download-google-fonts.js'),
  );
});

test('nothing imports a package the image leaves out', () => {
  const removed = stage('runtime-modules')
    .join(' ')
    .match(/rm -rf (.*?) &&/)[1]
    .split(/\s+/)
    .filter((entry) => !/^\.|\*/.test(entry));
  assert.ok(removed.includes('lucide-static'));

  const offenders = [];
  for (const dir of ['server', 'shared', 'scripts'])
    for (const file of walkFiles(path.join(ROOT, dir), {
      extensions: ['.js'],
      skipDirs: ['data', 'uploads', 'logs'],
    })) {
      const rel = path.relative(ROOT, file);
      for (const spec of specifiers(rel))
        if (removed.some((entry) => `${spec}/`.startsWith(`${entry}/`)))
          offenders.push(`${rel}: ${spec}`);
        else if (/^pdfjs-dist\//.test(spec) && !/\/legacy\/build\//.test(spec))
          offenders.push(`${rel}: ${spec}`);
    }
  assert.deepEqual(offenders, []);
});
