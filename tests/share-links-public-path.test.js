/**
 * The anonymous public share-link path (test-coverage gap map, PR 1).
 *
 * `server/routes/api/share-links/public.js` is the only part of the share-link
 * feature that runs with no session at all: five endpoints mounted before the
 * authentication branch in `server/routes/api/index.js`, reachable by anyone
 * holding a token. It had no tests. This file pins what that surface hands out
 * and — more to the point — what it refuses.
 *
 * The rule the whole surface rests on is that **the token is the
 * authorization**: nothing here takes a presentation id, so the only deck an
 * anonymous caller can name is the one their token was minted for. The
 * negative half of this file is that rule stated as assertions — a spent,
 * expired or revoked token buys nothing, a wrong password buys nothing (and
 * costs the link nothing), a guest session minted for one link does not
 * authenticate against another, and a deck with no live link is unreachable by
 * any request this module answers.
 *
 * These are route-level tests in the house shape (see
 * `tests/authz-organization-scope.test.js`): the exported handler is called
 * directly with a req/res double over `tests/helpers/fake-db.js`. No HTTP
 * server, no browser — the suite has no e2e harness and this item does not
 * introduce one.
 *
 * No production code changes came with the first version of this file. One
 * test-double gap did have to close: `.set((eb) => …)`, which is how the use
 * counter is incremented, used to compile to an empty SET clause in the double,
 * so "the link is spent now" would have passed without the counter ever moving.
 *
 * Since then `verify` also hands over the deck. That is the same rule again,
 * not an exception to it: the viewer's old `/api/presentations/:id` fetch was
 * id-addressed and behind the login gate, so it answered 401 to the anonymous
 * audience the link exists for. The deck rides on the one call that proves the
 * link — which is also the only place the password is checked — and the tests
 * below pin both halves: the payload is an allowlist, and a refused password
 * still names no deck.
 *
 * Run with: node --test tests/share-links-public-path.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { brandSeedRow } from './helpers/theme-seed.js';

process.env.DEFAULT_ORGANIZATION_ID ||= '00000000-0000-0000-0000-0000000000aa';
// The guest-verification mail is fire-and-forget; without a key the Brevo
// client answers `{ ok: false }` before it reaches the network.
delete process.env.BREVO_API_KEY;
// An empty allow-list lets `buildRequestUrl()` accept the test's Host header,
// which the guest redirect and the verification URL both need.
delete process.env.ALLOWED_HOSTS;
delete process.env.TRUST_PROXY;
delete process.env.SECURE_COOKIES;

const ORG = process.env.DEFAULT_ORGANIZATION_ID;

const { createFakeDb, touchedTables } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
// Teardown uninstalls the double rather than calling `closeStorage`: it is not
// a real Kysely handle, so closing it would call a `destroy()` it does not have.
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { hashPassword } = await import('../server/utils/password-hash.js');
const { resetRateLimitBuckets } = await import('../server/utils/rate-limit.js');
const { handleSharePublic } =
  await import('../server/routes/api/share-links/index.js');

const HOST = 'decks.example.test';
const PASSWORD = 'correct horse battery';

/** The decks. `deck-private` is never shared; nothing here may reach it. */
const DECKS = ['deck-shared', 'deck-other', 'deck-private'];

let passwordHash;
let brandSeed;
/** @type {ReturnType<typeof createFakeDb>} */
let db;

test.before(async () => {
  brandSeed = await brandSeedRow();
  passwordHash = await hashPassword(PASSWORD);
  __setTestDb(
    createFakeDb({
      organizations: [{ id: ORG, name: 'Default', slug: 'default' }],
      themes: [brandSeed],
    }),
  );
  await initializeStorage();
});

test.after(() => {
  __setTestDb(null);
});

// ---------------------------------------------------------------------------
// Seeding
// ---------------------------------------------------------------------------

/**
 * A stored deck, in the shape the presentations adapter reads.
 * @param {string} id - Deck id, doubling as its title.
 * @returns {Object}
 */
function deckRow(id) {
  return {
    id,
    organization_id: ORG,
    title: `Title of ${id}`,
    owner_email: 'author@example.com',
    created_by: 'author@example.com',
    updated_by: 'author@example.com',
    visibility: 'private',
    theme: 'default',
    lang: 'nl',
    revision: 1,
    is_view_only: false,
    slides: [
      { id: 's1', type: 'content-slide', content: { title: 'Secret' } },
      {
        id: 's-hidden',
        type: 'content-slide',
        content: { title: 'Not for viewers' },
        visibility: { hideFromViewers: true },
      },
    ],
    i18n: null,
    settings: {},
    created_at: '2026-02-01T00:00:00.000Z',
    modified_at: '2026-02-01T00:00:00.000Z',
    trashed_at: null,
  };
}

