/**
 * Authenticated share link management endpoints (A7.19 C8 — ROUTES table).
 *
 * POST   /api/presentations/:id/share-links           - Create share link
 * GET    /api/presentations/:id/share-links           - List share links
 * DELETE /api/presentations/:id/share-links           - Revoke all links
 * DELETE /api/presentations/:id/share-links/:linkId   - Revoke specific link
 * PATCH  /api/presentations/:id/share-links/:linkId   - Update link
 *
 * Form A throughout (route-dispatch.md): the old chain fell through on a
 * method mismatch, no 405. Table order mirrors the old branch order exactly.
 */

import {
  createShareLinkForActor,
  listShareLinksForActor,
  revokeShareLinkForActor,
  revokeAllShareLinksForActor,
  updateShareLinkForActor,
} from '../../../services/share-links.js';
import { badRequest, requireJsonBody, serveJson } from '../../../utils/http.js';
import {
  buildRequestUrl,
  buildShareUrl,
  shareLinkPath,
} from '../../../utils/request-url.js';

/** POST /api/presentations/:id/share-links - Create share link */
async function handleShareLinkCreate(
  { storageScope, req, res, authedUser },
  presentationId,
) {
  const parsed = await requireJsonBody(req, res);
  if (!parsed.ok) return true;
  const body = parsed.body;
  const origin = buildRequestUrl(req, '/');
  if (!origin) return badRequest(res, 'Invalid host header');

  const shareLink = await createShareLinkForActor(
    storageScope,
    { actor: authedUser },
    presentationId,
    {
      permission: body?.permission,
      label: body?.label,
      password: body?.password,
      expiresAt: body?.expiresAt,
      maxUses: body?.maxUses,
      registrationMode: body?.registrationMode,
    },
  );
  serveJson(res, 201, {
    ...shareLink,
    url: new URL(shareLinkPath(shareLink.token), origin).href,
  });
  return true;
}

/** GET /api/presentations/:id/share-links - List share links */
async function handleShareLinkList(
  { storageScope, req, res, url, authedUser },
  presentationId,
) {
  const links = await listShareLinksForActor(
    storageScope,
    { actor: authedUser },
    presentationId,
    { includeRevoked: url.searchParams.get('includeRevoked') === 'true' },
  );
  serveJson(res, 200, {
    shareLinks: links.map((link) => ({
      ...link,
      url: buildShareUrl(req, link.token) || '',
    })),
  });
  return true;
}

/** DELETE /api/presentations/:id/share-links - Revoke all share links */
async function handleShareLinksRevokeAll(
  { storageScope, res, authedUser },
  presentationId,
) {
  const count = await revokeAllShareLinksForActor(
    storageScope,
    { actor: authedUser },
    presentationId,
  );
  serveJson(res, 200, { ok: true, count });
  return true;
}

/** DELETE /api/presentations/:id/share-links/:linkId - Revoke specific link */
async function handleShareLinkRevoke(
  { storageScope, req, res, authedUser },
  presentationId,
  linkId,
) {
  const parsed = await requireJsonBody(req, res, { allowEmpty: true });
  if (!parsed.ok) return true;

  await revokeShareLinkForActor(
    storageScope,
    { actor: authedUser },
    presentationId,
    linkId,
    { message: parsed.body?.message },
  );
  serveJson(res, 200, { ok: true });
  return true;
}

/** PATCH /api/presentations/:id/share-links/:linkId - Update link */
async function handleShareLinkUpdate(
  { storageScope, req, res, authedUser },
  presentationId,
  linkId,
) {
  const parsed = await requireJsonBody(req, res);
  if (!parsed.ok) return true;
  const body = parsed.body ?? {};
  const updates = {};
  for (const field of ['label', 'expiresAt', 'maxUses']) {
    if (Object.hasOwn(body, field)) updates[field] = body[field];
  }

  const shareLink = await updateShareLinkForActor(
    storageScope,
    { actor: authedUser },
    presentationId,
    linkId,
    updates,
  );
  serveJson(res, 200, shareLink);
  return true;
}

const BASE_PATTERN = /^\/api\/presentations\/([^/]+)\/share-links$/;
const LINK_PATTERN = /^\/api\/presentations\/([^/]+)\/share-links\/([^/]+)$/;

/**
 * Management routes in the old chain's exact order: the three base-path
 * branches, then the two :linkId branches.
 * @type {import('../../../utils/router.js').Route[]}
 */
export const MANAGEMENT_ROUTES = [
  {
    method: 'POST',
    pattern: BASE_PATTERN,
    captures: ['uuid'],
    handler: handleShareLinkCreate,
  },
  {
    method: 'GET',
    pattern: BASE_PATTERN,
    captures: ['uuid'],
    handler: handleShareLinkList,
  },
  {
    method: 'DELETE',
    pattern: BASE_PATTERN,
    captures: ['uuid'],
    handler: handleShareLinksRevokeAll,
  },
  {
    method: 'DELETE',
    pattern: LINK_PATTERN,
    captures: ['uuid', 'uuid'],
    handler: handleShareLinkRevoke,
  },
  {
    method: 'PATCH',
    pattern: LINK_PATTERN,
    captures: ['uuid', 'uuid'],
    handler: handleShareLinkUpdate,
  },
];
