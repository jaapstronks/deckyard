/**
 * A `date` column reads as the stored day in every server time zone (DY-937).
 *
 * node-postgres turns a `date` into a `Date` at local midnight. The analytics
 * chart read it back through `toISOString()`, so a server in Amsterdam drew
 * every day one day early. Here the driver's own parser supplies the value;
 * the queries themselves run in `tests/pg/date-column-day.pgtest.js`.
 *
 * Run with: node --test tests/date-column-day.test.js
 */

import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';

import { dateColumnToDay } from '../server/storage/utils/index.js';

const parseDate = pg.types.getTypeParser(pg.types.builtins.DATE);
const machineZone = process.env.TZ;

afterEach(() => {
  if (machineZone === undefined) delete process.env.TZ;
  else process.env.TZ = machineZone;
});

for (const zone of [
  'UTC',
  'Europe/Amsterdam',
  'Pacific/Auckland',
  'Pacific/Honolulu',
]) {
  test(`the stored day survives a server in ${zone}`, () => {
    process.env.TZ = zone;
    // Winter, summer, both Dutch clock changes, and the turn of the year.
    for (const day of [
      '2026-12-29',
      '2026-07-01',
      '2026-03-29',
      '2026-10-25',
      '2027-01-01',
    ]) {
      const value = parseDate(day);
      assert.ok(value instanceof Date, 'the driver parses a date to a Date');
      assert.equal(dateColumnToDay(value), day);
    }
  });
}

test('a string is already the day', () => {
  assert.equal(dateColumnToDay('2026-12-29'), '2026-12-29');
  assert.equal(dateColumnToDay('2026-12-29T00:00:00.000Z'), '2026-12-29');
});
