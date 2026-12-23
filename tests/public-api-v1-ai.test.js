/**
 * Contract tests for the public API v1 AI module (B40 PR 5+):
 * GET /api/v1/ai/vendors, POST /api/v1/ai/wizard and
 * POST /api/v1/ai/append-slides.
 *
 * The surface these pin: the vendors listing (the LLM status object as it
 * actually is), and the gate ladder of both generation endpoints — `ai`
 * permission → daily AI limit → body validation — with their status codes:
 * 403 without `ai`, 429 with rate-limit headers when the daily budget is
 * spent, 400 for a missing/empty `raw`.
 *
 * Generation success paths use a stubbed model response and the database
 * double, asserting imported image placeholders and creation settings; the
 * wizard runs the one generation pipeline (outline, revise, refine) on it. A local
 * `openai-compat` endpoint answering 500 exercises the v1 error renderer too.
 *
 * Handler-import level against the database double, like the neighbours
 * (tests/public-api-partial-write.test.js). Negative assertions pin the
 * status code, not the error envelope (B39 deel 3 bevinding 11).
 *
 * Run with: node --test tests/public-api-v1-ai.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import http from 'node:http';
import { parse as parseYaml } from 'yaml';
import { userRows } from './helpers/identity-fixtures.js';
import { brandSeedRow } from './helpers/theme-seed.js';

process.env.AUTH_SECRET = ['deckyard', 'test', 'auth']
  .join('-')
  .padEnd(40, '0');
process.env.DEFAULT_ORGANIZATION_ID = '00000000-0000-0000-0000-0000000000aa';
process.env.STORAGE_MODE = 'postgres';

const ORG = process.env.DEFAULT_ORGANIZATION_ID;
const KEY_OWNER = 'owner@example.com';
const KEY_ID = 'key-1';

const { createFakeDb } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { handleAi } = await import('../server/routes/public-api/v1/ai.js');
const { checkRequestRateLimit, withV1ErrorHandler } =
  await import('../server/routes/public-api/v1/middleware.js');
const { getLlmStatus } = await import('../server/utils/llm/config.js');
const { AiQuotaError } = await import('../server/utils/llm/meter.js');

const spec = parseYaml(
  readFileSync(new URL('../docs/openapi.yaml', import.meta.url), 'utf8'),
);
const aiLimitPaths = [
  '/ai/wizard',
  '/ai/append-slides',
  '/presentations/{id}/translate',
];

function documented429Variant(res) {
  const ref = spec.paths['/ai/wizard'].post.responses[res.statusCode].$ref;
  const response = spec.components.responses[ref.split('/').at(-1)];
  const variants = response.content['application/json'].schema.oneOf;
  assert.ok(variants, 'the AI 429 must describe distinct error variants');
  const shape = variants
    .map(({ $ref }) => spec.components.schemas[$ref.split('/').at(-1)].allOf[1])
    .find(({ properties }) => properties.error.enum.includes(res.body.error));
  assert.ok(shape, `the AI 429 must document ${res.body.error}`);

  const rateHeaders = Object.keys(res.headers).filter((header) =>
    header.startsWith('X-RateLimit-'),
  );
  assert.deepEqual(
    Object.keys(response.headers).sort(),
    [...rateHeaders, 'Retry-After'].sort(),
  );
  assert.equal(res.headers['Retry-After'], undefined);
  for (const header of rateHeaders) {
    assert.equal(response.headers[header].schema.type, 'integer', header);
    assert.match(String(res.headers[header]), /^\d+$/, header);
  }
  return shape;
}

/**
 * Install a freshly seeded double and point the storage facade at Postgres.
 * @param {Object} [options]
 * @param {number} [options.aiUsedToday] - Today's spent AI budget for the key
 * @returns {Promise<Object>} The database double.
 */
async function installDb({ aiUsedToday = 0 } = {}) {
  const db = createFakeDb({
    organizations: [{ id: ORG, name: 'Default', slug: 'default' }],
    users: userRows(KEY_OWNER),
    themes: [await brandSeedRow()],
    api_usage_daily: aiUsedToday
      ? [
          {
            id: 'usage-1',
            api_key_id: KEY_ID,
            date: new Date().toISOString().split('T')[0],
            request_count: aiUsedToday,
            ai_request_count: aiUsedToday,
            export_count: 0,
          },
        ]
      : [],
  });
  __setTestDb(db);
  await initializeStorage(process.cwd());
  return db;
}

