/**
 * An API key follows its owner, against real PostgreSQL (DY-912).
 *
 * `validateApiKey` answers for a key only while its owner has an account and,
 * on a multi-organization instance, a membership of the key's organization.
 * tests/api-key-owner-boundary.test.js drives the refusal through the v1 and
 * MCP chains on the in-memory double; this file holds what the double cannot:
 * the lookups on the real schema, and that the application's own removals
 * (`removeMember`, `deleteUser`) leave no working key behind.
 *
 * Runs only against a throwaway database named by DATABASE_URL — see
 * tests/pg/helpers/harness.js and docs/developer/pg-test-suite.md.
 *
 * Run with: DATABASE_URL=… npm run test:pg
 */

import { after, afterEach, before, beforeEach, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  closeTestDb,
  installFacadeStorage,
  openTestDb,
  pgDescribe,
  truncate,
} from './helpers/harness.js';
import { seedDefaultOrganization } from './helpers/seed.js';
import {
  createApiKey,
  revokeApiKey,
  validateApiKey,
} from '../../server/storage/api-keys.js';
import { removeMember } from '../../server/storage/user-organizations/index.js';
import { deleteUser } from '../../server/storage/users.js';

const ORG_B = '00000000-0000-4000-8000-00000000000b';
const OWNER_ID = '11111111-1111-4111-8111-111111111111';
const MEMBER_ID = '22222222-2222-4222-8222-222222222222';
const FOREIGN_ID = '33333333-3333-4333-8333-333333333333';
const MEMBER = 'member@example.com';
const FOREIGN = 'foreign@example.com';
const MISSING = 'missing@example.com';

pgDescribe('an API key follows its owner (real PostgreSQL)', () => {
  /** @type {import('kysely').Kysely<any>} */
  let db;
  let orgA;
  let scope;
  let keys;

  before(async () => {
    db = await openTestDb();
    await installFacadeStorage();
  });

  after(async () => {
    await closeTestDb(db);
  });

  beforeEach(async () => {
    process.env.MULTI_ORG_ENABLED = 'true';
    await truncate(db, 'api_keys');
    await truncate(db, 'organizations');
    orgA = await seedDefaultOrganization(db);
    await db
      .insertInto('organizations')
      .values({ id: ORG_B, name: 'B', slug: 'b' })
      .execute();
    // Every account has A as its home organization; that is no membership.
    await db
      .insertInto('users')
      .values([
        { id: OWNER_ID, organization_id: orgA, email: 'owner@example.com' },
        { id: MEMBER_ID, organization_id: orgA, email: MEMBER },
        { id: FOREIGN_ID, organization_id: orgA, email: FOREIGN },
      ])
      .execute();
    await db
      .insertInto('user_organizations')
      .values([
        { user_id: OWNER_ID, organization_id: orgA, role: 'owner' },
        { user_id: MEMBER_ID, organization_id: orgA, role: 'member' },
        { user_id: FOREIGN_ID, organization_id: ORG_B, role: 'member' },
      ])
      .execute();
    scope = { repoRoot: null, organizationId: orgA };
    keys = {};
    for (const email of [MEMBER, FOREIGN, MISSING]) {
      const created = await createApiKey(scope, {
        name: email,
        ownerEmail: email,
      });
      assert.equal(created.ok, true);
      keys[email] = created;
    }
  });

  afterEach(() => {
    delete process.env.MULTI_ORG_ENABLED;
  });

  const lastUsed = async (email) =>
    (
      await db
        .selectFrom('api_keys')
        .select('last_used_at')
        .where('id', '=', keys[email].id)
        .executeTakeFirstOrThrow()
    ).last_used_at;

  const assertRefused = async (email) => {
    const before = await lastUsed(email);
    assert.deepEqual(await validateApiKey(keys[email].key), {
      ok: false,
      reason: 'owner_not_allowed',
    });
    assert.deepEqual(await lastUsed(email), before, 'a refusal is not a use');
  };

  const assertWorks = async (email, ownerUserId) => {
    const result = await validateApiKey(keys[email].key);
    assert.equal(result.ok, true, result.reason);
    assert.equal(result.organizationId, orgA);
    assert.equal(result.ownerUserId, ownerUserId);
    assert.ok(await lastUsed(email));
  };

  it('a member passes, an unknown address and an outsider do not', async () => {
    await assertWorks(MEMBER, MEMBER_ID);
    await assertRefused(FOREIGN);
    await assertRefused(MISSING);
  });

  it('removing the member leaves no working key', async () => {
    await assertWorks(MEMBER, MEMBER_ID);
    const membership = await db
      .selectFrom('user_organizations')
      .select('id')
      .where('user_id', '=', MEMBER_ID)
      .executeTakeFirstOrThrow();
    const removed = await removeMember(scope, membership.id);
    assert.equal(removed.ok, true, removed.reason);
    await assertRefused(MEMBER);
  });

  it('deleting the account revokes its keys, also for the next holder of the address', async () => {
    await assertWorks(MEMBER, MEMBER_ID);
    const deleted = await deleteUser(scope, MEMBER_ID);
    assert.equal(deleted.ok, true, deleted.reason);

    process.env.MULTI_ORG_ENABLED = 'false';
    await db
      .insertInto('users')
      .values({ organization_id: orgA, email: MEMBER })
      .execute();
    assert.deepEqual(await validateApiKey(keys[MEMBER].key), {
      ok: false,
      reason: 'invalid_or_revoked',
    });
    await assertWorks(FOREIGN, FOREIGN_ID);
  });

  it('an account row removed without the application stops the key too', async () => {
    await assertWorks(MEMBER, MEMBER_ID);
    await db.deleteFrom('users').where('id', '=', MEMBER_ID).execute();
    await assertRefused(MEMBER);
  });

  it('a single-organization instance asks for the account alone', async () => {
    process.env.MULTI_ORG_ENABLED = 'false';
    await assertWorks(FOREIGN, FOREIGN_ID);
    await assertRefused(MISSING);
  });

  it('a revoked key stays revoked, whoever owns it', async () => {
    const revoked = await revokeApiKey(
      { ...scope, actorEmail: MEMBER },
      keys[MEMBER].id,
      MEMBER,
    );
    assert.equal(revoked.ok, true, revoked.reason);
    assert.equal(
      (await validateApiKey(keys[MEMBER].key)).reason,
      'invalid_or_revoked',
    );
  });
});
