/**
 * An API key may do what its owner may do at that moment, and no more (DY-912).
 *
 * A session is checked against its account and membership on every request; a
 * key was not, so the key of someone who had left the organization kept
 * reading, editing and listing its decks. `validateApiKey()` asks the same
 * question now, and it is the one gate both machine contracts pass on every
 * request.
 *
 * These tests enter through the real chains (`handlePublicApiV1`, and
 * `createSseHandler` → `McpServer` → tools) on the database double;
 * tests/pg/api-key-owner-boundary.pgtest.js holds the lookups against
 * PostgreSQL.
 *
 * Run with: node --test tests/api-key-owner-boundary.test.js
 */

import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';

import {
  membershipRow,
  userIdFor,
  userRow,
} from './helpers/identity-fixtures.js';
import { brandSeedRow } from './helpers/theme-seed.js';

process.env.AUTH_SECRET = ['deckyard', 'test', 'dy912']
  .join('-')
  .padEnd(40, '0');
process.env.DEFAULT_ORGANIZATION_ID = '00000000-0000-0000-0000-0000000000aa';
process.env.STORAGE_MODE = 'postgres';
process.env.REDIS_ENABLED = 'false';
delete process.env.SANDBOX_MODE;

const { createFakeDb } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { hashToken } = await import('../server/utils/secure-tokens.js');
const { McpServer } = await import('../server/mcp/protocol.js');
const { registerTools } = await import('../server/mcp/tools.js');
const { createSseHandler } = await import('../server/mcp/sse.js');
const { handlePublicApiV1 } =
  await import('../server/routes/public-api/v1/index.js');
const { createPresentation: storeDeck } =
  await import('../server/storage/presentations/index.js');
const { resetRateLimitBuckets } = await import('../server/utils/rate-limit.js');

/** The organization every key below belongs to. */
const ORG_A = '00000000-0000-0000-0000-0000000000bb';
const ORG_B = '00000000-0000-0000-0000-0000000000cc';

const MEMBER = 'member@example.com';
const COLLEAGUE = 'colleague@example.com';
/** An account whose only membership is in organization B. */
const FOREIGN = 'foreign@example.com';
/** An address no `users` row carries. */
const MISSING = 'missing@example.com';

const REFUSAL = /owner has no account here or is not a member/;
const keyFor = (email) => `dk_live_dy912-${email.split('@')[0]}-0000000000`;

let db;
let handler;
let deckId;

async function install({ multiOrg = true } = {}) {
  process.env.MULTI_ORG_ENABLED = String(multiOrg);
  const theme = await brandSeedRow();
  db = createFakeDb({
    organizations: [
      { id: ORG_A, name: 'A', slug: 'a' },
      { id: ORG_B, name: 'B', slug: 'b' },
    ],
    // Every account names A as its home organization, which is no membership.
    users: [MEMBER, COLLEAGUE, FOREIGN].map((email) =>
      userRow(email, { organization_id: ORG_A }),
    ),
    user_organizations: [
      membershipRow(MEMBER, ORG_A),
      membershipRow(COLLEAGUE, ORG_A),
      membershipRow(FOREIGN, ORG_B),
    ],
    themes: [theme],
    custom_slide_types: [],
    presentations: [],
    activity_events: [],
    api_keys: [MEMBER, FOREIGN, MISSING].map((email) => ({
      id: `key-${email}`,
      organization_id: ORG_A,
      owner_email: email,
      name: email,
      key_prefix: keyFor(email).slice(0, 12),
      key_hash: hashToken(keyFor(email)),
      tier: 'free',
      permissions: ['read', 'write'],
      revoked_at: null,
      last_used_at: null,
      created_at: '2026-08-01T00:00:00.000Z',
    })),
  });
  __setTestDb(db);
  await initializeStorage();

  const deck = await storeDeck(
    { repoRoot: null, organizationId: ORG_A },
    {
      title: 'Shared in A',
      ownerEmail: COLLEAGUE,
      theme: theme.id,
      slides: [{ type: 'title-slide', content: { title: 'One' } }],
    },
  );
  deckId = deck.id;
  deckRow().visibility = 'organization';

  const server = new McpServer();
  registerTools(server, { defaultOwnerEmail: null });
  handler = createSseHandler(server);
}