/**
 * A share link row, with the column defaults the migrations give it.
 * @param {Object} overrides - Row fields that matter to the test at hand.
 * @returns {Object}
 */
function linkRow(overrides) {
  return {
    organization_id: ORG,
    presentation_id: 'deck-shared',
    label: null,
    permission: 'view',
    password_hash: null,
    expires_at: null,
    max_uses: null,
    use_count: 0,
    created_by: 'author@example.com',
    created_at: '2026-02-01T00:00:00.000Z',
    last_used_at: null,
    revoked_at: null,
    revoked_by: null,
    revocation_message: null,
    registration_mode: 'invite_only',
    ...overrides,
  };
}

const HOUR = 60 * 60 * 1000;
const past = () => new Date(Date.now() - HOUR).toISOString();

/**
 * Reinstall a freshly seeded double. Every test starts from this, so a use
 * counter one test spends is full again in the next.
 * @returns {ReturnType<typeof createFakeDb>}
 */
function seed() {
  // The verify throttle keys an in-memory token bucket per IP; every test
  // drives the same client IP, so clear the buckets or one test's guesses
  // would spill into the next.
  resetRateLimitBuckets();
  db = createFakeDb({
    organizations: [{ id: ORG, name: 'Default', slug: 'default' }],
    themes: [brandSeed],
    presentations: DECKS.map(deckRow),
    presentation_share_links: [
      linkRow({ id: 'link-view', token: 'tok-view', label: 'For the client' }),
      linkRow({
        id: 'link-password',
        token: 'tok-password',
        password_hash: passwordHash,
      }),
      linkRow({ id: 'link-limited', token: 'tok-limited', max_uses: 2 }),
      linkRow({ id: 'link-expired', token: 'tok-expired', expires_at: past() }),
      linkRow({
        id: 'link-revoked',
        token: 'tok-revoked',
        revoked_at: past(),
        revoked_by: 'author@example.com',
        revocation_message: 'This deck moved.',
      }),
      linkRow({
        id: 'link-open',
        token: 'tok-open',
        permission: 'comment',
        registration_mode: 'open',
      }),
      linkRow({
        id: 'link-invite',
        token: 'tok-invite',
        permission: 'comment',
      }),
      linkRow({
        id: 'link-other',
        token: 'tok-other',
        presentation_id: 'deck-other',
      }),
      linkRow({
        id: 'link-password-comment',
        token: 'tok-password-comment',
        permission: 'comment',
        registration_mode: 'open',
        password_hash: passwordHash,
      }),
      linkRow({
        id: 'link-password-revoked',
        token: 'tok-password-revoked',
        password_hash: passwordHash,
        revoked_at: past(),
        revoked_by: 'author@example.com',
        revocation_message: 'This deck moved.',
      }),
    ],
    share_link_guests: [],
  });
  __setTestDb(db);
  return db;
}

// ---------------------------------------------------------------------------
// Driving the handler
// ---------------------------------------------------------------------------

/**
 * Call the public share-link handler the way `routes/api/index.js` does.
 *
 * @param {string} method - HTTP method.
 * @param {string} path - Request path.
 * @param {Object} [options]
 * @param {Object|string} [options.body] - Request body; a string is sent verbatim.
 * @param {string} [options.cookie] - Cookie header.
 * @param {Function} [options.handler] - The entry point; the anonymous share
 *   routes unless a test needs the whole router.
 * @returns {Promise<{handled: boolean, status: number|null, headers: Object|null,
 *   body: Object|null, raw: string|null}>}
 */
async function call(
  method,
  path,
  { body, cookie, handler = handleSharePublic } = {},
) {
  const payload =
    body === undefined
      ? ''
      : typeof body === 'string'
        ? body
        : JSON.stringify(body);
  const req = {
    method,
    headers: {
      host: HOST,
      'user-agent': 'test-agent/1.0',
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    socket: { remoteAddress: '203.0.113.9' },
    async *[Symbol.asyncIterator]() {
      if (payload) yield Buffer.from(payload, 'utf8');
    },
  };

  const res = {
    status: null,
    headers: null,
    chunks: [],
    setHeader() {},
    writeHead(status, headers) {
      this.status = status;
      this.headers = headers || null;
      return this;
    },
    end(chunk) {
      if (chunk) this.chunks.push(chunk);
    },
  };

  const handled = await handler({
    repoRoot: process.cwd(),
    req,
    res,
    url: new URL(`http://${HOST}${path}`),
  });

  const raw = res.chunks.length ? res.chunks.join('') : null;
  let parsed;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = null;
  }
  return {
    handled,
    status: res.status,
    headers: res.headers,
    body: parsed,
    raw,
  };
}

