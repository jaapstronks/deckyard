/**
 * The installed shape of the operator runner: which systemd unit starts at
 * boot, and which host control modules the installation copies.
 *
 * The supervisor is the only unit with an `[Install]` section, so a host
 * reboot brings the runner back; the broker stays without one, because only
 * the supervisor may start it (`Restart=no`, no activation). And every
 * relative import of the installed runner code resolves inside what
 * `operator.js install` copies, so moving a module out of `runner/` cannot
 * leave the installation with a dangling import.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BUNDLE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../server/render/renderer-bundle',
);
const RUNNER = path.join(BUNDLE, 'runner');
const unit = (name) => readFileSync(path.join(RUNNER, 'units', name), 'utf8');

/** `[Section]` → its `Key=value` lines, in order. */
function sections(text) {
  const out = {};
  let current = null;
  for (const line of text.split('\n')) {
    const header = /^\[(\w+)\]$/.exec(line);
    if (header) out[(current = header[1])] = [];
    else if (current && line.trim()) out[current].push(line.trim());
  }
  return out;
}

test('the supervisor starts at boot; the broker never starts on its own', () => {
  const supervisor = sections(unit('deckyard-render-supervisor.service'));
  assert.deepEqual(supervisor.Install, ['WantedBy=multi-user.target']);
  const broker = sections(unit('deckyard-render-broker.service'));
  assert.equal(broker.Install, undefined);
  assert.ok(broker.Service.includes('Restart=no'));
  // The supervisor relaunches a broker that dies before registration
  // (runner/broker-launch.js); a start-rate limit would block that silently.
  assert.ok(broker.Unit.includes('StartLimitIntervalSec=0'));
});

test('every relative import of the installed runner resolves inside the installation', () => {
  const operator = readFileSync(path.join(RUNNER, 'operator.js'), 'utf8');
  const list =
    /cpSync\(source, `\$\{code\}\/runner`[\s\S]*?for \(const name of \[([^\]]*)\]\)/.exec(
      operator,
    );
  assert.ok(list, 'operator.js names the sibling modules it installs');
  const siblings = [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const installed = new Set([
    ...siblings.map((name) => path.join(BUNDLE, name)),
    ...readdirSync(RUNNER)
      .filter((name) => name.endsWith('.js'))
      .map((name) => path.join(RUNNER, name)),
  ]);
  for (const file of installed) {
    assert.ok(existsSync(file), `${path.relative(BUNDLE, file)} exists`);
    const source = readFileSync(file, 'utf8');
    for (const [, specifier] of source.matchAll(
      /(?:from|import)\s*\(?\s*'(\.{1,2}\/[^']+)'/g,
    )) {
      const target = path.resolve(path.dirname(file), specifier);
      assert.ok(
        installed.has(target),
        `${path.relative(BUNDLE, file)} imports ${specifier}, which the installation does not copy`,
      );
    }
  }
});

test('both services start Node through the installed loader, never the host one', async () => {
  const { RUNNER_LOADER } =
    await import('../server/render/renderer-bundle/runner/build.js');
  for (const [name, command] of [
    ['deckyard-render-supervisor.service', 'supervisor'],
    ['deckyard-render-broker.service', 'broker'],
  ])
    assert.ok(
      sections(unit(name)).Service.includes(
        `ExecStart=${RUNNER_LOADER} --inhibit-cache --library-path /opt/deckyard-render/image/lib/x86_64-linux-gnu /opt/deckyard-render/image/bin/node /opt/deckyard-render/code/runner/index.js ${command}`,
      ),
      name,
    );
});

test('crun is linked against the installed loader and library path', async () => {
  const { RUNNER_LOADER, RUNNER_LIBRARY_PATH } =
    await import('../server/render/renderer-bundle/runner/build.js');
  const script = readFileSync(path.join(RUNNER, 'build-runtime.sh'), 'utf8');
  assert.ok(script.includes(`-Wl,--dynamic-linker=${RUNNER_LOADER}`));
  assert.ok(script.includes(`-Wl,-rpath,${RUNNER_LIBRARY_PATH}`));
});

test('every pinned runner library comes from a package build-runtime.sh fetches by digest', async () => {
  const { RUNNER_LIBRARIES } =
    await import('../server/render/renderer-bundle/runner/build.js');
  const script = readFileSync(path.join(RUNNER, 'build-runtime.sh'), 'utf8');
  const packages = /<<'PACKAGES'\n([\s\S]*?)\nPACKAGES/.exec(script)[1];
  for (const row of packages.split('\n'))
    assert.match(row, /^[0-9a-f]{64} [\w.+~-]+_amd64\.deb$/);
  assert.equal(new Set(RUNNER_LIBRARIES.map((l) => l.target)).size, 10);
  for (const { target, source, sha256 } of RUNNER_LIBRARIES) {
    assert.match(target, /^(image\/lib64|image\/lib\/x86_64-linux-gnu|lib)\//);
    assert.match(source, /^usr\/lib\/x86_64-linux-gnu\/[^/]+$/);
    assert.match(sha256, /^[0-9a-f]{64}$/);
  }
});

test('a service refuses an executable mapping from outside the installation', async () => {
  const { assertInstalledRuntime } =
    await import('../server/render/renderer-bundle/runner/paths.js');
  const own = [
    '55d0c0000000-55d0c2000000 r-xp 00000000 08:01 11 /opt/deckyard-render/image/bin/node',
    '7f0000000000-7f0000100000 r-xp 00028000 08:01 12 /opt/deckyard-render/image/lib/x86_64-linux-gnu/libc.so.6',
    '7f0000200000-7f0000201000 r-xp 00000000 08:01 13 /opt/deckyard-render/control.node',
    '7f0000300000-7f0000400000 r--p 00000000 08:01 14 /usr/lib/locale/C.utf8/LC_CTYPE',
    '7f0000500000-7f0000600000 rwxp 00000000 00:00 0 ',
    '7ffc00000000-7ffc00001000 r-xp 00000000 00:00 0                          [vdso]',
  ];
  assert.doesNotThrow(() => assertInstalledRuntime(own.join('\n')));
  assert.throws(
    () =>
      assertInstalledRuntime(
        [
          ...own,
          '7f0000700000-7f0000800000 r-xp 00028000 08:01 15 /usr/lib/x86_64-linux-gnu/libc.so.6',
        ].join('\n'),
      ),
    {
      message:
        'runner code outside the installation: /usr/lib/x86_64-linux-gnu/libc.so.6',
    },
  );
});

test('the journal names each service, not the loader that starts it', () => {
  for (const name of [
    'deckyard-render-supervisor.service',
    'deckyard-render-broker.service',
  ])
    assert.ok(
      sections(unit(name)).Service.includes(
        `SyslogIdentifier=${name.replace('.service', '')}`,
      ),
      name,
    );
});
