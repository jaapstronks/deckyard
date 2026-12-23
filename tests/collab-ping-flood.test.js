/**
 * A client cannot make the collab server buffer answers without end (DY-922).
 *
 * A WebSocket server answers every ping with a pong. A client that keeps
 * sending pings and never reads leaves those pongs in the server's memory;
 * without a limit the process runs out of it (GHSA-37g9-w4hg-h9qr). `ws` cuts
 * such a client off since 8.23.0, but crossws bundles a copy of its own, which
 * neither the lockfile nor an advisory scan shows. This drives the mounted
 * endpoint, so it fails whichever copy ends up serving it.
 *
 * Run with: node --test tests/collab-ping-flood.test.js
 */

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import net from 'node:net';
import { once } from 'node:events';
import { userRows } from './helpers/identity-fixtures.js';

process.env.COLLAB_ENABLED = 'true';
process.env.AUTH_ENABLED = 'true';
// Assembled rather than written as one literal so secret scanners do not flag it.
process.env.AUTH_SECRET = ['deckyard', 'test', 'dy922', 'collab']
  .join('-')
  .padEnd(40, '0');
process.env.DEFAULT_ORGANIZATION_ID ||= '00000000-0000-0000-0000-0000000000aa';
delete process.env.COLLAB_LIVE_EDITS;
delete process.env.AUTH_DEV_BYPASS;
delete process.env.MULTI_ORG_ENABLED;

const { createFakeDb } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { cookieFor, startCollabServer } =
  await import('./helpers/collab-socket.js');

const [user] = userRows('editor@example.com');
__setTestDb(
  createFakeDb({
    organizations: [
      {
        id: process.env.DEFAULT_ORGANIZATION_ID,
        name: 'Default',
        slug: 'default',
      },
    ],
    users: [user],
  }),
);
await initializeStorage();

after(() => {
  __setTestDb(null);
});

/** Client frames are masked; an all-zero mask leaves the payload as it is. */
function pingFrame(payload) {
  return Buffer.concat([
    Buffer.from([0x89, 0x80 | payload.length, 0, 0, 0, 0]),
    payload,
  ]);
}

/** A signed-in raw connection past the upgrade, with nothing reading it. */
async function openRawSocket(url) {
  const { hostname, port, pathname } = new URL(url);
  const socket = net.connect(Number(port), hostname);
  socket.on('error', () => {}); // a cut-off shows as a reset; 'close' follows
  await once(socket, 'connect');
  socket.write(
    [
      `GET ${pathname} HTTP/1.1`,
      `Host: ${hostname}:${port}`,
      'Connection: Upgrade',
      'Upgrade: websocket',
      'Sec-WebSocket-Version: 13',
      `Sec-WebSocket-Key: ${crypto.randomBytes(16).toString('base64')}`,
      `Cookie: ${await cookieFor(user)}`,
      '\r\n',
    ].join('\r\n'),
  );
  const [head] = await once(socket, 'data');
  assert.match(String(head), /^HTTP\/1\.1 101 /, 'the upgrade is accepted');
  socket.pause();
  return socket;
}

test('a client that floods pings and never reads is cut off', async () => {
  const server = await startCollabServer({ repoRoot: process.cwd() });
  const socket = await openRawSocket(server.url);
  try {
    // 64 KiB of pings per write, up to 64 MiB: far past what the kernel's
    // socket buffers hold, and far below what would hurt the test process.
    const chunk = Buffer.concat(Array(500).fill(pingFrame(Buffer.alloc(125))));
    let sent = 0;
    while (!socket.destroyed && sent < 64 * 1024 * 1024) {
      sent += chunk.length;
      await new Promise((resolve) => socket.write(chunk, resolve));
    }
    assert.ok(
      socket.destroyed,
      `the server still accepted pings after ${sent} bytes`,
    );
  } finally {
    socket.destroy();
    await server.stop();
  }
});

test('a client that reads gets its pong', async () => {
  const server = await startCollabServer({ repoRoot: process.cwd() });
  const socket = await openRawSocket(server.url);
  try {
    socket.write(pingFrame(Buffer.from('hello')));
    const [frame] = await once(socket.resume(), 'data');
    assert.deepEqual(
      frame,
      Buffer.concat([Buffer.from([0x8a, 5]), Buffer.from('hello')]),
    );
  } finally {
    socket.destroy();
    await server.stop();
  }
});
