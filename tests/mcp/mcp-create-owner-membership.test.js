/**
 * A new deck needs an owner who can open it.
 *
 * An API key names its owner by address. When that address had no `users` row,
 * a create over MCP succeeded and stamped the deck with no owner id, so the
 * same key was refused on the very next read. When the owner had an account
 * but no membership in the key's organization, a multi-organization instance
 * wrote their deck into an organization they do not belong to.
 *
 * Both are refused in the shared service now, before a row exists and before
 * an AI create spends a model call. These tests go through the real transport
 * (`createSseHandler` → `McpServer` → tools → service → storage) on the
 * database double; tests/pg/create-owner-membership.pgtest.js holds the same
 * boundary against PostgreSQL.
 *
 * Run with: node --test tests/mcp/mcp-create-owner-membership.test.js
 */

import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';

import { userIdFor, userRow } from '../helpers/identity-fixtures.js';
import { fencedData } from '../helpers/fenced-data.js';
import { brandSeedRow } from '../helpers/theme-seed.js';
import { createMockRes } from '../helpers/http-mocks.js';

process.env.AUTH_SECRET = ['deckyard', 'test', 'dy898']
  .join('-')
  .padEnd(40, '0');
process.env.DEFAULT_ORGANIZATION_ID = '00000000-0000-0000-0000-0000000000aa';
process.env.STORAGE_MODE = 'postgres';
process.env.LLM_VENDOR = 'openai';
process.env.OPENAI_API = 'test-key';
process.env.OPENAI_MODEL = 'test-model';
delete process.env.SANDBOX_MODE;
delete process.env.AI_ENABLED;

const { createFakeDb } = await import('../helpers/fake-db.js');
const { __setTestDb } = await import('../../server/db/client.js');
const { initializeStorage } = await import('../../server/db/lifecycle.js');
const { hashToken } = await import('../../server/utils/secure-tokens.js');
const { McpServer } = await import('../../server/mcp/protocol.js');
const { registerTools } = await import('../../server/mcp/tools.js');
const { createSseHandler } = await import('../../server/mcp/sse.js');
const { createPresentation: storeDeck } =
  await import('../../server/storage/presentations/index.js');
const { createPresentation, duplicatePresentation } =
  await import('../../server/services/presentations.js');
const { getUserFromRequestAsync } = await import('../../server/auth/auth.js');
const { resetDevBypassUserCache } =
  await import('../../server/auth/dev-bypass.js');
const { handleAi } = await import('../../server/routes/public-api/v1/ai.js');
const { resetRateLimitBuckets } =
  await import('../../server/utils/rate-limit.js');

/** The organization every key below belongs to. */
const ORG_A = '00000000-0000-0000-0000-0000000000bb';
/** Another organization on the same instance. */
const ORG_B = '00000000-0000-0000-0000-0000000000cc';

const MEMBER = 'member@example.com';
/** An account whose only membership is in organization B. */
const FOREIGN = 'foreign@example.com';
/** An address no `users` row carries. */
const MISSING = 'missing@example.com';

const REFUSAL = /has no account here or is not a member of this organization/;
const keyFor = (email) => `dk_live_dy898-${email.split('@')[0]}-0000000000`;

let db;
let handler;
let theme;
let deckInA;
let deckInB;
let modelCalls;
const realFetch = globalThis.fetch;

async function install({ multiOrg = true } = {}) {
  process.env.MULTI_ORG_ENABLED = String(multiOrg);
  theme = await brandSeedRow();
  const membership = (email, organizationId) => ({
    id: `membership-${email}`,
    user_id: userIdFor(email),
    organization_id: organizationId,
    role: 'member',
    is_designer: false,
    joined_at: '2026-01-01T00:00:00.000Z',
  });
  db = createFakeDb({
    organizations: [
      { id: ORG_A, name: 'A', slug: 'a' },
      { id: ORG_B, name: 'B', slug: 'b' },
    ],
    users: [
      userRow(MEMBER, { organization_id: ORG_A }),
      // The home organization is not a membership: this row says A, and the
      // account still belongs to B alone.
      userRow(FOREIGN, { organization_id: ORG_A }),
    ],
    user_organizations: [membership(MEMBER, ORG_A), membership(FOREIGN, ORG_B)],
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
      permissions: ['read', 'write', 'ai'],
      revoked_at: null,
      last_used_at: null,
      created_at: '2026-08-01T00:00:00.000Z',
    })),
  });
  __setTestDb(db);
  await initializeStorage();

  const seedDeck = async (organizationId, title) => {
    const { id } = await storeDeck(
      { repoRoot: null, organizationId },
      { title, ownerEmail: MEMBER, theme: theme.id },
    );
    db.__tables.presentations.find((p) => p.id === id).visibility =
      'organization';
    return id;
  };
  deckInA = await seedDeck(ORG_A, 'Shared in A');
  deckInB = await seedDeck(ORG_B, 'Shared in B');

  const server = new McpServer();
  registerTools(server, { defaultOwnerEmail: null });
  handler = createSseHandler(server);
}

