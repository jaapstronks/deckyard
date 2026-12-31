/**
 * Contract tests for the image upload on the public API v1:
 * `POST /api/v1/uploads`.
 *
 * Every request enters through the real router with a real key row, and the
 * local media provider writes to a temporary uploads directory, so what is
 * asserted about files is asserted about files. What this file pins:
 *
 * - a key with `write` stores an image, and the answer's `url` goes into a
 *   slide of its owner's deck as it is;
 * - a key without `write`, one whose owner may not act, and an instance with
 *   uploads off are refused;
 * - a deck in another organization stays out of reach for the uploaded image;
 * - an unaccepted type, a file that is too large and unreadable content are
 *   refused;
 * - and every refusal, and a write that fails halfway, leaves no file behind.
 *
 * Run with: node --test tests/public-api-v1-uploads.test.js
 */

import { test, describe, beforeEach, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { format } from 'node:util';
import { createMockReq, createMockRes } from './helpers/http-mocks.js';

process.env.DEFAULT_ORGANIZATION_ID = '00000000-0000-0000-0000-0000000000aa';
process.env.STORAGE_MODE = 'postgres';
process.env.MEDIA_STORAGE_MODE = 'local';
for (const name of [
  'SANDBOX_MODE',
  'DEMO_MODE',
  'IMAGEKIT_ONLY',
  'UPLOADS_ENABLED',
  'DISABLE_UPLOADS',
  'MAX_REQUEST_BODY_BYTES',
  'REDIS_URL',
]) {
  delete process.env[name];
}

const ORG = process.env.DEFAULT_ORGANIZATION_ID;
const OTHER_ORG = '00000000-0000-0000-0000-0000000000bb';

const { createFakeDb } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { hashToken } = await import('../server/utils/secure-tokens.js');
const { resetRateLimitBuckets } = await import('../server/utils/rate-limit.js');
const { initializeMediaProvider } = await import('../server/media/index.js');
const { uploadImage } = await import('../server/services/image-upload.js');
const { handlePublicApiV1, filterOpenApiSpec } =
  await import('../server/routes/public-api/v1/index.js');

const DECK = '0000d916-0000-4000-8000-0000000000b1';
const FOREIGN_DECK = '0000d916-0000-4000-8000-0000000000b2';

const person = (name, org) => ({
  id: `user-${name}`,
  email: `${name}@example.test`,
  org,
});
const OWNER = person('owner', ORG);
const OUTSIDER = person('outsider', OTHER_ORG);
const GONE = person('gone', ORG);

const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M8AAAMEAQDN9pR4AAAAAElFTkSuQmCC';
const PNG_URL = `data:image/png;base64,${PNG}`;

let db;
let uploads;

before(async () => {
  uploads = await fs.mkdtemp(path.join(os.tmpdir(), 'deckyard-v1-uploads-'));
  process.env.UPLOADS_DIR = uploads;
  __setTestDb(createFakeDb({}));
  await initializeStorage();
});

after(async () => {
  __setTestDb(null);
  delete process.env.UPLOADS_DIR;
  await fs.rm(uploads, { recursive: true, force: true });
});

function deckRow(id, owner) {
  return {
    id,
    organization_id: owner.org,
    title: 'Deck',
    owner_email: owner.email,
    created_by: owner.email,
    updated_by: owner.email,
    owner_user_id: owner.id,
    created_by_user_id: owner.id,
    updated_by_user_id: owner.id,
    visibility: 'private',
    theme: 'default',
    lang: 'en',
    revision: 1,
    is_view_only: false,
    slides: [{ id: 's1', type: 'content-slide', content: { title: 'Hi' } }],
    i18n: null,
    settings: {},
    created_at: '2026-02-01T00:00:00.000Z',
    modified_at: '2026-02-01T00:00:00.000Z',
    trashed_at: null,
  };
}

beforeEach(async () => {
  resetRateLimitBuckets();
  for (const name of await fs.readdir(uploads)) {
    await fs.rm(path.join(uploads, name));
  }
  db = createFakeDb({
    organizations: [
      { id: ORG, name: 'Default', slug: 'default' },
      { id: OTHER_ORG, name: 'Other', slug: 'other' },
    ],
    // GONE has a key and no account.
    users: [OWNER, OUTSIDER].map((p) => ({
      id: p.id,
      organization_id: p.org,
      email: p.email,
      name: p.id,
      role: 'user',
      auth_source: 'database',
      password_hash: null,
      settings: {},
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
    })),
    api_keys: [],
    presentations: [deckRow(DECK, OWNER), deckRow(FOREIGN_DECK, OUTSIDER)],
    presentation_collaborators: [],
    image_library: [],
    user_notifications: [],
    activity_events: [],
    app_settings: [],
    api_usage_daily: [],
  });
  __setTestDb(db);
});

let keyCount = 0;

/** A key row owned by `as`; returns the raw key. */
function issueKey(as, permissions) {
  keyCount += 1;
  const raw = `dk_live_${String(keyCount).padStart(40, '0')}`;
  db.__tables.api_keys.push({
    id: `key-${keyCount}`,
    organization_id: as.org,
    owner_email: as.email,
    name: 'Test key',
    key_prefix: raw.slice(0, 12),
    key_hash: hashToken(raw),
    tier: 'enterprise',
    permissions,
    revoked_at: null,
    last_used_at: null,
    created_at: '2026-07-01T00:00:00.000Z',
  });
  return raw;
}

/** One request through the real v1 router. */
async function call(
  method,
  pathname,
  { as = OWNER, scopes = ['write'], body = null, req } = {},
) {
  const res = createMockRes();
  await handlePublicApiV1({
    repoRoot: process.cwd(),
    url: new URL(`http://deckyard.test/api/v1${pathname}`),
    req: {
      ...createMockReq({
        method,
        headers: {
          host: 'deckyard.test',
          authorization: `Bearer ${issueKey(as, scopes)}`,
        },
        body,
      }),
      ...req,
    },
    res,
  });
  return { status: res.statusCode, body: res.json(), headers: res.headers };
}

const upload = (body, options) =>
  call('POST', '/uploads', { body, ...options });

const storedFiles = () => fs.readdir(uploads);

/** Refused with this status and code, and nothing was stored. */
async function assertRefused(res, status, code, message) {
  assert.equal(res.status, status, JSON.stringify(res.body));
  assert.equal(res.body.error, code);
  if (message) assert.match(res.body.message, message);
  assert.deepEqual(await storedFiles(), [], 'a refusal stores nothing');
}

// First: the provider is a process singleton without an un-init.
test('without media storage the answer is a 503', async () => {
  await assertRefused(
    await upload({ dataUrl: PNG_URL }),
    503,
    'service_unavailable',
    /Media storage is not available/,
  );
});

describe('POST /api/v1/uploads', () => {
  before(() => initializeMediaProvider(process.cwd()));

  test('a key with only write stores the image', async () => {
    const res = await upload({ dataUrl: PNG_URL, filename: 'Team photo.png' });

    assert.equal(res.status, 201, JSON.stringify(res.body));
    assert.deepEqual(Object.keys(res.body), ['image']);
    const { url, mime, bytes, ...rest } = res.body.image;
    assert.deepEqual(rest, {}, 'no storage key or owner in the answer');
    assert.match(url, /^\/uploads\/Team-photo-[0-9a-f-]{36}\.png$/);
    assert.equal(mime, 'image/png');
    assert.ok(res.headers['X-RateLimit-Limit'], 'rate-limit headers');

    const [file, ...others] = await storedFiles();
    assert.deepEqual(others, []);
    assert.equal(`/uploads/${file}`, url);
    assert.equal((await fs.stat(path.join(uploads, file))).size, bytes);
  });

  test('the file name is optional and the upload is no library item', async () => {
    const res = await upload({ dataUrl: PNG_URL });
    assert.equal(res.status, 201);
    assert.match(res.body.image.url, /^\/uploads\/image-[0-9a-f-]{36}\.png$/);
    assert.deepEqual(db.__tables.image_library, []);
  });

  test('every accepted format is stored under its own extension', async () => {
    for (const [mime, ext] of [
      ['image/png', 'png'],
      ['image/jpeg', 'jpg'],
      ['image/gif', 'gif'],
      ['image/webp', 'webp'],
      ['image/svg+xml', 'svg'],
    ]) {
      const res = await upload({ dataUrl: `data:${mime};base64,${PNG}` });
      assert.equal(res.status, 201, mime);
      assert.equal(res.body.image.mime, mime);
      assert.ok(res.body.image.url.endsWith(`.${ext}`), res.body.image.url);
    }
  });

  test('the returned url is the image of a slide, in the own organization only', async () => {
    const { url } = (await upload({ dataUrl: PNG_URL })).body.image;
    const slide = { type: 'image-slide', content: { image: url, alt: 'Us' } };
    const addTo = (deck, as) =>
      call('POST', `/presentations/${deck}/slides`, {
        as,
        scopes: ['read', 'write'],
        body: slide,
      });

    const added = await addTo(DECK, OWNER);
    assert.equal(added.status, 201, JSON.stringify(added.body));
    const saved = db.__tables.presentations.find((row) => row.id === DECK);
    assert.ok(JSON.stringify(saved.slides).includes(url), 'saved as given');

    const foreign = db.__tables.presentations.find(
      (row) => row.id === FOREIGN_DECK,
    );
    const untouched = structuredClone(foreign);
    assert.equal((await addTo(FOREIGN_DECK, OWNER)).status, 404);
    assert.equal((await addTo(DECK, OUTSIDER)).status, 404);
    assert.deepEqual(foreign, untouched);
  });

  test('a key without write is refused before its body is read', async () => {
    let read = false;
    const res = await upload(null, {
      scopes: ['read', 'export', 'ai', 'comments:write', 'share-links:write'],
      req: {
        // eslint-disable-next-line require-yield
        async *[Symbol.asyncIterator]() {
          read = true;
        },
      },
    });
    await assertRefused(res, 403, 'forbidden', /permission: write/);
    assert.equal(read, false);
  });

  test('a key whose owner has no account is refused', async () => {
    await assertRefused(
      await upload({ dataUrl: PNG_URL }, { as: GONE }),
      401,
      'unauthorized',
    );
  });

  test('a type that is no accepted image is refused, a font included', async () => {
    for (const mime of [
      'application/pdf',
      'text/html',
      'image/jpg',
      'image/avif',
      'font/woff2',
      'constructor',
    ]) {
      await assertRefused(
        await upload({ dataUrl: `data:${mime};base64,${PNG}` }),
        400,
        'bad_request',
        /Unsupported content type.*PNG, JPG, GIF, WebP, SVG/,
      );
    }
  });

  test('a refusal does not repeat a megabyte the caller sent', async () => {
    const long = 'x'.repeat(1024 * 1024);
    const slides = `/presentations/${DECK}/slides`;
    const scopes = ['read', 'write'];
    const logged = [];
    const original = console.error;
    console.error = (...args) => logged.push(format(...args));
    try {
      for (const res of [
        await upload({ dataUrl: `data:image/${long};base64,${PNG}` }),
        await call('POST', slides, { scopes, body: { type: long } }),
        await call('PUT', `${slides}/s1`, { scopes, body: { type: long } }),
      ]) {
        assert.equal(res.status, 400);
        assert.equal(res.body.error, 'bad_request');
        assert.match(res.body.message, /^Un(supported|known).*x{100}/);
        assert.ok(JSON.stringify(res.body).length < 2200);
      }
    } finally {
      console.error = original;
    }
    assert.equal(logged.length, 3);
    for (const line of logged) assert.ok(line.length < 2200, `${line.length}`);
  });

  test('a file over the storage ceiling is a 400, a body over the cap a 413', async () => {
    const tooLarge = Buffer.alloc(10 * 1024 * 1024 + 1, 0x41);
    const body = {
      dataUrl: `data:image/png;base64,${tooLarge.toString('base64')}`,
    };
    await assertRefused(
      await upload(body),
      400,
      'bad_request',
      /File too large \(max 10MB\)/,
    );

    process.env.MAX_REQUEST_BODY_BYTES = '1000';
    try {
      await assertRefused(await upload(body), 413, 'payload_too_large');
    } finally {
      delete process.env.MAX_REQUEST_BODY_BYTES;
    }
  });

  test('content that is no data URL or no base64 is refused', async () => {
    for (const dataUrl of [
      undefined,
      null,
      '',
      42,
      'https://example.test/a.png',
      'data:image/png,plain',
      'data:image/png;base64,',
      'data:image/png;base64,not base64!',
      `data:image/png;base64,${PNG.slice(0, 40)}\n${PNG.slice(40)}`,
    ]) {
      await assertRefused(await upload({ dataUrl }), 400, 'bad_request');
    }
    await assertRefused(await upload([PNG_URL]), 400, 'bad_request');
    await assertRefused(await upload(null), 400, 'bad_request');
  });

  test('only a string is a data URL', async () => {
    for (const dataUrl of [[PNG_URL], { toString: 1 }]) {
      await assertRefused(
        await upload({ dataUrl }),
        400,
        'bad_request',
        /dataUrl must be a string/,
      );
    }
  });

  test('padding is at most two characters, at the very end', async () => {
    for (const dataUrl of [
      'data:image/gif;base64,====',
      'data:image/gif;base64,QUJD=REVG',
      'data:image/gif;base64,QUJD==REVG',
      'data:image/gif;base64,QUJD===',
      'data:image/gif;base64,=QUJD',
    ]) {
      await assertRefused(
        await upload({ dataUrl }),
        400,
        'bad_request',
        /no valid base64 content/,
      );
    }
    for (const [base64, bytes] of [
      ['QUJD', 3],
      ['QUI=', 2],
      ['QQ==', 1],
    ]) {
      const res = await upload({ dataUrl: `data:image/gif;base64,${base64}` });
      assert.equal(res.status, 201, base64);
      assert.equal(res.body.image.bytes, bytes, base64);
    }
  });

  test('base64 that is not in groups of four is refused', async () => {
    for (const base64 of [
      'QQ',
      'QQ=',
      'QUJD=',
      'QUJD==',
      'QUJDR',
      '=',
      '==',
      'A',
      'A==',
    ]) {
      await assertRefused(
        await upload({ dataUrl: `data:image/gif;base64,${base64}` }),
        400,
        'bad_request',
        /no valid base64 content/,
      );
    }
  });

  test('unused bits in the last group are zero, as an encoder writes them', async () => {
    // Each decodes to the same bytes as a value that is accepted.
    for (const base64 of ['QR==', 'Qf==', 'QUF=', 'QUJDQR==']) {
      await assertRefused(
        await upload({ dataUrl: `data:image/gif;base64,${base64}` }),
        400,
        'bad_request',
        /no valid base64 content/,
      );
    }
  });

  test('a data URL without content is an empty file', async () => {
    await assertRefused(
      await upload({ dataUrl: 'data:image/png;base64,' }),
      400,
      'bad_request',
      /empty file/,
    );
  });

  test('a file name is left out or has content', async () => {
    for (const filename of [null, '', 7]) {
      await assertRefused(
        await upload({ dataUrl: PNG_URL, filename }),
        400,
        'bad_request',
        /filename must/,
      );
    }
  });

  test('a file name cannot leave the uploads directory', async () => {
    const res = await upload({
      dataUrl: PNG_URL,
      filename: '../../etc/..\\passwd.png',
    });
    assert.equal(res.status, 201);
    assert.match(res.body.image.url, /^\/uploads\/[\w-]+\.png$/);
    assert.equal((await storedFiles()).length, 1);
  });

  test('a write that fails halfway leaves no partial file', async (t) => {
    const { writeFile } = fs;
    t.mock.method(fs, 'writeFile', async (file, data) => {
      await writeFile(file, data.subarray(0, 10));
      throw Object.assign(new Error('ENOSPC: no space left on device'), {
        code: 'ENOSPC',
      });
    });
    const res = await upload({ dataUrl: PNG_URL });
    await assertRefused(res, 500, 'internal_error');
    assert.doesNotMatch(res.body.message, /ENOSPC/);
  });

  test('another method is a 405', async () => {
    const res = await call('GET', '/uploads');
    assert.equal(res.status, 405);
    assert.equal(res.headers.Allow, 'POST');
  });

  test('with uploads off the route and its spec entry are gone', async () => {
    const spec = await fs.readFile('docs/openapi.yaml', 'utf8');
    assert.match(filterOpenApiSpec(spec), /^ {2}\/uploads:$/m);

    for (const [name, value] of [
      ['UPLOADS_ENABLED', 'false'],
      ['DEMO_MODE', 'true'],
      ['IMAGEKIT_ONLY', 'true'],
    ]) {
      process.env[name] = value;
      try {
        await assertRefused(
          await upload({ dataUrl: PNG_URL }),
          404,
          'not_found',
        );
        assert.doesNotMatch(filterOpenApiSpec(spec), /^ {2}\/uploads:$/m);
      } finally {
        delete process.env[name];
      }
    }
  });
});

test('the largest file the default body cap lets through is still parsed', async () => {
  // The data-URL and base64 patterns run over the whole payload; the size door
  // answers, not a regular expression that ran out of stack.
  const base64 = 'A'.repeat(24 * 1024 * 1024);
  await assert.rejects(
    uploadImage({ dataUrl: `data:image/png;base64,${base64}` }),
    /File too large/,
  );
});