/** The stored share-link row behind a token. */
const link = (token) =>
  db.__tables.presentation_share_links.find((r) => r.token === token);
/** The single stored guest row, once a request has minted one. */
const guests = () => db.__tables.share_link_guests;
/**
 * Every table a request wrote to (insert, update, delete), in order. A verify
 * may move the link's use counter and nothing else: there is no per-visit
 * access log beside it any more (B784).
 */
const writtenTables = () =>
  ['insert', 'update', 'delete'].flatMap((op) => touchedTables(db, op));

/**
 * The grant `verify` hands a viewer who opened the link (with the password,
 * for a link that has one): what `guest/request` and `render-slide` ask for.
 * @param {string} token
 * @returns {Promise<string>}
 */
async function grantFor(token) {
  const res = await call('POST', `/api/share/${token}/verify`, {
    body: { password: PASSWORD },
  });
  assert.equal(res.status, 200, `${token} verifies`);
  return res.body.grant;
}

/** Walk a guest all the way to a live session, through the real endpoints. */
async function guestSession(
  token,
  { email = 'guest@example.com', name = 'Gwen' } = {},
) {
  const requested = await call('POST', `/api/share/${token}/guest/request`, {
    body: { email, name, grant: await grantFor(token) },
  });
  assert.equal(requested.status, 200, 'guest verification was requested');
  const verificationToken = guests().find(
    (g) => g.email === email,
  ).verification_token;
  const verified = await call(
    'GET',
    `/api/share/${token}/guest/verify/${verificationToken}`,
  );
  assert.equal(
    verified.status,
    302,
    'the verification link redirects back to the deck',
  );
  return {
    sessionToken: guests().find((g) => g.email === email).session_token,
    verified,
  };
}

// ---------------------------------------------------------------------------
// GET /api/share/:token — what a valid token buys, and nothing else
// ---------------------------------------------------------------------------

test('a live token yields the shared deck and the link settings, nothing more', async () => {
  seed();
  const res = await call('GET', '/api/share/tok-view');

  assert.equal(res.handled, true);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {
    presentationId: 'deck-shared',
    permission: 'view',
    requiresPassword: false,
    label: 'For the client',
  });
});

test('the validation response carries no deck content and no link secrets', async () => {
  seed();
  const res = await call('GET', '/api/share/tok-password');

  assert.equal(
    res.body.requiresPassword,
    true,
    'the client is told a password is needed',
  );
  assert.deepEqual(
    Object.keys(res.body).sort(),
    ['label', 'permission', 'presentationId', 'requiresPassword'],
    'the anonymous caller learns the deck id and the terms of the link, no more',
  );
  // Stated as a property of the wire bytes too: the deck's title, its owner and
  // the password hash are all in reach of this handler, and none may leave it.
  assert.doesNotMatch(res.raw, /Title of|author@example\.com|Secret|scrypt|\$/);
});

test('each token names its own deck; there is no crosstalk', async () => {
  seed();
  const shared = await call('GET', '/api/share/tok-view');
  const other = await call('GET', '/api/share/tok-other');

  assert.equal(shared.body.presentationId, 'deck-shared');
  assert.equal(other.body.presentationId, 'deck-other');
});

test('a deck id is not a token, so an unshared deck stays unreachable', async () => {
  seed();
  for (const deckId of DECKS) {
    const res = await call('GET', `/api/share/${deckId}`);
    assert.equal(
      res.status,
      404,
      `${deckId} is not addressable as a share token`,
    );
    assert.equal(res.body.error, 'not_found');
  }
});

test('an unknown token is a bare 404 that describes nothing', async () => {
  seed();
  const res = await call('GET', '/api/share/tok-does-not-exist');

  assert.equal(res.status, 404);
  assert.deepEqual(res.body, { ok: false, error: 'not_found' });
});

test('an expired token is gone, and says only that', async () => {
  seed();
  const res = await call('GET', '/api/share/tok-expired');

  assert.equal(res.status, 410);
  assert.deepEqual(res.body, { ok: false, error: 'expired' });
});

