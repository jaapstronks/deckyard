/**
 * Contract tests for sharing on the public API v1:
 * `/api/v1/presentations/:id/collaborators` and `…/share-links`.
 *
 * Every request enters through the real router with a real key row, so the key,
 * its permissions, its owner and its organization are resolved the way they
 * are in production. What this file pins, per route:
 *
 * - a key with the permission, owned by someone who manages the deck, succeeds;
 * - the same key without exactly that permission is a 403;
 * - a key whose owner may edit but not manage the deck is a 403;
 * - a deck in another organization is a 404;
 * - and every refusal leaves the store as it was.
 *
 * Plus the behaviour that makes the routes worth having: a grant is safe to
 * repeat and never changes an existing permission, a link's password is never
 * echoed, and a revoked link no longer opens on the anonymous path.
 *
 * Run with: node --test tests/public-api-v1-sharing.test.js
 */

import { test, describe, beforeEach, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createMockReq, createMockRes } from './helpers/http-mocks.js';

process.env.DEFAULT_ORGANIZATION_ID = '00000000-0000-0000-0000-0000000000aa';
process.env.STORAGE_MODE = 'postgres';
process.env.APP_URL = 'https://deck.example';
delete process.env.SANDBOX_MODE;
delete process.env.BREVO_API_KEY;
delete process.env.REDIS_URL;

const ORG = process.env.DEFAULT_ORGANIZATION_ID;
const OTHER_ORG = '00000000-0000-0000-0000-0000000000bb';

const { createFakeDb } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { hashToken } = await import('../server/utils/secure-tokens.js');
const { resetRateLimitBuckets } = await import('../server/utils/rate-limit.js');
const { invalidatePermission } =
  await import('../server/storage/cache/permission-cache.js');
const { validateShareLink } =
  await import('../server/storage/share-links/index.js');
const { handlePublicApiV1 } =
  await import('../server/routes/public-api/v1/index.js');

const DECK = '0000d901-0000-4000-8000-0000000000b1';
const SECOND_DECK = '0000d901-0000-4000-8000-0000000000b2';
const FOREIGN_DECK = '0000d901-0000-4000-8000-0000000000b3';
const LINK = '0000d901-0000-4000-8000-0000000000c1';
const FOREIGN_LINK = '0000d901-0000-4000-8000-0000000000c2';
const SECOND_DECK_LINK = '0000d901-0000-4000-8000-0000000000c3';

const SCOPES = [
  'read',
  'write',
  'collaborators:read',
  'collaborators:write',
  'share-links:read',
  'share-links:write',
];

const person = (name, org = ORG) => ({
  id: `user-${name}`,
  email: `${name}@example.test`,
  org,
});
const P = {
  owner: person('owner'),
  admin: person('admin'),
  editor: person('editor'),
  colleague: person('colleague'),
  outsider: person('outsider', OTHER_ORG),
};

let db;

