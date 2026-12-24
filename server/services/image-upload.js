/**
 * Storing an image a caller sends, behind the editor (`POST /api/uploads`) and
 * the public API (`POST /api/v1/uploads`).
 *
 * The configured media provider owns the size ceiling, the storage key and the
 * raster optimization. Who may upload is decided by the adapter, whether
 * uploads are on by its `uploads` mount.
 *
 * Nothing records who uploaded a file: stored bytes belong to no organization
 * and their URL is the capability (docs/reference/media-library.md § Authz &
 * tenancy). So there is no delete here: it could not tell whose file it is.
 */

import {
  getMediaProvider,
  isMediaProviderInitialized,
} from '../media/index.js';
import { parseDataUrl } from '../media/local.js';
import {
  IMAGE_UPLOAD_MIME_TO_EXT,
  imageUploadFormatList,
} from '../../shared/constants/image-uploads.js';
import { ServiceUnavailableError, ValidationError } from '../utils/errors.js';
import { assertOptionalText } from './sharing-input.js';

/**
 * Store one image and answer where it is.
 *
 * @param {Object} input
 * @param {unknown} input.dataUrl - `data:<mime>;base64,<bytes>` on one line
 * @param {unknown} [input.filename] - Names the stored file; its extension is
 *   ignored, the content type decides
 * @returns {Promise<{ key: string, publicUrl: string, size: number, contentType: string }>}
 * @throws {ValidationError} on anything but an image in an accepted format,
 *   within the provider's ceiling
 * @throws {ServiceUnavailableError} without a media provider
 */
export async function uploadImage({ dataUrl, filename }) {
  assertOptionalText(filename, 'filename');
  if (typeof dataUrl !== 'string') {
    throw new ValidationError('dataUrl must be a string.');
  }
  const { mime, base64 } = parseDataUrl(dataUrl);
  // The providers also store fonts; this door takes images only.
  if (!Object.hasOwn(IMAGE_UPLOAD_MIME_TO_EXT, mime)) {
    throw new ValidationError(
      `Unsupported content type: ${mime} (use ${imageUploadFormatList()})`,
    );
  }
  // Only the base64 an encoder writes, so one spelling per file: groups of
  // four, `=` only to fill the last one, and zeros in the bits that group
  // leaves unused. `Buffer.from` skips a foreign character, stops at padding,
  // drops a last character that is no whole byte and ignores the unused bits.
  // Looking for what is wrong instead of matching the whole shape keeps this a
  // single pass without backtracking over a large payload; the unused bits sit
  // in the one character before the padding.
  if (
    base64.length % 4 !== 0 ||
    /[^A-Za-z0-9+/=]|=[^=]|={3}/.test(base64) ||
    /[^AQgw]==|[^AEIMQUYcgkosw048=]=$/.test(base64.slice(-3))
  ) {
    throw new ValidationError('The data URL holds no valid base64 content');
  }
  const buffer = Buffer.from(base64, 'base64');
  if (!buffer.length) {
    throw new ValidationError('The data URL holds an empty file');
  }
  if (!isMediaProviderInitialized()) {
    throw new ServiceUnavailableError('Media storage is not available');
  }
  return getMediaProvider().uploadBuffer({
    buffer,
    // The name ends up in the URL, where a space is not a valid character.
    filename: (filename ?? 'image').trim().replace(/\s+/g, '-'),
    contentType: mime,
  });
}