test('a revoked token returns the revocation notice for its own deck only', async () => {
  seed();
  const res = await call('GET', '/api/share/tok-revoked');

  assert.equal(res.status, 410);
  assert.equal(res.body.error, 'revoked');
  assert.equal(res.body.message, 'This deck moved.');
  // The holder of a revoked link is told which deck it was, which is the
  // deliberate design — they had the token. It is still only *that* deck.
  assert.equal(res.body.presentationTitle, 'Title of deck-shared');
  assert.equal(
    res.body.presentationId,
    undefined,
    'the deck id is not handed back',
  );
});

test('a revoked link with a password does not name its deck (B761)', async () => {
  seed();
  const res = await call('GET', '/api/share/tok-password-revoked');

  assert.equal(res.status, 410);
  assert.equal(res.body.error, 'revoked');
  // The author's own message still reaches the holder; the title is what the
  // password guarded, and revoking the link does not hand it over.
  assert.equal(res.body.message, 'This deck moved.');
  assert.equal(res.body.presentationTitle, null);
});

// ---------------------------------------------------------------------------
// POST /api/share/:token/verify — the password gate and the use counter
// ---------------------------------------------------------------------------

test('a link without a password verifies and is counted, and nothing else is written', async () => {
  seed();
  db.__queryLog.length = 0;
  const res = await call('POST', '/api/share/tok-view/verify', { body: {} });

  assert.equal(res.status, 200);
  assert.deepEqual(
    { ...res.body, presentation: undefined, grant: undefined },
    {
      presentationId: 'deck-shared',
      permission: 'view',
      token: 'tok-view',
      // The installation's analytics cluster, for an audience without a
      // feature snapshot (D260); on by default.
      tracking: true,
      presentation: undefined,
      grant: undefined,
    },
  );
  // The proof a server render asks for (B287); its gate is pinned in
  // tests/anon-follow-and-share-surfaces.test.js.
  assert.equal(typeof res.body.grant, 'string');
  assert.equal(link('tok-view').use_count, 1, 'the access is counted');
  assert.equal(link('tok-view').last_used_at != null, true);
  assert.deepEqual(
    writtenTables(),
    ['presentation_share_links'],
    'the link update is the only write: no IP or user-agent is kept per visit',
  );
});

test('the right password opens the link; the response carries no hash', async () => {
  seed();
  const res = await call('POST', '/api/share/tok-password/verify', {
    body: { password: PASSWORD },
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.presentationId, 'deck-shared');
  assert.deepEqual(Object.keys(res.body).sort(), [
    'grant',
    'permission',
    'presentation',
    'presentationId',
    'token',
    'tracking',
  ]);
  assert.equal(link('tok-password').use_count, 1);
});

test('a missing or wrong password buys nothing and costs the link nothing', async () => {
  seed();
  db.__queryLog.length = 0;

  const missing = await call('POST', '/api/share/tok-password/verify', {
    body: {},
  });
  assert.equal(missing.status, 401);
  assert.equal(missing.body.error, 'password_required');

  const wrong = await call('POST', '/api/share/tok-password/verify', {
    body: { password: 'not it' },
  });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.body.error, 'invalid_password');
  assert.equal(
    wrong.body.presentationId,
    undefined,
    'a failed attempt names no deck',
  );

  assert.equal(
    link('tok-password').use_count,
    0,
    'a refused attempt is not a use',
  );
  assert.deepEqual(writtenTables(), [], 'and it writes nothing');
});

test('verify hands over the deck itself — the anonymous viewer has no other way to it', async () => {
  // `/api/presentations/:id` is id-addressed and sits behind the login gate,
  // so the share viewer's old deck fetch answered 401 to exactly the audience
  // a share link exists for. The deck rides on `verify` instead: the one call
  // that proves the link, and the only place a password can be checked.
  seed();
  const res = await call('POST', '/api/share/tok-view/verify', { body: {} });

  assert.equal(res.status, 200);
  const deck = res.body.presentation;
  assert.equal(deck.id, 'deck-shared');
  assert.equal(deck.title, 'Title of deck-shared');
  assert.equal(deck.theme, 'default');
  // `default` needs its resolved config because the anonymous viewer cannot
  // read the workspace setting (tests/anon-custom-theme-payload.test.js).
  assert.ok(deck.themeConfig?.id);
  assert.equal(deck.lang, 'nl');
  assert.equal(deck.revision, 1);
  assert.deepEqual(
    deck.slides.map((s) => s.id),
    ['s1'],
    'a slide marked hideFromViewers never leaves the server',
  );
  // The owner's analytics opt-out stays home: the tracking route enforces
  // it (tests/analytics-track-owner-opt-out.test.js), the viewer never reads it.
  assert.deepEqual(Object.keys(deck.settings).sort(), [
    'autoAdvance',
    'liveVideo',
  ]);
});