/** POST one JSON-RPC message to `/mcp` with the key of `email`. */
async function post(email, body, sessionId = null) {
  const req = Readable.from([Buffer.from(JSON.stringify(body))]);
  req.method = 'POST';
  req.headers = {
    authorization: `Bearer ${keyFor(email)}`,
    ...(sessionId ? { 'mcp-session-id': sessionId } : {}),
  };
  const res = {
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name] = value;
    },
    writeHead(status, headers) {
      Object.assign(this.headers, headers);
    },
    end(chunk) {
      if (chunk) this.body += chunk;
    },
  };
  await handler({ req, res, url: new URL('http://localhost/mcp') });
  return { headers: res.headers, json: JSON.parse(res.body) };
}

async function callTool(email, name, args, sessionId) {
  const { json } = await post(
    email,
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: args },
    },
    sessionId,
  );
  assert.ok(json.result, JSON.stringify(json));
  return {
    isError: Boolean(json.result.isError),
    text: json.result.content[0].text,
  };
}

const createFromSlides = (email, sessionId) =>
  callTool(
    email,
    'create_presentation_from_slides',
    {
      title: 'Synthetic',
      theme: theme.id,
      lang: 'en-GB',
      slides: [{ type: 'title-slide', content: { title: 'Probe' } }],
    },
    sessionId,
  );

/** The create tools, each as the call a client makes. */
const CREATES = {
  create_presentation_from_slides: createFromSlides,
  create_presentation: (email) =>
    callTool(email, 'create_presentation', {
      content: 'The partners we work with',
      theme: theme.id,
    }),
  duplicate_presentation: (email) =>
    callTool(email, 'duplicate_presentation', { presentationId: deckInA }),
};

/** Everything a create could have left behind. */
const footprint = () =>
  Object.fromEntries(
    ['presentations', 'users', 'user_organizations', 'activity_events'].map(
      (table) => [table, db.__tables[table].length],
    ),
  );

/** `call` is refused as `forbidden`, and wrote and generated nothing. */
async function assertRefused(call, label) {
  const before = footprint();
  const { isError, text } = await call();
  assert.equal(isError, true, `${label}: must be refused, got ${text}`);
  assert.match(text, REFUSAL, label);
  assert.match(text, /"error": "forbidden"/, label);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(footprint(), before, `${label}: nothing written`);
  assert.equal(modelCalls, 0, `${label}: no model call`);
}

