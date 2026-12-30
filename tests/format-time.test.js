/**
 * Dates and times on screen follow one rule (`docs/developer/dates.md`).
 *
 * The three formatters this module replaced each wrote a month in digits
 * ("22-12-2026", "15-1"), counted a day as 24 hours, so something from 47
 * hours back read "yesterday" on the day after that, and gave English the
 * American order. Pinned here with a fixed clock, in Dutch and English:
 *
 *   1. **How long ago** at its edges: a minute, an hour, midnight, seven
 *      calendar days, the turn of the year and a clock that runs behind.
 *   2. **Day and time**, back and ahead.
 *   3. **The full date**, long, short, with a time and with a weekday.
 *   4. **The reader's zone decides the day**, also across the daylight-saving
 *      change, and a stored calendar day stays that day in every zone.
 *   5. **No month in digits**, in any of the twelve interface languages.
 *   6. **Every language has its own word for "just now"**; plurals stay
 *      CLDR's.
 *   7. `timeAgo()` keeps the exact moment within reach without a mouse.
 *
 * Run with: node --test tests/format-time.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/',
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.CustomEvent = dom.window.CustomEvent;

// The real dictionaries, read from disk: "just now" is a translated word.
globalThis.fetch = async (url) => {
  const file = path.join(repoRoot, String(url).split('?')[0]);
  if (!String(url).startsWith('/client/i18n/') || !fs.existsSync(file)) {
    return { ok: false, status: 404, json: async () => ({}) };
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { ok: true, status: 200, json: async () => data };
};

const { setUiLocale } = await import('../client/lib/ui-i18n.js');
const { formatRelativeTime, formatDayTime, formatFullDate, formatShortDate } =
  await import('../client/lib/format/format-time.js');
const { timeAgo } = await import('../client/lib/dom/time-ago.js');
const { LOCALE_IDS } = await import('../scripts/lib/i18n-locales.js');

const AMSTERDAM = 'Europe/Amsterdam';
/** The reader's clock for most cases: Tuesday 29 December 2026, 15:00. */
const NOW = '2026-12-29T15:00:00+01:00';

/** `Intl` separates with narrow and no-break spaces; compare as plain ones. */
const plain = (text) => text.replace(/[\u2009\u202f\u00a0]/g, ' ');

const useLocale = (locale) =>
  setUiLocale(locale, { persist: false, announce: false });

/**
 * Assert one formatter call in Dutch and in English.
 * @param {Function} format
 * @param {string} iso
 * @param {string} nl
 * @param {string} en
 * @param {object} [options]
 */
async function both(format, iso, nl, en, options = {}) {
  const opts = { timeZone: AMSTERDAM, now: NOW, ...options };
  await useLocale('nl');
  assert.equal(plain(format(iso, opts)), nl, `nl ${iso}`);
  await useLocale('en');
  assert.equal(plain(format(iso, opts)), en, `en ${iso}`);
}

test('how long ago: just now, minutes and hours within today', async () => {
  const ago = formatRelativeTime;
  await both(ago, '2026-12-29T14:59:30+01:00', 'zojuist', 'just now');
  await both(ago, '2026-12-29T14:59:01+01:00', 'zojuist', 'just now');
  await both(
    ago,
    '2026-12-29T14:59:00+01:00',
    '1 minuut geleden',
    '1 minute ago',
  );
  await both(
    ago,
    '2026-12-29T14:55:00+01:00',
    '5 minuten geleden',
    '5 minutes ago',
  );
  await both(
    ago,
    '2026-12-29T14:00:01+01:00',
    '59 minuten geleden',
    '59 minutes ago',
  );
  await both(ago, '2026-12-29T14:00:00+01:00', '1 uur geleden', '1 hour ago');
  await both(ago, '2026-12-29T12:00:00+01:00', '3 uur geleden', '3 hours ago');
  await both(
    ago,
    '2026-12-29T00:00:00+01:00',
    '15 uur geleden',
    '15 hours ago',
  );
});

test('how long ago: a reader whose clock runs behind reads "just now"', async () => {
  const ago = formatRelativeTime;
  await both(ago, '2026-12-29T15:01:30+01:00', 'zojuist', 'just now');
  await both(ago, '2026-12-29T15:05:00+01:00', 'zojuist', 'just now');
  await both(ago, '2026-12-29T15:59:59+01:00', 'zojuist', 'just now');
  // Also when the server is already on the next day.
  await both(ago, '2026-12-30T00:03:00+01:00', 'zojuist', 'just now', {
    now: '2026-12-29T23:58:00+01:00',
  });
  // An hour or more ahead is no slow clock: a date.
  await both(ago, '2026-12-29T16:00:00+01:00', '29 dec', '29 Dec');
});