test('the deck payload is an allowlist, not the stored row', async () => {
  // The viewer needs a deck, not the deck's private life. Ownership stamps,
  // organization and visibility are what an id-addressed authenticated fetch
  // would carry and what this surface must not.
  seed();
  const res = await call('POST', '/api/share/tok-view/verify', { body: {} });

  assert.deepEqual(Object.keys(res.body.presentation).sort(), [
    'id',
    'lang',
    'revision',
    'settings',
    'slides',
    'theme',
    'themeConfig',
    'title',
  ]);
});

test('a password-protected deck stays behind its password', async () => {
  // The gate has to hold on the call that now carries the payload: a refused
  // attempt must name no deck and hand over no slides.
  seed();

  const missing = await call('POST', '/api/share/tok-password/verify', {
    body: {},
  });
  assert.equal(missing.status, 401);
  assert.equal(missing.body.presentation, undefined);

  const wrong = await call('POST', '/api/share/tok-password/verify', {
    body: { password: 'not it' },
  });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.body.presentation, undefined);

  const right = await call('POST', '/api/share/tok-password/verify', {
    body: { password: PASSWORD },
  });
  assert.equal(right.status, 200);
  assert.equal(right.body.presentation.id, 'deck-shared');
});

test('each token still hands over only its own deck', async () => {
  seed();
  const res = await call('POST', '/api/share/tok-other/verify', { body: {} });
  assert.equal(res.body.presentation.id, 'deck-other');
  assert.equal(res.body.presentation.title, 'Title of deck-other');
});

test('an unparseable body is a bad request, not a password attempt', async () => {
  seed();
  const res = await call('POST', '/api/share/tok-password/verify', {
    body: '{nope',
  });

  // Since A7.19 C6 a broken body is answered as such rather than silently read
  // as `{}`. An *absent* body still means "no password given" (the test above)
  // — absent and malformed are different requests.
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'bad_request');
  assert.equal(
    link('tok-password').use_count,
    0,
    'a refused attempt is not a use',
  );
});

test('a use-limited link stops working once it is spent', async () => {
  seed();

  for (const use of [1, 2]) {
    const res = await call('POST', '/api/share/tok-limited/verify', {
      body: {},
    });
    assert.equal(res.status, 200, `use ${use} of 2 is allowed`);
    assert.equal(link('tok-limited').use_count, use);
  }

  const spent = await call('POST', '/api/share/tok-limited/verify', {
    body: {},
  });
  assert.equal(spent.status, 410);
  assert.equal(spent.body.error, 'max_uses_exceeded');
  assert.equal(
    link('tok-limited').use_count,
    2,
    'a refused use is not counted either',
  );

  const validated = await call('GET', '/api/share/tok-limited');
  assert.equal(validated.status, 410, 'the link is gone for validation too');
});

test('a revoked or expired token cannot be verified into access', async () => {
  seed();
  db.__queryLog.length = 0;

  for (const token of ['tok-revoked', 'tok-expired']) {
    const res = await call('POST', `/api/share/${token}/verify`, { body: {} });
    assert.equal(res.status, 410, `${token} is refused`);
    assert.equal(res.body.presentationId, undefined);
  }
  assert.equal(
    writtenTables().includes('presentation_share_links'),
    false,
    'a dead link is never counted as a use',
  );
});

// ---------------------------------------------------------------------------
// The password gate is rate-limited (B42(b)): an anonymous endpoint that
// checks a secret is a guessing port, so guesses are capped per IP — the same
// 3/hour and `rate_limited`/429 the guest-verification path uses next door.
// ---------------------------------------------------------------------------

test('password guessing is throttled to three tries per IP, then 429', async () => {
  seed();

  // Three wrong guesses are each answered on their own merits...
  for (const attempt of [1, 2, 3]) {
    const res = await call('POST', '/api/share/tok-password/verify', {
      body: { password: 'not it' },
    });
    assert.equal(res.status, 401, `guess ${attempt} is judged, not throttled`);
    assert.equal(res.body.error, 'invalid_password');
  }

  // ...the fourth is refused before the password is ever checked.
  const blocked = await call('POST', '/api/share/tok-password/verify', {
    body: { password: 'not it' },
  });
  assert.equal(blocked.status, 429);
  assert.equal(
    blocked.body.error,
    'rate_limited',
    'the same code the guest path returns',
  );
  assert.equal(blocked.headers['Retry-After'], '3600');

  // Even the *right* password is refused while the bucket is empty: the gate
  // is shut, not the password wrong.
  const correctButBlocked = await call(
    'POST',
    '/api/share/tok-password/verify',
    {
      body: { password: PASSWORD },
    },
  );
  assert.equal(correctButBlocked.status, 429);
  assert.equal(
    link('tok-password').use_count,
    0,
    'a throttled attempt is never a use',
  );
});

