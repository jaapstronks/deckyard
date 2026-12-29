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
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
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
  const { LINK_FLAGS } =
    await import('../server/render/renderer-bundle/runner/build.js');
  const script = readFileSync(path.join(RUNNER, 'build-runtime.sh'), 'utf8');
  assert.ok(script.includes(`LDFLAGS='${LINK_FLAGS.join(' ')}'`));
});

test('the launcher and crun link flags are exactly loader, RPATH and no RUNPATH', async () => {
  const { LINK_FLAGS } =
    await import('../server/render/renderer-bundle/runner/build.js');
  assert.deepEqual(LINK_FLAGS, [
    '-Wl,--dynamic-linker=/opt/deckyard-render/image/lib64/ld-linux-x86-64.so.2',
    '-Wl,-rpath,/opt/deckyard-render/lib:/opt/deckyard-render/image/lib/x86_64-linux-gnu',
    '-Wl,--disable-new-dtags',
  ]);
});

/** A minimal x86_64 ELF: one load segment, an interpreter, a dynamic section. */
function elf({ interpreter, rpath = [], runpath = [] }) {
  const names = [...rpath, ...runpath];
  const strings = Buffer.from(`\0${names.join('\0')}\0`);
  const interp = Buffer.from(`${interpreter}\0`);
  const base = 0x400000;
  const at = { interp: 64 + 3 * 56 };
  at.strings = at.interp + interp.length;
  at.dynamic = at.strings + strings.length;
  let next = 1;
  const entries = [[5, base + at.strings]];
  for (const [i, name] of names.entries()) {
    entries.push([i < rpath.length ? 15 : 29, next]);
    next += name.length + 1;
  }
  entries.push([0, 0]);
  const dynamic = Buffer.alloc(entries.length * 16);
  for (const [i, [tag, value]] of entries.entries()) {
    dynamic.writeBigUInt64LE(BigInt(tag), i * 16);
    dynamic.writeBigUInt64LE(BigInt(value), i * 16 + 8);
  }
  const total = at.dynamic + dynamic.length;
  const head = Buffer.alloc(at.interp);
  head.write('\x7fELF\x02\x01\x01', 'latin1');
  head.writeUInt16LE(62, 18);
  head.writeBigUInt64LE(64n, 32);
  head.writeUInt16LE(56, 54);
  head.writeUInt16LE(3, 56);
  for (const [i, [type, offset, length]] of [
    [1, 0, total],
    [3, at.interp, interp.length],
    [2, at.dynamic, dynamic.length],
  ].entries()) {
    head.writeUInt32LE(type, 64 + i * 56);
    head.writeBigUInt64LE(BigInt(offset), 64 + i * 56 + 8);
    head.writeBigUInt64LE(BigInt(base + offset), 64 + i * 56 + 16);
    head.writeBigUInt64LE(BigInt(length), 64 + i * 56 + 32);
  }
  return Buffer.concat([head, interp, strings, dynamic]);
}