/**
 * Request context for the AI handler, with the key already authenticated
 * (authenticateApiKey is a different seam with its own tests).
 * @param {string} method - HTTP method
 * @param {string} pathname - Request path
 * @param {Object} [options]
 * @param {Object|null} [options.body] - JSON body
 * @param {string[]} [options.permissions] - API key permissions
 * @returns {Object} ctx, with `res.statusCode` / `res.body` recorded
 */
function makeCtx(
  method,
  pathname,
  { body = null, permissions = ['read', 'ai'] } = {},
) {
  const req = Readable.from(
    body === null ? [] : [Buffer.from(JSON.stringify(body))],
  );
  req.method = method;
  req.headers = { 'content-type': 'application/json' };

  const res = {
    statusCode: null,
    body: null,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    writeHead(status, headers) {
      this.statusCode = status;
      Object.assign(this.headers, headers);
    },
    end(payload) {
      this.body = payload ? JSON.parse(payload) : null;
    },
  };

  return {
    req,
    res,
    url: new URL(`http://localhost${pathname}`),
    repoRoot: process.cwd(),
    storageScope: {
      repoRoot: process.cwd(),
      organizationId: ORG,
      actorEmail: KEY_OWNER,
    },
    apiKey: {
      id: KEY_ID,
      tier: 'free',
      name: 'Test key',
      ownerEmail: KEY_OWNER,
      permissions,
      organizationId: ORG,
    },
    authedUser: {
      id: null,
      email: KEY_OWNER,
      role: 'user',
      organizationId: ORG,
    },
  };
}

// ---------------------------------------------------------------------------
// GET /api/v1/ai/vendors
// ---------------------------------------------------------------------------

test('GET /ai/vendors answers the LLM status object', async () => {
  await installDb();
  const ctx = makeCtx('GET', '/api/v1/ai/vendors');
  assert.equal(await handleAi(ctx), true);

  assert.equal(ctx.res.statusCode, 200);
  // Pins what the endpoint actually returns: the getLlmStatus() object
  // (knownVendors/configuredVendors/defaultVendor/vendorLabels). The OpenAPI
  // spec documented a different, per-vendor {available, name} map — recorded
  // as a B40 finding and corrected in the spec alongside it.
  assert.deepEqual(ctx.res.body.vendors, getLlmStatus());
  assert.ok(Array.isArray(ctx.res.body.vendors.knownVendors));
});

test('GET /ai/vendors without the read permission is refused with 403', async () => {
  await installDb();
  const ctx = makeCtx('GET', '/api/v1/ai/vendors', { permissions: ['ai'] });
  await handleAi(ctx);
  assert.equal(ctx.res.statusCode, 403);
});

test('POST /ai/vendors answers 405 with the allowed methods', async () => {
  await installDb();
  const ctx = makeCtx('POST', '/api/v1/ai/vendors');
  await handleAi(ctx);
  assert.equal(ctx.res.statusCode, 405);
  assert.equal(ctx.res.headers.Allow ?? ctx.res.headers.allow, 'GET');
});

// ---------------------------------------------------------------------------
// POST /api/v1/ai/wizard — the gate ladder
// ---------------------------------------------------------------------------

test('POST /ai/wizard without the ai permission is refused with 403', async () => {
  await installDb();
  const ctx = makeCtx('POST', '/api/v1/ai/wizard', {
    body: { raw: 'A deck about tests' },
    permissions: ['read', 'write'],
  });
  await handleAi(ctx);
  assert.equal(ctx.res.statusCode, 403);
});

