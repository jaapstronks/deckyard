/**
 * The date and time forms, for whoever reads them: the interface
 * (`client/lib/format/format-time.js`, in the UI locale) and the server's mail
 * (in the recipient's locale). Which form belongs where is in
 * `docs/developer/dates.md`.
 *
 * Every form takes the reader's locale as its second argument. There is no
 * default: a date without one would silently be in the wrong language.
 *
 * A month is always a word, the calendar day of the reader counts rather than
 * blocks of 24 hours, and English is European English.
 */

import { DEFAULT_UI_LOCALE } from './constants/ui-locale.js';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Days back from which form 1 shows a date instead of "6 days ago". */
const DAYS_AGO_LIMIT = 7;

/** How far ahead form 1 still reads a moment as "just now". */
const CLOCK_SKEW_LIMIT = HOUR;

/** A stored calendar day without a time: `2026-12-22`. */
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

// The tag `Intl` gets for the interface's English: day before month and a
// 24-hour clock.
// eslint-disable-next-line no-restricted-syntax -- a BCP 47 tag handed to Intl, not a deck language
const EUROPEAN_ENGLISH = 'en-GB';

/**
 * The `Intl` locale for a UI locale. `en` alone gives the American order
 * ("December 22", a 12-hour clock); the interface's English is European.
 * @param {string} locale
 * @returns {string}
 */
function intlLocale(locale) {
  return locale === DEFAULT_UI_LOCALE ? EUROPEAN_ENGLISH : locale;
}

// One formatter per (locale, zone, options); construction is not free and list
// views format a timestamp per row.
const dateFormatCache = new Map();
const relativeFormatCache = new Map();

function buildDateFormat(locale, timeZone, options) {
  try {
    return new Intl.DateTimeFormat(intlLocale(locale), {
      timeZone,
      ...options,
    });
  } catch {
    return new Intl.DateTimeFormat(EUROPEAN_ENGLISH, {
      timeZone,
      ...options,
    });
  }
}

function dateFormat(locale, timeZone, options) {
  const key = `${locale}|${timeZone || ''}|${JSON.stringify(options)}`;
  let fmt = dateFormatCache.get(key);
  if (!fmt) {
    fmt = buildDateFormat(locale, timeZone, options);
    // A month is a word. Finnish has no abbreviated month in a date, so its
    // short month comes out in digits ("22.12."); there the full name stands.
    if (options.month === 'short') {
      const month = fmt.formatToParts(0).find((part) => part.type === 'month');
      if (/^\d+$/.test(month?.value || '')) {
        fmt = buildDateFormat(locale, timeZone, { ...options, month: 'long' });
      }
    }
    dateFormatCache.set(key, fmt);
  }
  return fmt;
}

function relativeFormat(locale) {
  let fmt = relativeFormatCache.get(locale);
  if (!fmt) {
    const options = { numeric: 'auto', style: 'long' };
    try {
      fmt = new Intl.RelativeTimeFormat(intlLocale(locale), options);
    } catch {
      fmt = new Intl.RelativeTimeFormat(EUROPEAN_ENGLISH, options);
    }
    relativeFormatCache.set(locale, fmt);
  }
  return fmt;
}

/**
 * @typedef {object} DateOptions
 * @property {string} [timeZone] - IANA zone to read the moment in. Default: the
 *   reader's own. A stored calendar day (`2026-12-22`) is always read in UTC,
 *   so it stays the day that was stored.
 * @property {string|number|Date} [now] - The reader's clock. Default: the
 *   machine's. For a test, and for a text that is read later than it is
 *   written.
 */

/**
 * @param {string|number|Date} value
 * @param {string} locale
 * @param {DateOptions} options
 * @returns {{date: Date, time: number, timeZone: string|undefined,
 *   readerZone: string|undefined, now: number, locale: string}|null} null for
 *   empty or invalid input
 */
function resolve(value, locale, { timeZone, now } = {}) {
  if (!locale) throw new TypeError("A date form needs the reader's locale");
  if (value === null || value === undefined || value === '') return null;
  const date = new Date(value);
  const time = date.getTime();
  if (Number.isNaN(time)) return null;
  const dateOnly = typeof value === 'string' && DATE_ONLY.test(value);
  return {
    date,
    time,
    timeZone: dateOnly ? 'UTC' : timeZone,
    readerZone: timeZone,
    now: now === undefined ? Date.now() : new Date(now).getTime(),
    locale,
  };
}

