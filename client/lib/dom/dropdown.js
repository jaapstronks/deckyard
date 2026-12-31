/**
 * Shared `<details class="dropdown">` disclosure builder.
 *
 * The editor chrome had ~9 handrolled copies of the same details/summary/menu
 * scaffold (export, share, publish, comments filter, present-more, the ⋯
 * menus and their submenus). This factory builds that scaffold and wires the
 * standard dismiss-on-outside behaviour, so callers only describe the trigger
 * and the menu contents. Classes and DOM shape match the CSS in
 * `app/shell/10-shell-topbar-dropdown.css` (`.dropdown`, `.dropdown-trigger`,
 * `.dropdown-menu`), so there is no visual change versus the hand-built form.
 */

import { h, installDismissOnOutside } from './index.js';
import { makeDropdownCaret } from './icons.js';

/** Room left between a fitted menu and the edge or tab bar below it, in px. */
const MENU_GAP = 8;

/**
 * Keep an open menu or panel above the bottom of the screen, and above the tab bar
 * where a page has one: the menu gets the room that is left as its maximum
 * height and scrolls inside it. The room is measured because the bar above
 * grows with the text size, so no constant in the stylesheet holds.
 *
 * For a menu that hangs from a bar that stays put. A menu inside a scrolling
 * panel does not need it: there the panel scrolls.
 *
 * The stylesheet reads the room from `--dropdown-room`. A `<details>` menu
 * takes `installMenuFit`, which measures when it opens; a panel with a state
 * of its own calls `fit` right after it is shown.
 *
 * @param {HTMLElement} menu
 * @param {() => boolean} isOpen
 * @returns {{ fit: Function, detach: Function }}
 */
export function createMenuFit(menu, isOpen) {
  const fit = () => {
    if (!isOpen()) return;
    const tabs = document.querySelector('.app-bottom-tabs');
    const tabsRect = tabs?.getBoundingClientRect();
    const floor = tabsRect?.height ? tabsRect.top : window.innerHeight;
    const room = floor - menu.getBoundingClientRect().top - MENU_GAP;
    menu.style.setProperty('--dropdown-room', `${Math.max(0, room)}px`);
  };
  window.addEventListener('resize', fit);
  return { fit, detach: () => window.removeEventListener('resize', fit) };
}

/**
 * `createMenuFit` for the menu of a `<details class="dropdown">`.
 *
 * @param {HTMLElement} details - the `<details class="dropdown">`
 * @param {HTMLElement} menu - its `.dropdown-menu`
 * @returns {Function} detach
 */
export function installMenuFit(details, menu) {
  const { fit, detach } = createMenuFit(menu, () => details.open);
  menu.classList.add('is-fitted');
  details.addEventListener('toggle', fit);
  return () => {
    details.removeEventListener('toggle', fit);
    detach();
  };
}

/**
 * Build a details-based dropdown (trigger `<summary>` + `.dropdown-menu`).
 *
 * @param {Object} opts
 * @param {string} [opts.triggerClass='btn btn-secondary'] - classes on the
 *   `<summary>` trigger; `dropdown-trigger` is always appended.
 * @param {(Node|string|Array<Node|string>)} [opts.triggerContent] - content
 *   for the trigger. When omitted, `label` is used instead.
 * @param {string} [opts.label] - convenience: label text wrapped in a `<span>`,
 *   optionally followed by a caret (see `caret`). Ignored when
 *   `triggerContent` is given.
 * @param {(Node|boolean)} [opts.caret=true] - only used with `label`: `true`
 *   appends the shared chevron, `false` omits it, a Node appends that node.
 * @param {string} [opts.title] - trigger `title` attribute.
 * @param {string} [opts.ariaLabel] - trigger `aria-label` (icon-only triggers).
 * @param {string} [opts.detailsClass] - extra classes on the `<details>`.
 * @param {string} [opts.menuClass] - extra classes on the menu (e.g.
 *   `dropdown-menu-right`).
 * @param {Array<Node>} [opts.items] - initial menu children.
 * @param {boolean} [opts.dismissOnOutside=true] - install outside-click +
 *   Escape dismissal. Submenus pass `false` (the parent menu owns dismissal).
 * @param {boolean} [opts.fitScreen=false] - keep the open menu on screen and
 *   let it scroll, see `installMenuFit`. For menus in a top bar.
 * @returns {{ el: HTMLElement, details: HTMLElement, summary: HTMLElement,
 *   menu: HTMLElement, close: Function, detach: Function }}
 */
export function createDropdown({
  triggerClass = 'btn btn-secondary',
  triggerContent,
  label,
  caret = true,
  title,
  ariaLabel,
  detailsClass,
  menuClass,
  items,
  dismissOnOutside = true,
  fitScreen = false,
} = {}) {
  let content = triggerContent;
  if (content == null && label != null) {
    content = [h('span', { text: label })];
    if (caret === true) content.push(makeDropdownCaret());
    else if (caret) content.push(caret);
  }
  const contentArr =
    content == null ? [] : Array.isArray(content) ? content : [content];

  const summaryAttrs = { class: `${triggerClass} dropdown-trigger` };
  if (title) summaryAttrs.title = title;
  if (ariaLabel) summaryAttrs['aria-label'] = ariaLabel;
  const summary = h('summary', summaryAttrs, contentArr);

  const menu = h('div', {
    class: `dropdown-menu${menuClass ? ` ${menuClass}` : ''}`,
  });
  if (items && items.length) menu.append(...items);

  const details = h(
    'details',
    { class: `dropdown${detailsClass ? ` ${detailsClass}` : ''}` },
    [summary, menu],
  );

  const close = () => {
    details.open = false;
  };

  const detachers = [];
  if (dismissOnOutside) {
    detachers.push(
      installDismissOnOutside({
        rootEl: details,
        isOpen: () => !!details.open,
        close,
      }),
    );
  }
  if (fitScreen) detachers.push(installMenuFit(details, menu));
  const detach = () => {
    for (const d of detachers) d();
  };

  return { el: details, details, summary, menu, close, detach };
}
