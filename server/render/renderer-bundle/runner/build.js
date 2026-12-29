import {
  mkdirSync,
  copyFileSync,
  writeFileSync,
  readFileSync,
  lstatSync,
  chmodSync,
} from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { sha256Hex, canonicalManifestBytes } from '../manifest.js';
import { inventory } from './inventory.js';
import { assertRunnerLinkage } from './linkage.js';
import { PATHS } from './paths.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const MULTIARCH = 'usr/lib/x86_64-linux-gnu';

/** The runner's own dynamic runtime (D377). Every library a runner process
 * maps comes from these files, extracted from pinned Ubuntu 24.04 packages by
 * build-runtime.sh, never from the host's `/lib`: a host libc update cannot
 * change or refuse an installed runner. `image/` serves the guest and, through
 * the image loader, the host-side Node; `lib/` holds crun's extra libraries.
 * A new library set is a new reviewed pin here and in build-runtime.sh, and a
 * new runnerId. */
export const RUNNER_LIBRARIES = Object.freeze(
  [
    [
      'image/lib64/ld-linux-x86-64.so.2',
      'ld-linux-x86-64.so.2',
      'bc3a160bc03c5b3d03f8eefada00cc99cb9dee5b0c1057565551b667e087df64',
    ],
    [
      'image/lib/x86_64-linux-gnu/libc.so.6',
      'libc.so.6',
      '097407f53c91508039447fce0de01efeb60360abaa6508a47ec9023ff1d63514',
    ],
    [
      'image/lib/x86_64-linux-gnu/libm.so.6',
      'libm.so.6',
      '9f251faba7797b5ff70da47a84169d1d1d3f31516660f55cf301bb5647222416',
    ],
    [
      'image/lib/x86_64-linux-gnu/libpthread.so.0',
      'libpthread.so.0',
      '2dbaaf1b803c26fb3d9c683a151de943e9a18cdaadc1ccdb8eaa320e4f7c1495',
    ],
    [
      'image/lib/x86_64-linux-gnu/libdl.so.2',
      'libdl.so.2',
      'a03f5dd0fc276036fcd3c8f593857efee86d5c134dad1db65c5a95f8fddae719',
    ],
    [
      'image/lib/x86_64-linux-gnu/libgcc_s.so.1',
      'libgcc_s.so.1',
      'd93224d2b0dab4247598be683adca02f5cf00586f99c187579cd7e92058fb7cb',
    ],
    [
      'image/lib/x86_64-linux-gnu/libstdc++.so.6',
      'libstdc++.so.6.0.33',
      '1fd75fe70354a416d75aef22bcae68c47bd25d20e2d0568c30b1a9838cf62f11',
    ],
    [
      'lib/libseccomp.so.2',
      'libseccomp.so.2.5.5',
      'b4d9140a7797ccf3ac14f5d9d579b64f157111662940cb8330c632b11a8cea8e',
    ],
    [
      'lib/libcap.so.2',
      'libcap.so.2.66',
      '6ac6abc86ac891c6e13486470e26f1d939f47fda9e6b5d5508a7f5ec881adc84',
    ],
    [
      'lib/libjson-c.so.5',
      'libjson-c.so.5.3.0',
      '5cb4dfc866c13becb4d447440c4efbbd4114a469e348209f6f86d9741c12661f',
    ],
  ].map(([target, source, sha256]) =>
    Object.freeze({ target, source: `${MULTIARCH}/${source}`, sha256 }),
  ),
);

/** The installed loader and library path every host-side runner binary uses.
 * The units start Node through this loader; crun and the launcher carry it as
 * their ELF interpreter and RPATH (`LINK_FLAGS`; build-runtime.sh passes the
 * same flags to crun). */
export const RUNNER_LOADER = `${PATHS.install}/image/lib64/ld-linux-x86-64.so.2`;
export const RUNNER_LIBRARY_PATH = `${PATHS.install}/lib:${PATHS.install}/image/lib/x86_64-linux-gnu`;
export const LINK_FLAGS = Object.freeze([
  `-Wl,--dynamic-linker=${RUNNER_LOADER}`,
  `-Wl,-rpath,${RUNNER_LIBRARY_PATH}`,
  '-Wl,--disable-new-dtags',
]);
const LINKAGE = Object.freeze({
  loader: RUNNER_LOADER,
  libraryPath: RUNNER_LIBRARY_PATH,
});

/** Refuse a host-side binary that would start on, or search, the host's
 * libraries. The build checks what it linked, the installation what it was
 * given: neither digest says how a binary finds its libraries. */
export function assertHostBinaries(directory) {
  for (const name of ['crun', 'launch-runtime'])
    assertRunnerLinkage(
      name,
      readFileSync(path.join(directory, name)),
      LINKAGE,
    );
}

/** The pinned library set as `build.json` and the installation record it. */
export function runnerLibraryPins() {
  return Object.fromEntries(
    RUNNER_LIBRARIES.map(({ target, sha256 }) => [target, sha256]),
  );
}

export const NODE_DIGEST =
  'e32e2d16081cf644f88392934288086e7662529d0d43277c34f7aad2207cfafb';
