import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isDeepStrictEqual } from 'node:util';
import { processSSEStream } from '../client/lib/net/sse.js';
import { sseWrite } from '../server/utils/sse.js';

function encodeEvents(events) {
  const frames = [];
  const response = {
    writable: true,
    write(frame) {
      frames.push(frame);
    },
  };
  for (const [event, data] of events) {
    sseWrite(response, { event, data });
  }
  return new TextEncoder().encode(frames.join(''));
}

async function receiveEvents(chunks) {
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
  const events = [];
  await processSSEStream(stream, {
    onStatus: (data) => events.push(['status', data]),
    onComplete: (data) => events.push(['complete', data]),
  });
  return events;
}

const asciiEvents = [
  ['status', { step: 1 }],
  ['complete', { slideCount: 3 }],
];
const utf8Events = [
  ['status', { message: 'Eén dia 📊' }],
  ['complete', { slideCount: 3 }],
];

for (const [encoding, events] of [
  ['ASCII', asciiEvents],
  ['UTF-8', utf8Events],
]) {
  test(`dispatches ${encoding} events once and in order at every byte split`, async () => {
    const bytes = encodeEvents(events);
    const failures = [];
    for (let split = 1; split < bytes.length; split++) {
      const received = await receiveEvents([
        bytes.subarray(0, split),
        bytes.subarray(split),
      ]);
      if (!isDeepStrictEqual(received, events))
        failures.push({ split, received });
    }
    assert.deepEqual(failures, []);
  });
}

test('dispatches events when each byte arrives in a separate chunk', async () => {
  const bytes = encodeEvents(utf8Events);
  const chunks = Array.from(bytes, (byte) => Uint8Array.of(byte));
  assert.deepEqual(await receiveEvents(chunks), utf8Events);
});

test('discards an event without a terminating blank line at EOF', async () => {
  const bytes = encodeEvents(asciiEvents);
  assert.deepEqual(await receiveEvents([bytes.subarray(0, -1)]), [
    asciiEvents[0],
  ]);
});