const deckRow = () => db.__tables.presentations.find((p) => p.id === deckId);

function remove(table, match) {
  const rows = db.__tables[table];
  const index = rows.findIndex(match);
  assert.notEqual(index, -1, `a ${table} row to remove`);
  return rows.splice(index, 1)[0];
}
const leaveOrganization = () =>
  remove('user_organizations', (m) => m.user_id === userIdFor(MEMBER));
const deleteAccount = () => remove('users', (u) => u.email === MEMBER);

function exchange(method, email, body, headers = {}) {
  const req = Readable.from(
    body === undefined ? [] : [Buffer.from(JSON.stringify(body))],
  );
  req.method = method;
  req.headers = { authorization: `Bearer ${keyFor(email)}`, ...headers };
  const res = {
    status: null,
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name] = value;
    },
    writeHead(status, extra) {
      this.status = status;
      Object.assign(this.headers, extra);
    },
    end(chunk) {
      if (chunk) this.body += chunk;
    },
  };
  return { req, res };
}

/** One v1 request through the real router. */
async function v1(email, method, pathname, body) {
  const { req, res } = exchange(method, email, body);
  const url = new URL(`http://localhost/api/v1${pathname}`);
  await handlePublicApiV1({ req, res, url, repoRoot: process.cwd() });
  return { status: res.status, json: JSON.parse(res.body) };
}

/** One request to `/mcp` through the real transport. */
async function mcp(email, body, sessionId, method = 'POST') {
  const { req, res } = exchange(
    method,
    email,
    body,
    sessionId ? { 'mcp-session-id': sessionId } : {},
  );
  await handler({ req, res, url: new URL('http://localhost/mcp') });
  return {
    status: res.status,
    headers: res.headers,
    json: res.body ? JSON.parse(res.body) : null,
  };
}

const rpc = (method, params = {}) => ({
  jsonrpc: '2.0',
  id: 1,
  method,
  params,
});
const tool = (name, args) => rpc('tools/call', { name, arguments: args });

/** Reading, writing and listing, as each contract spells them. */
const V1_CALLS = {
  read: (email) => v1(email, 'GET', `/presentations/${deckId}`),
  write: (email) =>
    v1(email, 'POST', `/presentations/${deckId}/slides`, {
      type: 'title-slide',
      content: { title: 'Two' },
    }),
  list: (email) => v1(email, 'GET', '/presentations'),
  'catalogue without a deck': (email) => v1(email, 'GET', '/slide-types'),
};
const MCP_CALLS = {
  initialize: () => rpc('initialize'),
  'tools/list': () => rpc('tools/list'),
  read: () => tool('get_presentation', { presentationId: deckId }),
  write: () =>
    tool('update_slide', {
      presentationId: deckId,
      slideIndex: 0,
      content: { title: 'Changed' },
    }),
  list: () => tool('list_presentations', {}),
};

const snapshot = () => JSON.stringify([deckRow(), db.__tables.activity_events]);
const lastUsed = (email) =>
  db.__tables.api_keys.find((k) => k.owner_email === email).last_used_at;

