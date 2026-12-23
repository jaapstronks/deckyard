/**
 * Input checks shared by the two sharing services (`collaborators.js`,
 * `share-links.js`), so the editor, the public v1 API and MCP refuse the same
 * values with the same words.
 */

import { ValidationError } from '../utils/errors.js';
import { normalizeEmail } from '../../shared/email.js';

/**
 * Free text a caller may leave out. Absent is left out: `null` is a value, and
 * not a string.
 *
 * @param {unknown} value
 * @param {string} field - The name the caller knows the value by.
 * @throws {ValidationError}
 */
export function assertOptionalText(value, field) {
  if (value !== undefined && typeof value !== 'string') {
    throw new ValidationError(`${field} must be a string.`);
  }
}

/**
 * The address that names one collaborator.
 *
 * @param {unknown} value
 * @throws {ValidationError}
 */
export function assertCollaboratorEmail(value) {
  if (typeof value !== 'string' || !normalizeEmail(value)?.includes('@')) {
    throw new ValidationError('userEmail must be an email address.');
  }
}
