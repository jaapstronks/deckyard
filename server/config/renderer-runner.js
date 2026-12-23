/**
 * The one setting that connects this installation to a renderer runner
 * (docs/ops/renderer-runner.md). A published edition is only ever rendered by
 * that runner, so whether it is configured also decides whether this
 * installation can publish at all.
 */

import path from 'node:path';

import { sandboxEnabled } from './sandbox.js';
import { envStr } from './utils.js';

/** The broker socket's environment variable. */
export const RUNNER_SOCKET_ENV = 'RENDERER_RUNNER_SOCKET';

/** `sun_path` holds 108 bytes including the terminator. */
const SOCKET_PATH_MAX = 107;

/**
 * The configured broker socket, or null. Only an absolute filesystem path
 * names a socket; a `host:port` or URL spelling is not a configuration.
 * @returns {string|null}
 */
export function runnerSocketPath() {
  const value = envStr(RUNNER_SOCKET_ENV);
  if (
    !value ||
    !path.isAbsolute(value) ||
    path.normalize(value) !== value ||
    Buffer.byteLength(value) > SOCKET_PATH_MAX
  )
    return null;
  return value;
}

/**
 * Whether decks can be published here: not in the sandbox, and only with a
 * runner configured, because without one no published link ever opens. A
 * configured runner that is down does not count as "off": that passes.
 * @returns {boolean}
 */
export function publishingAvailable() {
  return !sandboxEnabled() && runnerSocketPath() !== null;
}