test('how long ago: the calendar day counts, not blocks of 24 hours', async () => {
  const ago = formatRelativeTime;
  // A minute before midnight is yesterday, fifteen hours back or not.
  await both(ago, '2026-12-28T23:59:00+01:00', 'gisteren', 'yesterday');
  // 39 hours back is the day before yesterday; the old formatter said "yesterday".
  await both(ago, '2026-12-27T23:59:00+01:00', 'eergisteren', '2 days ago');
  await both(ago, '2026-12-26T09:00:00+01:00', '3 dagen geleden', '3 days ago');
});

test('how long ago: within the hour minutes count on across midnight', async () => {
  const night = { now: '2026-12-29T00:20:00+01:00' };
  const ago = formatRelativeTime;
  await both(
    ago,
    '2026-12-28T23:50:00+01:00',
    '30 minuten geleden',
    '30 minutes ago',
    night,
  );
  await both(ago, '2026-12-28T23:00:00+01:00', 'gisteren', 'yesterday', night);
});

test('how long ago: from seven calendar days back it is a date', async () => {
  const ago = formatRelativeTime;
  await both(ago, '2026-12-23T00:00:00+01:00', '6 dagen geleden', '6 days ago');
  await both(ago, '2026-12-22T23:59:00+01:00', '22 dec', '22 Dec');
  await both(ago, '2026-12-01T09:00:00+01:00', '1 dec', '1 Dec');
});

test('how long ago: another year carries its number', async () => {
  const ago = formatRelativeTime;
  await both(ago, '2025-12-22T09:00:00+01:00', '22 dec 2025', '22 Dec 2025');
  // Just past New Year last week stays relative, older gets the year.
  const january = { now: '2027-01-02T12:00:00+01:00' };
  await both(
    ago,
    '2026-12-30T12:00:00+01:00',
    '3 dagen geleden',
    '3 days ago',
    january,
  );
  await both(
    ago,
    '2026-12-31T23:30:00+01:00',
    'eergisteren',
    '2 days ago',
    january,
  );
  await both(
    ago,
    '2026-12-20T12:00:00+01:00',
    '20 dec 2026',
    '20 Dec 2026',
    january,
  );
});

test('day and time: today, yesterday, tomorrow, then a date with the time', async () => {
  const at = formatDayTime;
  await both(at, '2026-12-29T14:05:00+01:00', 'vandaag 14:05', 'today 14:05');
  await both(at, '2026-12-29T00:00:00+01:00', 'vandaag 00:00', 'today 00:00');
  await both(
    at,
    '2026-12-28T09:12:00+01:00',
    'gisteren 09:12',
    'yesterday 09:12',
  );
  await both(at, '2026-12-27T23:59:00+01:00', '27 dec, 23:59', '27 Dec, 23:59');
  await both(at, '2026-12-22T14:05:00+01:00', '22 dec, 14:05', '22 Dec, 14:05');
  await both(
    at,
    '2025-12-22T14:05:00+01:00',
    '22 dec 2025, 14:05',
    '22 Dec 2025, 14:05',
  );
  await both(at, '2026-12-30T09:00:00+01:00', 'morgen 09:00', 'tomorrow 09:00');
  await both(
    at,
    '2027-01-04T09:00:00+01:00',
    '4 jan 2027, 09:00',
    '4 Jan 2027, 09:00',
  );
});

test('the full date: long, short, with a time and with a weekday', async () => {
  const full = formatFullDate;
  const iso = '2026-12-22T14:05:00+01:00';
  await both(full, iso, '22 december 2026', '22 December 2026');
  await both(full, iso, '22 dec 2026', '22 Dec 2026', { short: true });
  await both(
    full,
    iso,
    '22 december 2026 om 14:05',
    '22 December 2026 at 14:05',
    { time: true },
  );
  await both(
    full,
    iso,
    'dinsdag 22 december 2026',
    'Tuesday, 22 December 2026',
    { weekday: true },
  );
  await both(full, iso, '22 dec 2026, 14:05', '22 Dec 2026, 14:05', {
    short: true,
    time: true,
  });
});

