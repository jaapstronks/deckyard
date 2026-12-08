/**
 * API routes for presentation collaborators.
 *
 * Authenticated endpoints:
 *   POST   /api/presentations/:id/collaborators       - Add collaborator
 *   GET    /api/presentations/:id/collaborators       - List collaborators
 *   DELETE /api/presentations/:id/collaborators/:email - Remove collaborator
 *   PATCH  /api/presentations/:id/collaborators/:email - Update permission
 *   GET    /api/presentations/shared-with-me          - List presentations shared with current user
 */

import { listPresentationPage } from '../../services/presentations.js';
import { deckListInput, toDeckGridCards } from './presentations/list.js';
import {
  inviteCollaborators,
  listCollaboratorsForActor,
  removeCollaboratorForActor,
  updateCollaboratorForActor,
} from '../../services/collaborators.js';
import { dispatchRoutes } from '../../utils/router.js';
import {
  requireJsonBody,
  serveJson,
  storageError,
  unauthorized,
  withErrorHandler,
} from '../../utils/http.js';

/**
 * Human-readable text per invite-failure reason, for the single-invite
 * response. A reason without an entry sends no `message`, so the canonical
 * envelope's `error` code carries the meaning on its own — that is what
 * `already_exists` has always done. Adding a message here stays free: clients
 * branch on the code, not on the display text.
 *
 * The status per reason is not here: it comes from the `REASONS` register
 * (`server/storage/reasons.js`) via `getErrorStatus()`, so one reason has one
 * status across every route that answers it.
 */
const INVITE_FAILURE_MESSAGES = {
  user_not_found: 'User not found in organization',
  database_error: 'Failed to add collaborator',
  unavailable: 'Collaborator storage is unavailable',
};

/**
 * Human-readable text per `field` when the reason is `invalid`.
 *
 * D48 collapsed four generic `invalid_*` spellings into one `invalid` carrying
 * a `field`; D52 collapsed the rest, so the copy that used to hang off the
 * suffix hangs off the field name instead. The field also reaches the client as
 * `details.field`, which is more than the suffix gave it.
 */
const INVALID_FIELD_MESSAGES = {
  permission: 'Unsupported permission',
  email: 'Invalid email address',
};

// GET /api/presentations/shared-with-me - One page of the decks shared with the
// current user, on the list-page contract (D358, B821)
async function handleSharedWithMe({
  repoRoot,
  storageScope,
  res,
  url,
  authedUser,
}) {
  if (!authedUser?.email) {
    return unauthorized(res);
  }

  // This list is `shared` by its path; the other filters and the page are
  // read as on Home.
  const { presentations, nextCursor } = await listPresentationPage(
    storageScope,
    { actor: authedUser },
    { ...deckListInput(url.searchParams), ownership: 'shared' },
  );

  serveJson(res, 200, {
    presentations: await toDeckGridCards(repoRoot, storageScope, presentations),
    nextCursor,
  });
  return true;
}

// POST /api/presentations/:id/collaborators - Add collaborator(s)
async function handleCollaboratorAdd(
  { repoRoot, storageScope, req, res, authedUser },
  presentationId,
) {
  const jsonResult = await requireJsonBody(req, res);
  if (!jsonResult.ok) return true;
  const body = jsonResult.body;

  // Support both single email and batch emails
  const batch = Array.isArray(body?.userEmails) && body.userEmails.length > 0;
  const userEmails = batch ? body.userEmails : [body?.userEmail];

  // Include the recipient's address in the link for login pre-fill.
  const host = req.headers.host || 'localhost';
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const baseEditUrl = `${protocol}://${host}/app/${presentationId}`;

  const { results } = await inviteCollaborators(
    storageScope,
    { actor: authedUser },
    presentationId,
    {
      userEmails,
      permission: body?.permission,
      sendInvitation: body?.sendInvitation !== false,
      inviteUrlFor: (email) =>
        `${baseEditUrl}?email=${encodeURIComponent(email)}`,
      repoRoot,
    },
  );

  // Return appropriate response based on single or batch mode
  if (results.length === 1 && !Array.isArray(body?.userEmails)) {
    // Single mode response (backward compatible)
    const singleResult = results[0];
    if (!singleResult.ok) {
      // The reason decides the status. The reasons on this path are a mix
      // of "your request" (`user_not_found`, `invalid`) and "our
      // side" (`database_error`, `unavailable`), and the REASONS register
      // states which is which — no route-local default is involved any more.
      // The batch branch below has always reported the reason factually per
      // address; single mode did not.
      return storageError(
        res,
        singleResult,
        INVALID_FIELD_MESSAGES[singleResult.field] ||
          INVITE_FAILURE_MESSAGES[singleResult.reason],
      );
    }
    serveJson(res, 201, {
      collaborator: singleResult.collaborator,
      isNew: singleResult.isNew,
      reactivated: singleResult.reactivated || false,
    });
  } else {
    // Batch mode response
    const successful = results.filter((r) => r.ok);
    const failed = results.filter((r) => !r.ok);
    serveJson(res, 201, {
      results,
      summary: {
        total: results.length,
        successful: successful.length,
        failed: failed.length,
      },
    });
  }
  return true;
}