test('POST /ai/wizard answers 429 with limit details when the daily AI budget is spent', async () => {
  await installDb({ aiUsedToday: 10 }); // free tier: 10 AI calls/day
  const ctx = makeCtx('POST', '/api/v1/ai/wizard', {
    body: { raw: 'A deck about tests' },
  });
  await handleAi(ctx);

  assert.equal(ctx.res.statusCode, 429);
  // B61: the one v1 envelope — machine code in `error`, limit facts in `details`.
  assert.equal(ctx.res.body.error, 'rate_limited');
  assert.equal(ctx.res.body.details.limit, 10);
  assert.equal(ctx.res.body.details.used, 10);
  assert.match(ctx.res.body.details.resetAt, /^\d+$/);
  assert.equal(
    ctx.res.body.details.resetAt,
    ctx.res.headers['X-RateLimit-Reset'],
  );
  assert.equal(ctx.res.headers['X-RateLimit-Remaining'], '0');
  const { details } = documented429Variant(ctx.res).properties;
  assert.deepEqual(details.required, Object.keys(ctx.res.body.details));
  assert.equal(details.properties.limit.type, 'integer');
  assert.equal(details.properties.used.type, 'integer');
  assert.deepEqual(
    details.properties.resetAt.oneOf.map(({ type }) => type),
    ['string', 'integer'],
  );
});

test('all three v1 model routes document the serialized installation quota refusal', async () => {
  const ctx = makeCtx('POST', '/api/v1/ai/wizard');
  ctx.apiKey.id = 'installation-quota-contract';
  assert.equal(await checkRequestRateLimit(ctx), true);
  const details = { limit: 500, used: 500, retryAfter: 3600 };
  await withV1ErrorHandler('test', async () => {
    throw new AiQuotaError(details);
  })(ctx);

  assert.equal(ctx.res.statusCode, 429);
  assert.equal(ctx.res.body.error, 'ai_quota_exceeded');
  assert.deepEqual(ctx.res.body.details, details);
  for (const name of Object.keys(ctx.requestRateLimitHeaders)) {
    assert.equal(ctx.res.headers[name], ctx.requestRateLimitHeaders[name]);
  }

  const shape = documented429Variant(ctx.res);
  assert.ok(shape.required.includes('details'));
  assert.deepEqual(shape.properties.details.required, Object.keys(details));
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(shape.properties.details.properties).map(
        ([field, schema]) => [field, schema.type],
      ),
    ),
    { limit: 'integer', used: 'integer', retryAfter: 'integer' },
  );
  const refs = aiLimitPaths.map(
    (path) => spec.paths[path].post.responses[429].$ref,
  );
  assert.equal(
    new Set(refs).size,
    1,
    'all model routes share the same 429 response',
  );
});

test('POST /ai/wizard without raw content answers 400', async () => {
  await installDb();
  for (const body of [
    null,
    {},
    { raw: '' },
    { raw: '   ' },
    { raw: 42 },
    { raw: {} },
    { raw: [] },
  ]) {
    const ctx = makeCtx('POST', '/api/v1/ai/wizard', { body });
    await handleAi(ctx);
    assert.equal(
      ctx.res.statusCode,
      400,
      `${JSON.stringify(body)} must be refused`,
    );
  }
});

test('GET /ai/wizard answers 405 with the allowed methods', async () => {
  await installDb();
  const ctx = makeCtx('GET', '/api/v1/ai/wizard');
  await handleAi(ctx);
  assert.equal(ctx.res.statusCode, 405);
  assert.equal(ctx.res.headers.Allow ?? ctx.res.headers.allow, 'POST');
});

// ---------------------------------------------------------------------------
// POST /api/v1/ai/append-slides — the gate ladder
// ---------------------------------------------------------------------------

test('POST /ai/append-slides without the ai permission is refused with 403', async () => {
  await installDb();
  const ctx = makeCtx('POST', '/api/v1/ai/append-slides', {
    body: { raw: 'More slides' },
    permissions: ['read', 'write', 'export'],
  });
  await handleAi(ctx);
  assert.equal(ctx.res.statusCode, 403);
});

test('POST /ai/append-slides answers 429 when the daily AI budget is spent', async () => {
  await installDb({ aiUsedToday: 10 });
  const ctx = makeCtx('POST', '/api/v1/ai/append-slides', {
    body: { raw: 'More slides' },
  });
  await handleAi(ctx);
  assert.equal(ctx.res.statusCode, 429);
});

