/**
 * Child entry of the broker double (`tests/renderer-runner-admission.test.js`):
 * install the hooks, then start the shipped broker. Root, the native control
 * addon, the producer Worker and the socket chown are the only stand-ins
 * (`hooks.js`); admission, the queue, framing and the lifecycle channel are
 * the real code.
 */

import { registerHooks } from 'node:module';

import { resolve } from './hooks.js';

// Not `register()`: Node 26 deprecates it with a warning on stderr, and the
// lifecycle test compares this process's stderr byte for byte.
registerHooks({ resolve });
const { startBroker } =
  await import('../../../server/render/renderer-bundle/runner/broker.js');
await startBroker();