test('the short date: day and month name, the year only when it differs', async () => {
  const short = formatShortDate;
  await both(short, '2026-12-22T14:05:00+01:00', '22 dec', '22 Dec');
  await both(short, '2025-12-22T14:05:00+01:00', '22 dec 2025', '22 Dec 2025');
  await both(short, '2026-12-22T14:05:00+01:00', 'di 22 dec', 'Tue 22 Dec', {
    weekday: true,
  });
});

test('daylight saving: the day of 23 hours and the day of 25', async () => {
  const ago = formatRelativeTime;
  const at = formatDayTime;
  // 29 March 2026: 02:00 becomes 03:00 in Amsterdam.
  const spring = { now: '2026-03-29T12:00:00+02:00' };
  await both(ago, '2026-03-28T12:30:00+01:00', 'gisteren', 'yesterday', spring);
  await both(
    ago,
    '2026-03-29T00:15:00+01:00',
    '10 uur geleden',
    '10 hours ago',
    spring,
  );
  await both(
    at,
    '2026-03-29T03:30:00+02:00',
    'vandaag 03:30',
    'today 03:30',
    spring,
  );
  await both(
    at,
    '2026-03-29T01:30:00+01:00',
    'vandaag 01:30',
    'today 01:30',
    spring,
  );
  // Seven calendar days back across the change is still seven days.
  await both(ago, '2026-03-22T23:00:00+01:00', '22 mrt', '22 Mar', spring);
  await both(
    ago,
    '2026-03-23T00:30:00+01:00',
    '6 dagen geleden',
    '6 days ago',
    spring,
  );
  // 25 October 2026: 03:00 becomes 02:00, so 02:30 happens twice.
  const autumn = { now: '2026-10-26T00:30:00+01:00' };
  await both(
    at,
    '2026-10-25T02:30:00+02:00',
    'gisteren 02:30',
    'yesterday 02:30',
    autumn,
  );
  await both(
    at,
    '2026-10-25T02:30:00+01:00',
    'gisteren 02:30',
    'yesterday 02:30',
    autumn,
  );
  await both(
    ago,
    '2026-10-24T23:45:00+02:00',
    'eergisteren',
    '2 days ago',
    autumn,
  );
});

test("the reader's zone decides the day and the time", async () => {
  const moment = '2026-12-29T01:30:00Z';
  const newYork = { timeZone: 'America/New_York' };
  const tokyo = { timeZone: 'Asia/Tokyo' };
  await both(formatDayTime, moment, 'vandaag 02:30', 'today 02:30');
  await both(
    formatDayTime,
    moment,
    'gisteren 20:30',
    'yesterday 20:30',
    newYork,
  );
  await both(formatDayTime, moment, 'vandaag 10:30', 'today 10:30', tokyo);
  await both(formatRelativeTime, moment, '12 uur geleden', '12 hours ago');
  await both(formatRelativeTime, moment, 'gisteren', 'yesterday', newYork);
  await both(
    formatFullDate,
    moment,
    '28 december 2026 om 20:30',
    '28 December 2026 at 20:30',
    {
      ...newYork,
      time: true,
    },
  );
  // The year is the reader's too: New Year's Eve in New York, 1 January in Tokyo.
  const newYear = { now: '2027-01-01T03:00:00Z' };
  await both(formatShortDate, '2026-12-30T12:00:00Z', '30 dec', '30 Dec', {
    ...newYork,
    ...newYear,
  });
  await both(
    formatShortDate,
    '2026-12-30T12:00:00Z',
    '30 dec 2026',
    '30 Dec 2026',
    {
      ...tokyo,
      ...newYear,
    },
  );
});

test('a stored calendar day stays that day in every zone', async () => {
  for (const timeZone of [
    'America/Los_Angeles',
    AMSTERDAM,
    'Pacific/Auckland',
  ]) {
    await both(formatFullDate, '2026-12-22', '22 dec 2026', '22 Dec 2026', {
      timeZone,
      short: true,
    });
    await both(formatShortDate, '2026-12-22', 'di 22 dec', 'Tue 22 Dec', {
      timeZone,
      weekday: true,
    });
  }
});

test('without options the clock is Date.now() and the zone the reader\u2019s own', async () => {
  const realNow = Date.now;
  Date.now = () => Date.parse(NOW);
  try {
    await useLocale('nl');
    assert.equal(
      formatRelativeTime('2026-12-29T14:55:00+01:00'),
      '5 minuten geleden',
    );
    assert.equal(formatRelativeTime(Date.parse(NOW) - 20_000), 'zojuist');
    assert.equal(
      formatRelativeTime(new Date('2026-12-29T14:30:00+01:00')),
      '30 minuten geleden',
    );
  } finally {
    Date.now = realNow;
  }
});

