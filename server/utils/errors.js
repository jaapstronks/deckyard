/**
 * Standardized error classes for consistent error handling.
 */

import { assertErrorDetails, locateDetails } from './error-details.js';
import { boundErrorDetails, boundErrorText } from './error-bounds.js';
import { reasonEntry } from '../storage/reasons.js';

/**
 * Default machine-code per HTTP status, for the canonical error envelope
 * (`{ ok:false, error:'<code>', message:'<human>' }`). Subclasses may override
 * by passing an explicit `code`.
 */
const STATUS_CODE_NAME = {
  400: 'bad_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  413: 'payload_too_large',
  422: 'unprocessable',
  423: 'locked',
  429: 'rate_limited',
  500: 'internal_error',
  502: 'bad_gateway',
  503: 'service_unavailable',
};

/** @param {number} status @returns {string} */
export function codeForStatus(status) {
  return (
    STATUS_CODE_NAME[status] || (status >= 500 ? 'internal_error' : 'error')
  );
}

/**
 * Base application error with HTTP status code support.
 */
export class AppError extends Error {
  /**
   * @param {string} message - Error message
   * @param {number} [statusCode=500] - HTTP status code
   * @param {object} [details] - Additional error details
   * @param {string} [code] - Machine-readable snake_case code (defaults from status)
   */
  constructor(message, statusCode = 500, details = null, code = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    this.code = code || codeForStatus(statusCode);
    Error.captureStackTrace?.(this, this.constructor);
  }

  /**
   * Serialize into the canonical envelope. `details` is typed by `code` (D78);
   * this is one of the register's two enforcement points, alongside
   * `jsonError()` — see [`error-details.js`](error-details.js).
   * @returns {{ok: false, error: string, message: string, details?: Object}}
   */
  toJSON() {
    if (this.details) assertErrorDetails(this.code, this.details);
    return {
      ok: false,
      error: this.code,
      message: boundErrorText(this.message),
      ...(this.details ? { details: boundErrorDetails(this.details) } : {}),
    };
  }
}

/**
 * 400 Bad Request - Invalid input or parameters.
 */
export class ValidationError extends AppError {
  constructor(message = 'Invalid input', details = null) {
    super(message, 400, details);
  }
}

/**
 * 401 Unauthorized - Authentication required.
 */
export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized', details = null) {
    super(message, 401, details);
  }
}

/**
 * 403 Forbidden - Access denied.
 */
export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden', details = null) {
    super(message, 403, details);
  }
}

/**
 * 404 Not Found - Resource does not exist.
 */
export class NotFoundError extends AppError {
  constructor(message = 'Not found', details = null) {
    super(message, 404, details);
  }
}

/**
 * 409 Conflict - Resource state conflict (e.g., concurrent edits).
 */
export class ConflictError extends AppError {
  constructor(message = 'Conflict', details = null) {
    super(message, 409, details);
  }
}

/**
 * The one way to build the `conflict` 409 a stale `If-Match` loses with: the
 * details always carry the stored copy it lost against (`id`, `revision`,
 * `modified`, `updatedBy` - the D22 display pair, `null` when nobody is
 * recorded), plus
 * `conflictingSlides` when the slide-level merge is what failed. Payload
 * register: `PAYLOAD_KEYS.conflict` in `server/utils/error-details.js`.
 *
 * @param {string} message
 * @param {{ id: string, revision: number, modified: string, updatedBy?: { id: string|null, displayName: string }|null }} stored
 * @param {{ conflictingSlides?: string[] }} [opts]
 * @returns {ConflictError}
 */
export function revisionConflict(message, stored, { conflictingSlides } = {}) {
  // The four stored-copy keys stay a literal so the details-register guard
  // (tests/error-details-register-guard.test.js) can read them statically.
  const err = new ConflictError(message, {
    id: stored.id,
    revision: stored.revision,
    modified: stored.modified,
    updatedBy: stored.updatedBy || null,
  });
  if (conflictingSlides) err.details.conflictingSlides = conflictingSlides;
  return err;
}