// GET /api/presentations/:id/collaborators - List collaborators
async function handleCollaboratorList(
  { storageScope, res, authedUser },
  presentationId,
) {
  const { collaborators } = await listCollaboratorsForActor(
    storageScope,
    { actor: authedUser },
    presentationId,
  );
  serveJson(res, 200, { collaborators });
  return true;
}

// DELETE /api/presentations/:id/collaborators/:email - Remove collaborator
async function handleCollaboratorRemove(
  { storageScope, req, res, authedUser },
  presentationId,
  rawEmail,
) {
  const parsed = await requireJsonBody(req, res, { allowEmpty: true });
  if (!parsed.ok) return true;

  const collaborator = await removeCollaboratorForActor(
    storageScope,
    { actor: authedUser },
    presentationId,
    {
      userEmail: decodeURIComponent(rawEmail),
      message: parsed.body?.message,
    },
  );
  serveJson(res, 200, { ok: true, collaborator });
  return true;
}

// PATCH /api/presentations/:id/collaborators/:email - Update permission
async function handleCollaboratorUpdate(
  { storageScope, req, res, authedUser },
  presentationId,
  rawEmail,
) {
  const parsed = await requireJsonBody(req, res);
  if (!parsed.ok) return true;

  const collaborator = await updateCollaboratorForActor(
    storageScope,
    { actor: authedUser },
    presentationId,
    {
      userEmail: decodeURIComponent(rawEmail),
      permission: parsed.body?.permission,
    },
  );
  serveJson(res, 200, { collaborator });
  return true;
}

/**
 * Declarative route table for collaborator management (A7.19 C8). Order matches
 * the previous if-chain: `shared-with-me` first, then the base-collection routes
 * split on method, then the `/:email` item routes. Method mismatch falls through
 * (the chain had no 405). The `([^/]+)` email capture is url-encoded and decoded
 * inside the handler.
 *
 * Every row declares its `captures` (B222/B360), the same declaration the
 * sibling `/api/presentations/:id/...` rows carry: the handlers hand the
 * captured id to `presentations` and `presentation_collaborators`, both keyed
 * on a Postgres `uuid` column, so without the gate a non-uuid id leaves the
 * uuid parser as a 22P02 — `500 internal_error` where `404 not_found` is the
 * honest answer. The second capture of the item rows is `text` on purpose: it
 * is a url-encoded e-mail address, and gating it would 404 every real request.
 * `shared-with-me` captures nothing and declares nothing.
 *
 * @type {import('../../utils/router.js').Route[]}
 */
export const ROUTES = [
  {
    method: 'GET',
    pattern: '/api/presentations/shared-with-me',
    handler: handleSharedWithMe,
  },
  {
    method: 'POST',
    pattern: /^\/api\/presentations\/([^/]+)\/collaborators$/,
    captures: ['uuid'],
    handler: handleCollaboratorAdd,
  },
  {
    method: 'GET',
    pattern: /^\/api\/presentations\/([^/]+)\/collaborators$/,
    captures: ['uuid'],
    handler: handleCollaboratorList,
  },
  {
    method: 'DELETE',
    pattern: /^\/api\/presentations\/([^/]+)\/collaborators\/([^/]+)$/,
    captures: ['uuid', 'text'],
    handler: handleCollaboratorRemove,
  },
  {
    method: 'PATCH',
    pattern: /^\/api\/presentations\/([^/]+)\/collaborators\/([^/]+)$/,
    captures: ['uuid', 'text'],
    handler: handleCollaboratorUpdate,
  },
];

/**
 * Handle collaborator management endpoints.
 * @param {import('../../utils/context.js').AuthedContext} ctx
 * @returns {Promise<boolean>|boolean} true if a route handled the request.
 */
export const handleCollaborators = withErrorHandler('collaborators', (ctx) =>
  dispatchRoutes(ROUTES, ctx),
);