function deckRow(id, owner) {
  return {
    id,
    organization_id: owner.org,
    title: `Deck ${id.slice(-2)}`,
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

function collaboratorRow(p, permission) {
  return {
    id: `c-${p.id}`,
    organization_id: ORG,
    presentation_id: DECK,
    user_email: p.email,
    user_id: p.id,
    permission,
    invited_by: P.owner.email,
    invited_at: '2026-02-01T00:00:00.000Z',
    accepted_at: null,
    revoked_at: null,
    revoked_by: null,
    revocation_message: null,
  };
}

function linkRow(id, deck, org = ORG) {
  return {
    id,
    organization_id: org,
    presentation_id: deck,
    token: `token-${id}`,
    label: null,
    permission: 'view',
    password_hash: null,
    expires_at: null,
    max_uses: null,
    use_count: 0,
    created_by: P.owner.email,
    created_at: '2026-02-01T00:00:00.000Z',
    last_used_at: null,
    revoked_at: null,
    revoked_by: null,
    revocation_message: null,
    registration_mode: 'open',
  };
}

before(async () => {
  __setTestDb(createFakeDb({}));
  await initializeStorage();
});

after(() => __setTestDb(null));

beforeEach(async () => {
  resetRateLimitBuckets();
  db = createFakeDb({
    organizations: [
      { id: ORG, name: 'Default', slug: 'default' },
      { id: OTHER_ORG, name: 'Other', slug: 'other' },
    ],
    users: Object.values(P).map((p) => ({
      id: p.id,
      organization_id: p.org,
      email: p.email,
      name: p.email.split('@')[0],
      role: 'user',
      auth_source: 'database',
      password_hash: null,
      settings: {},
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
    })),
    api_keys: [],
    presentations: [
      deckRow(DECK, P.owner),
      deckRow(SECOND_DECK, P.owner),
      deckRow(FOREIGN_DECK, P.outsider),
    ],
    presentation_collaborators: [
      collaboratorRow(P.admin, 'admin'),
      collaboratorRow(P.editor, 'edit'),
    ],
    presentation_share_links: [
      linkRow(LINK, DECK),
      linkRow(SECOND_DECK_LINK, SECOND_DECK),
      linkRow(FOREIGN_LINK, FOREIGN_DECK, OTHER_ORG),
    ],
    user_notifications: [],
    activity_events: [],
    auth_audit_log: [],
    app_settings: [],
    api_usage_daily: [],
  });
  __setTestDb(db);
  for (const deck of [DECK, SECOND_DECK, FOREIGN_DECK]) {
    for (const p of Object.values(P)) await invalidatePermission(deck, p.email);
  }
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
  path,
  { as = P.owner, scopes = SCOPES, body = null } = {},
) {
  const res = createMockRes();
  const handled = await handlePublicApiV1({
    repoRoot: process.cwd(),
    url: new URL(`http://deckyard.test/api/v1/presentations/${path}`),
    req: createMockReq({
      method,
      headers: {
        host: 'deckyard.test',
        authorization: `Bearer ${issueKey(as, scopes)}`,
      },
      body,
    }),
    res,
  });
  assert.equal(handled, true, `${method} ${path} is routed`);
  return { status: res.statusCode, body: res.json(), headers: res.headers };
}

/** The sharing state a refused call may not touch. */
const sharingState = () =>
  structuredClone({
    collaborators: db.__tables.presentation_collaborators,
    links: db.__tables.presentation_share_links,
    notifications: db.__tables.user_notifications,
    activity: db.__tables.activity_events,
  });

const linkById = (id) =>
  db.__tables.presentation_share_links.find((row) => row.id === id);

const editorPath = encodeURIComponent(P.editor.email);

/** Every operation: what it needs, what it is called with, what it answers. */
const OPERATIONS = [
  {
    name: 'listCollaborators',
    scope: 'collaborators:read',
    method: 'GET',
    path: (deck) => `${deck}/collaborators`,
    status: 200,
  },
  {
    name: 'addCollaborator',
    scope: 'collaborators:write',
    method: 'POST',
    path: (deck) => `${deck}/collaborators`,
    body: { userEmail: P.colleague.email, permission: 'edit' },
    status: 201,
  },
  {
    name: 'updateCollaborator',
    scope: 'collaborators:write',
    method: 'PATCH',
    path: (deck) => `${deck}/collaborators/${editorPath}`,
    body: { permission: 'view' },
    status: 200,
  },
  {
    name: 'removeCollaborator',
    scope: 'collaborators:write',
    method: 'DELETE',
    path: (deck) => `${deck}/collaborators/${editorPath}`,
    status: 200,
  },
  {
    name: 'listShareLinks',
    scope: 'share-links:read',
    method: 'GET',
    path: (deck) => `${deck}/share-links`,
    status: 200,
  },
  {
    name: 'createShareLink',
    scope: 'share-links:write',
    method: 'POST',
    path: (deck) => `${deck}/share-links`,
    body: { permission: 'view' },
    status: 201,
  },
  {
    name: 'revokeShareLink',
    scope: 'share-links:write',
    method: 'DELETE',
    path: (deck) =>
      `${deck}/share-links/${deck === FOREIGN_DECK ? FOREIGN_LINK : LINK}`,
    status: 200,
  },
];

describe('who may use each sharing route', () => {
  for (const op of OPERATIONS) {
    const send = (deck, opts) =>
      call(op.method, op.path(deck), { body: op.body, ...opts });

    test(`${op.name}: the deck owner's key with only ${op.scope}`, async () => {
      const res = await send(DECK, { scopes: [op.scope] });
      assert.equal(res.status, op.status, JSON.stringify(res.body));
      assert.equal(res.body.presentationId, DECK);
      assert.ok(res.headers['X-RateLimit-Limit'], 'rate-limit headers');
    });

    test(`${op.name}: an admin collaborator's key may manage too`, async () => {
      const res = await send(DECK, { as: P.admin });
      assert.equal(res.status, op.status, JSON.stringify(res.body));
    });

    test(`${op.name}: a key without ${op.scope} is refused`, async () => {
      const before = sharingState();
      const res = await send(DECK, {
        scopes: SCOPES.filter((scope) => scope !== op.scope),
      });
      assert.equal(res.status, 403);
      assert.equal(res.body.error, 'forbidden');
      assert.match(res.body.message, new RegExp(op.scope));
      assert.deepEqual(sharingState(), before);
    });

    test(`${op.name}: an editor's key does not manage the deck`, async () => {
      const before = sharingState();
      const res = await send(DECK, { as: P.editor });
      assert.equal(res.status, 403);
      assert.equal(res.body.error, 'forbidden');
      assert.equal('ok' in res.body, false, 'the v1 envelope');
      assert.deepEqual(sharingState(), before);
    });

    test(`${op.name}: a deck in another organization is absent`, async () => {
      const before = sharingState();
      const res = await send(FOREIGN_DECK);
      assert.equal(res.status, 404);
      assert.equal(res.body.error, 'not_found');
      assert.deepEqual(sharingState(), before);
    });
  }

  test('another method on a sharing path is a 405 with Allow', async () => {
    for (const [method, path, allow] of [
      ['PUT', `${DECK}/collaborators`, 'GET, POST'],
      ['GET', `${DECK}/collaborators/${editorPath}`, 'PATCH, DELETE'],
      // Revoking every link at once is the editor's, not this contract's.
      ['DELETE', `${DECK}/share-links`, 'GET, POST'],
      ['PATCH', `${DECK}/share-links/${LINK}`, 'DELETE'],
    ]) {
      const res = await call(method, path);
      assert.equal(res.status, 405, `${method} ${path}`);
      assert.equal(res.headers.Allow, allow);
    }
  });
});

describe('collaborators', () => {
  const add = (body, opts) =>
    call('POST', `${DECK}/collaborators`, { body, ...opts });

  test('add, read back, change and remove', async () => {
    const added = await add({
      userEmail: 'Colleague@Example.test',
      permission: 'comment',
    });
    assert.equal(added.status, 201);
    assert.equal(added.body.status, 'added');
    assert.equal(added.body.invitationEmail, 'not_requested');
    assert.equal(added.body.collaborator.email, P.colleague.email);

    // The whole public shape: no inviter and no row internals.
    const seeded = (await call('GET', `${DECK}/collaborators`)).body;
    assert.deepEqual(
      seeded.collaborators.find((c) => c.email === P.editor.email),
      {
        email: P.editor.email,
        permission: 'edit',
        invitedAt: '2026-02-01T00:00:00.000Z',
      },
    );

    const permissionOf = async (email) =>
      (await call('GET', `${DECK}/collaborators`)).body.collaborators.find(
        (c) => c.email === email,
      )?.permission;
    assert.equal(await permissionOf(P.colleague.email), 'comment');

    const item = `${DECK}/collaborators/${encodeURIComponent(P.colleague.email)}`;
    const changed = await call('PATCH', item, { body: { permission: 'edit' } });
    assert.equal(changed.body.collaborator.permission, 'edit');
    assert.equal(await permissionOf(P.colleague.email), 'edit');

    const removed = await call('DELETE', item, { body: { message: 'Done' } });
    assert.deepEqual(removed.body, {
      presentationId: DECK,
      email: P.colleague.email,
      removed: true,
    });
    assert.equal(await permissionOf(P.colleague.email), undefined);
    assert.equal((await call('DELETE', item)).status, 404);

    const again = await add({
      userEmail: P.colleague.email,
      permission: 'view',
    });
    assert.equal(again.status, 201);
    assert.equal(again.body.status, 'reactivated');
  });

  test('a repeat is unchanged; another permission is a 409 and is not applied', async () => {
    const before = sharingState();
    const repeat = await add({ userEmail: P.editor.email, permission: 'edit' });
    assert.equal(repeat.status, 200);
    assert.equal(repeat.body.status, 'unchanged');
    assert.equal(repeat.body.invitationEmail, 'not_sent');

    const other = await add({ userEmail: P.editor.email, permission: 'admin' });
    assert.equal(other.status, 409);
    assert.equal(other.body.error, 'already_exists');
    assert.deepEqual(sharingState(), before);
  });

  test('refused input writes nothing', async () => {
    const before = sharingState();
    for (const [body, code] of [
      [{ userEmail: P.colleague.email, permission: 'owner' }, 'bad_request'],
      [{ userEmail: P.colleague.email }, 'bad_request'],
      [{ userEmail: ['a@example.test'], permission: 'view' }, 'bad_request'],
      [{ permission: 'view' }, 'bad_request'],
      [
        {
          userEmail: P.colleague.email,
          permission: 'view',
          sendInvitation: 'yes',
        },
        'bad_request',
      ],
      [{ userEmail: P.owner.email, permission: 'view' }, 'bad_request'],
      [{ userEmail: P.outsider.email, permission: 'view' }, 'user_not_found'],
      [null, 'bad_request'],
    ]) {
      const res = await add(body);
      assert.equal(res.status, 400, JSON.stringify(body));
      assert.equal(res.body.error, code, JSON.stringify(body));
    }
    const item = `${DECK}/collaborators/${editorPath}`;
    for (const [method, path, body] of [
      ['PATCH', item, { permission: 'owner' }],
      ['PATCH', `${DECK}/collaborators/%zz`, { permission: 'view' }],
      ['DELETE', `${DECK}/collaborators/not-an-address`, null],
      ['DELETE', item, { message: 5 }],
      ['DELETE', item, { message: null }],
      ['DELETE', item, { message: '' }],
      // A body that is sent is an object, also where it may be left out.
      ['DELETE', item, 'no longer needed'],
      ['DELETE', item, [1]],
    ]) {
      const res = await call(method, path, { body });
      assert.equal(res.status, 400, `${method} ${path}`);
    }
    assert.deepEqual(sharingState(), before);
  });
});

describe('share links', () => {
  const create = (body) => call('POST', `${DECK}/share-links`, { body });

  test('a created link opens, and after revoking it no longer does', async () => {
    const created = await create({
      permission: 'comment',
      label: 'Review',
      registrationMode: 'invite_only',
    });
    assert.equal(created.status, 201);
    const { shareLink } = created.body;
    const token = linkById(shareLink.id).token;
    assert.equal(shareLink.url, `https://deck.example/s/${token}`);
    assert.equal(shareLink.registrationMode, 'invite_only');
    assert.equal((await validateShareLink(token)).ok, true);

    const revoked = await call(
      'DELETE',
      `${DECK}/share-links/${shareLink.id}`,
      { body: { message: 'Closed' } },
    );
    assert.deepEqual(revoked.body, {
      presentationId: DECK,
      linkId: shareLink.id,
      revoked: true,
    });
    const after = await validateShareLink(token);
    assert.equal(after.ok, false);
    assert.equal(after.reason, 'revoked');

    const ids = async (query = '') =>
      (await call('GET', `${DECK}/share-links${query}`)).body.shareLinks.map(
        (link) => link.id,
      );
    assert.ok(!(await ids()).includes(shareLink.id));
    assert.ok((await ids('?includeRevoked=true')).includes(shareLink.id));
    assert.equal(
      (await call('DELETE', `${DECK}/share-links/${shareLink.id}`)).status,
      404,
    );
  });

  test('the password is stored hashed and never answered', async () => {
    const password = 'synthetic-password';
    const created = await create({ permission: 'view', password });
    assert.equal(created.body.shareLink.hasPassword, true);
    const list = await call('GET', `${DECK}/share-links`);
    for (const body of [created.body, list.body]) {
      assert.ok(!JSON.stringify(body).includes(password));
      assert.ok(!/hash|createdBy|revokedBy/.test(JSON.stringify(body)));
    }
    assert.notEqual(
      linkById(created.body.shareLink.id).password_hash,
      password,
    );
  });

  test('a link is only revoked through its own deck', async () => {
    for (const id of [SECOND_DECK_LINK, FOREIGN_LINK]) {
      const res = await call('DELETE', `${DECK}/share-links/${id}`);
      assert.equal(res.status, 404);
      assert.equal(linkById(id).revoked_at, null);
    }
  });

  test('refused input writes nothing', async () => {
    const before = sharingState();
    for (const body of [
      {},
      { permission: 'admin' },
      { permission: 'view', password: '' },
      { permission: 'view', label: 5 },
      // Absent is left out: neither '' nor null is a second way to say it.
      { permission: 'view', label: '' },
      { permission: 'view', label: null },
      { permission: 'view', password: null },
      { permission: 'view', expiresAt: null },
      { permission: 'view', maxUses: null },
      { permission: 'view', registrationMode: null },
      { permission: 'view', label: 'x'.repeat(256) },
      { permission: 'view', expiresAt: 'tomorrow' },
      { permission: 'view', expiresAt: '2027-01-01T00:00:00' },
      { permission: 'view', expiresAt: '2020-01-01T00:00:00Z' },
      { permission: 'view', maxUses: 0 },
      { permission: 'view', maxUses: 2 ** 31 },
      { permission: 'comment', registrationMode: 'closed' },
      { permission: 'view', registrationMode: 'invite_only' },
    ]) {
      const res = await create(body);
      assert.equal(res.status, 400, JSON.stringify(body));
      assert.equal(res.body.error, 'bad_request');
    }
    assert.equal(
      (await call('GET', `${DECK}/share-links?includeRevoked=1`)).status,
      400,
    );
    for (const body of [
      { message: 5 },
      { message: null },
      { message: '' },
      'no longer needed',
      [1],
    ]) {
      const res = await call('DELETE', `${DECK}/share-links/${LINK}`, { body });
      assert.equal(res.status, 400, JSON.stringify(body));
    }
    assert.deepEqual(sharingState(), before);
  });
});

test('with sharing switched off (sandbox) nothing is granted or created', async () => {
  const before = sharingState();
  process.env.SANDBOX_MODE = '1';
  try {
    for (const op of OPERATIONS.filter((o) => o.method === 'POST')) {
      const res = await call(op.method, op.path(DECK), { body: op.body });
      assert.equal(res.status, 403, op.name);
    }
  } finally {
    delete process.env.SANDBOX_MODE;
  }
  assert.deepEqual(sharingState(), before);
});