/** The calendar day a moment falls on in a zone, as a day number. */
function dayNumber(time, timeZone) {
  const parts = dateFormat('en', timeZone, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(time);
  const read = (type) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(read('year'), read('month') - 1, read('day')) / DAY;
}

function yearOf(time, timeZone) {
  return new Date(dayNumber(time, timeZone) * DAY).getUTCFullYear();
}

/** "22 Dec", with the year when it is not the reader's current one. */
function writeShortDate(moment, extra = {}) {
  const sameYear =
    yearOf(moment.time, moment.timeZone) ===
    yearOf(moment.now, moment.readerZone);
  return dateFormat(moment.locale, moment.timeZone, {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
    ...extra,
  }).format(moment.date);
}

/** Whole calendar days from the reader's today: -1 is yesterday. */
function daysFromToday(moment) {
  return (
    dayNumber(moment.time, moment.timeZone) -
    dayNumber(moment.now, moment.readerZone)
  );
}

/**
 * Form 1, how long ago: "just now", "5 minutes ago", "3 hours ago",
 * "yesterday", "6 days ago"; from seven calendar days back a date, "22 Dec",
 * and in another year "22 Dec 2025". No time of day.
 *
 * For a list in the app.
 *
 * The wording comes from CLDR through `Intl.RelativeTimeFormat`: plurals and
 * the word for yesterday are the platform's. The one exception is "just now",
 * where `Intl` only has "now"; the caller passes its own translation.
 *
 * @param {string|number|Date} value - ISO 8601 timestamp, epoch ms or a Date
 * @param {string} locale - The reader's locale
 * @param {DateOptions & {justNow: string}} options - `justNow` is the
 *   translated word for anything under a minute old, or up to an hour ahead
 * @returns {string} '' for empty or invalid input
 */
export function relativeTime(value, locale, options) {
  const moment = resolve(value, locale, options);
  if (!moment) return '';
  const fmt = relativeFormat(moment.locale);
  const diff = moment.now - moment.time;
  const days = daysFromToday(moment);

  // A list holds what has happened, so a moment slightly ahead is the reader's
  // clock running behind the server's, not something that is still to come.
  if (diff < MINUTE && diff > -CLOCK_SKEW_LIMIT) return options.justNow;
  // Minutes count on across midnight; from an hour on the calendar day decides.
  if (diff > 0 && diff < HOUR) {
    return fmt.format(-Math.floor(diff / MINUTE), 'minute');
  }
  if (diff > 0 && days === 0) {
    return fmt.format(-Math.floor(diff / HOUR), 'hour');
  }
  if (days < 0 && days > -DAYS_AGO_LIMIT) return fmt.format(days, 'day');
  return writeShortDate(moment);
}

/**
 * Form 2, day and time: "today 14:05", "yesterday 09:12", "tomorrow 09:00";
 * further away "22 Dec, 14:05", and in another year "22 Dec 2025, 14:05".
 *
 * For a comment or message, a log, and a list whose rows have no screen of
 * their own (a notification, an API key).
 *
 * @param {string|number|Date} value - ISO 8601 timestamp, epoch ms or a Date
 * @param {string} locale - The reader's locale
 * @param {DateOptions} [options]
 * @returns {string} '' for empty or invalid input
 */
export function dayTime(value, locale, options) {
  const moment = resolve(value, locale, options);
  if (!moment) return '';
  const days = daysFromToday(moment);
  if (Math.abs(days) > 1) {
    return writeShortDate(moment, { hour: '2-digit', minute: '2-digit' });
  }
  const day = relativeFormat(moment.locale).format(days, 'day');
  const time = dateFormat(moment.locale, moment.timeZone, {
    timeStyle: 'short',
  }).format(moment.date);
  return `${day} ${time}`;
}

/**
 * Form 3, the full date: "22 December 2026".
 *
 * `time` adds the time of day, for the screen of one item ("22 December 2026
 * at 14:05"). `short` is the compact spelling with the year, "22 Dec 2026", for
 * a table that compares dates and wherever space is tight. `weekday` puts the
 * day of the week in front.
 *
 * @param {string|number|Date} value - ISO 8601 timestamp, a stored calendar
 *   day (`2026-12-22`), epoch ms or a Date
 * @param {string} locale - The reader's locale
 * @param {DateOptions & {short?: boolean, time?: boolean, weekday?: boolean}} [options]
 * @returns {string} '' for empty or invalid input
 */
export function fullDate(value, locale, options = {}) {
  const moment = resolve(value, locale, options);
  if (!moment) return '';
  const { short = false, time = false, weekday = false } = options;
  // Not `dateStyle: 'medium'` for the short spelling: German and others write
  // that one in digits ("22.12.2026").
  const shape = short
    ? {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(weekday ? { weekday: 'short' } : {}),
        ...(time ? { hour: '2-digit', minute: '2-digit' } : {}),
      }
    : {
        dateStyle: weekday ? 'full' : 'long',
        ...(time ? { timeStyle: 'short' } : {}),
      };
  return dateFormat(moment.locale, moment.timeZone, shape).format(moment.date);
}

/**
 * The short date on its own: "22 Dec", and in another year "22 Dec 2025".
 * `weekday` puts the abbreviated day of the week in front ("Tue 22 Dec").
 *
 * For a chart axis and a date inside a sentence. A list uses form 1, a table
 * that compares dates uses `fullDate` with `short: true`.
 *
 * @param {string|number|Date} value - ISO 8601 timestamp, a stored calendar
 *   day (`2026-12-22`), epoch ms or a Date
 * @param {string} locale - The reader's locale
 * @param {DateOptions & {weekday?: boolean}} [options]
 * @returns {string} '' for empty or invalid input
 */
export function shortDate(value, locale, options = {}) {
  const moment = resolve(value, locale, options);
  if (!moment) return '';
  return writeShortDate(moment, options.weekday ? { weekday: 'short' } : {});
}