test('empty or invalid input gives an empty string', async () => {
  await useLocale('en');
  for (const format of [
    formatRelativeTime,
    formatDayTime,
    formatFullDate,
    formatShortDate,
  ]) {
    assert.equal(format(''), '');
    assert.equal(format(null), '');
    assert.equal(format(undefined), '');
    assert.equal(format('not a date'), '');
  }
  assert.equal(timeAgo(''), null);
  assert.equal(timeAgo('not a date'), null);
});

test('no interface language writes a month in digits', async () => {
  // Day and year are digits; a month in digits would add a third number, or a
  // digit glued to a separator ("22.12.", "22/12").
  const iso = '2026-12-22T14:05:00+01:00';
  const old = '2025-03-04T09:07:00+01:00';
  const opts = { timeZone: AMSTERDAM, now: NOW };
  for (const locale of LOCALE_IDS) {
    await useLocale(locale);
    const dates = [
      formatRelativeTime(iso, opts),
      formatRelativeTime(old, opts),
      formatShortDate(iso, opts),
      formatShortDate(old, { ...opts, weekday: true }),
      formatFullDate(iso, opts),
      formatFullDate(old, { ...opts, short: true }),
      formatFullDate(old, { ...opts, weekday: true }),
    ];
    for (const text of dates) {
      assert.ok(
        (text.match(/\d+/g) || []).length <= 2 && /\p{L}{3}/u.test(text),
        `${locale}: "${text}" has no month name`,
      );
    }
    const timed = [
      formatDayTime(iso, opts),
      formatDayTime(old, opts),
      formatFullDate(old, { ...opts, time: true }),
      formatFullDate(old, { ...opts, short: true, time: true }),
    ];
    for (const text of timed) {
      // Day, hour, minute and at most a year.
      assert.ok(
        (text.match(/\d+/g) || []).length <= 4 && /\p{L}{3}/u.test(text),
        `${locale}: "${text}" has no month name`,
      );
    }
  }
});

test('every interface language has its own word for "just now"', async () => {
  const opts = { timeZone: AMSTERDAM, now: NOW };
  const words = new Map();
  for (const locale of LOCALE_IDS) {
    await useLocale(locale);
    words.set(locale, formatRelativeTime('2026-12-29T14:59:30+01:00', opts));
  }
  assert.equal(words.get('en'), 'just now');
  assert.equal(words.get('nl'), 'zojuist');
  for (const [locale, word] of words) {
    if (locale !== 'en') {
      assert.notEqual(word, 'just now', `${locale} falls back to English`);
    }
  }
});

test('plurals follow the language: Polish takes the CLDR form per count', async () => {
  const opts = { timeZone: AMSTERDAM, now: NOW };
  await useLocale('pl');
  assert.equal(
    formatRelativeTime('2026-12-29T13:00:00+01:00', opts),
    '2 godziny temu',
  );
  assert.equal(
    formatRelativeTime('2026-12-29T10:00:00+01:00', opts),
    '5 godzin temu',
  );
});

test('timeAgo keeps the exact moment within reach without a mouse', async () => {
  // `timeAgo` reads in the zone of the machine, so both moments are local ones:
  // three calendar days apart wherever the suite runs.
  const now = new Date(2026, 11, 29, 15).getTime();
  const realNow = Date.now;
  Date.now = () => now;
  try {
    await useLocale('en');
    const iso = new Date(2026, 11, 26, 8).toISOString();
    const el = timeAgo(iso, { class: 'when' });
    const exact = formatFullDate(iso, { time: true });
    assert.equal(el.tagName, 'TIME');
    assert.equal(el.className, 'when');
    assert.equal(el.getAttribute('datetime'), iso);
    assert.equal(el.getAttribute('title'), exact);
    assert.match(plain(exact), /^26 December 2026 at \d{2}:\d{2}$/);
    const [shown, hidden] = el.children;
    // Sighted: "3 days ago". A screen reader: the exact moment, read once.
    assert.equal(shown.textContent, '3 days ago');
    assert.equal(shown.getAttribute('aria-hidden'), 'true');
    assert.equal(hidden.className, 'sr-only');
    assert.equal(hidden.textContent, exact);
  } finally {
    Date.now = realNow;
  }
});
