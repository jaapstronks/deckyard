import {
  getUiModePreference,
  setUiModePreference,
  subscribeUiMode,
} from '../theme/ui-mode.js';
import { icon } from './icons.js';
import { t } from '../ui-i18n.js';
import { h } from './index.js';

/** The preferences in the order every appearance control lists them. */
const MODES = [
  { value: 'system', iconName: 'monitor' },
  { value: 'light', iconName: 'sun' },
  { value: 'dark', iconName: 'moon' },
];

function prefLabel(p) {
  if (p === 'light') return t('appearance.light', 'Light');
  if (p === 'dark') return t('appearance.dark', 'Dark');
  return t('appearance.system', 'System');
}

/**
 * The appearance choice as three icon buttons, for a bar with room for them.
 *
 * @param {{ className?: string }} [options]
 * @returns {{ el: HTMLElement, detach: Function }}
 */
export function createUiModeSwitcher({ className = '' } = {}) {
  const wrap = h('div', {
    class:
      `sb-segmented is-toggle is-compact ui-mode-switcher ${className}`.trim(),
    title: t('appearance.label', 'Appearance'),
    role: 'radiogroup',
    'aria-label': t('appearance.label', 'Appearance'),
  });

  const buttons = MODES.map(({ value, iconName }) =>
    h(
      'button',
      {
        class: 'sb-segmented-btn',
        type: 'button',
        role: 'radio',
        'aria-checked': 'false',
        'aria-label': prefLabel(value),
        title: prefLabel(value),
        onclick: () => setUiModePreference(value),
      },
      [icon(iconName, { size: 16, className: 'ui-mode-icon' })],
    ),
  );
  wrap.append(...buttons);

  const sync = ({ preference } = {}) => {
    const p = preference || getUiModePreference();
    MODES.forEach(({ value }, i) => {
      buttons[i].classList.toggle('is-active', value === p);
      buttons[i].setAttribute('aria-checked', value === p ? 'true' : 'false');
    });
    wrap.title = t('appearance.title', 'Appearance: {mode}', {
      mode: prefLabel(p),
    });
  };

  const detach = subscribeUiMode(sync);
  sync({ preference: getUiModePreference() });

  return { el: wrap, detach };
}

/**
 * The same choice as labelled rows inside a dropdown menu, for a bar that folds
 * the buttons away. Picking one leaves the menu open: the page changes behind
 * it, and that is what the choice is judged by.
 *
 * @param {{ className?: string }} [options]
 * @returns {{ el: HTMLElement, detach: Function }}
 */
export function createUiModeMenuSection({ className = '' } = {}) {
  const rows = MODES.map(({ value, iconName }) => {
    const check = h('span', {
      class: 'dropdown-item-check',
      'aria-hidden': 'true',
    });
    const el = h(
      'button',
      {
        class: 'dropdown-item',
        type: 'button',
        role: 'radio',
        'aria-checked': 'false',
        onclick: () => setUiModePreference(value),
      },
      [
        check,
        icon(iconName, { size: 16, className: 'ui-mode-icon' }),
        h('span', { text: prefLabel(value) }),
      ],
    );
    return { value, el, check };
  });

  const sync = ({ preference } = {}) => {
    const p = preference || getUiModePreference();
    for (const { value, el, check } of rows) {
      const active = value === p;
      el.setAttribute('aria-checked', active ? 'true' : 'false');
      check.replaceChildren(...(active ? [icon('check', { size: 14 })] : []));
    }
  };

  const detach = subscribeUiMode(sync);
  sync({ preference: getUiModePreference() });

  return {
    el: h(
      'div',
      {
        class: `ui-mode-menu ${className}`.trim(),
        role: 'radiogroup',
        'aria-label': t('appearance.label', 'Appearance'),
      },
      [
        h('div', {
          class: 'dropdown-help',
          text: t('appearance.label', 'Appearance'),
        }),
        ...rows.map((row) => row.el),
        h('div', { class: 'dropdown-sep' }),
      ],
    ),
    detach,
  };
}
