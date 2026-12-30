/**
 * The views-per-day queries and the API usage history give the stored day,
 * against real PostgreSQL, with the server in Europe/Amsterdam and in UTC
 * (DY-937).
 *
 * The driver hands a `date` back as a `Date` at the server's local midnight.
 * Read in UTC that is the day before east of Greenwich, so in Amsterdam the
 * chart put every view one day early and the usage history went out as
 * `2026-12-28T23:00:00.000Z`. The double returns strings and cannot show it.
 *
 * Run with: DATABASE_URL=… npm run test:pg
 */

import { after, afterEach, before, beforeEach, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

import {
  closeTestDb,
  openTestDb,
  pgDescribe,
  truncate,
} from './helpers/harness.js';
import { seedDefaultOrganization, seedPresentation } from './helpers/seed.js';
import {
  getDashboardTimeline,
  getPresentationAnalyticsOverview,
} from '../../server/storage/analytics/index.js';
import { getUsageHistory } from '../../server/storage/api-usage.js';

const OWNER = 'owner@example.test';
const DAY_MS = 24 * 60 * 60 * 1000;
const machineZone = process.env.TZ;

pgDescribe('a date column is the stored day (real PostgreSQL)', () => {
  /** @type {import('kysely').Kysely<any>} */
  let db;
  let organizationId;
  let presentationId;
  let apiKeyId;
  /** Three days back: inside every window, in every zone. */
  let day;

  before(async () => {
    db = await openTestDb();
  });

  after(async () => {
    await closeTestDb(db);
  });

  beforeEach(async () => {
    await truncate(db, 'organizations', 'presentations', 'api_keys');
    organizationId = await seedDefaultOrganization(db);
    presentationId = await seedPresentation(db);
    await db
      .updateTable('presentations')
      .set({ owner_email: OWNER })
      .where('id', '=', presentationId)
      .execute();

    day = new Date(Date.now() - 3 * DAY_MS).toISOString().slice(0, 10);
    // Noon UTC is the same calendar day for a database in either zone.
    const at = `${day}T12:00:00Z`;
    await db
      .insertInto('view_sessions')
      .values({
        presentation_id: presentationId,
        session_token: crypto.randomBytes(32).toString('hex'),
        source_type: 'share_link',
        viewer_type: 'anonymous',
        device_id: crypto.randomUUID(),
        started_at: at,
        last_activity_at: at,
        duration_seconds: 60,
      })
      .execute();

    const key = await db
      .insertInto('api_keys')
      .values({
        owner_email: OWNER,
        name: 'pg-test key',
        key_prefix: 'dk_test',
        key_hash: 'x'.repeat(64),
      })
      .returning('id')
      .executeTakeFirstOrThrow();
    apiKeyId = key.id;
    await db
      .insertInto('api_usage_daily')
      .values({ api_key_id: apiKeyId, date: day, request_count: 4 })
      .execute();
  });

  afterEach(() => {
    if (machineZone === undefined) delete process.env.TZ;
    else process.env.TZ = machineZone;
  });

  for (const zone of ['Europe/Amsterdam', 'UTC']) {
    it(`with the server in ${zone}`, async () => {
      process.env.TZ = zone;
      const scope = {
        repoRoot: process.cwd(),
        organizationId,
        actorEmail: OWNER,
      };

      const overview = await getPresentationAnalyticsOverview(
        scope,
        presentationId,
      );
      assert.deepEqual(overview.viewsByDay, [{ date: day, views: 1 }]);

      const timeline = await getDashboardTimeline(scope, OWNER, organizationId);
      assert.deepEqual(timeline, [{ date: day, views: 1, uniqueViewers: 1 }]);

      const usage = await getUsageHistory(apiKeyId);
      assert.deepEqual(
        usage.history.map((row) => [row.date, row.requestCount]),
        [[day, 4]],
      );
    });
  }
});