test('POST /ai/append-slides without raw content answers 400', async () => {
  await installDb();
  for (const body of [
    null,
    {},
    { raw: '' },
    { raw: '   ' },
    { raw: 42 },
    { raw: {} },
    { raw: [] },
  ]) {
    const ctx = makeCtx('POST', '/api/v1/ai/append-slides', { body });
    await handleAi(ctx);
    assert.equal(
      ctx.res.statusCode,
      400,
      `${JSON.stringify(body)} must be refused`,
    );
  }
});

// ---------------------------------------------------------------------------
// A failing model — one renderer (B619)
// ---------------------------------------------------------------------------

/**
 * Point the `openai-compat` vendor at a local endpoint that refuses every
 * call with a 500 whose body must never reach the API caller.
 * @param {import('node:test').TestContext} t
 */
async function failingModel(t) {
  const server = http.createServer((req, res) => {
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end('{"error":"upstream secret detail"}');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const saved = {
    endpoint: process.env.OPENAI_COMPAT_ENDPOINT,
    model: process.env.OPENAI_COMPAT_MODEL,
  };
  process.env.OPENAI_COMPAT_ENDPOINT = `http://127.0.0.1:${server.address().port}/v1`;
  process.env.OPENAI_COMPAT_MODEL = 'test-model';
  t.after(() => {
    server.close();
    for (const [key, value] of [
      ['OPENAI_COMPAT_ENDPOINT', saved.endpoint],
      ['OPENAI_COMPAT_MODEL', saved.model],
    ]) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}

for (const pathname of ['/api/v1/ai/wizard', '/api/v1/ai/append-slides']) {
  test(`POST ${pathname}: a 502 from the model keeps its sentence, with rate-limit headers`, async (t) => {
    await installDb();
    await failingModel(t);
    const ctx = makeCtx('POST', pathname, {
      body: { raw: 'A deck about tests', vendor: 'openai-compat' },
    });
    assert.equal(await checkRequestRateLimit(ctx), true);
    assert.equal(await handleAi(ctx), true);

    assert.equal(ctx.res.statusCode, 502);
    // The `LlmError` sentence, not the wrapper's "Internal server error".
    assert.deepEqual(ctx.res.body, {
      error: 'bad_gateway',
      message: 'openai-compat request failed (500)',
    });
    assert.ok(
      !JSON.stringify(ctx.res.body).includes('upstream secret detail'),
      "the provider's body stays in the log",
    );
    assert.ok(
      ctx.res.headers['X-RateLimit-Limit'],
      'an error answer carries the rate-limit headers like any v1 answer',
    );
  });
}

// ---------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------

test('a pathname outside the AI surface is not handled', async () => {
  await installDb();
  const ctx = makeCtx('GET', '/api/v1/presentations');
  assert.equal(await handleAi(ctx), false);
  assert.equal(ctx.res.statusCode, null, 'no response was written');
});

for (const pathname of ['/api/v1/ai/wizard', '/api/v1/ai/append-slides']) {
  test(`POST ${pathname}: model output without images keeps them empty`, async (t) => {
    await installDb();
    const savedFetch = globalThis.fetch;
    const savedModel = process.env.OPENAI_COMPAT_MODEL;
    const savedEndpoint = process.env.OPENAI_COMPAT_ENDPOINT;
    process.env.OPENAI_COMPAT_ENDPOINT = 'http://model.test/v1';
    process.env.OPENAI_COMPAT_MODEL = 'test-model';
    let modelCalls = 0;
    globalThis.fetch = async () => {
      modelCalls += 1;
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  title: 'Images',
                  // The outline reads `intent`/`roughContent`, phase 2 and
                  // append read `type`/`content`: one answer for every call.
                  slides: [
                    {
                      intent: 'content',
                      roughContent: 'A full-bleed photo',
                      type: 'image-slide',
                      content: { image: '' },
                    },
                    {
                      intent: 'content',
                      roughContent: 'A photo beside a sentence',
                      type: 'image-text-slide',
                      content: {},
                    },
                  ],
                }),
              },
            },
          ],
        }),
        { headers: { 'content-type': 'application/json' } },
      );
    };
    t.after(() => {
      globalThis.fetch = savedFetch;
      if (savedEndpoint === undefined)
        delete process.env.OPENAI_COMPAT_ENDPOINT;
      else process.env.OPENAI_COMPAT_ENDPOINT = savedEndpoint;
      if (savedModel === undefined) delete process.env.OPENAI_COMPAT_MODEL;
      else process.env.OPENAI_COMPAT_MODEL = savedModel;
    });
    const ctx = makeCtx('POST', pathname, {
      body: {
        raw: 'Images',
        vendor: 'openai-compat',
        settings: { stepParagraphs: true },
      },
    });
    await handleAi(ctx);
    assert.equal(
      ctx.res.statusCode,
      pathname.endsWith('wizard') ? 201 : 200,
      JSON.stringify(ctx.res.body),
    );
    if (pathname.endsWith('wizard')) {
      const { getPresentation } =
        await import('../server/storage/presentations/index.js');
      const pres = await getPresentation(
        ctx.storageScope,
        ctx.res.body.presentation.id,
      );
      assert.equal(
        pres.settings.stepParagraphs,
        true,
        'v1 keeps the settings extracted by the shared validator',
      );
      // The one generation pipeline, not a one-shot (B759): outline, revise
      // and refine are each a call of their own.
      assert.ok(modelCalls >= 3, `model calls: ${modelCalls}`);
      // The pipeline opens with its own title slide; the content
      // slides after it are the model's.
      const [titleSlide, ...contentSlides] = pres.slides;
      assert.equal(titleSlide.type, 'title-slide');
      assert.equal(contentSlides.length, 2);
      // A picture the model left empty stays empty: no stock photo (B590).
      for (const slide of contentSlides) assert.equal(slide.content.image, '');
    } else {
      for (const slide of ctx.res.body.slides)
        assert.equal(slide.content.image, '');
    }
  });
}

