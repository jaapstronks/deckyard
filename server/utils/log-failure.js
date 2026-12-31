/**
 * The one way a catch-all logs what it caught.
 *
 * @module server/utils/log-failure
 */

import { boundErrorText } from './error-bounds.js';
import { codeForStatus, getStatusCode } from './errors.js';

/** One bounded line: a line break in caller text must not forge a log line. */
function oneLine(text) {
  return boundErrorText(
    // eslint-disable-next-line no-control-regex
    String(text).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' '),
  );
}

/**
 * Log a caught error by whose fault it is. A 5xx is ours: the whole error goes
 * in, stack included. Anything below 500 is a refusal of what the caller sent:
 * one bounded line with status, code and sentence. Its stack only points at the
 * check that did its work, and its sentence may quote the request.
 *
 * @param {(...args: any[]) => void} write - The module's error logger.
 * @param {string} label - What failed, e.g. `Error handling POST /api/v1/x:`.
 * @param {*} err - The caught error.
 */
export function logFailure(write, label, err) {
  const status = getStatusCode(err);
  if (status >= 500) {
    write(oneLine(label), err);
    return;
  }
  const code = err?.code || codeForStatus(status);
  write(oneLine(`${label} ${status} ${code}: ${err?.message ?? ''}`));
}
