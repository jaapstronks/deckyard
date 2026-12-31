/**
 * A refusal may quote the request, but never at the length the caller chose
 *: the answer and the log line stay under one bound, on both error
 * wrappers. A failure of our own (5xx) keeps its stack in the log and out of
 * the answer. The same bound through the real v1 router, with a megabyte as
 * slide type and as content type: tests/public-api-v1-uploads.test.js.
 *
 * Run with: node --test tests/refusal-bounds.test.js
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { format } from 'node:util';
import { createMockLifecycleRes } from './helpers/http-mocks.js';
import { withV1ErrorHandler } from '../server/routes/public-api/v1/middleware.js';
import {
  badRequest,
  jsonError,
  withErrorHandler,
} from '../server/utils/http.js';
import { AppError, ValidationError } from '../server/utils/errors.js';
import { sseErrorPayload } from '../server/utils/sse.js';
import {
  MAX_ERROR_TEXT,
  boundErrorDetails,
  boundErrorText,
} from '../server/utils/error-bounds.js';

const MEGABYTE = 'x'.repeat(1024 * 1024);

/** Run a throwing handler behind `wrap`; returns the answer and the log. */
async function refuse(wrap, err, pathname = '/api/v1/x') {
  const lines = [];
  const original = console.error;
  console.error = (...args) => lines.push(format(...args));
  const res = createMockLifecycleRes();
  try {
    await wrap('test', async () => {
      throw err;
    })({
      res,
      req: { method: 'POST' },
      url: new URL(`http://x${pathname}`),
    });
  } finally {
    console.error = original;
  }
  return { status: res.statusCode, raw: String(res.body), lines };
}

for (const [name, wrap] of [
  ['withV1ErrorHandler', withV1ErrorHandler],
  ['withErrorHandler', withErrorHandler],
]) {
  describe(name, () => {
    test('bounds the answer and the one log line of a refusal', async () => {
      const bare = Object.assign(new Error(`Bad: ${MEGABYTE}`), {
        statusCode: 400,
      });
      for (const err of [
        new ValidationError(`Bad: ${MEGABYTE} (use a known one)`),
        new ValidationError('Bad', { errors: [MEGABYTE] }),
        bare,
      ]) {
        const { status, raw, lines } = await refuse(wrap, err);
        assert.equal(status, 400);
        assert.equal(JSON.parse(raw).error, 'bad_request');
        assert.ok(raw.length < MAX_ERROR_TEXT + 200, `answer ${raw.length}`);
        assert.equal(lines.length, 1);
        assert.ok(lines[0].length < MAX_ERROR_TEXT + 50, `${lines[0].length}`);
      }
    });

    test('logs a refusal on one line, without a stack', async () => {
      const { lines } = await refuse(
        wrap,
        new ValidationError('Unknown type: a\n[admin] forged\u2028line'),
      );
      assert.deepEqual(lines, [
        '[test] Error handling POST /api/v1/x: 400 bad_request: ' +
          'Unknown type: a [admin] forged line',
      ]);
    });

    test('keeps the stack of a 5xx in the log and out of the answer', async () => {
      const crash = new Error('ENOENT: /srv/secret');
      const { status, raw, lines } = await refuse(wrap, crash);
      assert.equal(status, 500);
      assert.ok(!raw.includes('/srv/'));
      assert.equal(lines.length, 1);
      assert.ok(lines[0].includes(crash.stack), lines[0]);

      const gateway = new AppError('Model failed', 502);
      assert.ok(
        (await refuse(wrap, gateway)).lines[0].includes(gateway.stack),
        'an AppError of ours keeps its stack too',
      );
    });
  });
}

test('a refusal written without a throw, or on a stream, has the same bound', () => {
  for (const answer of [
    (res) => badRequest(res, MEGABYTE),
    (res) =>
      jsonError(res, 400, 'invalid', 'Bad', { details: { field: MEGABYTE } }),
  ]) {
    const res = createMockLifecycleRes();
    answer(res);
    assert.ok(String(res.body).length < MAX_ERROR_TEXT + 200);
  }
  assert.equal(
    sseErrorPayload(MEGABYTE).message.length <= MAX_ERROR_TEXT,
    true,
  );
});

test('text within the bound is untouched; a cut keeps both ends', () => {
  const fits = 'y'.repeat(MAX_ERROR_TEXT);
  assert.equal(boundErrorText(fits), fits);
  assert.equal(boundErrorText(undefined), undefined);

  const cut = boundErrorText(`Unknown: ${MEGABYTE} (use PNG)`);
  assert.ok(cut.length <= MAX_ERROR_TEXT);
  assert.match(
    cut,
    /^Unknown: x+ \[… \d+ characters left out …\] x+ \(use PNG\)$/,
  );
  for (const pad of ['', 'a']) {
    assert.ok(boundErrorText(pad + '😀'.repeat(MAX_ERROR_TEXT)).isWellFormed());
  }
});

test('bounding details keeps their shape', () => {
  const at = new Date(0);
  const details = {
    field: 'f',
    index: 2,
    lock: null,
    usage: { slides: [1] },
    at,
  };
  assert.deepEqual(boundErrorDetails(details), details);
});