async function assertEverythingRefused(email, sessionId) {
  const before = snapshot();
  const usedBefore = lastUsed(email);
  for (const [name, call] of Object.entries(V1_CALLS)) {
    const { status, json } = await call(email);
    assert.equal(status, 401, `v1 ${name}`);
    assert.equal(json.error, 'unauthorized', `v1 ${name}`);
    assert.match(json.message, REFUSAL, `v1 ${name}`);
  }
  for (const [name, body] of Object.entries(MCP_CALLS)) {
    const { status, json } = await mcp(email, body(), sessionId);
    assert.equal(status, 401, `mcp ${name}`);
    assert.equal(json.result, undefined, `mcp ${name}`);
    assert.match(json.error.message, REFUSAL, `mcp ${name}`);
  }
  for (const method of ['GET', 'DELETE']) {
    const { status } = await mcp(email, undefined, sessionId, method);
    assert.equal(status, 401, `mcp ${method}`);
  }
  assert.equal(snapshot(), before, 'nothing was written');
  assert.equal(lastUsed(email), usedBefore, 'a refusal is not a use');
}

async function assertEverythingAllowed(email, sessionId) {
  for (const [name, call] of Object.entries(V1_CALLS)) {
    const { status, json } = await call(email);
    assert.ok(status < 300, `v1 ${name}: ${JSON.stringify(json)}`);
  }
  const listed = await V1_CALLS.list(email);
  assert.match(JSON.stringify(listed.json), new RegExp(deckId));
  for (const [name, body] of Object.entries(MCP_CALLS)) {
    const { status, json } = await mcp(email, body(), sessionId);
    assert.equal(status, 200, `mcp ${name}`);
    assert.ok(json.result, `mcp ${name}: ${JSON.stringify(json)}`);
    assert.ok(!json.result.isError, `mcp ${name}: ${JSON.stringify(json)}`);
  }
}

beforeEach(() => resetRateLimitBuckets());

afterEach(() => {
  delete process.env.MULTI_ORG_ENABLED;
  __setTestDb(null);
});

describe('an API key follows its owner', () => {
  for (const multiOrg of [true, false]) {
    const mode = multiOrg ? 'multi-organization' : 'single-organization';

    it(`${mode}: the key of a member reads, writes and lists`, async () => {
      await install({ multiOrg });
      await assertEverythingAllowed(MEMBER);
      assert.ok(lastUsed(MEMBER), 'an accepted request records the use');
    });

    it(`${mode}: the key of an address without an account does nothing`, async () => {
      await install({ multiOrg });
      await assertEverythingRefused(MISSING);
    });

    it(`${mode}: deleting the account stops the key on its next request`, async () => {
      await install({ multiOrg });
      await assertEverythingAllowed(MEMBER);
      deleteAccount();
      await assertEverythingRefused(MEMBER);
    });
  }

  it('multi-organization: the key of someone who belongs elsewhere does nothing', async () => {
    await install();
    await assertEverythingRefused(FOREIGN);
  });

  it('single-organization: memberships are not consulted', async () => {
    await install({ multiOrg: false });
    await assertEverythingAllowed(FOREIGN);
  });

  it('a membership removed during an MCP session stops that session, and a restored one resumes it', async () => {
    await install();
    const { headers } = await mcp(MEMBER, rpc('initialize'));
    const session = headers['Mcp-Session-Id'];
    assert.ok(session);
    const calls = { ...MCP_CALLS };
    delete calls.initialize;
    for (const body of Object.values(calls))
      assert.equal((await mcp(MEMBER, body(), session)).status, 200);

    const row = leaveOrganization();
    await assertEverythingRefused(MEMBER, session);

    db.__tables.user_organizations.push(row);
    await assertEverythingAllowed(MEMBER, session);
  });

  it('gives one answer for no account and no membership', async () => {
    await install();
    const answers = await Promise.all(
      [MISSING, FOREIGN].map((email) => V1_CALLS.read(email)),
    );
    assert.deepEqual(answers[0], answers[1]);
  });

  it('a revoked key of a member keeps the answer an unknown key gets', async () => {
    await install();
    db.__tables.api_keys.find((k) => k.owner_email === MEMBER).revoked_at =
      '2026-08-02T00:00:00.000Z';
    const { status, json } = await V1_CALLS.read(MEMBER);
    assert.equal(status, 401);
    assert.equal(json.message, 'Invalid or revoked API key');
  });
});
