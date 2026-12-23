/**
 * Identity resolution.
 *
 * Answers two questions that the rest of the storage layer deliberately does
 * not mix:
 *
 *   1. **Who is this?** `users.email` is globally unique (migration 001), so a
 *      person exists exactly once on an instance. Resolving them must NOT be
 *      filtered by organization: you are who you are regardless of which
 *      organization you are currently looking at.
 *   2. **Which organization are they working in right now?** That comes from
 *      the session, verified against `user_organizations` membership — not
 *      from `users.organization_id`.
 *
 * `users.organization_id` is retained as the home organization a person lands
 * in when their session carries no organization, and as the organization new rows
 * are created in. It is no longer the authority on where a person may work;
 * membership is. See docs/reference/tenant-isolation.md.
 */

import { toStorageContext } from './scope.js';

import { normalizeEmail } from '../../shared/email.js';
import { withDbGuard } from '../db/client.js';
import { isMultiOrgEnabled } from '../config/features.js';
import { getDefaultOrganizationId } from '../config/database.js';
import {
  getMembership,
  listUserOrganizations,
} from './user-organizations/index.js';

/**
 * Look up a person by email, across all organizations.
 *
 * This is the lookup every authentication path must use. Filtering it by
 * organization is what previously made a user who had switched organizations (or
 * whose home organization was not the default one) resolve to null and get a
 * 401 on every request.
 *
 * @param {import('./scope.js').StorageScope} scope - Caller authorization scope.
 * @param {string} email - The person's email address
 * @returns {Promise<Object|null>} - Raw `users` row, or null
 */
export async function getUserByEmailGlobal(scope, email) {
  toStorageContext(
    scope,
    'getUserByEmailGlobal',
    {},
    { allowCrossOrganization: true },
  );
  const normalized = normalizeEmail(email);
  if (!normalized) return null;

  return withDbGuard(null, async (db) => {
    const row = await db
      .selectFrom('users')
      .selectAll()
      .where('email', '=', normalized)
      .executeTakeFirst();

    return row || null;
  });
}

/**
 * Resolve which organization a session is allowed to act in.
 *
 * In single-organization mode this is a pure function of configuration: the
 * default organization, with no database access at all, so the behaviour and
 * the query count of every existing installation are unchanged.
 *
 * In multi-organization mode the organization the session asks for is only
 * honoured when the person still holds a membership for it. Memberships can be
 * revoked while a session token lives on (14 days by default,
 * auth/auth.js:406), so this is re-verified per request rather than trusted
 * from the token. When the requested organization is gone, the person falls
 * back to their oldest remaining membership instead of being logged out
 * entirely or silently dropped into the default organization.
 *
 * The membership row that decides this also carries the person's role in that
 * organization (owner/admin/member) and their designer flag, which is what the
 * UI and designer-capability resolution must gate on rather than the
 * instance-wide `users.role`. Returning them from one call is what keeps them
 * free: the membership list is already read here, so no caller has to look the
 * same row up a second time (see utils/designer.js).
 *
 * @param {import('./scope.js').StorageScope} scope - Caller authorization scope.
 * @param {string} userId - `users.id` of the resolved person
 * @param {string} [requestedOrganizationId] - Organization from the session
 * @returns {Promise<{organizationId: string|null, role: string|null, isDesigner: boolean|null}>} -
 *   The organization to act in, the role held there, and the raw membership
 *   designer flag. `organizationId` is null when the person holds no membership
 *   at all (the caller must refuse the request). `role` and `isDesigner` are
 *   null in single-organization mode, where memberships are not consulted and the
 *   instance-wide role is the only one there is.
 */
export async function resolveActiveMembership(
  scope,
  userId,
  requestedOrganizationId,
) {
  const context = toStorageContext(
    scope,
    'resolveActiveMembership',
    {},
    { allowCrossOrganization: true },
  );
  if (!context.crossOrganization || context.organizationId)
    throw new TypeError(
      'resolveActiveMembership() requires an explicit global identity or provisioning scope',
    );
  if (!isMultiOrgEnabled())
    return {
      organizationId: getDefaultOrganizationId(),
      role: null,
      isDesigner: null,
    };
  if (!userId) return { organizationId: null, role: null, isDesigner: null };

  // Ordered by joined_at ascending, so the fallback is deterministic.
  const memberships = await listUserOrganizations(scope, userId);
  if (!memberships.length)
    return { organizationId: null, role: null, isDesigner: null };

  const requested =
    requestedOrganizationId &&
    memberships.find((org) => org.id === requestedOrganizationId);
  const active = requested || memberships[0];

  return {
    organizationId: active.id,
    role: active.membership?.role || null,
    isDesigner: active.membership?.isDesigner ?? null,
  };
}

/**
 * Whether an account may act in the organization of the scope *now*.
 *
 * An account alone is not a place in an organization: with several on one
 * instance the person must hold a membership, and hold it at this moment,
 * because a key, a session or a queued call outlives a removed one. A
 * single-organization instance consults no memberships, so there the account
 * is the whole answer.
 *
 * The one rule behind the API-key boundary (`validateApiKey()`) and the create
 * check (`assertActorMayCreateDeck()`), so the two cannot drift.
 *
 * @param {import('./scope.js').StorageScope} scope - Names the organization.
 * @param {string|null|undefined} userId - `users.id`, null without an account.
 * @returns {Promise<boolean>}
 */
export async function mayActInOrganization(scope, userId) {
  const { organizationId } = toStorageContext(scope, 'mayActInOrganization');
  if (!userId) return false;
  if (!isMultiOrgEnabled()) return true;
  return Boolean(await getMembership(scope, userId, organizationId));
}

/**
 * Resolve which organization a session is allowed to act in.
 *
 * Thin wrapper over {@link resolveActiveMembership} for callers that only need
 * the organization.
 *
 * @param {import('./scope.js').StorageScope} scope - Caller authorization scope.
 * @param {string} userId - `users.id` of the resolved person
 * @param {string} [requestedOrganizationId] - Organization from the session
 * @returns {Promise<string|null>} - Organization to act in, or null when the
 *   person holds no membership at all (the caller must refuse the request)
 */
export async function resolveActiveOrganization(
  scope,
  userId,
  requestedOrganizationId,
) {
  toStorageContext(
    scope,
    'resolveActiveOrganization',
    {},
    { allowCrossOrganization: true },
  );
  const { organizationId } = await resolveActiveMembership(
    scope,
    userId,
    requestedOrganizationId,
  );
  return organizationId;
}
