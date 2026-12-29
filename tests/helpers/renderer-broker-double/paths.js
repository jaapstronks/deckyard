/**
 * Stand-in for `runner/paths.js` under the broker double: every path in the
 * scratch directory the test names in `BROKER_DOUBLE_DIR`, an installation
 * whose caller is this process's own uid, and a native control that admits
 * that peer. `jobPaths` and `isInternalId` are the shipped ones.
 */

import { existsSync, lstatSync, openSync } from 'node:fs';

export {
  isInternalId,
  jobPaths,
} from '../../../server/render/renderer-bundle/runner/paths.js';

const dir = process.env.BROKER_DOUBLE_DIR;

export const PATHS = Object.freeze({
  store: `${dir}/store`,
  socket: `${dir}/broker.sock`,
  supervisor: `${dir}/supervisor.sock`,
});

export function trustedPath(absolute) {
  return lstatSync(absolute);
}

export function loadInstallation() {
  return {
    callerUid: process.getuid(),
    callerGid: process.getgid(),
    build: { selfTestHash: process.env.BROKER_DOUBLE_SELF_TEST_HASH },
    runnerId: process.env.BROKER_DOUBLE_RUNNER_ID,
  };
}

/** The double runs on the test's own Node, not an installed loader: a test
 * says when a host library is mapped by creating `host-library`. */
export function assertInstalledRuntime() {
  if (existsSync(`${dir}/host-library`))
    throw new Error(
      'runner code outside the installation: /usr/lib/host-library.so',
    );
}

export function loadControl() {
  return {
    assertProducerIo() {},
    peer() {
      return { uid: process.getuid(), pidfd: openSync('/dev/null', 'r') };
    },
    disconnected() {
      return false;
    },
  };
}
