/**
 * Who may own a new deck, against real PostgreSQL.
 *
 * `createPresentation` and `duplicatePresentation` refuse an actor without a
 * `users` row, and on a multi-organization instance one who is not a member of
 * the organization the deck lands in. tests/mcp/mcp-create-owner-membership.test.js
 * drives the same boundary through the MCP transport on the in-memory double;
 * this file holds the lookups behind it (the account by address, the
 * membership by id and organization) to the real schema.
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
  createPresentation,
  duplicatePresentation,
  loadPresentationForActor,
} from '../../server/services/presentations.js';

const ORG_B = '00000000-0000-4000-8000-00000000000b';
const MEMBER_ID = '11111111-1111-4111-8111-111111111111';
const FOREIGN_ID = '22222222-2222-4222-8222-222222222222';

pgDescribe('deck creation asks for an owner (real PostgreSQL)', () => {
  /** @type {import('kysely').Kysely<any>} */
  let db;
  let orgA;
  let scope;
  let member;
  let foreign;
  let missing;

  before(async () => {
    db = await openTestDb();
    await installFacadeStorage();
  });

  after(async () => {
    await closeTestDb(db);
  });

  beforeEach(async () => {
    process.env.MULTI_ORG_ENABLED = 'true';
    await truncate(db, 'organizations');
    orgA = await seedDefaultOrganization(db);
    await db
      .insertInto('organizations')
      .values({ id: ORG_B, name: 'B', slug: 'b' })
      .execute();
    // Both accounts have A as their home organization; only one is a member.
    await db
      .insertInto('users')
      .values([
        { id: MEMBER_ID, organization_id: orgA, email: 'member@example.com' },
        { id: FOREIGN_ID, organization_id: orgA, email: 'foreign@example.com' },
      ])
      .execute();
    await db
      .insertInto('user_organizations')
      .values([
        { user_id: MEMBER_ID, organization_id: orgA, role: 'member' },
        { user_id: FOREIGN_ID, organization_id: ORG_B, role: 'member' },
      ])
      .execute();
    scope = { repoRoot: null, organizationId: orgA };
    const actor = (email) => ({ email, organizationId: orgA });
    member = actor('member@example.com');
    foreign = actor('foreign@example.com');
    missing = actor('missing@example.com');
  });

  afterEach(() => {
    delete process.env.MULTI_ORG_ENABLED;
  });

  const decks = () =>
    db
      .selectFrom('presentations')
      .select(['id', 'owner_user_id', 'organization_id'])
      .execute();

  const forbidden = (err) =>
    err.statusCode === 403 && /No presentation was created/.test(err.message);

  it('a member creates a deck, owns it and reads it back', async () => {
    const { id } = await createPresentation(
      scope,
      { actor: member },
      { title: 'Mine' },
    );
    assert.deepEqual(await decks(), [
      { id, owner_user_id: MEMBER_ID, organization_id: orgA },
    ]);
    const read = await loadPresentationForActor(scope, { actor: member }, id);
    assert.equal(read.id, id);
  });

  it('an unknown address and a member of another organization write nothing', async () => {
    for (const actor of [missing, foreign, { ...foreign, id: FOREIGN_ID }]) {
      await assert.rejects(
        createPresentation(scope, { actor }, { title: 'No' }),
        forbidden,
      );
    }
    assert.deepEqual(await decks(), []);
    const { n } = await db
      .selectFrom('users')
      .select((eb) => eb.fn.countAll().as('n'))
      .executeTakeFirst();
    assert.equal(Number(n), 2, 'no account was provisioned');
  });

  it('reading an organization deck does not make the reader an owner of a copy', async () => {
    const { id } = await createPresentation(
      scope,
      { actor: member },
      { title: 'Shared' },
    );
    await db
      .updateTable('presentations')
      .set({ visibility: 'organization' })
      .where('id', '=', id)
      .execute();
    for (const actor of [missing, foreign]) {
      await assert.rejects(
        duplicatePresentation(scope, { actor }, id),
        forbidden,
      );
    }
    assert.equal((await decks()).length, 1);
    await duplicatePresentation(scope, { actor: member }, id);
    assert.equal((await decks()).length, 2);
  });

  it('a removed membership refuses the next create', async () => {
    await createPresentation(scope, { actor: member }, { title: 'Before' });
    await db
      .deleteFrom('user_organizations')
      .where('user_id', '=', MEMBER_ID)
      .execute();
    await assert.rejects(
      createPresentation(scope, { actor: member }, { title: 'After' }),
      forbidden,
    );
    assert.equal((await decks()).length, 1);
  });

  it('a single-organization instance asks for the account alone', async () => {
    process.env.MULTI_ORG_ENABLED = 'false';
    await createPresentation(scope, { actor: foreign }, { title: 'Fine' });
    await assert.rejects(
      createPresentation(scope, { actor: missing }, { title: 'No' }),
      forbidden,
    );
    assert.equal((await decks()).length, 1);
  });
});