export const CRUN_DIGEST =
  '07f37888d31091f5c25ef8f2db0083c43d3c6f1e7f230810bf7affa415c4a25f';

/** Build only into a new directory. Never installs or starts services.
 * `runtime` is build-runtime.sh's output: the pinned crun and the extracted
 * library packages under `root/`. */
export function buildRunner(output, runtime) {
  const crun = path.join(runtime, 'crun');
  if (
    process.platform !== 'linux' ||
    process.arch !== 'x64' ||
    process.version !== 'v24.22.1' ||
    sha256Hex(readFileSync(process.execPath)) !== NODE_DIGEST ||
    sha256Hex(readFileSync(crun)) !== CRUN_DIGEST
  )
    throw new Error('runner toolchain pin mismatch');
  const libraries = RUNNER_LIBRARIES.map(({ target, source, sha256 }) => {
    const file = path.join(runtime, 'root', source);
    if (!lstatSync(file).isFile())
      throw new Error(`library pin mismatch: ${source}`);
    const bytes = readFileSync(file);
    if (sha256Hex(bytes) !== sha256)
      throw new Error(`library pin mismatch: ${source}`);
    return [target, bytes];
  });
  process.umask(0o022);
  mkdirSync(output, { mode: 0o755 });
  const image = path.join(output, 'image');
  mkdirSync(image);
  function put(src, relative) {
    const dest = path.join(image, relative);
    mkdirSync(path.dirname(dest), { recursive: true });
    copyFileSync(src, dest);
    chmodSync(dest, 0o555);
  }
  put(process.execPath, 'bin/node');
  for (const [target, bytes] of libraries) {
    const dest = path.join(output, target);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, bytes, { mode: 0o555, flag: 'wx' });
  }
  for (const name of ['bundle', 'dev', 'proc', 'tmp', 'etc', 'sys', 'run'])
    mkdirSync(path.join(image, name));
  for (const name of ['hosts', 'hostname', 'resolv.conf'])
    writeFileSync(path.join(image, 'etc', name), '', { mode: 0o444 });
  mkdirSync(path.join(image, 'opt/runner'), { recursive: true });
  const include = path.resolve(process.execPath, '../../include/node');
  const compile = (args) =>
    execFileSync(
      '/usr/bin/cc',
      ['-O2', '-g0', '-Wall', '-Wextra', '-Werror', ...args],
      { cwd: directory, stdio: 'inherit' },
    );
  compile([
    '-shared',
    '-fPIC',
    `-I${include}`,
    'bootstrap-native.c',
    'filter.c',
    '-o',
    path.join(image, 'opt/runner/bootstrap.node'),
  ]);
  compile([
    '-shared',
    '-fPIC',
    `-I${include}`,
    'control-native.c',
    '-o',
    path.join(output, 'control.node'),
  ]);
  compile([
    ...LINK_FLAGS,
    'launch-runtime.c',
    '-o',
    path.join(output, 'launch-runtime'),
  ]);
  put(path.join(directory, 'bootstrap.js'), 'opt/runner/bootstrap.js');
  put(path.join(directory, 'policy.js'), 'opt/runner/policy.js');
  writeFileSync(path.join(image, 'package.json'), '{"type":"module"}\n', {
    mode: 0o444,
  });
  copyFileSync(crun, path.join(output, 'crun'));
  chmodSync(path.join(output, 'crun'), 0o555);
  assertHostBinaries(output);
  const probeFiles = [
    [
      'self-test-worker.js',
      readFileSync(path.join(directory, 'self-test-worker.js')),
    ],
    ['policy.js', readFileSync(path.join(directory, 'policy.js'))],
    ['package.json', Buffer.from('{"type":"module"}\n')],
  ];
  const manifest = canonicalManifestBytes({
    schema: 'deckyard.renderer-bundle/1',
    entry: 'self-test-worker.js',
    worker: 'self-test-worker.js',
    files: probeFiles.map(([path, bytes]) => ({
      path,
      bytes: bytes.length,
      sha256: sha256Hex(bytes),
    })),
    unsealed: [],
  });
  const selfTestHash = sha256Hex(manifest),
    selfTest = path.join(output, 'self-test');
  mkdirSync(`${selfTest}/${selfTestHash}/files`, { recursive: true });
  writeFileSync(`${selfTest}/${selfTestHash}/manifest.json`, manifest);
  for (const [name, bytes] of probeFiles)
    writeFileSync(`${selfTest}/${selfTestHash}/files/${name}`, bytes);
  const lock = {
    schema: 'deckyard.renderer-runner.build/2',
    libraries: runnerLibraryPins(),
    selfTestHash,
    selfTest: inventory(selfTest),
    node: NODE_DIGEST,
    crun: CRUN_DIGEST,
    image: inventory(image),
    lib: inventory(path.join(output, 'lib')),
    control: sha256Hex(readFileSync(path.join(output, 'control.node'))),
    launcher: sha256Hex(readFileSync(path.join(output, 'launch-runtime'))),
  };
  writeFileSync(
    path.join(output, 'build.json'),
    `${JSON.stringify(lock, null, 2)}\n`,
  );
  return lock;
}
