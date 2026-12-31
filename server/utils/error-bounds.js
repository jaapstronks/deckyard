/**
 * The one bound on error text that leaves the process.
 *
 * A refusal quotes what it refuses (`Unknown slide type: …`), so without a
 * bound the caller decides how long the answer and the log line are, up to the
 * request-body cap of 25 MB. Every emitter of an error answer shortens its
 * sentence here, and `logFailure()` (`log-failure.js`) its log line; the places
 * that throw stay free to quote.
 *
 * @module server/utils/error-bounds
 */

/** The longest error text, in UTF-16 units, that is passed on as it is. */
export const MAX_ERROR_TEXT = 2000;

const TAIL = 400;
const HEAD = MAX_ERROR_TEXT - TAIL - 100;

/**
 * Shorten an over-long text in the middle: a sentence often ends in what the
 * caller should send instead, so both ends stay readable.
 *
 * @template T
 * @param {T} text - Anything but an over-long string is returned unchanged.
 * @returns {T|string} At most {@link MAX_ERROR_TEXT} units.
 */
export function boundErrorText(text) {
  if (typeof text !== 'string' || text.length <= MAX_ERROR_TEXT) return text;
  const left = text.length - HEAD - TAIL;
  // `toWellFormed`: a cut may fall inside a surrogate pair.
  return `${text.slice(0, HEAD)} [… ${left} characters left out …] ${text.slice(-TAIL)}`.toWellFormed();
}

/**
 * {@link boundErrorText} for every string inside an envelope's `details`
 * (`errors`, a refused `field`, the `from` of a conversion). Keys, list lengths
 * and other values stay, so the registered shape does too.
 *
 * @param {*} value
 * @returns {*}
 */
export function boundErrorDetails(value) {
  if (Array.isArray(value)) return value.map(boundErrorDetails);
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, boundErrorDetails(v)]),
    );
  }
  return boundErrorText(value);
}