test('the build and the installation refuse a host-side binary with another loader or search path', async (t) => {
  const { assertHostBinaries, RUNNER_LOADER, RUNNER_LIBRARY_PATH } =
    await import('../server/render/renderer-bundle/runner/build.js');
  const directory = mkdtempSync(path.join(tmpdir(), 'deckyard-linkage-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const good = { interpreter: RUNNER_LOADER, rpath: [RUNNER_LIBRARY_PATH] };
  const write = (name, linkage) =>
    writeFileSync(path.join(directory, name), elf(linkage));
  write('crun', good);
  write('launch-runtime', good);
  assert.doesNotThrow(() => assertHostBinaries(directory));
  for (const name of ['crun', 'launch-runtime']) {
    for (const [bad, message] of [
      [
        { ...good, interpreter: '/lib64/ld-linux-x86-64.so.2' },
        `${name} does not start on the installed loader`,
      ],
      ...[
        { ...good, rpath: [] },
        { ...good, rpath: [], runpath: [RUNNER_LIBRARY_PATH] },
        { ...good, runpath: ['/usr/lib'] },
        { ...good, rpath: [`${RUNNER_LIBRARY_PATH}:/usr/lib`] },
      ].map((linkage) => [
        linkage,
        `${name} does not search only the installed libraries`,
      ]),
    ]) {
      write(name, bad);
      assert.throws(() => assertHostBinaries(directory), { message });
    }
    write(name, good);
  }
  // Both callers: a digest alone never says how a binary finds its libraries.
  for (const [file, call] of [
    ['build.js', 'assertHostBinaries(output);'],
    ['operator.js', 'assertHostBinaries(build);'],
  ])
    assert.ok(readFileSync(path.join(RUNNER, file), 'utf8').includes(call));
});

test(
  'a binary linked with the runner flags carries them, and each flag is needed',
  {
    skip:
      process.platform !== 'linux' ||
      process.arch !== 'x64' ||
      !existsSync('/usr/bin/cc'),
  },
  async (t) => {
    const { LINK_FLAGS, RUNNER_LOADER, RUNNER_LIBRARY_PATH } =
      await import('../server/render/renderer-bundle/runner/build.js');
    const { assertRunnerLinkage } =
      await import('../server/render/renderer-bundle/runner/linkage.js');
    const directory = mkdtempSync(path.join(tmpdir(), 'deckyard-link-'));
    t.after(() => rmSync(directory, { recursive: true, force: true }));
    const source = path.join(directory, 'main.c');
    const output = path.join(directory, 'main');
    writeFileSync(source, 'int main(void) { return 0; }\n');
    const check = (flags) => {
      execFileSync('/usr/bin/cc', [...flags, source, '-o', output]);
      assertRunnerLinkage('main', readFileSync(output), {
        loader: RUNNER_LOADER,
        libraryPath: RUNNER_LIBRARY_PATH,
      });
    };
    check(LINK_FLAGS);
    // `--enable-new-dtags` stands for the flag's absence on a toolchain that
    // defaults to RUNPATH.
    assert.throws(() => check(LINK_FLAGS.slice(1)), /installed loader/);
    assert.throws(
      () => check([LINK_FLAGS[0], LINK_FLAGS[2]]),
      /installed libraries/,
    );
    assert.throws(
      () => check([...LINK_FLAGS.slice(0, 2), '-Wl,--enable-new-dtags']),
      /installed libraries/,
    );
  },
);

test('crun loads no plugin and looks up no user name', () => {
  const patch = readFileSync(path.join(RUNNER, 'crun.patch'), 'utf8');
  const removed = patch.split('\n').filter((line) => line.startsWith('-'));
  const added = patch.split('\n').filter((line) => line.startsWith('+'));
  for (const call of [
    'libcrun_handler_manager_load_directory',
    'get_user_name',
    'set_home_env',
  ]) {
    assert.ok(
      removed.some((line) => line.includes(call)),
      call,
    );
    assert.ok(!added.some((line) => line.includes(call)), call);
  }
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
  // A sibling directory that only shares the prefix is outside.
  assert.throws(
    () =>
      assertInstalledRuntime(
        '7f0000700000-7f0000800000 r-xp 00000000 08:01 16 /opt/deckyard-render-old/control.node',
      ),
    /outside the installation: \/opt\/deckyard-render-old\//,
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

test('the supervisor checks its own mappings before it accepts a reservation', () => {
  const source = readFileSync(path.join(RUNNER, 'supervisor.js'), 'utf8');
  const reserve = source.slice(
    source.indexOf("if (message.op === 'reserve') {"),
    source.indexOf('ledger.jobs.push(job);'),
  );
  assert.match(
    reserve,
    /assertInstalledRuntime\(\);[\s\S]*'runtime_refused'[\s\S]*process\.exit\(1\);/,
  );
});
