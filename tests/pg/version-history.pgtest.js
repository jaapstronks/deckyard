/**
 * Version history through the storage facade against real PostgreSQL.
 *
 * The PostgreSQL counterpart of part 1 of tests/pg-version-history.test.js (the
 * `version history via the facade (file adapter)` block). The presentations
 * facade (server/storage/presentations/index.js) drives version
 * create/list/get/prune through the adapter; this exercises that on the backend
 * PR G keeps.
 *
 * The file suite additionally asserted the snapshot landed at a specific
 * on-disk path — an implementation detail of the file adapter that PR G removes
 * — so that assertion has no PostgreSQL counterpart and is intentionally
 * dropped. Likewise the file summary's `slideCount` field is file-only (the
 * PostgreSQL summary is column-projected, postgres/presentations.js +
 * mappers.mapVersionRowSummary); this asserts the columns that path returns
 * instead.
 *
 * Part 2 of the file suite — the migration-053 idempotency check — runs against
 * a hand-rolled fake db, not the file adapter, so it stays put.
 */

import { after, before, it } from 'node:test';
import assert from 'node:assert';

import {
  closeTestDb,
  installFacadeStorage,
  openTestDb,
  pgDescribe,
  truncate,
} from './helpers/harness.js';
import { seedDefaultOrganization, seedPresentation } from './helpers/seed.js';
import { otherOrganizationScope, testScope } from '../helpers/storage-scope.js';
import { __setTestDb } from '../../server/db/client.js';
import { LANGUAGE_REMOVAL_REASON } from '../../server/services/language-versions.js';
import {
  createPresentationVersion,
  listPresentationVersions,
  getPresentationVersion,
  prunePresentationVersions,
} from '../../server/storage/presentations/index.js';

const storageScope = testScope();

function storedVersion(presentationId, createdAt, fields = {}) {
  return {
    presentation_id: presentationId,
    organization_id: storageScope.organizationId,
    presentation_data: { slides: [] },
    created_at: createdAt,
    ...fields,
  };
}

