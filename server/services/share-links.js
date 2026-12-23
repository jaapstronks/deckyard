/**
 * Manage the bearer links for a deck, with the same authority in the editor,
 * the public v1 API and MCP. A bounded scope selects the deck's organization, and the deck's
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
import { getAppBaseUrl } from '../config/utils.js';
import { shareLinkPath } from '../utils/request-url.js';
import { loadPresentationForActor } from './presentations.js';
import { assertOptionalText } from './sharing-input.js';

const EXPIRY_TIMESTAMP =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
/** `max_uses` is a Postgres integer. */
export const MAX_SHARE_LINK_USES = 2 ** 31 - 1;
/** The width of the `label` column. */
export const MAX_SHARE_LINK_LABEL_LENGTH = 255;
export const REGISTRATION_MODES = ['open', 'invite_only'];

/**
 * Refuse link settings that do not mean anything, before they are stored. An
 * absent setting is left out; `null` is refused like any other wrong type.
 *
 * @param {Object} options - The settings as the caller sent them.
 * @throws {ValidationError}
 */
function assertShareLinkOptions({
  permission,
  label,
  password,
  expiresAt,
  maxUses,
  registrationMode,
}) {
  if (!isValidShareLinkPermission(permission)) {
    throw new ValidationError(
      'Invalid share-link permission. Must be view, comment, or edit.',
    );
  }
  assertOptionalText(label, 'label');
  if (label?.length > MAX_SHARE_LINK_LABEL_LENGTH) {
    throw new ValidationError(
      `label must be at most ${MAX_SHARE_LINK_LABEL_LENGTH} characters.`,
    );
  }
  assertOptionalText(password, 'password');
  if (password === '') {
    // Storing it as "no password" would open a link meant to be closed.
    throw new ValidationError('Omit password or provide a non-empty password.');
  }
  if (
    expiresAt !== undefined &&
    (typeof expiresAt !== 'string' ||
      !EXPIRY_TIMESTAMP.test(expiresAt) ||
      !Number.isFinite(Date.parse(expiresAt)))
  ) {
    throw new ValidationError(
      'expiresAt must be an ISO timestamp with a time zone.',
    );
  }
  if (expiresAt !== undefined && Date.parse(expiresAt) <= Date.now()) {
    // A link that is already over opens for nobody.
    throw new ValidationError('expiresAt must be in the future.');
  }
  if (
    maxUses !== undefined &&
    (!Number.isInteger(maxUses) || maxUses < 1 || maxUses > MAX_SHARE_LINK_USES)
  ) {
    throw new ValidationError('maxUses must be a positive 32-bit integer.');
  }
  if (
    registrationMode !== undefined &&
    !REGISTRATION_MODES.includes(registrationMode)
  ) {
    throw new ValidationError('registrationMode must be open or invite_only.');
  }
  if (registrationMode === 'invite_only' && permission !== 'comment') {
    throw new ValidationError('invite_only is available for comment links.');
  }
}

/**
 * A link as a machine client reads it (MCP and the public v1 API): its URL and
 * settings, never the password and never who issued it. The URL uses the
 * configured public address, or is a relative `/s/…` path when none is set.
 *
 * @param {Object} link - A stored share link.
 * @returns {Object}
 */
export function shareLinkView(link) {
  return {
    id: link.id,
    url: `${getAppBaseUrl()}${shareLinkPath(link.token)}`,
    label: link.label,
    permission: link.permission,
    hasPassword: link.hasPassword,
    expiresAt: link.expiresAt,
    maxUses: link.maxUses,
    useCount: link.useCount,
    registrationMode: link.registrationMode,
    revokedAt: link.revokedAt,
  };
}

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
  assertShareLinkOptions(options);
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
  assertOptionalText(options?.message, 'message');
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
