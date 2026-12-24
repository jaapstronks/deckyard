/**
 * Public API v1 - Image upload.
 *
 * The API-key twin of the editor's upload: both call
 * `services/image-upload.js`. The answer carries the URL to put in an image
 * field of a slide.
 *
 * Permission: `write`. An uploaded image only becomes visible through a slide
 * write, and copying an image an AI source text names already asks for it.
 */

import { uploadImage } from '../../../services/image-upload.js';
import {
  requirePermission,
  dispatchV1Routes,
  v1MethodNotAllowed,
  withV1ErrorHandler,
  readApiV1Body,
  apiCreated,
} from './middleware.js';

/** POST /api/v1/uploads - Store an image. Body: { dataUrl, filename? }. */
async function handleUploadImage(ctx) {
  // Before the body is read: a refused key costs no upload-sized buffer.
  if (!requirePermission(ctx, 'write')) return true;

  const parsed = await readApiV1Body(ctx, ctx.req, { requireObject: true });
  if (!parsed.ok) return true;
  const { dataUrl, filename } = parsed.body;

  const stored = await uploadImage({ dataUrl, filename });
  await apiCreated(ctx, {
    image: {
      url: stored.publicUrl,
      mime: stored.contentType,
      bytes: stored.size,
    },
  });
  return true;
}

/** The whole module mounts under the `uploads` cluster (./index.js). */
export const ROUTES = [
  {
    method: 'POST',
    id: 'uploadImage',
    pattern: '/api/v1/uploads',
    handler: handleUploadImage,
  },
  {
    pattern: '/api/v1/uploads',
    handler: ({ res }) => v1MethodNotAllowed(res, ['POST']),
  },
];

/** Main handler for /api/v1/uploads. */
export const handleUploads = withV1ErrorHandler(
  'public-api-v1:uploads',
  (ctx) => dispatchV1Routes(ROUTES, ctx),
);