beforeEach(() => {
  resetRateLimitBuckets();
  modelCalls = 0;
  globalThis.fetch = async () => {
    modelCalls += 1;
    return new Response('{}', { status: 500 });
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
  delete process.env.MULTI_ORG_ENABLED;
  __setTestDb(null);
});

describe('MCP deck creation over HTTP: who may own the deck', () => {
  for (const multiOrg of [true, false]) {
    const mode = multiOrg ? 'multi-organization' : 'single-organization';

    for (const [tool, create] of Object.entries(CREATES)) {
      it(`${mode}: ${tool} refuses an owner without an account`, async () => {
        await install({ multiOrg });
        await assertRefused(() => create(MISSING), tool);
      });
    }

    it(`${mode}: a member creates a deck, owns it and reads it back`, async () => {
      await install({ multiOrg });
      const { isError, text } = await createFromSlides(MEMBER);
      assert.equal(isError, false, text);
      const { id } = JSON.parse(fencedData(text));

      const row = db.__tables.presentations.find((p) => p.id === id);
      assert.equal(row.owner_user_id, userIdFor(MEMBER));
      assert.equal(row.organization_id, ORG_A);

      const read = await callTool(MEMBER, 'get_presentation', {
        presentationId: id,
      });
      assert.equal(read.isError, false, read.text);
    });

    it(`${mode}: a deck of another organization stays absent`, async () => {
      await install({ multiOrg });
      for (const tool of ['get_presentation', 'duplicate_presentation']) {
        const { isError, text } = await callTool(MEMBER, tool, {
          presentationId: deckInB,
        });
        assert.equal(isError, true, tool);
        assert.match(text, /"error": "not_found"/, tool);
      }
    });
  }

  for (const [tool, create] of Object.entries(CREATES)) {
    it(`multi-organization: ${tool} refuses an owner who belongs elsewhere`, async () => {
      await install();
      await assertRefused(() => create(FOREIGN), tool);
    });
  }

  it('single-organization: memberships are not consulted', async () => {
    await install({ multiOrg: false });
    const { isError, text } = await createFromSlides(FOREIGN);
    assert.equal(isError, false, text);
  });

  it('a membership removed during a session refuses the next create', async () => {
    await install();
    const { headers } = await post(MEMBER, {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {},
    });
    const session = headers['Mcp-Session-Id'];
    assert.equal((await createFromSlides(MEMBER, session)).isError, false);

    const rows = db.__tables.user_organizations;
    rows.splice(
      rows.findIndex((m) => m.user_id === userIdFor(MEMBER)),
      1,
    );
    await assertRefused(() => createFromSlides(MEMBER, session), 'removed');
  });

  it('an account removed after the key was issued refuses the create', async () => {
    await install();
    const rows = db.__tables.users;
    rows.splice(
      rows.findIndex((u) => u.email === MEMBER),
      1,
    );
    await assertRefused(() => createFromSlides(MEMBER), 'stale key owner');
  });

  it('does not tell an unknown address from a member of another organization', async () => {
    await install();
    const missing = await createFromSlides(MISSING);
    const foreign = await createFromSlides(FOREIGN);
    assert.equal(missing.text, foreign.text);
  });
});

describe('the rule is the service’s, so every contract has it', () => {
  const scope = { repoRoot: null, organizationId: ORG_A };
  const forbidden = (err) =>
    err.statusCode === 403 && REFUSAL.test(err.message);

  it('decides on the actor it is given, with or without a resolved id', async () => {
    await install();
    for (const actor of [
      { email: MISSING, organizationId: ORG_A },
      { id: null, email: MISSING, organizationId: ORG_A },
      { email: FOREIGN, organizationId: ORG_A },
      { id: userIdFor(FOREIGN), email: FOREIGN, organizationId: ORG_A },
      undefined,
    ]) {
      const before = footprint();
      await assert.rejects(
        createPresentation(scope, { actor }, { title: 'No' }),
        forbidden,
      );
      assert.deepEqual(footprint(), before);
    }
    await assert.rejects(
      duplicatePresentation(scope, { actor: { email: FOREIGN } }, deckInB),
      (err) => err.statusCode === 404,
      'an absent source is still absent',
    );
  });

  it('leaves the trusted local operator without an owner alone', async () => {
    await install({ multiOrg: false });
    const created = await createPresentation(
      scope,
      { actor: { email: null, unrestricted: true } },
      { title: 'Local', theme: theme.id },
    );
    assert.ok(created.id);
  });

  it('leaves the development bypass alone, which holds no membership', async (t) => {
    await install();
    const saved = { ...process.env };
    t.after(() => {
      for (const key of ['NODE_ENV', 'AUTH_DEV_BYPASS']) {
        if (saved[key] === undefined) delete process.env[key];
        else process.env[key] = saved[key];
      }
      resetDevBypassUserCache();
    });
    process.env.NODE_ENV = 'development';
    process.env.AUTH_DEV_BYPASS = 'true';
    resetDevBypassUserCache();
    db.__tables.organizations.push({
      id: process.env.DEFAULT_ORGANIZATION_ID,
      name: 'Default',
      slug: 'default',
    });
    const actor = await getUserFromRequestAsync({ headers: {} });
    const created = await createPresentation(
      { repoRoot: null, organizationId: actor.organizationId },
      { actor },
      { title: 'Dev', theme: theme.id },
    );
    assert.equal(created.ownerId, actor.id);
  });

  it('refuses a v1 AI create before the generation', async () => {
    await install();
    for (const [email, id] of [
      [MISSING, null],
      [FOREIGN, userIdFor(FOREIGN)],
    ]) {
      const req = Readable.from([
        Buffer.from(JSON.stringify({ raw: 'Partners', theme: theme.id })),
      ]);
      req.method = 'POST';
      req.headers = {};
      const before = footprint();
      const res = createMockRes();
      await handleAi({
        req,
        res,
        url: new URL('http://localhost/api/v1/ai/wizard'),
        repoRoot: null,
        apiKey: {
          id: `key-${email}`,
          tier: 'free',
          permissions: ['ai', 'write'],
          organizationId: ORG_A,
          ownerEmail: email,
        },
        authedUser: { id, email, organizationId: ORG_A },
        storageScope: { ...scope, actorEmail: email },
      });
      assert.equal(res.statusCode, 403);
      assert.equal(modelCalls, 0);
      assert.deepEqual(footprint(), before);
    }
  });
});
