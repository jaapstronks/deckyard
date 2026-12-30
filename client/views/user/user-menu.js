/**
 * User menu dropdown component.
 *
 * Displays a user avatar that opens a dropdown with Settings and Sign out options.
 */

import { h, installDismissOnOutside } from '../../lib/dom/index.js';
import { installMenuFit } from '../../lib/dom/dropdown.js';
import { createAvatar, updateAvatar } from './avatar.js';
import { getUserProfileAsync } from './user-profiles.js';
import { displayNameFromEmail } from '../../lib/format/user-format.js';
import { logout } from '../../lib/state/auth.js';
import { createOrganizationSection } from './organization-switcher.js';
import { storage } from '../../lib/storage.js';
import { t } from '../../lib/ui-i18n.js';
import { getHelpUrl } from '../../lib/theme/branding.js';
import { nav } from '../../lib/state/router.js';

/**
 * Create a user menu dropdown.
 *
 * @param {Object} options
 * @param {Object} options.user - Current user object { email, name?, organizationId? }
 * @param {Function} [options.onLogout] - Optional custom logout handler
 * @param {Array<Node>} [options.foldedItems] - Menu halves of controls the
 *   caller's bar folds away on a narrow screen; the caller owns their cleanup
 * @returns {{ el: HTMLElement, detach: Function }}
 */
export function createUserMenu({ user, onLogout, foldedItems = [] } = {}) {
  const detachers = [];

  const email = user?.email || '';
  const isAnonymous = email === 'anonymous';
  // A sandbox guest has a generated address (`guest-<hash>@sandbox.local`)
  // and no account behind it: the header says what they are instead of that
  // address, and there is no Sign out, which would only land them back here
  // as the same guest.
  const isSandboxGuest = !!user?.isSandboxGuest;
  const displayName = user?.name || displayNameFromEmail(email);

  // Create avatar
  const avatar = createAvatar({
    seed: user?.id || email,
    name: displayName,
    size: 'sm',
    className: 'user-menu-avatar',
  });

  // Fetch profile and update avatar with image if available
  if (user?.id && !isAnonymous) {
    getUserProfileAsync(user.id)
      .then((profile) => {
        if (profile?.imageUrl) {
          updateAvatar(avatar, { imageUrl: profile.imageUrl });
        }
        if (profile?.name) {
          updateAvatar(avatar, { name: profile.name });
        }
      })
      .catch(() => {
        // Keep initial values on error
      });
  }

  // Create dropdown
  const details = h('details', { class: 'dropdown user-menu' });
  const summary = h(
    'summary',
    {
      class: 'user-menu-trigger dropdown-trigger',
      title: displayName,
      'aria-label': t('common.userMenu', 'User menu'),
    },
    [avatar],
  );

  // Menu items
  const menuItems = [];

  // User info header
  const userInfo = h(
    'div',
    { class: 'user-menu-header' },
    [
      h('div', { class: 'user-menu-name', text: displayName }),
      isSandboxGuest
        ? h('div', {
            class: 'user-menu-email',
            text: t('sandbox.guest.identity', 'Anonymous guest'),
          })
        : email && !isAnonymous
          ? h('div', { class: 'user-menu-email', text: email })
          : null,
    ].filter(Boolean),
  );
  menuItems.push(userInfo);

  // Separator
  menuItems.push(h('div', { class: 'dropdown-sep' }));

  // Organizations (multi-workspace only; returns null — and fetches nothing —
  // when the feature is off, and stays empty with a single organization).
  const orgSection = isAnonymous
    ? null
    : createOrganizationSection({
        activeOrganizationId: user?.organizationId || null,
        onBeforeSwitch: () => {
          details.open = false;
        },
      });
  if (orgSection) menuItems.push(orgSection.el);

  menuItems.push(...foldedItems);

  // Settings
  const btnSettings = h('button', {
    class: 'dropdown-item',
    type: 'button',
    text: t('common.settings', 'Settings'),
    onclick: () => {
      details.open = false;
      nav('/settings');
    },
  });
  menuItems.push(btnSettings);

  // Help / docs (only when a docs URL is configured)
  const helpUrl = getHelpUrl();
  if (helpUrl) {
    const linkHelp = h('a', {
      class: 'dropdown-item',
      href: helpUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
      text: t('common.help', 'Help & docs'),
      onclick: () => {
        details.open = false;
      },
    });
    menuItems.push(linkHelp);
  }

  // Sign out (only for authenticated users with an account to leave)
  if (!isAnonymous && !isSandboxGuest) {
    menuItems.push(h('div', { class: 'dropdown-sep' }));

    const btnLogout = h('button', {
      class: 'dropdown-item is-danger',
      type: 'button',
      text: t('common.signOut', 'Sign out'),
      onclick: async () => {
        details.open = false;
        try {
          if (onLogout) {
            await onLogout();
          } else {
            await logout();
          }
        } catch (e) {
          console.error('Logout failed:', e);
        }
        // Clear view preference so next login starts fresh on 'home'
        storage.remove('ps:presentation-list-view');
        nav('/login');
      },
    });
    menuItems.push(btnLogout);
  }

  const menu = h(
    'div',
    { class: 'dropdown-menu dropdown-menu-right' },
    menuItems,
  );
  details.append(summary, menu);

  detachers.push(installMenuFit(details, menu));

  // Close on outside click / Escape
  detachers.push(
    installDismissOnOutside({
      rootEl: details,
      isOpen: () => !!details.open,
      close: () => {
        details.open = false;
      },
      returnFocusEl: summary,
    }),
  );

  return {
    el: details,
    detach: () => {
      for (const d of detachers) {
        try {
          if (typeof d === 'function') d();
        } catch {
          // ignore
        }
      }
    },
  };
}