test('the throttle is scoped to the guessing surface: a no-password link is not capped', async () => {
  seed();

  // Far more than three opens of a link that guards nothing — all allowed,
  // because there is no secret to guess and the anonymous happy path must
  // stay open.
  for (const open of [1, 2, 3, 4, 5]) {
    const res = await call('POST', '/api/share/tok-view/verify', { body: {} });
    assert.equal(res.status, 200, `open ${open} is not throttled`);
    assert.equal(
      link('tok-view').use_count,
      open,
      'each open is a real, counted use',
    );
  }
});

// ---------------------------------------------------------------------------
// The guest chain: request → verify → session
// ---------------------------------------------------------------------------

test('a guest on an open comment link verifies into a session', async () => {
  seed();
  const { sessionToken, verified } = await guestSession('tok-open');

  assert.equal(
    verified.headers.Location,
    `http://${HOST}/s/tok-open?guest_verified=true`,
    'the guest lands back on the deck they were invited to',
  );
  const cookie = verified.headers['Set-Cookie'];
  assert.match(cookie, /^share_guest_session=/);
  assert.match(cookie, /HttpOnly/, 'the session is not readable from script');
  assert.match(cookie, /SameSite=Strict/);
  assert.doesNotMatch(
    cookie,
    /Secure/,
    'plain HTTP in the test, so no Secure flag',
  );

  const me = await call('GET', '/api/share/tok-open/guest/me', {
    cookie: `share_guest_session=${sessionToken}`,
  });
  assert.equal(me.status, 200);
  // The guest's own identity: the id a comment they write is keyed on
  // (migration 079), which the share viewer compares to decide whether the
  // edit/delete affordance shows.
  assert.match(
    me.body.id,
    /^[0-9a-f-]{36}$/,
    'the session names the guest row it belongs to',
  );
  assert.deepEqual(
    { ...me.body, id: undefined },
    {
      id: undefined,
      authenticated: true,
      email: 'guest@example.com',
      name: 'Gwen',
      permission: 'comment',
      canComment: true,
    },
  );
});

test('a view-only link admits no guests at all', async () => {
  seed();
  const res = await call('POST', '/api/share/tok-view/guest/request', {
    body: { email: 'guest@example.com' },
  });

  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'forbidden');
  assert.deepEqual(guests(), [], 'nothing is recorded for a refused request');
});

test('an invite-only link refuses someone who was never invited', async () => {
  seed();
  const res = await call('POST', '/api/share/tok-invite/guest/request', {
    body: {
      email: 'stranger@example.com',
      grant: await grantFor('tok-invite'),
    },
  });

  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'not_invited');
  assert.deepEqual(
    guests(),
    [],
    'no verification token is minted for a stranger',
  );
});

test('an invited guest passes the same invite-only link', async () => {
  seed();
  db.__tables.share_link_guests.push({
    id: 'guest-invited',
    organization_id: ORG,
    share_link_id: 'link-invite',
    email: 'invited@example.com',
    name: 'Ivy',
    invited_at: '2026-02-01T00:00:00.000Z',
    invited_by: 'author@example.com',
    created_at: '2026-02-01T00:00:00.000Z',
  });

  const res = await call('POST', '/api/share/tok-invite/guest/request', {
    body: { email: 'invited@example.com', grant: await grantFor('tok-invite') },
  });
  assert.equal(res.status, 200);
  assert.equal(
    typeof guests().find((g) => g.email === 'invited@example.com')
      .verification_token,
    'string',
  );
});

