/**
 * Manage the bearer links for a deck, with the same authority in the editor
 * and MCP. A bounded scope selects the deck's organization, and the deck's
 * manage right gates every operation.
 */

import {
  createShareLink,
  getShareLinkById,
  listShareLinks,
  revokeAllShareLinks,
  revokeShareLink,
  updateShareLink,
} from '../storage/share-links/index.js';
import { assertSharingEnabled } from '../sandbox/sharing.js';
import {
  NotFoundError,
  throwStorageFailure,
  ValidationError,
} from '../utils/errors.js';
import { isValidShareLinkPermission } from '../../shared/constants/permissions.js';
import { loadPresentationForActor } from './presentations.js';

async function loadManagedDeck(scope, identity, presentationId) {
  const pres = await loadPresentationForActor(scope, identity, presentationId, {
    access: 'manage',
  });
  return {
    id: pres.id,
    deckScope: { ...scope, organizationId: pres.organizationId },
  };
}

async function requireDeckLink(scope, presentationId, linkId) {
  const link = await getShareLinkById(scope, linkId);
  if (link?.presentationId !== presentationId) throw new NotFoundError();
}

/** List a managed deck's share links, optionally including revoked links. */
export async function listShareLinksForActor(
  scope,
  identity,
  presentationId,
  options,
) {
  const { id, deckScope } = await loadManagedDeck(
    scope,
    identity,
    presentationId,
  );
  return listShareLinks(deckScope, id, options);
}

/** Issue a new share link for a managed deck. */
export async function createShareLinkForActor(
  scope,
  identity,
  presentationId,
  options,
) {
  assertSharingEnabled();
  const { id, deckScope } = await loadManagedDeck(
    scope,
    identity,
    presentationId,
  );
  if (!isValidShareLinkPermission(options.permission)) {
    throw new ValidationError(
      'Invalid share-link permission. Must be view, comment, or edit.',
    );
  }
  const result = await createShareLink(deckScope, id, {
    ...options,
    createdBy: identity.actor?.email,
  });
  if (!result.ok) throwStorageFailure(result);
  return result.shareLink;
}

/** Revoke a link belonging to a managed deck. */
export async function revokeShareLinkForActor(
  scope,
  identity,
  presentationId,
  linkId,
  options,
) {
  const { id, deckScope } = await loadManagedDeck(
    scope,
    identity,
    presentationId,
  );
  await requireDeckLink(deckScope, id, linkId);
  const result = await revokeShareLink(
    deckScope,
    linkId,
    identity.actor?.email,
    options,
  );
  if (!result.ok) throwStorageFailure(result);
}

/** Revoke all active links belonging to a managed deck. */
export async function revokeAllShareLinksForActor(
  scope,
  identity,
  presentationId,
) {
  const { id, deckScope } = await loadManagedDeck(
    scope,
    identity,
    presentationId,
  );
  const result = await revokeAllShareLinks(
    deckScope,
    id,
    identity.actor?.email,
  );
  if (!result.ok) throwStorageFailure(result);
  return result.count;
}

/** Update a link's settings on a managed deck. */
export async function updateShareLinkForActor(
  scope,
  identity,
  presentationId,
  linkId,
  updates,
) {
  const { id, deckScope } = await loadManagedDeck(
    scope,
    identity,
    presentationId,
  );
  await requireDeckLink(deckScope, id, linkId);
  const result = await updateShareLink(deckScope, linkId, updates);
  if (!result.ok) throwStorageFailure(result);
  return result.shareLink;
}