test('POST /ai/wizard: a client that hangs up mid-generation aborts the model call and gets no presentation', async (t) => {
  const db = await installDb();
  const savedFetch = globalThis.fetch;
  const savedModel = process.env.OPENAI_COMPAT_MODEL;
  const savedEndpoint = process.env.OPENAI_COMPAT_ENDPOINT;
  process.env.OPENAI_COMPAT_ENDPOINT = 'http://model.test/v1';
  process.env.OPENAI_COMPAT_MODEL = 'test-model';
  // A model call still in flight while the client leaves: it rejects on abort.
  let providerSignal = null;
  globalThis.fetch = (_url, opts = {}) => {
    providerSignal = opts.signal;
    return new Promise((_resolve, reject) => {
      opts.signal?.addEventListener('abort', () =>
        reject(opts.signal.reason ?? new Error('aborted')),
      );
    });
  };
  t.after(() => {
    globalThis.fetch = savedFetch;
    if (savedEndpoint === undefined) delete process.env.OPENAI_COMPAT_ENDPOINT;
    else process.env.OPENAI_COMPAT_ENDPOINT = savedEndpoint;
    if (savedModel === undefined) delete process.env.OPENAI_COMPAT_MODEL;
    else process.env.OPENAI_COMPAT_MODEL = savedModel;
  });
  const ctx = makeCtx('POST', '/api/v1/ai/wizard', {
    body: { raw: 'A talk about tide pools.', vendor: 'openai-compat' },
  });
  // The response double learns to emit `close`, the way a dropped socket ends.
  const closeListeners = [];
  ctx.res.writableFinished = false;
  ctx.res.on = (event, fn) => {
    if (event === 'close') closeListeners.push(fn);
  };
  const done = handleAi(ctx);
  const deadline = Date.now() + 10_000;
  while (!providerSignal) {
    if (Date.now() > deadline)
      throw new Error('the route never called the model');
    await new Promise((r) => setTimeout(r, 10));
  }
  for (const fn of closeListeners) fn();
  assert.equal(await done, true);

  assert.equal(
    providerSignal.aborted,
    true,
    'the model call outlived the client',
  );
  assert.equal(
    (db.__tables.presentations || []).length,
    0,
    'a presentation was written for a client that had already left',
  );
  assert.equal(ctx.res.statusCode, null, 'a cancel was answered as an error');
});