pgDescribe('version history via the facade (real PostgreSQL)', () => {
  /** @type {import('kysely').Kysely<any>} */
  let db;
  // presentation_versions.presentation_id foreign-keys presentations.id, so the
  // deck the snapshot belongs to is a seeded row, not the file suite's 'deck-1'.
  let deckId;

  before(async () => {
    db = await openTestDb();
    await installFacadeStorage();
    await truncate(db, 'organizations');
    await seedDefaultOrganization(db);
    deckId = await seedPresentation(db, { title: 'My deck' });
  });

  after(async () => {
    await closeTestDb(db);
  });

  it('creates, lists and gets a version snapshot', async () => {
    const pres = {
      id: deckId,
      title: 'My deck',
      revision: 7,
      slides: [{ id: 's1', type: 'title-slide', content: {} }],
    };

    const created = await createPresentationVersion(
      storageScope,
      deckId,
      pres,
      {
        actorEmail: 'alice@example.com',
        reason: 'manual',
        label: 'checkpoint',
      },
    );
    assert.ok(created, 'create returned a snapshot');
    assert.ok(created.id, 'snapshot has an id');
    assert.strictEqual(created.presentationId, deckId);
    assert.strictEqual(created.reason, 'manual');
    assert.strictEqual(created.label, 'checkpoint');
    assert.strictEqual(created.revision, 7);
    // Who took the snapshot travels as a display pair since D22; the address
    // stays in the column and never reaches the response.
    assert.deepStrictEqual(created.createdBy, {
      id: null,
      displayName: 'Alice',
    });

    const list = await listPresentationVersions(storageScope, deckId);
    assert.strictEqual(list.length, 1, 'one version listed');
    assert.strictEqual(list[0].id, created.id);
    assert.strictEqual(list[0].reason, 'manual');
    // The PostgreSQL summary is column-projected — it carries revision, not the
    // file backend's derived slideCount.
    assert.strictEqual(list[0].revision, 7);
    assert.strictEqual(list[0].label, 'checkpoint');

    const full = await getPresentationVersion(storageScope, deckId, created.id);
    assert.ok(full, 'full version fetched');
    assert.strictEqual(full.id, created.id);
    assert.ok(
      full.presentation,
      'full version carries the presentation payload',
    );
    assert.strictEqual(full.presentation.title, 'My deck');
    assert.deepStrictEqual(full.presentation.slides, pres.slides);
  });

  it('prunes through the adapter without dropping recent snapshots', async () => {
    // Retention keeps recent snapshots; this proves the wire-through works and
    // the single manual snapshot survives.
    await prunePresentationVersions(storageScope, deckId);
    const list = await listPresentationVersions(storageScope, deckId);
    assert.strictEqual(list.length, 1, 'recent manual snapshot retained');
  });

  it('keeps a language backup committed while pruning is in progress', async () => {
    const presentationId = await seedPresentation(db);
    await db
      .insertInto('presentation_versions')
      .values([
        storedVersion(presentationId, '2025-01-01'),
        storedVersion(presentationId, '2025-02-01'),
      ])
      .execute();
    const backupDeck = {
      id: presentationId,
      title: 'Bilingual deck',
      revision: 3,
      slides: [],
      i18n: {
        active: 'nl',
        dominant: 'nl',
        versions: {
          nl: { title: 'Nederlandse titel', slides: [] },
          'en-GB': { title: 'English title', slides: [] },
        },
      },
    };

    // Let PostgreSQL finish the first prune statement, then commit a backup
    // in a separate transaction before resolving that result to the pruner.
    // A separate keep-list SELECT would now hand back stale exclusions.
    let writingBackup = false;
    let backup;
    const interleavedDb = db.withPlugin({
      transformQuery: ({ node }) => node,
      async transformResult({ result }) {
        if (!writingBackup) {
          writingBackup = true;
          backup = await createPresentationVersion(
            storageScope,
            presentationId,
            backupDeck,
            { reason: LANGUAGE_REMOVAL_REASON },
          );
        }
        return result;
      },
    });

    let deleted;
    __setTestDb(interleavedDb);
    try {
      deleted = await prunePresentationVersions(storageScope, presentationId, {
        keep: 1,
      });
    } finally {
      __setTestDb(db);
    }

    assert.ok(backup, 'the overlapping write returned a backup');
    const readable = await getPresentationVersion(
      storageScope,
      presentationId,
      backup.id,
    );
    assert.ok(readable, 'the concurrent backup survives pruning');
    assert.strictEqual(readable.reason, LANGUAGE_REMOVAL_REASON);
    assert.deepStrictEqual(
      readable.presentation.i18n.versions['en-GB'],
      backupDeck.i18n.versions['en-GB'],
    );
    assert.strictEqual(deleted, 1);
    assert.strictEqual(
      (await listPresentationVersions(storageScope, presentationId)).length,
      2,
    );
  });

  it('prunes only the requested deck and organization, breaking ties by id', async () => {
    const presentationId = await seedPresentation(db);
    const otherDeck = await seedPresentation(db);
    const { id: otherOrg } = await db
      .insertInto('organizations')
      .values({ name: 'Other Org', slug: 'other-org' })
      .returning('id')
      .executeTakeFirstOrThrow();
    const keepId = '00000000-0000-4000-8000-000000000003';
    await db
      .insertInto('presentation_versions')
      .values([
        storedVersion(presentationId, '2025-02-01', {
          id: '00000000-0000-4000-8000-000000000002',
        }),
        storedVersion(presentationId, '2025-02-01', { id: keepId }),
        storedVersion(presentationId, '2025-01-01'),
        storedVersion(otherDeck, '2025-03-01'),
        // The schema allows an independent organization on a version row.
        storedVersion(presentationId, '2025-03-01', {
          organization_id: otherOrg,
        }),
      ])
      .execute();

    const prune = () =>
      prunePresentationVersions(storageScope, presentationId, { keep: 1 });
    assert.strictEqual(await prune(), 2);
    assert.deepStrictEqual(
      (await listPresentationVersions(storageScope, presentationId)).map(
        ({ id }) => id,
      ),
      [keepId],
    );
    assert.strictEqual(await prune(), 0);
    assert.strictEqual(
      (await listPresentationVersions(storageScope, otherDeck)).length,
      1,
    );
    assert.strictEqual(
      (
        await listPresentationVersions(
          otherOrganizationScope(null, otherOrg),
          presentationId,
        )
      ).length,
      1,
    );
  });
});
