/**
 * scripts/export-renderer-bundle.sh exports the render bundle from a container
 * that never started as well as from a running one: it lists and copies only
 * through `docker cp`, never `docker exec`, which a `created` container
 * refuses. A stub `docker` on PATH plays a never-started container and fails
 * any exec, so the test needs no Docker daemon.
 * Run with: node --test tests/export-renderer-bundle-script.test.js
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(
  new URL('../scripts/export-renderer-bundle.sh', import.meta.url),
);
const HASH = 'a'.repeat(64);

// The stub serves `/app/renderer-store` from $FAKE_CONTAINER_ROOT, the way
// `docker cp` does: a tar stream for `-`, a directory copy otherwise.
const STUB = `#!/bin/sh
set -eu
case "$1 $2" in
  "container inspect") echo created; exit 0 ;;
  "exec "*) echo "container is not running" >&2; exit 1 ;;
esac
[ "$1" = cp ] || { echo "unexpected docker $*" >&2; exit 1; }
src=\${2#*:}
if [ "$3" = - ]; then
  tar -cf - -C "$FAKE_CONTAINER_ROOT$(dirname "$src")" "$(basename "$src")"
else
  cp -R "$FAKE_CONTAINER_ROOT$src" "$3"
fi
`;

function setup(t, hashes) {
  const dir = mkdtempSync(path.join(tmpdir(), 'export-bundle-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bin = path.join(dir, 'bin');
  mkdirSync(bin);
  writeFileSync(path.join(bin, 'docker'), STUB);
  chmodSync(path.join(bin, 'docker'), 0o755);
  const root = path.join(dir, 'container');
  for (const hash of hashes) {
    const bundle = path.join(root, 'app/renderer-store', hash);
    mkdirSync(path.join(bundle, 'assets'), { recursive: true });
    writeFileSync(path.join(bundle, 'manifest.json'), `{"hash":"${hash}"}\n`);
    writeFileSync(path.join(bundle, 'assets/app.css'), 'body{}\n');
  }
  const run = (target) =>
    spawnSync('sh', [script, 'never-started', target], {
      encoding: 'utf8',
      env: {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        FAKE_CONTAINER_ROOT: root,
      },
    });
  return { dir, root, run };
}

test('exports the single bundle from a container that never started', (t) => {
  const { dir, root, run } = setup(t, [HASH]);
  const target = path.join(dir, 'export');
  const result = run(target);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, new RegExp(`register ${target} ${HASH}$`, 'm'));
  for (const file of ['manifest.json', 'assets/app.css'])
    assert.equal(
      readFileSync(path.join(target, HASH, file), 'utf8'),
      readFileSync(path.join(root, 'app/renderer-store', HASH, file), 'utf8'),
    );
});

test('refuses a container that carries more than one bundle, copying nothing', (t) => {
  const { dir, run } = setup(t, [HASH, 'b'.repeat(64)]);
  const target = path.join(dir, 'export');
  const result = run(target);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /expected exactly one render bundle/);
  assert.throws(() => readFileSync(path.join(target, HASH, 'manifest.json')));
});
