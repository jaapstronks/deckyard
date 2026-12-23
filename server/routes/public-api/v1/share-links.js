/**
 * Public API v1 - Share links of a presentation.
 *
 * The bearer links to a deck: list, create and revoke. The flow, the deck's
 * `manage` right and the input checks are `services/share-links.js`, the
 * service behind the editor's share dialog and the MCP share-link tools; the
 * key owner is the actor.
 *
 * Permissions: `share-links:read` for GET, `share-links:write` for the rest.
 */

import {
  createShareLinkForActor,
  listShareLinksForActor,
  revokeShareLinkForActor,
  shareLinkView,
} from '../../../services/share-links.js';
import { ValidationError } from '../../../utils/errors.js';
import {
  requirePermission,
  dispatchV1Routes,
  v1MethodNotAllowed,
  withV1ErrorHandler,
  readApiV1Body,
  apiSuccess,
  apiCreated,
} from './middleware.js';

/** `?includeRevoked=true|false`; absent is false, anything else is refused. */
function readIncludeRevoked(searchParams) {
  const raw = searchParams.get('includeRevoked');
  if (raw === null || raw === 'false') return false;
  if (raw === 'true') return true;
  throw new ValidationError('includeRevoked must be true or false.');
}

/** GET /api/v1/presentations/:id/share-links - Links and their URLs. */
async function handleListShareLinks(ctx, presentationId) {
  if (!requirePermission(ctx, 'share-links:read')) return true;

  const links = await listShareLinksForActor(
    ctx.storageScope,
    { actor: ctx.authedUser },
    presentationId,
    { includeRevoked: readIncludeRevoked(ctx.url.searchParams) },
  );
  await apiSuccess(ctx, {
    presentationId,
    shareLinks: links.map(shareLinkView),
  });
  return true;
}

/**
 * POST /api/v1/presentations/:id/share-links - Create a link. Body:
 * { permission, label?, password?, expiresAt?, maxUses?, registrationMode? }.
 */
async function handleCreateShareLink(ctx, presentationId) {
  if (!requirePermission(ctx, 'share-links:write')) return true;

  const parsed = await readApiV1Body(ctx, ctx.req, { requireObject: true });
  if (!parsed.ok) return true;
  const { permission, label, password, expiresAt, maxUses, registrationMode } =
    parsed.body;

  const link = await createShareLinkForActor(
    ctx.storageScope,
    { actor: ctx.authedUser },
    presentationId,
    { permission, label, password, expiresAt, maxUses, registrationMode },
  );
  await apiCreated(ctx, { presentationId, shareLink: shareLinkView(link) });
  return true;
}

/**
 * DELETE /api/v1/presentations/:id/share-links/:linkId - Revoke one link.
 * Optional body: { message }.
 */
async function handleRevokeShareLink(ctx, presentationId, linkId) {
  if (!requirePermission(ctx, 'share-links:write')) return true;

  const parsed = await readApiV1Body(ctx, ctx.req, { objectIfPresent: true });
  if (!parsed.ok) return true;

  await revokeShareLinkForActor(
    ctx.storageScope,
    { actor: ctx.authedUser },
    presentationId,
    linkId,
    { message: parsed.body?.message },
  );
  await apiSuccess(ctx, { presentationId, linkId, revoked: true });
  return true;
}

const LIST_PATTERN = /^\/api\/v1\/presentations\/([^/]+)\/share-links$/;
const ITEM_PATTERN =
  /^\/api\/v1\/presentations\/([^/]+)\/share-links\/([^/]+)$/;

/** Each path carries its own 405. */
export const ROUTES = [
  {
    method: 'GET',
    id: 'listShareLinks',
    pattern: LIST_PATTERN,
    captures: ['uuid'],
    handler: handleListShareLinks,
  },
  {
    method: 'POST',
    id: 'createShareLink',
    pattern: LIST_PATTERN,
    captures: ['uuid'],
    handler: handleCreateShareLink,
  },
  {
    pattern: LIST_PATTERN,
    captures: ['uuid'],
    handler: ({ res }) => v1MethodNotAllowed(res, ['GET', 'POST']),
  },
  {
    method: 'DELETE',
    id: 'revokeShareLink',
    pattern: ITEM_PATTERN,
    captures: ['uuid', 'uuid'],
    handler: handleRevokeShareLink,
  },
  {
    pattern: ITEM_PATTERN,
    captures: ['uuid', 'uuid'],
    handler: ({ res }) => v1MethodNotAllowed(res, ['DELETE']),
  },
];

/** Main handler for /api/v1/presentations/:id/share-links routes. */
export const handleShareLinks = withV1ErrorHandler(
  'public-api-v1:share-links',
  (ctx) => dispatchV1Routes(ROUTES, ctx),
);
