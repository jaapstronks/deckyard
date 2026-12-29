/**
 * How long ago, with the exact moment within reach.
 *
 * A list shows "3 days ago" (`formatRelativeTime`), and the reader still has to
 * be able to ask when exactly. A `title` alone answers a mouse only, so the
 * exact date and time is also there as hidden text for a screen reader. The
 * screen of the item itself shows it in the open (`docs/developer/dates.md`).
 */

import { h } from './index.js';
import { formatFullDate, formatRelativeTime } from '../format/format-time.js';

/**
 * A `<time>` that reads "3 days ago" and carries the full date and time.
 *
 * @param {string|number|Date} value - ISO 8601 timestamp, epoch ms or a Date
 * @param {{class?: string}} [attrs]
 * @returns {HTMLElement|null} null for empty or invalid input
 */
export function timeAgo(value, { class: className } = {}) {
  const ago = formatRelativeTime(value);
  if (!ago) return null;
  const exact = formatFullDate(value, { time: true });
  return h(
    'time',
    {
      ...(className ? { class: className } : {}),
      datetime: new Date(value).toISOString(),
      title: exact,
    },
    [
      h('span', { 'aria-hidden': 'true', text: ago }),
      h('span', { class: 'sr-only', text: exact }),
    ],
  );
}
