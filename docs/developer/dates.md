# Dates and times on screen

One rule for every date and time a reader sees, on screen and in a mail. The place decides the form, and there are three. What they look like is in one module, `shared/date-forms.js`; nothing else formats a date. The interface calls them through `client/lib/format/format-time.js`, which adds the UI locale. The server calls the shared module itself, see [In a mail](#in-a-mail).

## The three forms

| Form             | Where                                                                                                                           | Function                                          | Reads                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1. How long ago  | A list in the app: decks, library items                                                                                         | `formatRelativeTime(value)`                       | just now · 5 minutes ago · 3 hours ago · yesterday · 6 days ago · 22 Dec · 22 Dec 2025 |
| 2. Day and time  | A conversation, a log, and a row that has no screen of its own: comments, notifications, activity, versions, API keys, sign-ins | `formatDayTime(value)`                            | today 14:05 · yesterday 09:12 · 22 Dec, 14:05 · 22 Dec 2025, 14:05                     |
| 3. The full date | The screen of one item, and a table that compares dates                                                                         | `formatFullDate(value, { time, short, weekday })` | 22 December 2026 · 22 December 2026 at 14:05 · 22 Dec 2026 · Tuesday, 22 December 2026 |

`formatShortDate(value)` is the short date on its own, "22 Dec", with the year when it is not the current one. It is for a chart axis and for a date inside a sentence, where "3 days ago" does not read.

Pick by the place, not by the space you have:

- **A list says how long ago, without a time.** From seven calendar days back it shows a date, because "23 days ago" asks the reader to count.
- **A conversation or a log says the day and the time.** Two comments from "2 hours ago" cannot be told apart, and a log is read to find out when.
- **A row with no screen of its own says the day and the time too.** There is nowhere else to look it up.
- **The screen of one item says the full date**, with the time when the time matters. A table that compares dates takes `short: true`, so every row has the same shape, year included.

## What holds everywhere

- **A month is a word.** "22-12-2026", "12/22" and "15-1" appear nowhere. Finnish has no abbreviated month in a date, so its short forms carry the full name; the module handles that.
- **The reader's calendar day counts, not blocks of 24 hours.** Something from 23:59 last night is "yesterday" at 00:20, and something from 39 hours back is two days ago, not "yesterday". Only within the hour do minutes count on across midnight ("30 minutes ago").
- **The reader's time zone.** A moment is shown in the zone of the browser. A stored calendar day without a time (`2026-12-22`, a usage day) is that day for everyone; the module reads it in UTC, so it does not slide to the 21st west of Greenwich.
- **A moment slightly ahead is "just now"** in form 1. A list holds what has happened, so a time up to an hour ahead means the reader's clock runs behind the server's. Further ahead it is a date.
- **English is European English** (`en-GB`): 22 December, 14:05. The locale code `en` alone gives "December 22" and a 12-hour clock.
- **The wording is the platform's.** Plurals and the words for yesterday and tomorrow come from CLDR through `Intl`. The one translated word is "just now" (`common.time.justNow`), because `Intl` only has "now".

## The exact moment stays within reach

"3 days ago" is enough to scan a list, and the reader must still be able to ask when exactly. A `title` alone answers a mouse only. Use `timeAgo(value)` from `client/lib/dom/time-ago.js`: a `<time>` element with the machine-readable moment in `datetime`, the full date and time in `title` for a pointer, and the same text for a screen reader, which hears the exact moment instead of the relative one.

```js
import { timeAgo } from '../../lib/dom/time-ago.js';

h('div', { class: 'presentation-author-info' }, [name, timeAgo(deck.modified)]);
```

The screen of the item itself then says it in the open, for a reader with a keyboard or a touch screen and no screen reader: a deck's exact last change stands at the top of its Versions dialog in the editor.

Forms 2 and 3 already say the moment in the open and need none of this. Text that cannot hold an element, such as the message of `confirmModal()`, therefore takes form 2: the decks named there when an image is deleted.

## In a mail

The server has no interface language: the locale is the recipient's, from `resolveRecipientLocale()`. The shared forms are `relativeTime`, `dayTime`, `fullDate` and `shortDate`; each takes the locale as its second argument and refuses to run without one.

```js
import { shortDate } from '../../shared/date-forms.js';

shortDate(weekStart, locale, { now: weekEnd }); // nl "22 dec", en "22 Dec"
```

- **A mail is read later than it is written**, so "yesterday" and "3 hours ago" do not belong in it. Use a date.
- **The zone is the server's**, because the recipient's is not known.
- **Storage passes a moment, not a text.** The weekly digest gets the ends of its week as ISO timestamps, and `server/services/digest-generation.js` writes them in the language of the mail.

## Adding a date

1. Decide the place: list, conversation or log, or the screen of one item.
2. Call the form for it. Pass the stored value as it is: an ISO timestamp, a stored calendar day, epoch milliseconds or a `Date`. Empty or invalid input gives an empty string.
3. Do not pass `Intl` options and do not call `toLocaleDateString`, `toLocaleTimeString` or `Intl.DateTimeFormat` yourself. The forms are a closed set on purpose: the old `formatDate` passed any option through, and every view chose a shape of its own. `tests/no-time-formatter-aliases.test.js` holds that.
4. If no form fits, the rule is missing a place. Add the form to `shared/date-forms.js` and its wrapper to `format-time.js`, with its cases in `tests/format-time.test.js`, and a row to the table above.

A duration ("2:30", "45s") is not a date: `formatDuration` in `client/lib/format/analytics-format.js`.

## Tests

`tests/format-time.test.js` pins the forms in Dutch and English with a fixed clock and a named zone: a minute, an hour, midnight, seven days, the turn of the year, both daylight-saving changes and a reader in another zone. It also walks all twelve interface languages for a month in digits. A new case takes `{ timeZone, now }`, so it never depends on the machine it runs on.
