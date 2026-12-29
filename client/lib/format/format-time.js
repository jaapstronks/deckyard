/**
 * Dates and times on screen, in the UI locale: the one module the client
 * formats them with.
 *
 * The place decides the form (`docs/developer/dates.md`):
 *
 *   1. {@link formatRelativeTime}: how long ago, for a list in the app.
 *   2. {@link formatDayTime}: day and time, for a conversation, a log and a row
 *      that has no screen of its own.
 *   3. {@link formatFullDate}: the full date, for the screen of one item and a
 *      table that compares dates.
 *
 * {@link formatShortDate} is the short date forms 1 and 2 fall back on, for a
 * chart axis and a date inside a sentence.
 *
 * What each form looks like is in `shared/date-forms.js`, which the server's
 * mail uses too; this module adds the reader's language.
 */

import { getUiLocale, t } from '../ui-i18n.js';
import {
  dayTime,
  fullDate,
  relativeTime,
  shortDate,
} from '../../../shared/date-forms.js';

/** @typedef {import('../../../shared/date-forms.js').DateOptions} DateOptions */

/**
 * Form 1, how long ago: "just now", "3 hours ago", "yesterday", and from seven
 * calendar days back a date, "22 Dec". The reader can ask for the exact moment
 * through `timeAgo()` in `client/lib/dom/time-ago.js`.
 *
 * @param {string|number|Date} value - ISO 8601 timestamp, epoch ms or a Date
 * @param {DateOptions} [options]
 * @returns {string} '' for empty or invalid input
 */
export function formatRelativeTime(value, options) {
  return relativeTime(value, getUiLocale(), {
    ...options,
    justNow: t('common.time.justNow', 'just now'),
  });
}

/**
 * Form 2, day and time: "today 14:05", "yesterday 09:12", "22 Dec, 14:05".
 *
 * @param {string|number|Date} value - ISO 8601 timestamp, epoch ms or a Date
 * @param {DateOptions} [options]
 * @returns {string} '' for empty or invalid input
 */
export function formatDayTime(value, options) {
  return dayTime(value, getUiLocale(), options);
}

/**
 * Form 3, the full date: "22 December 2026"; `short` gives "22 Dec 2026",
 * `time` adds the time of day and `weekday` the day of the week.
 *
 * @param {string|number|Date} value - ISO 8601 timestamp, a stored calendar
 *   day (`2026-12-22`), epoch ms or a Date
 * @param {DateOptions & {short?: boolean, time?: boolean, weekday?: boolean}} [options]
 * @returns {string} '' for empty or invalid input
 */
export function formatFullDate(value, options) {
  return fullDate(value, getUiLocale(), options);
}

/**
 * The short date on its own: "22 Dec", in another year "22 Dec 2025", and with
 * `weekday` "Tue 22 Dec".
 *
 * @param {string|number|Date} value - ISO 8601 timestamp, a stored calendar
 *   day (`2026-12-22`), epoch ms or a Date
 * @param {DateOptions & {weekday?: boolean}} [options]
 * @returns {string} '' for empty or invalid input
 */
export function formatShortDate(value, options) {
  return shortDate(value, getUiLocale(), options);
}