test('a password link admits a guest only with the grant verify hands out (B761)', async () => {
  seed();
  const request = (body) =>
    call('POST', '/api/share/tok-password-comment/guest/request', { body });

  // The token alone, or a grant minted for another link, buys no session:
  // the password is the boundary for the discussion as it is for the slides.
  for (const grant of [undefined, 'forged.grant', await grantFor('tok-open')]) {
    const refused = await request({ email: 'guest@example.com', grant });
    assert.equal(refused.status, 403, `grant ${grant} is refused`);
    assert.equal(refused.body.error, 'forbidden');
  }
  assert.deepEqual(guests(), [], 'no verification token is minted');

  // Without a session, the comment routes refuse the token holder too.
  const list = await call('GET', '/api/share/tok-password-comment/comments');
  assert.equal(list.status, 401);
  const post = await call('POST', '/api/share/tok-password-comment/comments', {
    body: { body: 'Hello' },
  });
  assert.equal(post.status, 401);

  // With the password given, the whole way through to a comment.
  const { sessionToken } = await guestSession('tok-password-comment');
  const cookie = `share_guest_session=${sessionToken}`;
  const created = await call(
    'POST',
    '/api/share/tok-password-comment/comments',
    { body: { body: 'Hello', slideId: 's1' }, cookie },
  );
  assert.equal(created.status, 201);
  const listed = await call('GET', '/api/share/tok-password-comment/comments', {
    cookie,
  });
  assert.equal(listed.status, 200);
  assert.equal(listed.body.comments.length, 1);
});

test('a guest request against a dead link is refused before any mail', async () => {
  seed();
  for (const [token, status] of [
    ['tok-revoked', 410],
    ['tok-expired', 410],
    ['tok-nonexistent', 404],
  ]) {
    const res = await call('POST', `/api/share/${token}/guest/request`, {
      body: { email: 'guest@example.com' },
    });
    assert.equal(res.status, status, `${token} is refused`);
  }
  assert.deepEqual(guests(), []);
});

test('a guest request without a usable email is a 400 that names the field', async () => {
  seed();
  // The canonical shape (D52/D48): one `invalid` plus `details.field`, from
  // the storage guard. The route used to pre-check the address itself and
  // answer `bad_request`, which shadowed this and left the client's email
  // copy unreachable — see tests/share-guest-join-error-copy.test.js.
  const grant = await grantFor('tok-open');
  for (const body of [{}, { email: 'not-an-email' }, { email: '   ' }]) {
    const res = await call('POST', '/api/share/tok-open/guest/request', {
      body: { ...body, grant },
    });
    assert.equal(res.status, 400, `${JSON.stringify(body)} is refused`);
    assert.equal(res.body.error, 'invalid', `${JSON.stringify(body)} code`);
    assert.deepEqual(res.body.details, { field: 'email' });
  }
  assert.deepEqual(guests(), []);
});

test('an unknown verification token redirects with an error and sets no cookie', async () => {
  seed();
  const res = await call('GET', '/api/share/tok-open/guest/verify/not-a-token');

  assert.equal(res.status, 302);
  assert.equal(
    res.headers.Location,
    `http://${HOST}/s/tok-open?guest_error=invalid_token`,
  );
  assert.equal(
    res.headers['Set-Cookie'],
    undefined,
    'no session is handed out',
  );
});

test('an expired verification token is refused the same way', async () => {
  seed();
  await call('POST', '/api/share/tok-open/guest/request', {
    body: { email: 'guest@example.com', grant: await grantFor('tok-open') },
  });
  const guest = guests()[0];
  guest.verification_token_expires_at = past();

  const res = await call(
    'GET',
    `/api/share/tok-open/guest/verify/${guest.verification_token}`,
  );
  assert.equal(res.status, 302);
  assert.match(res.headers.Location, /guest_error=token_expired$/);
  assert.equal(res.headers['Set-Cookie'], undefined);
  assert.equal(guest.session_token, undefined, 'no session token is minted');
});

// ---------------------------------------------------------------------------
// GET /api/share/:token/guest/me — a session is bound to one link
// ---------------------------------------------------------------------------

test('without a cookie the caller is anonymous but learns the link permission', async () => {
  seed();
  const res = await call('GET', '/api/share/tok-open/guest/me');

  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { authenticated: false, permission: 'comment' });
});

test('a session minted for one link does not authenticate against another', async () => {
  seed();
  const { sessionToken } = await guestSession('tok-open');

  const elsewhere = await call('GET', '/api/share/tok-other/guest/me', {
    cookie: `share_guest_session=${sessionToken}`,
  });
  assert.deepEqual(
    elsewhere.body,
    { authenticated: false, permission: 'view' },
    'the session belongs to tok-open; against tok-other it is worth nothing',
  );
});

test('an unknown session cookie is simply not authenticated', async () => {
  seed();
  const res = await call('GET', '/api/share/tok-open/guest/me', {
    cookie: 'share_guest_session=made-up',
  });

  assert.deepEqual(res.body, { authenticated: false, permission: 'comment' });
});

