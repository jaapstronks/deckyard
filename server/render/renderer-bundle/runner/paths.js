import { lstatSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { sha256Hex, isRendererHash } from '../manifest.js';
import { inventory } from './inventory.js';
import { runnerIdentity } from './identity.js';

export const PATHS = Object.freeze({
  install: '/opt/deckyard-render',
  config: '/etc/deckyard-render.json',
  state: '/var/lib/deckyard-render',
  jobs: '/var/lib/deckyard-render/jobs',
  store: '/var/lib/deckyard-render/store',
  register: '/var/lib/deckyard-render/register.json',
  run: '/run/deckyard-render',
  runtime: '/run/deckyard-render/runtime',
  socket: '/run/deckyard-render/broker.sock',
  private: '/run/deckyard-render/private',
  supervisor: '/run/deckyard-render/private/supervisor.sock',
});

/** Walk all trusted parent components. No symlink or caller-writable path.
 * The refusal names the component and the reason, both fixed host facts; a
 * refused service start writes them to its journal (index.js). */
export function trustedPath(absolute, mode = null) {
  let current = '';
  for (const part of absolute.split('/').filter(Boolean)) {
    current += `/${part}`;
    const s = lstatSync(current);
    const writable =
      s.mode & (current === absolute && s.isSocket() ? 0o002 : 0o022);
    const reason = s.isSymbolicLink()
      ? 'symlink'
      : s.uid !== 0
        ? `owner uid ${s.uid}`
        : writable
          ? `mode ${(s.mode & 0o7777).toString(8)}`
          : s.nlink < 1
            ? 'unlinked'
            : null;
    if (reason) throw new Error(`unsafe runner path: ${current} (${reason})`);
  }
  const s = lstatSync(absolute);
  if (mode !== null && (s.mode & 0o777) !== mode)
    throw new Error(
      `unsafe runner mode: ${absolute} (mode ${(s.mode & 0o777).toString(8)}, expected ${mode.toString(8)})`,
    );
  return s;
}

/** Installed operator config is immutable for a service invocation. All code,
 * runtime, native and image bytes are bound into the broker-owned runnerId. */
export function loadInstallation() {
  if (
    process.platform !== 'linux' ||
    process.arch !== 'x64' ||
    process.geteuid() !== 0
  )
    throw new Error('sandbox_unavailable');
  trustedPath(PATHS.config, 0o600);
  const config = JSON.parse(readFileSync(PATHS.config, 'utf8'));
  if (
    config.schema !== 'deckyard.renderer-runner.installation/1' ||
    !isRendererHash(config.build?.selfTestHash) ||
    !Number.isInteger(config.callerUid) ||
    config.callerUid <= 0 ||
    config.callerUid >= 4294967295 ||
    !Number.isInteger(config.callerGid) ||
    config.callerGid <= 0 ||
    config.callerGid >= 4294967295 ||
    !Number.isInteger(config.subuid) ||
    config.subuid < 100000 ||
    config.subuid + 65536 >= 4294967295 ||
    !Number.isInteger(config.subgid) ||
    config.subgid < 100000 ||
    config.subgid + 65536 >= 4294967295 ||
    (config.callerUid >= config.subuid &&
      config.callerUid < config.subuid + 65536)
  )
    throw new Error('invalid runner installation');
  for (const p of [
    PATHS.install,
    PATHS.state,
    PATHS.store,
    PATHS.jobs,
    PATHS.run,
    PATHS.runtime,
    PATHS.private,
  ])
    trustedPath(p);
  for (const [file, digest] of Object.entries(config.serviceFiles)) {
    trustedPath(file);
    if (sha256Hex(readFileSync(file)) !== digest)
      throw new Error('runner service policy changed');
  }
  for (const entry of config.files)
    trustedPath(`${PATHS.install}/${entry.path}`);
  for (const p of [
    PATHS.state,
    PATHS.store,
    PATHS.jobs,
    PATHS.runtime,
    PATHS.private,
  ])
    trustedPath(p, 0o700);
  if (trustedPath(PATHS.run, 0o750).gid !== config.callerGid)
    throw new Error('runner group changed');
  if (JSON.stringify(inventory(PATHS.install)) !== JSON.stringify(config.files))
    throw new Error('runner installation changed');
  return {
    ...config,
    runnerId: runnerIdentity(config),
    image: `${PATHS.install}/image`,
  };
}

/** Native control is loaded only by explicit operator/service entrypoints. */
export function loadControl() {
  return createRequire(import.meta.url)(`${PATHS.install}/control.node`);
}

export const SUPERVISOR_CGROUP =
  '/system.slice/deckyard-render-supervisor.service';

/** Internal lifecycle identifiers always have exactly 32 lowercase hexadecimal characters. */
export function isInternalId(value) {
  return (
    typeof value === 'string' &&
    value.length === 32 &&
    /^[a-f0-9]{32}$/.test(value)
  );
}

/** Fixed containment names, derived from an internal reservation ID only. */
export function jobPaths(id) {
  if (!isInternalId(id)) throw new Error('invalid internal job id');
  return {
    helper: `/sys/fs/cgroup${SUPERVISOR_CGROUP}/helpers/${id}`,
    guest: `${SUPERVISOR_CGROUP}/jobs/${id}`,
  };
}

/** Services only: every executable mapping of this process (Node, its
 * libraries, control.node) comes from the installation. A host package
 * update cannot reach a runner process; a host library that still gets in (a
 * unit started without the installed loader, an `/etc/ld.so.preload` entry)
 * refuses the start instead of running unnoticed. Both services repeat it for
 * every job: the loader's last search place is always the host's `/lib`, so a
 * later lookup (a user or host name through NSS) could still map one. */
export function assertInstalledRuntime(
  maps = readFileSync('/proc/self/maps', 'utf8'),
) {
  for (const line of maps.split('\n')) {
    const match = /^\S+ (\S+) \S+ \S+ \S+\s+(\/.*)$/.exec(line);
    if (match?.[1].includes('x') && !match[2].startsWith(`${PATHS.install}/`))
      throw new Error(`runner code outside the installation: ${match[2]}`);
  }
}