/**
 * 423 Locked - Resource is locked by another user.
 */
export class LockedError extends AppError {
  constructor(message = 'Resource is locked', details = null) {
    super(message, 423, details);
  }
}

/**
 * 422 Unprocessable Entity - Valid syntax but cannot process.
 */
export class UnprocessableError extends AppError {
  constructor(message = 'Cannot process request', details = null) {
    super(message, 422, details);
  }
}

/**
 * 429 Too Many Requests - Rate limit exceeded.
 */
export class RateLimitError extends AppError {
  constructor(message = 'Too many requests', details = null) {
    super(message, 429, details);
  }
}

/**
 * 500 Internal Server Error.
 */
export class InternalError extends AppError {
  constructor(message = 'Internal server error', details = null) {
    super(message, 500, details);
  }
}

/**
 * 503 Service Unavailable - External service down.
 */
export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service unavailable', details = null) {
    super(message, 503, details);
  }
}

/**
 * Check if an error is an AppError with a status code.
 * @param {Error} err
 * @returns {err is AppError}
 */
export function isAppError(err) {
  return err instanceof AppError;
}

/**
 * Get HTTP status code from any error.
 * @param {Error} err
 * @returns {number}
 */
export function getStatusCode(err) {
  if (err instanceof AppError) return err.statusCode;
  if (typeof err?.statusCode === 'number') return err.statusCode;
  return 500;
}

/** What a contract shows instead of an {@link isInternalFailure}'s message. */
export const INTERNAL_ERROR_MESSAGE = 'Internal server error';

/**
 * Whether a thrown error is an unexpected server-side failure whose message
 * must not reach the caller: a 5xx that no `AppError` was built for (a plain
 * `Error`, a driver or library failure). An `AppError`'s message was written
 * for the caller, whatever its status. Every contract's error handler asks
 * this one question (`withV1ErrorHandler`, the MCP `toolError`; B624).
 * @param {unknown} err
 * @returns {boolean}
 */
export function isInternalFailure(err) {
  return getStatusCode(err) >= 500 && !isAppError(err);
}

/**
 * Convert any error to the canonical error envelope
 * (`{ ok:false, error:'<code>', message:'<human>' }`).
 * @param {Error} err
 * @returns {{ ok: false, error: string, message: string, details?: any }}
 */
export function errorToResponse(err) {
  if (err instanceof AppError) return err.toJSON();
  const status = typeof err?.statusCode === 'number' ? err.statusCode : 500;
  return {
    ok: false,
    error: codeForStatus(status),
    message: boundErrorText(err?.message) || 'Unknown error',
  };
}

/**
 * Throw a failed storage result as an {@link AppError} — the service-side twin
 * of `storageError()` (`server/utils/http.js`), and the one place a service
 * turns `{ ok: false, reason, field }` into an exception (D254).
 *
 * The reason is the machine code and its `REASONS` entry
 * (`server/storage/reasons.js`) the status, exactly as `storageError()` puts
 * them on the wire, so a refusal reads the same whether a route answered it or
 * a service threw it; `field` rides along as `details.field`. Each contract's
 * own error handler renders the result in its envelope (`withErrorHandler`,
 * `withV1ErrorHandler`, the MCP `toolError`), so no adapter translates a
 * reason again.
 *
 * A reason the register does not know is our vocabulary failing, not the
 * caller's request: it throws a plain `Error`, which every handler answers
 * as a 500.
 *
 * @param {{reason: string, field?: string, fieldProblem?: Object}} result - A storage `{ ok: false, … }` result.
 * @param {string} [message] - Human-readable text for display; defaults to the reason.
 * @returns {never}
 * @throws {AppError}
 */
export function throwStorageFailure(result, message) {
  const reason = result?.reason;
  const entry = reasonEntry(reason);
  if (!entry) {
    throw new Error(
      `Unknown storage reason ${JSON.stringify(reason)} — add it to REASONS ` +
        'in server/storage/reasons.js.',
    );
  }
  throw new AppError(
    message || reason,
    entry.status,
    locateDetails(result) || null,
    reason,
  );
}
