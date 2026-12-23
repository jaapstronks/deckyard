/**
 * Public API v1 - Collaborators on a presentation.
 *
 * Who in the organization has private access to a deck: list, add, re-level
 * and revoke. The flow, the deck's `manage` right and the input checks are
 * `services/collaborators.js`, the service behind the editor's share dialog
 * and the MCP collaborator tools; the key owner is the actor.
 *
 * Permissions: `collaborators:read` for GET, `collaborators:write` for the rest.
 */

import { getAppBaseUrl } from '../../../config/utils.js';
import {
  grantCollaborator,
  listCollaboratorsForActor,
  removeCollaboratorForActor,
  updateCollaboratorForActor,
} from '../../../services/collaborators.js';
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

/**
 * The public shape of one collaborator. v1 otherwise names people by id
 * (docs/reference/identity-in-responses.md); here the address is the key: it is
 * what a manager grants access to and what the item routes are addressed by.
 * Who sent the invitation is not repeated.
 *
 * @param {Object} c - A storage collaborator
 * @returns {{ email: string, permission: string, invitedAt: string }}
 */
function collaboratorView(c) {
  return {
    email: c.userEmail,
    permission: c.permission,
    invitedAt: c.invitedAt,
  };
}

/** The address in the path, percent-decoded. */
function pathEmail(rawEmail) {
  try {
    return decodeURIComponent(rawEmail);
  } catch {
    throw new ValidationError('The email in the path is not valid encoding.');
  }
}

/** GET /api/v1/presentations/:id/collaborators - Active collaborators. */
async function handleListCollaborators(ctx, presentationId) {
  if (!requirePermission(ctx, 'collaborators:read')) return true;

  const { collaborators } = await listCollaboratorsForActor(
    ctx.storageScope,
    { actor: ctx.authedUser },
    presentationId,
  );
  await apiSuccess(ctx, {
    presentationId,
    collaborators: collaborators.map(collaboratorView),
  });
  return true;
}

/**
 * POST /api/v1/presentations/:id/collaborators - Give one colleague access.
 * Body: { userEmail, permission, sendInvitation? }. A repeat of the same grant
 * answers 200 `unchanged`; another permission for someone who already has
 * access is a 409.
 */
async function handleAddCollaborator(ctx, presentationId) {
  if (!requirePermission(ctx, 'collaborators:write')) return true;

  const parsed = await readApiV1Body(ctx, ctx.req, { requireObject: true });
  if (!parsed.ok) return true;
  const { userEmail, permission, sendInvitation } = parsed.body;

  const { status, collaborator, invitationEmail } = await grantCollaborator(
    ctx.storageScope,
    { actor: ctx.authedUser },
    presentationId,
    {
      userEmail,
      permission,
      sendInvitation,
      editUrl: `${getAppBaseUrl()}/app/${presentationId}`,
      repoRoot: ctx.repoRoot,
    },
  );
  await (status === 'unchanged' ? apiSuccess : apiCreated)(ctx, {
    presentationId,
    status,
    collaborator: collaboratorView(collaborator),
    invitationEmail,
  });
  return true;
}

/**
 * PATCH /api/v1/presentations/:id/collaborators/:email - Change a permission.
 * Body: { permission }.
 */
async function handleUpdateCollaborator(ctx, presentationId, rawEmail) {
  if (!requirePermission(ctx, 'collaborators:write')) return true;

  const parsed = await readApiV1Body(ctx, ctx.req, { requireObject: true });
  if (!parsed.ok) return true;

  const collaborator = await updateCollaboratorForActor(
    ctx.storageScope,
    { actor: ctx.authedUser },
    presentationId,
    {
      userEmail: pathEmail(rawEmail),
      permission: parsed.body.permission,
    },
  );
  await apiSuccess(ctx, {
    presentationId,
    collaborator: collaboratorView(collaborator),
  });
  return true;
}

/**
 * DELETE /api/v1/presentations/:id/collaborators/:email - Revoke access.
 * Optional body: { message }.
 */
async function handleRemoveCollaborator(ctx, presentationId, rawEmail) {
  if (!requirePermission(ctx, 'collaborators:write')) return true;

  const parsed = await readApiV1Body(ctx, ctx.req, { objectIfPresent: true });
  if (!parsed.ok) return true;

  const collaborator = await removeCollaboratorForActor(
    ctx.storageScope,
    { actor: ctx.authedUser },
    presentationId,
    { userEmail: pathEmail(rawEmail), message: parsed.body?.message },
  );
  await apiSuccess(ctx, {
    presentationId,
    email: collaborator.userEmail,
    removed: true,
  });
  return true;
}

const LIST_PATTERN = /^\/api\/v1\/presentations\/([^/]+)\/collaborators$/;
const ITEM_PATTERN =
  /^\/api\/v1\/presentations\/([^/]+)\/collaborators\/([^/]+)$/;

/** Each path carries its own 405. The email segment is text, not an id. */
export const ROUTES = [
  {
    method: 'GET',
    id: 'listCollaborators',
    pattern: LIST_PATTERN,
    captures: ['uuid'],
    handler: handleListCollaborators,
  },
  {
    method: 'POST',
    id: 'addCollaborator',
    pattern: LIST_PATTERN,
    captures: ['uuid'],
    handler: handleAddCollaborator,
  },
  {
    pattern: LIST_PATTERN,
    captures: ['uuid'],
    handler: ({ res }) => v1MethodNotAllowed(res, ['GET', 'POST']),
  },
  {
    method: 'PATCH',
    id: 'updateCollaborator',
    pattern: ITEM_PATTERN,
    captures: ['uuid', 'text'],
    handler: handleUpdateCollaborator,
  },
  {
    method: 'DELETE',
    id: 'removeCollaborator',
    pattern: ITEM_PATTERN,
    captures: ['uuid', 'text'],
    handler: handleRemoveCollaborator,
  },
  {
    pattern: ITEM_PATTERN,
    captures: ['uuid', 'text'],
    handler: ({ res }) => v1MethodNotAllowed(res, ['PATCH', 'DELETE']),
  },
];

/** Main handler for /api/v1/presentations/:id/collaborators routes. */
export const handleCollaborators = withV1ErrorHandler(
  'public-api-v1:collaborators',
  (ctx) => dispatchV1Routes(ROUTES, ctx),
);