test('revoking the link drops the guest session that hung off it', async () => {
  seed();
  const { sessionToken } = await guestSession('tok-open');

  link('tok-open').revoked_at = past();

  const res = await call('GET', '/api/share/tok-open/guest/me', {
    cookie: `share_guest_session=${sessionToken}`,
  });
  assert.deepEqual(
    res.body,
    { authenticated: false },
    'a revoked link reports no permission at all, not even the old one',
  );
});

test('a guest session is not a session against an unknown link', async () => {
  seed();
  const { sessionToken } = await guestSession('tok-open');

  const res = await call('GET', '/api/share/tok-nonexistent/guest/me', {
    cookie: `share_guest_session=${sessionToken}`,
  });
  assert.deepEqual(res.body, { authenticated: false });
});

// ---------------------------------------------------------------------------
// What this module does not answer
// ---------------------------------------------------------------------------

test('the handler declines everything outside its five endpoints', async () => {
  seed();
  const declined = [
    ['POST', '/api/share/tok-view'],
    ['DELETE', '/api/share/tok-view'],
    ['GET', '/api/share/tok-view/verify'],
    ['POST', '/api/share/tok-view/guest/me'],
    ['GET', '/api/share/tok-view/guest/request'],
    ['GET', '/api/share/tok-view/guest/verify'],
    ['GET', '/api/share'],
    ['GET', '/api/presentations/deck-shared'],
  ];

  for (const [method, path] of declined) {
    const res = await call(method, path);
    assert.equal(res.handled, false, `${method} ${path} is not this module's`);
    assert.equal(res.status, null, 'and nothing was written to the response');
  }
});

/**
 * Call the whole `/api` router as the local user of an instance without
 * login, so what comes back is what a signed-in deck manager would get.
 * @param {string} method
 * @param {string} path
 * @param {Object} [options] - As for {@link call}.
 */
async function callApi(method, path, options) {
  const saved = {
    AUTH_ENABLED: process.env.AUTH_ENABLED,
    AUTH_DEV_BYPASS: process.env.AUTH_DEV_BYPASS,
    SANDBOX_MODE: process.env.SANDBOX_MODE,
  };
  process.env.AUTH_ENABLED = 'false';
  delete process.env.AUTH_DEV_BYPASS;
  delete process.env.SANDBOX_MODE;
  try {
    const { handleApi } = await import('../server/routes/api/index.js');
    return await call(method, path, { ...options, handler: handleApi });
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test('the share-link access log has no route any more (B784)', async () => {
  // The verification log was dropped with its only reader. Its old address
  // must not be claimed by anything: the API answers it like any unknown path.
  // That no share-links pattern matches it any more is pinned at the table in
  // tests/route-dispatch-share-links.test.js; this is the end-to-end answer.
  seed();
  const res = await callApi(
    'GET',
    '/api/presentations/11111111-1111-4111-8111-111111111111' +
      '/share-links/22222222-2222-4222-8222-222222222222/access-log',
  );
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'not_found');
});

test('an issued link cannot be changed: PATCH is refused and stores nothing', async () => {
  // Settings are checked when a link is issued. A second way in would have to
  // repeat those checks, so there is none: revoke the link and issue another.
  const deckId = '11111111-1111-4111-8111-111111111111';
  const linkId = '22222222-2222-4222-8222-222222222222';
  seed();
  db.__tables.presentations.push(deckRow(deckId));
  db.__tables.presentation_share_links.push(
    linkRow({
      id: linkId,
      token: 'tok-issued',
      presentation_id: deckId,
      label: 'As issued',
    }),
  );
  const base = `/api/presentations/${deckId}/share-links`;

  // The caller manages this deck, so the refusal below is not about rights.
  const listed = await callApi('GET', base);
  assert.equal(listed.status, 200);
  assert.deepEqual(
    listed.body.shareLinks.map((l) => l.id),
    [linkId],
  );

  const before = { ...link('tok-issued') };
  for (const body of [
    { label: 'Changed' },
    { label: 'x'.repeat(256) },
    { expiresAt: past() },
    { maxUses: -1 },
  ]) {
    const res = await callApi('PATCH', `${base}/${linkId}`, { body });
    assert.equal(res.status, 404, JSON.stringify(body).slice(0, 40));
    assert.equal(res.body.error, 'not_found');
    assert.deepEqual(link('tok-issued'), before);
  }
});
