/**
 * List Topbar Component
 * Creates the topbar for the presentation list view
 */

import { t } from '../../lib/ui-i18n.js';
import { getAppLogoUrl, getAppName } from '../../lib/theme/branding.js';
import { icon } from '../../lib/dom/icons.js';
import {
  createUiModeMenuSection,
  createUiModeSwitcher,
} from '../../lib/dom/ui-mode-switcher.js';
import { createNotificationBell, createUserMenu } from '../user/index.js';
import { h } from '../../lib/dom/index.js';
import { takeEscape } from '../../lib/dom/escape.js';

/**
 * Create the topbar for the presentation list view
 * @param {object} options
 * @param {object} options.features - Feature flags
 * @param {Function} options.api - API client
 * @param {object} options.user - Current user
 * @param {Array} options.detachers - Array to push cleanup functions
 * @param {Function} options.onSearch - Search callback
 * @returns {object} { el, searchInput }
 */
export function createTopbar({ features, api, user, detachers, onSearch }) {
  const isSandbox = !!features?.sandboxMode;
  // The instance's own logo wins; it is drawn as is, never inverted for the
  // dark UI the way the black upstream SVG is.
  const instanceLogo = getAppLogoUrl();
  const brandLogo =
    instanceLogo ||
    (isSandbox
      ? '/assets/images/deckyard-mark.svg'
      : '/assets/images/logo.svg');
  const brandAlt = getAppName();

  // Brand section
  const brandSection = h('div', { class: 'presentation-topbar-brand' });
  const brand = h('div', { class: 'presentation-brand' });
  brand.append(
    h('img', {
      class: instanceLogo
        ? 'presentation-brand-logo is-instance-logo'
        : 'presentation-brand-logo',
      src: brandLogo,
      alt: brandAlt,
    }),
  );
  brandSection.append(brand);

  // Search input
  const searchWrapper = h('div', { class: 'topbar-search-wrapper' });
  const searchIcon = icon('search', {
    size: 14,
    className: 'topbar-search-icon',
  });
  const searchInput = h('input', {
    type: 'search',
    class: 'topbar-search-input',
    placeholder: t('list.search.placeholder', 'Search presentations…'),
    'aria-label': t('list.search.aria', 'Search presentations'),
  });
  searchInput.addEventListener('input', (e) => {
    onSearch?.(e.target.value);
  });
  searchInput.addEventListener('keydown', (e) => {
    if (takeEscape(e)) {
      searchInput.value = '';
      searchInput.blur();
      onSearch?.('');
    }
  });
  searchWrapper.append(searchIcon, searchInput);

  // Topbar content (right side)
  const topbarContent = h('div', { class: 'presentation-topbar-content' });

  // UI mode switcher (dark/light mode). On a phone, or with enlarged text on a
  // wider screen, the bar has no room for it and it moves into the user menu;
  // `topbar-fold-sm` marks both halves.
  const uiMode = createUiModeSwitcher({ className: 'topbar-fold-sm' });
  const uiModeMenu = createUiModeMenuSection({ className: 'topbar-fold-sm' });
  detachers.push(uiMode.detach, uiModeMenu.detach);

  // Notification bell
  const notificationBell = createNotificationBell({
    api,
  });
  detachers.push(notificationBell.detach);

  // User menu (settings + sign out)
  const userMenu = createUserMenu({ user, foldedItems: [uiModeMenu.el] });
  detachers.push(userMenu.detach);

  topbarContent.append(
    searchWrapper,
    uiMode.el,
    // One group, so that very large text on a phone moves the two together.
    h('div', { class: 'presentation-topbar-actions' }, [
      notificationBell.el,
      userMenu.el,
    ]),
  );

  return {
    el: h('header', { class: 'topbar presentation-topbar', role: 'banner' }, [
      brandSection,
      topbarContent,
    ]),
    searchInput,
  };
}
